'use client';

import React, { useState, useCallback } from 'react';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES, TrifoldTemplateConfig } from './trifoldTemplates';
import { TrifoldGlobalStyles } from './TrifoldTemplateRenderer';
import EditableClassicLayout from './layouts/EditableClassicLayout';
import { TrifoldLayoutProps } from './layouts/types';
import { urlService } from '@/app/utils/urlService';
import { FieldOrder } from '@/app/utils/trifoldFieldOrder';
import { BrandingWatermark } from '../../shared/Watermark';

interface EditableTrifoldTemplateProps {
  template: string; // Can be TrifoldTemplateType or custom template ID
  customTemplateConfig?: TrifoldTemplateConfig; // Optional custom template config
  content: any;
  onContentChange?: (path: string, value: string) => void;
  onFormattingChange?: (path: string, formatting: { fontFamily?: string; fontSize?: string; fontColor?: string }) => void;
  formatting?: {
    [fieldPath: string]: {
      fontFamily?: string;
      fontSize?: string;
      fontColor?: string;
    };
  };
  publicSlug?: string;
  type?: string;
  showPage?: 'outside' | 'inside' | 'both';
  onFieldFocus?: (fieldPath: string) => void;
  onImageClick?: (fieldPath: string) => void;
  onAddEvent?: () => void;
  onRemoveEvent?: (index: number) => void;
  onAddPallbearer?: () => void;
  onRemovePallbearer?: (index: number) => void;
  readOnly?: boolean;
  backgroundColor?: string; // Background color override
  fieldOrder?: FieldOrder; // Custom field order
  onFieldOrderChange?: (page: 'page1' | 'page2', section: 'section1' | 'section2' | 'section3', newOrder: string[]) => void; // Handler for field order changes
  /** Frame shape for images only (not graphics): square, rectangle, oval, circle */
  imageFrame?: 'square' | 'rectangle' | 'oval' | 'circle';
  // Graphics support for predefined templates
  graphics?: Array<{
    id: string;
    name: string;
    url: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    page: 'page1' | 'page2';
    rotation?: number;
  }>;
  onAddGraphic?: (graphic: any, dropData?: { x: number; y: number; page: 'page1' | 'page2' }) => void;
  onMoveGraphic?: (graphicId: string, newPosition: { x: number; y: number }) => void;
  onResizeGraphic?: (graphicId: string, newSize: { width: number; height: number }) => void;
  onDeleteGraphic?: (graphicId: string) => void;
}

// Wrapper that makes the template editable by intercepting text elements
const EditableTrifoldTemplate: React.FC<EditableTrifoldTemplateProps> = ({
  template,
  customTemplateConfig,
  content,
  onContentChange,
  onFormattingChange,
  formatting = {},
  publicSlug,
  type = 'trifold',
  showPage = 'both',
  onFieldFocus,
  onImageClick,
  onAddEvent,
  onRemoveEvent,
  onAddPallbearer,
  onRemovePallbearer,
  readOnly = false,
  backgroundColor,
  fieldOrder,
  onFieldOrderChange,
  imageFrame = 'rectangle',
  graphics,
  onAddGraphic,
  onMoveGraphic,
  onResizeGraphic,
  onDeleteGraphic,
}) => {
  const [activeField, setActiveField] = useState<string | null>(null);
  // Use custom template config if provided, otherwise look up in TRIFOLD_TEMPLATES
  const config = customTemplateConfig || (template in TRIFOLD_TEMPLATES ? TRIFOLD_TEMPLATES[template as TrifoldTemplateType] : TRIFOLD_TEMPLATES.classic);

  const handleFieldFocus = useCallback((fieldPath: string) => {
    setActiveField(fieldPath);
    onFieldFocus?.(fieldPath);
  }, [onFieldFocus]);

  const handleFieldChange = useCallback((path: string, value: string) => {
    if (readOnly || !onContentChange) {
      return; // Don't allow changes in read-only mode
    }
    // Handle special cases like eventList and pallbearers
    if (path === 'page1.section2.eventList' || path === 'page1.section2.pallbearers') {
      try {
        const parsed = JSON.parse(value);
        onContentChange(path, parsed);
      } catch {
        // If not JSON, ignore
      }
    } else {
      onContentChange(path, value);
    }
  }, [onContentChange, readOnly]);

  const handleFormattingChange = useCallback((property: 'fontFamily' | 'fontSize' | 'fontColor', value: string) => {
    if (readOnly || !onFormattingChange || !activeField) {
      return; // Don't allow formatting changes in read-only mode
    }
    const currentFormatting = formatting[activeField] || {};
    onFormattingChange(activeField, {
      ...currentFormatting,
      [property]: value,
    });
  }, [activeField, formatting, onFormattingChange, readOnly]);

  const generateMemorialUrl = () => {
    if (publicSlug && type) {
      return urlService.getObituaryUrl(publicSlug, type);
    }
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mylifemystory.com';
    return `${baseUrl}/public/obituary/${publicSlug || 'sample-slug'}`;
  };

  const memorialUrl = generateMemorialUrl();

  const templateProps: TrifoldLayoutProps & {
    onFieldChange: (path: string, value: string) => void;
    onFieldFocus?: (path: string) => void;
    activeField?: string | null;
    onImageClick?: (fieldPath: string) => void;
    onAddEvent?: () => void;
    onRemoveEvent?: (index: number) => void;
    onAddPallbearer?: () => void;
    onRemovePallbearer?: (index: number) => void;
    readOnly?: boolean;
    fieldOrder?: FieldOrder;
    onFieldOrderChange?: (page: 'page1' | 'page2', section: 'section1' | 'section2' | 'section3', newOrder: string[]) => void;
    graphics?: Array<{
      id: string;
      name: string;
      url: string;
      position: { x: number; y: number };
      size: { width: number; height: number };
      page: 'page1' | 'page2';
      rotation?: number;
    }>;
    onAddGraphic?: (graphic: any, dropData?: { x: number; y: number; page: 'page1' | 'page2' }) => void;
    onMoveGraphic?: (graphicId: string, newPosition: { x: number; y: number }) => void;
    onResizeGraphic?: (graphicId: string, newSize: { width: number; height: number }) => void;
    onDeleteGraphic?: (graphicId: string) => void;
  } = {
    content,
    config,
    memorialUrl,
    showPage,
    formatting,
    backgroundColor, // Pass backgroundColor to layout
    onFieldChange: handleFieldChange,
    onFieldFocus: handleFieldFocus,
    activeField,
    onImageClick,
    onAddEvent,
    onRemoveEvent,
    onAddPallbearer,
    onRemovePallbearer,
    readOnly,
    fieldOrder,
    onFieldOrderChange,
    imageFrame,
    graphics,
    onAddGraphic,
    onMoveGraphic,
    onResizeGraphic,
    onDeleteGraphic,
  };

  // Render editable layout based on template
  let editableLayout: React.ReactElement;

  switch (template) {
    case 'classic':
    case 'elegant':
    case 'modern':
    case 'traditional':
    case 'minimalist':
    case 'floral':
    case 'red':
    case 'pink':
    case 'lavender':
      // Use editable classic layout for now (can create more later)
      editableLayout = <EditableClassicLayout {...templateProps} />;
      break;
    default:
      editableLayout = <EditableClassicLayout {...templateProps} />;
      break;
  }

  return (
    <div className="relative">
      <TrifoldGlobalStyles />
      <div className="editable-template-container">
        {editableLayout}
      </div>
      <BrandingWatermark className="fixed bottom-6 right-6" />
    </div>
  );
};

export default EditableTrifoldTemplate;

