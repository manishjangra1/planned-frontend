'use client';

import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { CustomTemplateData, TemplateElement, PanelConfig } from '@/app/components/admin/TemplateBuilder/types';
import { GripVertical } from 'lucide-react';

interface TrifoldContent {
  page1: {
    section1: any;
    section2: any;
    section3: any;
  };
  page2: {
    section1: any;
    section2: any;
    section3: any;
  };
}

interface EditableCustomTemplateProps {
  template: CustomTemplateData;
  content: TrifoldContent;
  onContentChange?: (path: string, value: string | any) => void;
  onFormattingChange?: (path: string, formatting: { fontFamily?: string; fontSize?: string; fontColor?: string; lineHeight?: string; letterSpacing?: string }) => void;
  formatting?: {
    [fieldPath: string]: {
      fontFamily?: string;
      fontSize?: string;
      fontColor?: string;
      lineHeight?: string;
      letterSpacing?: string;
    };
  };
  onFieldFocus?: (fieldPath: string) => void;
  onImageClick?: (fieldPath: string) => void;
  onAddEvent?: () => void;
  onRemoveEvent?: (index: number) => void;
  onAddPallbearer?: () => void;
  onRemovePallbearer?: (index: number) => void;
  readOnly?: boolean;
  backgroundColor?: string;
  showPage?: 'outside' | 'inside' | 'both';
  fieldOrder?: any;
  onFieldOrderChange?: (page: 'page1' | 'page2', section: 'section1' | 'section2' | 'section3', newOrder: string[]) => void;
}

/**
 * Maps element to content path for editing
 */
const mapElementToContentPath = (element: TemplateElement, panelKey: string): string | null => {
  const label = element.label?.toLowerCase() || '';
  const elementContent = element.content?.toLowerCase() || '';
  
  if (panelKey === 'backCover') {
    if (label.includes('interment') || label.includes('final resting')) return 'page1.section1.intermentTitle';
    if (label.includes('location') || elementContent.includes('location')) return 'page1.section1.intermentLocationName';
    if (label.includes('address')) return 'page1.section1.intermentAddress';
    if (label.includes('reception')) return 'page1.section1.receptionDetails';
    if (label.includes('final message') || label.includes('message')) return 'page1.section1.finalMessage';
  }
  
  if (panelKey === 'orderOfService') {
    if (label.includes('heading') || label.includes('title')) return 'page1.section2.heading';
    if (label.includes('date')) return 'page1.section2.date';
    if (label.includes('visitation')) return 'page1.section2.visitation';
    if (label.includes('service')) return 'page1.section2.service';
    if (label.includes('location')) return 'page1.section2.location';
    if (label.includes('survived') || label.includes('surviving')) return 'page1.section2.survivedBy';
    if (label.includes('preceded')) return 'page1.section2.precededBy';
    if (label.includes('acknowledgment') || label.includes('acknowledgement')) return 'page1.section2.acknowledgement';
  }
  
  if (panelKey === 'frontCover') {
    if (label.includes('name') || label.includes('full name') || elementContent.includes('[full name]')) return 'page1.section3.name';
    if (label.includes('date of birth') || label.includes('dob') || elementContent.includes('[date of birth]')) return 'page1.section3.DOB';
    if (label.includes('date of passing') || label.includes('dod') || label.includes('date of death') || elementContent.includes('[date of passing]')) return 'page1.section3.DOD';
    if (label.includes('bible verse') || elementContent.includes('verse')) return 'page1.section3.bibleVerse';
    if (label.includes('bible reference') || elementContent.includes('reference')) return 'page1.section3.bibleVerseReference';
  }
  
  if (panelKey === 'obituary') {
    if (label.includes('heading') || label.includes('title')) return 'page2.section1.heading';
    if (label.includes('description') || label.includes('text') || label.includes('obituary')) return 'page2.section1.description';
  }
  
  if (panelKey === 'familyAcknowledgments') {
    if (label.includes('heading') || label.includes('title')) return 'page2.section2.heading';
    if (label.includes('description') || label.includes('text') || label.includes('acknowledgment')) return 'page2.section2.description';
  }
  
  if (panelKey === 'poemScripture') {
    if (label.includes('title')) return 'page2.section3.title';
    if (label.includes('content') || label.includes('text') || label.includes('poem') || label.includes('scripture')) return 'page2.section3.content';
    if (label.includes('author')) return 'page2.section3.author';
  }
  
  return null;
};

