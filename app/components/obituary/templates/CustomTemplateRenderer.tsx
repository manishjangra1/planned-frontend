'use client';

import React from 'react';
import Image from 'next/image';
import { CustomTemplateData, TemplateElement } from '@/app/components/admin/TemplateBuilder/types';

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

interface CustomTemplateRendererProps {
  template: CustomTemplateData;
  content: TrifoldContent;
  showPage?: 'outside' | 'inside' | 'both';
  backgroundColor?: string;
}

/**
 * Maps element to content path (same logic as EditableCustomTemplate)
 */
const mapElementToContentPath = (element: TemplateElement, panelKey: string): string | null => {
  // First, try to use contentPath if available (most reliable)
  if (element.contentPath) {
    return element.contentPath;
  }
  
  // Fallback to label-based mapping
  const label = element.label?.toLowerCase() || '';
  const elementContent = element.content?.toLowerCase() || '';
  
  if (panelKey === 'backCover') {
    if (label.includes('interment') || label.includes('final resting')) return 'page1.section1.intermentTitle';
    if (label.includes('location') || elementContent.includes('location')) return 'page1.section1.intermentLocationName';
    if (label.includes('address')) return 'page1.section1.intermentAddress';
    if (label.includes('reception')) return 'page1.section1.receptionDetails';
    if (label.includes('final message') || label.includes('message') || elementContent.includes('[final message') || elementContent.includes('quote')) return 'page1.section1.finalMessage';
  }
  
  if (panelKey === 'orderOfService') {
    if (label.includes('heading') || label.includes('title') || elementContent.includes('section title')) return 'page1.section2.heading';
    // Date of Birth should map to DOB, not date
    if (label.includes('date of birth') || label.includes('dob') || (label.includes('birth') && elementContent.includes('[date of birth]'))) return 'page1.section3.DOB';
    // Service Details should map to service field, not date
    if (label.includes('service details') || (label.includes('service') && elementContent.includes('[Date]') && elementContent.includes('[Time]'))) return 'page1.section2.service';
    if (label.includes('visitation')) return 'page1.section2.visitation';
    if (label.includes('service') && !label.includes('date') && !label.includes('details')) return 'page1.section2.service';
    if (label.includes('date') && !label.includes('birth') && !label.includes('passing') && !label.includes('death')) return 'page1.section2.date';
    if (label.includes('time') || elementContent.includes('[time]')) return 'page1.section2.service'; // Time is often part of service
    if (label.includes('location') || elementContent.includes('[location]')) return 'page1.section2.location';
    if (label.includes('survived') || label.includes('surviving')) return 'page1.section2.survivedBy';
    if (label.includes('preceded')) return 'page1.section2.precededBy';
    if (label.includes('acknowledgment') || label.includes('acknowledgement')) return 'page1.section2.acknowledgement';
  }
  
  if (panelKey === 'frontCover') {
    if (label.includes('name') || label.includes('full name') || elementContent.includes('[full name]')) return 'page1.section3.name';
    if (label.includes('date of birth') || label.includes('dob') || elementContent.includes('[date of birth]') || (label.includes('birth') && !label.includes('date of passing'))) return 'page1.section3.DOB';
    if (label.includes('date of passing') || label.includes('dod') || label.includes('date of death') || elementContent.includes('[date of passing]')) return 'page1.section3.DOD';
    if (label.includes('bible verse') || elementContent.includes('verse')) return 'page1.section3.bibleVerse';
    if (label.includes('bible reference') || elementContent.includes('reference')) return 'page1.section3.bibleVerseReference';
    if (label.includes('final message') || elementContent.includes('[final message') || elementContent.includes('quote')) return 'page1.section1.finalMessage';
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
  
  return `page1.section1.customText.${element.id}`;
};

/**
 * Gets content value from path
 */
const getContentFromPath = (contentPath: string, content: TrifoldContent): any => {
  const pathParts = contentPath.split('.');
  let value: any = content;
  
  for (const part of pathParts) {
    if (value && typeof value === 'object' && part in value) {
      value = value[part];
    } else {
      return null;
    }
  }
  
  return value;
};

/**
 * Maps element labels/content to actual content data
 */
const mapElementToContent = (element: TemplateElement, content: TrifoldContent, panelKey: string): string => {
  const contentPath = mapElementToContentPath(element, panelKey);
  const originalContent = element.content || '';
  
  if (contentPath) {
    const value = getContentFromPath(contentPath, content);
    
    if (value !== null && value !== undefined && value !== '') {
      // Handle arrays (like eventList)
      if (Array.isArray(value)) {
        const result = value.map((item: any) => {
          if (typeof item === 'object' && item.label && item.description) {
            return `${item.label}: ${item.description}`;
          }
          return String(item);
        }).join('\n');
        if (result) {
          console.log('🟢 [RENDERER] Mapped array content:', contentPath, '->', result);
          return result;
        }
      }
      
      const stringValue = String(value).trim();
      if (stringValue) {
        // If original content contains placeholders like "Service Date: [Date]", replace them
        if (originalContent && originalContent.includes('[') && originalContent.includes(']')) {
          // Replace placeholder patterns in the original content with actual value
          let formattedContent = originalContent;
          
          // For elements with multiple placeholders (like "Service Date: [Date]\nTime: [Time]\nLocation: [Location]")
          // we need to get values from different paths
          if (originalContent.includes('[Date]') && originalContent.includes('[Time]') && originalContent.includes('[Location]')) {
            // Get all three values from their respective paths
            const dateValue = String(getContentFromPath('page1.section2.date', content) || '').trim();
            const serviceValue = String(getContentFromPath('page1.section2.service', content) || '').trim();
            const locationValue = String(getContentFromPath('page1.section2.location', content) || '').trim();
            
            // Replace each placeholder with its corresponding value
            formattedContent = formattedContent.replace(/\[Date\]/gi, dateValue || '');
            formattedContent = formattedContent.replace(/\[Time\]/gi, serviceValue || '');
            formattedContent = formattedContent.replace(/\[Location\]/gi, locationValue || '');
          } else {
            // Single placeholder replacement based on contentPath
            if (contentPath.includes('date') && !contentPath.includes('DOB') && !contentPath.includes('DOD')) {
              formattedContent = formattedContent.replace(/\[Date\]/gi, stringValue);
            }
            if (contentPath.includes('service') || contentPath.includes('visitation')) {
              formattedContent = formattedContent.replace(/\[Time\]/gi, stringValue);
            }
            if (contentPath.includes('location')) {
              formattedContent = formattedContent.replace(/\[Location\]/gi, stringValue);
            }
            if (contentPath.includes('name') && !contentPath.includes('LocationName')) {
              formattedContent = formattedContent.replace(/\[Full Name\]/gi, stringValue).replace(/\[Name\]/gi, stringValue);
            }
            if (contentPath.includes('DOB')) {
              formattedContent = formattedContent.replace(/\[Date of Birth\]/gi, stringValue).replace(/\[DOB\]/gi, stringValue);
            }
            if (contentPath.includes('DOD')) {
              formattedContent = formattedContent.replace(/\[Date of Passing\]/gi, stringValue).replace(/\[Date of Death\]/gi, stringValue).replace(/\[DOD\]/gi, stringValue);
            }
          }
          
          // Clean up any remaining placeholders and extra spaces
          formattedContent = formattedContent.replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
          
          // Remove trailing colons and clean up
          formattedContent = formattedContent.replace(/:\s*$/, '').trim();
          
          if (formattedContent && formattedContent !== originalContent) {
            console.log('🟢 [RENDERER] Formatted content:', contentPath, originalContent, '->', formattedContent);
            return formattedContent;
          }
        }
        
        // If original content doesn't have placeholders or replacement didn't work, return the actual value
        console.log('🟢 [RENDERER] Mapped content:', contentPath, '->', stringValue);
        return stringValue;
      }
    } else {
      console.log('🟡 [RENDERER] No value found for path:', contentPath, 'element:', element.label);
    }
  } else {
    console.log('🟡 [RENDERER] No contentPath found for element:', element.label, 'panel:', panelKey);
  }
  
  // Return original content if no match, but filter out placeholder patterns
  // If content looks like a placeholder (e.g., "[Full Name]", "[Date]", etc.), return empty string
  if (originalContent.match(/^\[.*\]$/)) {
    return '';
  }
  // Also filter out common placeholder patterns
  if (originalContent.match(/\[.*\]/)) {
    return '';
  }
  // If original content exists and doesn't look like a placeholder, use it
  if (originalContent && originalContent.trim()) {
    console.log('🟢 [RENDERER] Using original content:', originalContent);
    return originalContent;
  }
  return '';
};

/**
 * Maps element to image path
 */
const mapElementToImagePath = (element: TemplateElement, panelKey: string): string | null => {
  // First, try to use contentPath if available
  if (element.contentPath) {
    return element.contentPath;
  }
  
  // Fallback to label-based mapping
  const label = element.label?.toLowerCase() || '';
  
  if (panelKey === 'frontCover') {
    if (label.includes('image') || label.includes('photo') || label.includes('picture')) {
      return 'page1.section3.bgImg';
    }
  }
  
  if (panelKey === 'obituary') {
    if (label.includes('image 1') || label.includes('photo 1') || label.includes('first image')) {
      return 'page2.section1.bgImg1';
    }
    if (label.includes('image 2') || label.includes('photo 2') || label.includes('second image')) {
      return 'page2.section1.bgImg2';
    }
    if (label.includes('image') || label.includes('photo')) {
      return 'page2.section1.bgImg1';
    }
  }
  
  if (panelKey === 'familyAcknowledgments') {
    if (label.includes('image') || label.includes('photo')) {
      return 'page2.section2.bgImg';
    }
  }
  
  return `page1.section1.customImages.${element.id}`;
};

/**
 * Maps element to image URL from content
 */
const mapElementToImageUrl = (element: TemplateElement, content: TrifoldContent, panelKey: string): string | null => {
  const imagePath = mapElementToImagePath(element, panelKey);
  
  if (imagePath) {
    const value = getContentFromPath(imagePath, content);
    if (value && typeof value === 'string' && value.trim()) {
      return value;
    }
  }
  
  // 2. If no saved data, check if element has fixed content (like a graphic)
  if (element.content && (element.content.startsWith('/') || element.content.startsWith('http') || element.content.startsWith('data:'))) {
    return element.content;
  }
  
  return null;
};

/**
 * Renders a single element
 */
const renderElement = (
  element: TemplateElement,
  content: TrifoldContent,
  panelKey: string,
  template: CustomTemplateData
): React.ReactNode => {
  // Safety check for element.styles
  const elementStyles = element.styles || {};
  
  const elementStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${element.position.x}px`,
    top: `${element.position.y}px`,
    width: `${element.position.width}px`,
    height: `${element.position.height}px`,
    opacity: elementStyles.opacity ?? 1,
    transform: elementStyles.transform,
    zIndex: elementStyles.transform ? 20 : 10,
  };

    if (element.type === 'text') {
    const textContent = mapElementToContent(element, content, panelKey);
    
    // Check if it has decorative styles that should be shown even if text is empty
    const hasDecorativeStyles = !!(elementStyles.backgroundColor && elementStyles.backgroundColor !== 'transparent') || 
                               !!(elementStyles.border && elementStyles.border !== 'none');

    // Don't render if content is empty or just placeholder AND no decorative styles
    if ((!textContent || textContent.trim() === '') && !hasDecorativeStyles) {
      return null;
    }
    
    return (
      <div
        key={element.id}
        style={elementStyle}
      >
        <div
          style={{
            fontSize: elementStyles.fontSize,
            fontFamily: elementStyles.fontFamily || template.fonts.body,
            fontWeight: elementStyles.fontWeight,
            fontStyle: elementStyles.fontStyle,
            letterSpacing: elementStyles.letterSpacing,
            lineHeight: elementStyles.lineHeight,
            color: elementStyles.color || template.colorScheme.text,
            textAlign: elementStyles.textAlign,
            padding: elementStyles.padding,
            backgroundColor: elementStyles.backgroundColor,
            borderRadius: elementStyles.borderRadius,
            border: elementStyles.border,
            boxShadow: elementStyles.boxShadow,
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            whiteSpace: 'pre-wrap',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {textContent}
        </div>
      </div>
    );
  }

  if (element.type === 'image') {
    const imageUrl = mapElementToImageUrl(element, content, panelKey);
    return (
      <div
        key={element.id}
        style={elementStyle}
      >
        {imageUrl ? (
          <div
            className="w-full h-full relative"
            style={{
              borderRadius: elementStyles.borderRadius,
              border: elementStyles.border,
              backgroundColor: elementStyles.backgroundColor,
              overflow: 'hidden',
            }}
          >
            <Image
              src={imageUrl}
              alt={element.label || 'Image'}
              fill
              className={element.content && (element.content.startsWith('/') || element.content.startsWith('http')) ? "object-contain" : "object-cover"}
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
          </div>
        ) : (
          <div
            className="w-full h-full bg-gray-100 border-2 border-dashed border-gray-300 rounded flex items-center justify-center"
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
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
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
 * Renders a panel
 */
const renderPanel = (
  panelKey: keyof CustomTemplateData['panels'],
  panelData: CustomTemplateData['panels'][typeof panelKey],
  template: CustomTemplateData,
  content: TrifoldContent,
  panelTitle: string
): React.ReactNode => {
  // Normalize panel data structure - handle different possible structures
  const normalizedPanel: any = panelData || { id: panelKey, name: panelKey, elements: [] };
  
  // Get elements - try multiple possible paths
  let elements: TemplateElement[] = [];
  if (normalizedPanel.elements && Array.isArray(normalizedPanel.elements)) {
    elements = normalizedPanel.elements;
  } else if ((normalizedPanel as any).panelData?.elements && Array.isArray((normalizedPanel as any).panelData.elements)) {
    elements = (normalizedPanel as any).panelData.elements;
  }
  
  const panelStyle: React.CSSProperties = {
    borderRight: normalizedPanel.styles?.border || (panelKey !== 'frontCover' && panelKey !== 'poemScripture' ? '1px solid rgba(0,0,0,0.1)' : 'none'),
    padding: normalizedPanel.styles?.padding || '24px',
    position: 'relative',
    height: '100%',
    overflow: 'visible', // Changed from 'hidden' to 'visible'
  };

  if (normalizedPanel.styles?.background) {
    panelStyle.background = normalizedPanel.styles.background;
  } else if (normalizedPanel.styles?.backgroundColor && normalizedPanel.styles.backgroundColor !== 'transparent') {
    panelStyle.backgroundColor = normalizedPanel.styles.backgroundColor;
  } else {
    panelStyle.backgroundColor = template.colorScheme.background || '#ffffff';
  }

  return (
    <div
      key={panelKey}
      style={panelStyle}
    >
      <div className="absolute inset-0" style={{ padding: normalizedPanel.styles?.padding || '24px', overflow: 'visible' }}>
        {elements && elements.length > 0 ? (
          elements.map((element) => {
            if (!element || !element.id) {
              console.warn('⚠️ [RENDERER] Invalid element in panel:', panelKey, element);
              return null;
            }
            console.log('🟢 [RENDERER] Rendering element:', {
              id: element.id,
              label: element.label,
              type: element.type,
              contentPath: element.contentPath,
              content: element.content,
              panel: panelKey
            });
            return renderElement(element, content, panelKey, template);
          })
        ) : null}
      </div>
    </div>
  );
};

/**
 * Custom Template Renderer
 * Renders custom templates exactly as created in admin, without conversion
 */
const CustomTemplateRenderer: React.FC<CustomTemplateRendererProps> = ({
  template,
  content,
  showPage = 'both',
  backgroundColor,
}) => {
  // Debug logging
  console.log('🟢 [CUSTOM_RENDERER] Rendering template:', template.name);
  console.log('🟢 [CUSTOM_RENDERER] Content received:', JSON.stringify(content, null, 2));
  console.log('🟢 [CUSTOM_RENDERER] Template panels:', Object.keys(template.panels));
  
  // Apply background color override if provided
  const finalColorScheme = backgroundColor
    ? {
        ...template.colorScheme,
        background: backgroundColor,
      }
    : template.colorScheme;

  // Determine which panels to show
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  // Panel dimensions (standard trifold size)
  const panelWidth = 366;
  const panelHeight = 850;

  return (
    <div className="w-full relative" style={{ backgroundColor: finalColorScheme.background }}>
      {/* Page 1: Outside panels (backCover, orderOfService, frontCover) */}
      {showOutside && (
        <div className="flex mx-auto" style={{ width: `${panelWidth * 3}px`, height: `${panelHeight}px`, minWidth: `${panelWidth * 3}px` }}>
          {renderPanel('backCover', template.panels.backCover, { ...template, colorScheme: finalColorScheme }, content, 'Back Cover')}
          {renderPanel('orderOfService', template.panels.orderOfService, { ...template, colorScheme: finalColorScheme }, content, 'Order of Service')}
          {renderPanel('frontCover', template.panels.frontCover, { ...template, colorScheme: finalColorScheme }, content, 'Front Cover')}
        </div>
      )}

      {/* Page 2: Inside panels (obituary, familyAcknowledgments, poemScripture) */}
      {showInside && (
        <div className="flex mx-auto" style={{ width: `${panelWidth * 3}px`, height: `${panelHeight}px`, minWidth: `${panelWidth * 3}px` }}>
          {renderPanel('obituary', template.panels.obituary, { ...template, colorScheme: finalColorScheme }, content, 'Obituary')}
          {renderPanel('familyAcknowledgments', template.panels.familyAcknowledgments, { ...template, colorScheme: finalColorScheme }, content, 'Family Acknowledgments')}
          {renderPanel('poemScripture', template.panels.poemScripture, { ...template, colorScheme: finalColorScheme }, content, 'Poem/Scripture')}
        </div>
      )}
    </div>
  );
};

export default CustomTemplateRenderer;

