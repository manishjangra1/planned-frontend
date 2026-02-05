import { TrifoldTemplateType, TRIFOLD_TEMPLATES, DEFAULT_TEMPLATE } from '@/app/components/obituary/templates/trifoldTemplates';

/**
 * Field Order Type
 * Defines the custom order of fields within each section
 */
export type FieldOrder = {
  page1?: {
    section1?: string[];
    section2?: string[];
    section3?: string[];
  };
  page2?: {
    section1?: string[];
    section2?: string[];
    section3?: string[];
  };
};

/**
 * Get default field order from template configuration
 */
export function getDefaultFieldOrder(templateId: TrifoldTemplateType): FieldOrder {
  const config = TRIFOLD_TEMPLATES[templateId] || TRIFOLD_TEMPLATES[DEFAULT_TEMPLATE];
  const defaultOrder: FieldOrder = {};

  // Extract field order from page1
  if (config.layoutStructure.page1) {
    defaultOrder.page1 = {};
    
    if (config.layoutStructure.page1.section1?.fieldPositions) {
      defaultOrder.page1.section1 = Object.keys(config.layoutStructure.page1.section1.fieldPositions)
        .filter(field => field !== 'qrCode'); // Exclude non-draggable fields
    }
    
    if (config.layoutStructure.page1.section2?.fieldPositions) {
      defaultOrder.page1.section2 = Object.keys(config.layoutStructure.page1.section2.fieldPositions);
    }
    
    if (config.layoutStructure.page1.section3?.fieldPositions) {
      defaultOrder.page1.section3 = Object.keys(config.layoutStructure.page1.section3.fieldPositions);
    }
  }

  // Extract field order from page2
  if (config.layoutStructure.page2) {
    defaultOrder.page2 = {};
    
    if (config.layoutStructure.page2.section1?.fieldPositions) {
      defaultOrder.page2.section1 = Object.keys(config.layoutStructure.page2.section1.fieldPositions);
    }
    
    if (config.layoutStructure.page2.section2?.fieldPositions) {
      defaultOrder.page2.section2 = Object.keys(config.layoutStructure.page2.section2.fieldPositions);
    }
    
    if (config.layoutStructure.page2.section3?.fieldPositions) {
      defaultOrder.page2.section3 = Object.keys(config.layoutStructure.page2.section3.fieldPositions);
    }
  }

  return defaultOrder;
}

/**
 * Merge custom field order with default order
 * Ensures all fields are present, using custom order when available
 */
export function mergeFieldOrder(
  customOrder: Partial<FieldOrder> | null | undefined,
  defaultOrder: FieldOrder
): FieldOrder {
  if (!customOrder) {
    return defaultOrder;
  }

  const merged: FieldOrder = { ...defaultOrder };

  // Merge page1
  if (customOrder.page1) {
    merged.page1 = { ...defaultOrder.page1 };
    
    if (customOrder.page1.section1) {
      merged.page1.section1 = mergeSectionOrder(
        customOrder.page1.section1,
        defaultOrder.page1?.section1 || []
      );
    }
    
    if (customOrder.page1.section2) {
      merged.page1.section2 = mergeSectionOrder(
        customOrder.page1.section2,
        defaultOrder.page1?.section2 || []
      );
    }
    
    if (customOrder.page1.section3) {
      merged.page1.section3 = mergeSectionOrder(
        customOrder.page1.section3,
        defaultOrder.page1?.section3 || []
      );
    }
  }

  // Merge page2
  if (customOrder.page2) {
    merged.page2 = { ...defaultOrder.page2 };
    
    if (customOrder.page2.section1) {
      merged.page2.section1 = mergeSectionOrder(
        customOrder.page2.section1,
        defaultOrder.page2?.section1 || []
      );
    }
    
    if (customOrder.page2.section2) {
      merged.page2.section2 = mergeSectionOrder(
        customOrder.page2.section2,
        defaultOrder.page2?.section2 || []
      );
    }
    
    if (customOrder.page2.section3) {
      merged.page2.section3 = mergeSectionOrder(
        customOrder.page2.section3,
        defaultOrder.page2?.section3 || []
      );
    }
  }

  return merged;
}

/**
 * Helper to merge section field order
 */
function mergeSectionOrder(customOrder: string[], defaultOrder: string[]): string[] {
  const merged: string[] = [];
  const allFields = new Set([...defaultOrder, ...customOrder]);
  
  // First, add fields in custom order
  customOrder.forEach(field => {
    if (allFields.has(field)) {
      merged.push(field);
    }
  });
  
  // Then, add any default fields that weren't in custom order
  defaultOrder.forEach(field => {
    if (!merged.includes(field)) {
      merged.push(field);
    }
  });
  
  return merged;
}

/**
 * Validate field order against default order
 * Ensures all required fields are present
 */
export function validateFieldOrder(
  fieldOrder: FieldOrder,
  defaultOrder: FieldOrder
): FieldOrder {
  return mergeFieldOrder(fieldOrder, defaultOrder);
}

/**
 * Get field order for a specific section
 */
export function getSectionFieldOrder(
  fieldOrder: FieldOrder,
  page: 'page1' | 'page2',
  section: 'section1' | 'section2' | 'section3'
): string[] {
  return fieldOrder[page]?.[section] || [];
}

/**
 * Create field ID for drag and drop
 */
export function createFieldId(
  page: 'page1' | 'page2',
  section: 'section1' | 'section2' | 'section3',
  field: string
): string {
  return `${page}.${section}.${field}`;
}

/**
 * Parse field ID back to components
 */
export function parseFieldId(fieldId: string): {
  page: 'page1' | 'page2';
  section: 'section1' | 'section2' | 'section3';
  field: string;
} | null {
  const parts = fieldId.split('.');
  if (parts.length !== 3) return null;
  
  const [page, section, ...fieldParts] = parts;
  const field = fieldParts.join('.');
  
  if ((page !== 'page1' && page !== 'page2') ||
      (section !== 'section1' && section !== 'section2' && section !== 'section3')) {
    return null;
  }
  
  return { page, section, field };
}

