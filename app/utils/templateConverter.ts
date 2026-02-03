/**
 * Template Converter
 * Converts CustomTemplateData (panel-based with elements) to TrifoldTemplateConfig (layoutStructure format)
 */

import { CustomTemplateData } from '@/app/components/admin/TemplateBuilder/types';
import { TrifoldTemplateConfig, TrifoldTemplateCategory } from '@/app/components/obituary/templates/trifoldTemplates';
import { LayoutStructure, FieldPosition, SectionLayoutConfig } from '@/app/components/obituary/templates/layouts/types';

/**
 * Map element labels/content to field names
 */
const mapElementToField = (element: any): string | null => {
  const label = element.label?.toLowerCase() || '';
  const content = element.content?.toLowerCase() || '';

  // Text element mappings
  if (element.type === 'text') {
    if (label.includes('full name') || content.includes('[full name]') || content.includes('name')) {
      return 'name';
    }
    if (label.includes('date of birth') || content.includes('[date of birth]') || content.includes('born:')) {
      return 'DOB';
    }
    if (label.includes('date of passing') || content.includes('[date of passing]') || content.includes('passed:')) {
      return 'DOD';
    }
    if (label.includes('bible verse') || content.includes('verse')) {
      return 'bibleVerse';
    }
    if (label.includes('service details') || content.includes('service')) {
      return 'service';
    }
    if (label.includes('obituary text') || content.includes('obituary')) {
      return 'description';
    }
    if (label.includes('section heading') || label.includes('heading')) {
      return 'heading';
    }
    if (label.includes('interment') || content.includes('interment')) {
      return 'intermentTitle';
    }
    if (label.includes('location') || content.includes('location')) {
      return 'intermentLocationName';
    }
    if (label.includes('address')) {
      return 'intermentAddress';
    }
    if (label.includes('reception')) {
      return 'receptionDetails';
    }
    if (label.includes('final message')) {
      return 'finalMessage';
    }
    if (label.includes('acknowledgment') || label.includes('acknowledgement')) {
      return 'description';
    }
    if (label.includes('poem') || label.includes('scripture') || label.includes('title')) {
      return 'title';
    }
    if (label.includes('content')) {
      return 'content';
    }
    if (label.includes('author')) {
      return 'author';
    }
  }

  // Image element mappings
  if (element.type === 'image') {
    if (label.includes('photo') || label.includes('image')) {
      return 'bgImg';
    }
  }

  return null;
};

/**
 * Convert pixel position to percentage
 */
const convertPosition = (pixel: number, containerSize: number): string => {
  return `${((pixel / containerSize) * 100).toFixed(2)}%`;
};

/**
 * Convert element to field position
 */
const elementToFieldPosition = (element: any, panelWidth: number = 366, panelHeight: number = 850): FieldPosition => {
  const position: FieldPosition = {};

  // Convert pixel positions to percentages
  if (element.position.x !== undefined) {
    position.left = convertPosition(element.position.x, panelWidth);
  }
  if (element.position.y !== undefined) {
    position.top = convertPosition(element.position.y, panelHeight);
  }
  if (element.position.width !== undefined) {
    position.width = convertPosition(element.position.width, panelWidth);
  }
  if (element.position.height !== undefined) {
    position.height = convertPosition(element.position.height, panelHeight);
  }

  // Apply styles
  if (element.styles?.textAlign) {
    position.textAlign = element.styles.textAlign;
  }
  if (element.styles?.fontSize) {
    position.fontSize = element.styles.fontSize;
  }
  if (element.styles?.fontWeight) {
    position.fontWeight = element.styles.fontWeight;
  }
  if (element.styles?.fontStyle) {
    position.fontStyle = element.styles.fontStyle as 'normal' | 'italic';
  }
  if (element.styles?.padding) {
    position.padding = element.styles.padding;
  }
  if (element.styles?.borderRadius) {
    position.borderRadius = element.styles.borderRadius;
  }
  if (element.styles?.border) {
    position.border = element.styles.border;
  }
  if (element.styles?.opacity !== undefined) {
    position.opacity = element.styles.opacity.toString();
  }
  if (element.styles?.transform) {
    position.transform = element.styles.transform;
  }

  // Center alignment if textAlign is center
  if (position.textAlign === 'center' && position.left) {
    const leftPercent = parseFloat(position.left);
    position.left = '50%';
    position.transform = 'translateX(-50%)';
  }

  return position;
};

/**
 * Convert panel elements to section layout config
 */
