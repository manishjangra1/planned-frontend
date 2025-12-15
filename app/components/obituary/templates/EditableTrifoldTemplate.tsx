'use client';

import React, { useState, useCallback } from 'react';
import { TrifoldTemplateType, TRIFOLD_TEMPLATES } from './trifoldTemplates';
import EditableClassicLayout from './layouts/EditableClassicLayout';
import { TrifoldLayoutProps } from './layouts/types';
import FormattingToolbar from './FormattingToolbar';

interface EditableTrifoldTemplateProps {
  template: TrifoldTemplateType;
  content: any;
  onContentChange: (path: string, value: string) => void;
  onFormattingChange: (path: string, formatting: { fontFamily?: string; fontSize?: string; fontColor?: string }) => void;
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
}

// Wrapper that makes the template editable by intercepting text elements
const EditableTrifoldTemplate: React.FC<EditableTrifoldTemplateProps> = ({
  template,
  content,
  onContentChange,
  onFormattingChange,
  formatting = {},
  publicSlug,
  type = 'trifold',
  showPage = 'both',
  onFieldFocus,
}) => {
  const [activeField, setActiveField] = useState<string | null>(null);
  const config = TRIFOLD_TEMPLATES[template] || TRIFOLD_TEMPLATES.classic;

  const handleFieldFocus = useCallback((fieldPath: string) => {
    setActiveField(fieldPath);
    onFieldFocus?.(fieldPath);
  }, [onFieldFocus]);

  const handleFieldChange = useCallback((path: string, value: string) => {
    // Handle special cases like eventList
    if (path === 'page1.section2.eventList') {
      try {
        const eventList = JSON.parse(value);
        onContentChange(path, eventList);
      } catch {
        // If not JSON, ignore
      }
    } else {
      onContentChange(path, value);
    }
  }, [onContentChange]);

  const handleFormattingChange = useCallback((property: 'fontFamily' | 'fontSize' | 'fontColor', value: string) => {
    if (activeField) {
      const currentFormatting = formatting[activeField] || {};
      onFormattingChange(activeField, {
        ...currentFormatting,
        [property]: value,
      });
    }
  }, [activeField, formatting, onFormattingChange]);

  const templateProps: TrifoldLayoutProps & {
    onFieldChange: (path: string, value: string) => void;
    onFieldFocus?: (path: string) => void;
    activeField?: string | null;
  } = {
    content,
    config,
    memorialUrl: publicSlug ? `${typeof window !== 'undefined' ? window.location.origin : 'https://mylifemystory.com'}/public/obituary/${publicSlug}` : '',
    showPage,
    formatting,
    onFieldChange: handleFieldChange,
    onFieldFocus: handleFieldFocus,
    activeField,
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
      // Use editable classic layout for now (can create more later)
      editableLayout = <EditableClassicLayout {...templateProps} />;
      break;
    default:
      editableLayout = <EditableClassicLayout {...templateProps} />;
      break;
  }

  return (
    <div className="relative">
      {activeField && (
        <FormattingToolbar
          currentFormatting={formatting[activeField] || {}}
          onFontFamilyChange={(fontFamily) => handleFormattingChange('fontFamily', fontFamily)}
          onFontSizeChange={(fontSize) => handleFormattingChange('fontSize', fontSize)}
          onFontColorChange={(color) => handleFormattingChange('fontColor', color)}
          onClose={() => {
            setActiveField(null);
          }}
        />
      )}
      <div className="editable-template-container">
        {editableLayout}
      </div>
    </div>
  );
};

export default EditableTrifoldTemplate;