/**
 * Maps element to image path for editing
 */
const mapElementToImagePath = (element: TemplateElement, panelKey: string): string | null => {
  const label = element.label?.toLowerCase() || '';
  
  if (panelKey === 'frontCover') {
    if (label.includes('image') || label.includes('photo')) return 'page1.section3.bgImg';
  }
  
  if (panelKey === 'obituary') {
    if (label.includes('image 1') || label.includes('photo 1') || label.includes('first image')) return 'page2.section1.bgImg1';
    if (label.includes('image 2') || label.includes('photo 2') || label.includes('second image')) return 'page2.section1.bgImg2';
    if (label.includes('image') || label.includes('photo')) return 'page2.section1.bgImg1';
  }
  
  if (panelKey === 'familyAcknowledgments') {
    if (label.includes('image') || label.includes('photo')) return 'page2.section2.bgImg';
  }
  
  return null;
};

/**
 * Gets content value for element
 */
const getElementContent = (element: TemplateElement, content: TrifoldContent, panelKey: string): string => {
  const contentPath = mapElementToContentPath(element, panelKey);
  if (!contentPath) return element.content || '';
  
  const pathParts = contentPath.split('.');
  let value: any = content;
  for (const part of pathParts) {
    value = value?.[part];
    if (value === undefined) break;
  }
  
  return value || element.content || '';
};

/**
 * Gets image URL for element
 */
const getElementImageUrl = (element: TemplateElement, content: TrifoldContent, panelKey: string): string | null => {
  const imagePath = mapElementToImagePath(element, panelKey);
  if (!imagePath) return null;
  
  const pathParts = imagePath.split('.');
  let value: any = content;
  for (const part of pathParts) {
    value = value?.[part];
    if (value === undefined) break;
  }
  
  return value || null;
};

/**
 * Renders an editable element
 */