const convertPanelToSection = (panel: any, panelWidth: number = 366, panelHeight: number = 850): SectionLayoutConfig => {
  const fieldPositions: { [key: string]: FieldPosition } = {};
  const primaryFields: string[] = [];
  const secondaryFields: string[] = [];
  const decorativeElements: string[] = [];

  // Process each element
  panel.elements.forEach((element: any) => {
    const fieldName = mapElementToField(element);

    if (fieldName) {
      fieldPositions[fieldName] = elementToFieldPosition(element, panelWidth, panelHeight);

      // Categorize fields
      if (['name', 'heading', 'intermentTitle'].includes(fieldName)) {
        primaryFields.push(fieldName);
      } else {
        secondaryFields.push(fieldName);
      }
    } else if (element.type === 'image') {
      // Handle image elements
      const imageField = panel.elements.filter((e: any) => e.type === 'image').indexOf(element) === 0 ? 'bgImg' : 'bgImg2';
      fieldPositions[imageField] = elementToFieldPosition(element, panelWidth, panelHeight);
      decorativeElements.push(imageField);
    } else if (element.type === 'shape' || element.type === 'divider') {
      decorativeElements.push(element.id);
    }
  });

  // Determine arrangement based on element positions
  let fieldArrangement: 'centered' | 'grid' | 'asymmetric' | 'minimal' | 'traditional' | 'decorative' = 'centered';

  // Check if elements are mostly centered
  const centeredCount = Object.values(fieldPositions).filter(p => p.textAlign === 'center' || p.left === '50%').length;
  if (centeredCount > Object.keys(fieldPositions).length / 2) {
    fieldArrangement = 'centered';
  } else {
    fieldArrangement = 'asymmetric';
  }

  return {
    fieldArrangement,
    fieldPositions,
    visualHierarchy: {
      primaryFields,
      secondaryFields,
      decorativeElements,
    },
    spacing: {
      padding: panel.styles?.padding || '0.5in',
      margin: '0',
      gap: '0.2in',
      sectionGap: '0.4in',
    },
    borderStyle: panel.styles?.border ? 'solid' : 'none',
    alignment: 'center',
  };
};

/**
 * Convert CustomTemplateData to TrifoldTemplateConfig
 */
export const convertCustomTemplateToTrifoldConfig = (
  customTemplate: CustomTemplateData
): TrifoldTemplateConfig => {
  // Panel dimensions (each panel is 366px wide x 850px tall)
  const panelWidth = 366;
  const panelHeight = 850;

  // Convert panels to layout structure
  const layoutStructure: LayoutStructure = {
    page1: {
      section1: convertPanelToSection(customTemplate.panels.backCover, panelWidth, panelHeight),
      section2: convertPanelToSection(customTemplate.panels.orderOfService, panelWidth, panelHeight),
      section3: convertPanelToSection(customTemplate.panels.frontCover, panelWidth, panelHeight),
    },
    page2: {
      section1: convertPanelToSection(customTemplate.panels.obituary, panelWidth, panelHeight),
      section2: convertPanelToSection(customTemplate.panels.familyAcknowledgments, panelWidth, panelHeight),
      section3: convertPanelToSection(customTemplate.panels.poemScripture, panelWidth, panelHeight),
    },
  };

  // Generate template ID - use the existing ID or create a custom one
  // For MongoDB ObjectIds, use them directly; otherwise prefix with 'custom-'
  const templateId = customTemplate.id || customTemplate._id || `custom-${Date.now()}`;

  // Create TrifoldTemplateConfig
  const config: TrifoldTemplateConfig = {
    id: templateId as any, // Type assertion needed since TrifoldTemplateType doesn't include custom IDs
    name: customTemplate.name,
    description: customTemplate.description,
    category: customTemplate.category,
    colorScheme: customTemplate.colorScheme,
    fonts: customTemplate.fonts,
    previewImage: customTemplate.previewImage,
    layoutStructure,
  };

  return config;
};

/**
 * Check if a template ID is a custom template
 */
export const isCustomTemplate = (templateId: string): boolean => {
  if (!templateId) return false;

  // Predefined template IDs
  const predefinedIds = [
    'classic', 'elegant', 'modern', 'traditional', 'minimalist', 'floral',
    'red', 'pink', 'lavender', 'light-gold',
    'floral-roses', 'floral-vines', 'geometric-circles', 'geometric-diamonds',
    'ornamental-scrolls', 'ornamental-leaves',
    'default'
  ];

  // Also check format
  const isObjectId = /^[0-9a-f]{24}$/i.test(templateId);
  const hasCustomPrefix = templateId.startsWith('custom-');
  const isNotPredefined = !predefinedIds.includes(templateId);

  return hasCustomPrefix || isObjectId || isNotPredefined;
};