const renderEditableElement = (
  element: TemplateElement,
  content: TrifoldContent,
  panelKey: string,
  template: CustomTemplateData,
  props: EditableCustomTemplateProps
): React.ReactNode => {
  const contentPath = mapElementToContentPath(element, panelKey);
  const imagePath = mapElementToImagePath(element, panelKey);
  const fieldPath = contentPath || imagePath || `element.${element.id}`;
  const isFocused = props.onFieldFocus && fieldPath;
  
  // Ensure valid dimensions and styles
  const elementWidth = element.position?.width > 0 ? element.position.width : 100;
  const elementHeight = element.position?.height > 0 ? element.position.height : 40;
  const elementStyles = element.styles || {};
  
  const elementStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${element.position?.x || 0}px`,
    top: `${element.position?.y || 0}px`,
    width: `${elementWidth}px`,
    height: `${elementHeight}px`,
    opacity: elementStyles.opacity ?? 1,
    transform: elementStyles.transform,
    zIndex: elementStyles.transform ? 20 : 10,
    pointerEvents: 'auto', // Ensure elements are interactive
    visibility: 'visible', // Explicitly make visible
  };

  // Get formatting for this field
  const fieldFormatting = props.formatting?.[fieldPath] || {};
  
  // Merge element styles with formatting
  const finalStyles: React.CSSProperties = {
    fontSize: fieldFormatting.fontSize || elementStyles.fontSize || '16px',
    fontFamily: fieldFormatting.fontFamily || elementStyles.fontFamily || template.fonts.body,
    fontWeight: elementStyles.fontWeight || 'normal',
    fontStyle: elementStyles.fontStyle || 'normal',
    letterSpacing: fieldFormatting.letterSpacing || elementStyles.letterSpacing,
    lineHeight: fieldFormatting.lineHeight || elementStyles.lineHeight || '1.5',
    color: fieldFormatting.fontColor || elementStyles.color || template.colorScheme.text || '#000000',
    textAlign: elementStyles.textAlign || 'left',
    padding: elementStyles.padding || '0',
    backgroundColor: elementStyles.backgroundColor || 'transparent',
    borderRadius: elementStyles.borderRadius || '0',
    border: elementStyles.border || 'none',
    boxShadow: elementStyles.boxShadow || 'none',
    width: '100%',
    height: '100%',
    minHeight: elementHeight > 0 ? `${elementHeight}px` : 'auto',
    display: 'flex',
    alignItems: 'center',
  };

  if (element.type === 'text') {
    const textContent = getElementContent(element, content, panelKey);
    
    return (
      <div
        key={element.id}
        style={elementStyle}
        className="group"
        onFocus={() => props.onFieldFocus?.(fieldPath)}
      >
        {!props.readOnly && (
          <div className="absolute -left-6 top-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-move">
            <GripVertical className="w-4 h-4 text-gray-400" />
          </div>
        )}
        <div
          contentEditable={!props.readOnly}
          suppressContentEditableWarning
          onBlur={(e) => {
            if (contentPath && props.onContentChange) {
              const newValue = e.currentTarget.textContent || '';
              props.onContentChange(contentPath, newValue);
            }
          }}
          onFocus={() => props.onFieldFocus?.(fieldPath)}
          style={finalStyles}
          className="w-full h-full overflow-hidden whitespace-pre-wrap flex flex-col justify-center outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 rounded"
        >
          {textContent || element.content || 'Text'}
        </div>
      </div>
    );
  }

  if (element.type === 'image') {
    const imageUrl = getElementImageUrl(element, content, panelKey);
    
    return (
      <div
        key={element.id}
        style={elementStyle}
        className="group cursor-pointer"
        onClick={() => {
          if (imagePath && props.onImageClick) {
            props.onImageClick(imagePath);
          }
        }}
        onFocus={() => props.onFieldFocus?.(fieldPath)}
      >
        {imageUrl ? (
          <div
            className="w-full h-full relative"
            style={{
              borderRadius: elementStyles.borderRadius,
              border: elementStyles.border || '2px solid #E5E7EB',
              backgroundColor: elementStyles.backgroundColor,
              overflow: 'visible',
              minHeight: '100%',
            }}
          >
            <Image
              src={imageUrl}
              alt={element.label || 'Image'}
              fill
              className="object-cover"
              style={{
                maskImage: elementStyles.maskImage,
                WebkitMaskImage: elementStyles.WebkitMaskImage,
                maskSize: elementStyles.maskSize,
                WebkitMaskSize: elementStyles.WebkitMaskSize,
                maskRepeat: elementStyles.maskRepeat,
                WebkitMaskRepeat: elementStyles.WebkitMaskRepeat,
                maskPosition: elementStyles.maskPosition,
                WebkitMaskPosition: elementStyles.WebkitMaskPosition,
              }}
            />
            {!props.readOnly && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity">Click to change image</span>
              </div>
            )}
          </div>
        ) : (
          <div
            className="w-full h-full bg-gray-100 border-2 border-dashed border-gray-300 rounded flex items-center justify-center group-hover:border-blue-400 transition-colors"
            style={{
              borderRadius: elementStyles.borderRadius,
              border: elementStyles.border || '2px dashed #D1D5DB',
              backgroundColor: elementStyles.backgroundColor || '#F3F4F6',
              maskImage: elementStyles.maskImage,
              WebkitMaskImage: elementStyles.WebkitMaskImage,
              maskSize: elementStyles.maskSize,
              WebkitMaskSize: elementStyles.WebkitMaskSize,
              maskRepeat: elementStyles.maskRepeat,
              WebkitMaskRepeat: elementStyles.WebkitMaskRepeat,
            }}
          >
            <svg className="w-8 h-8 text-gray-400 group-hover:text-blue-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {!props.readOnly && (
              <span className="absolute text-xs text-gray-500 group-hover:text-blue-500 transition-colors">Click to add image</span>
            )}
          </div>
        )}
      </div>
    );
  }

  if (element.type === 'shape') {
    return (
      <div
        key={element.id}
        style={{
          ...elementStyle,
          backgroundColor: elementStyles.backgroundColor,
          borderRadius: elementStyles.borderRadius,
          border: elementStyles.border,
          clipPath: elementStyles.clipPath,
          boxShadow: elementStyles.boxShadow,
          maskImage: elementStyles.maskImage,
          WebkitMaskImage: elementStyles.WebkitMaskImage,
        }}
      />
    );
  }

  if (element.type === 'divider') {
    return (
      <div
        key={element.id}
        style={{
          ...elementStyle,
          height: '2px',
          backgroundColor: elementStyles.backgroundColor || template.colorScheme.accent || '#E5E7EB',
        }}
      />
    );
  }

  return null;
};

/**
 * Renders an editable panel
 */
const renderEditablePanel = (
  panelKey: keyof CustomTemplateData['panels'],
  panelData: CustomTemplateData['panels'][typeof panelKey],
  template: CustomTemplateData,
  content: TrifoldContent,
  props: EditableCustomTemplateProps
): React.ReactNode => {
  // Normalize panel data structure - handle different possible structures
  const normalizedPanel: PanelConfig = panelData || { id: panelKey, name: panelKey, elements: [] };
  
  // Get elements - try multiple possible paths
  let elements: TemplateElement[] = [];
  if (normalizedPanel.elements && Array.isArray(normalizedPanel.elements)) {
    elements = normalizedPanel.elements;
  } else if ((panelData as any)?.panelData?.elements && Array.isArray((panelData as any).panelData.elements)) {
    elements = (panelData as any).panelData.elements;
  }
  
  // Debug logging
  if (elements.length === 0) {
    console.warn(`⚠️ [RENDERER] Panel "${panelKey}" has no elements:`, {
      panelData,
      hasElements: !!normalizedPanel.elements,
      elementsType: typeof normalizedPanel.elements,
      isArray: Array.isArray(normalizedPanel.elements),
      normalizedPanel
    });
  } else {
    console.log(`✅ [RENDERER] Panel "${panelKey}" has ${elements.length} elements`);
  }
  
  const panelStyle: React.CSSProperties = {
    backgroundColor: props.backgroundColor || normalizedPanel.styles?.backgroundColor || template.colorScheme.background || '#ffffff',
    background: normalizedPanel.styles?.background,
    borderRight: normalizedPanel.styles?.border || (panelKey !== 'frontCover' && panelKey !== 'poemScripture' ? '1px solid rgba(0,0,0,0.1)' : 'none'),
    padding: normalizedPanel.styles?.padding || '24px',
    position: 'relative',
    width: '366px', // Fixed panel width to match admin
    height: '850px', // Fixed panel height to match admin
    overflow: 'visible',
    minHeight: '850px',
  };

  return (
    <div
      key={panelKey}
      style={panelStyle}
    >
      <div className="relative w-full h-full" style={{ padding: normalizedPanel.styles?.padding || '24px' }}>
        {elements && elements.length > 0 ? (
          elements.map((element) => {
            if (!element || !element.id) {
              console.warn('⚠️ [RENDERER] Invalid element in panel:', panelKey, element);
              return null;
            }
            console.log(`🎨 [RENDERER] Rendering element "${element.id}" (${element.type}) in panel "${panelKey}":`, {
              position: element.position,
              label: element.label,
              content: element.content,
              styles: element.styles
            });
            return renderEditableElement(element, content, panelKey, template, props);
          })
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No elements in this panel
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Editable Custom Template
 * Makes custom templates editable with content binding
 */
const EditableCustomTemplate: React.FC<EditableCustomTemplateProps> = ({
  template,
  content,
  onContentChange,
  onFormattingChange,
  formatting = {},
  onFieldFocus,
  onImageClick,
  onAddEvent,
  onRemoveEvent,
  onAddPallbearer,
  onRemovePallbearer,
  readOnly = false,
  backgroundColor,
  showPage = 'both',
  fieldOrder,
  onFieldOrderChange,
}) => {
  // Determine which panels to show
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  // Panel dimensions (standard trifold size)
  const panelWidth = 366;
  const panelHeight = 850;

  return (
    <div className="relative" style={{ 
      backgroundColor: backgroundColor || template.colorScheme.background,
      width: `${panelWidth * 3}px`,
      maxWidth: `${panelWidth * 3}px`,
    }}>
      {/* Page 1: Outside panels */}
      {showOutside && (
        <div className="flex mx-auto" style={{ width: `${panelWidth * 3}px`, height: `${panelHeight}px`, minWidth: `${panelWidth * 3}px`, maxWidth: `${panelWidth * 3}px` }}>
          {renderEditablePanel('backCover', template.panels.backCover, template, content, {
            template,
            content,
            onContentChange,
            onFormattingChange,
            formatting,
            onFieldFocus,
            onImageClick,
            onAddEvent,
            onRemoveEvent,
            onAddPallbearer,
            onRemovePallbearer,
            readOnly,
            backgroundColor,
            showPage,
            fieldOrder,
            onFieldOrderChange,
          })}
          {renderEditablePanel('orderOfService', template.panels.orderOfService, template, content, {
            template,
            content,
            onContentChange,
            onFormattingChange,
            formatting,
            onFieldFocus,
            onImageClick,
            onAddEvent,
            onRemoveEvent,
            onAddPallbearer,
            onRemovePallbearer,
            readOnly,
            backgroundColor,
            showPage,
            fieldOrder,
            onFieldOrderChange,
          })}
          {renderEditablePanel('frontCover', template.panels.frontCover, template, content, {
            template,
            content,
            onContentChange,
            onFormattingChange,
            formatting,
            onFieldFocus,
            onImageClick,
            onAddEvent,
            onRemoveEvent,
            onAddPallbearer,
            onRemovePallbearer,
            readOnly,
            backgroundColor,
            showPage,
            fieldOrder,
            onFieldOrderChange,
          })}
        </div>
      )}

      {/* Page 2: Inside panels */}
      {showInside && (
        <div className="flex" style={{ width: `${panelWidth * 3}px`, height: `${panelHeight}px`, maxWidth: `${panelWidth * 3}px` }}>
          {renderEditablePanel('obituary', template.panels.obituary, template, content, {
            template,
            content,
            onContentChange,
            onFormattingChange,
            formatting,
            onFieldFocus,
            onImageClick,
            onAddEvent,
            onRemoveEvent,
            onAddPallbearer,
            onRemovePallbearer,
            readOnly,
            backgroundColor,
            showPage,
            fieldOrder,
            onFieldOrderChange,
          })}
          {renderEditablePanel('familyAcknowledgments', template.panels.familyAcknowledgments, template, content, {
            template,
            content,
            onContentChange,
            onFormattingChange,
            formatting,
            onFieldFocus,
            onImageClick,
            onAddEvent,
            onRemoveEvent,
            onAddPallbearer,
            onRemovePallbearer,
            readOnly,
            backgroundColor,
            showPage,
            fieldOrder,
            onFieldOrderChange,
          })}
          {renderEditablePanel('poemScripture', template.panels.poemScripture, template, content, {
            template,
            content,
            onContentChange,
            onFormattingChange,
            formatting,
            onFieldFocus,
            onImageClick,
            onAddEvent,
            onRemoveEvent,
            onAddPallbearer,
            onRemovePallbearer,
            readOnly,
            backgroundColor,
            showPage,
            fieldOrder,
            onFieldOrderChange,
          })}
        </div>
      )}
    </div>
  );
};

export default EditableCustomTemplate;

