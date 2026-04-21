'use client';

import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import { CustomTemplateData, TemplateElement } from '@/app/components/admin/TemplateBuilder/types';
import { GRAPHIC_ASSETS } from '@/app/components/obituary/assets/GraphicAssets';
import { BrandingWatermark } from '@/app/components/shared/Watermark';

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
  imageFrame?: 'square' | 'rectangle' | 'oval' | 'circle';
  formatting?: {
    [fieldPath: string]: {
      fontFamily?: string;
      fontSize?: string;
      fontColor?: string;
      backgroundColor?: string;
      borderRadius?: string;
      border?: string;
      padding?: string;
      opacity?: number;
      lineHeight?: string;
      letterSpacing?: string;
    };
  };
  readOnly?: boolean;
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

  return null;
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
      // Handle arrays (like eventList) - show only event name (label) for trifold Order of Service consistency
      if (Array.isArray(value)) {
        const result = value.map((item: any) => {
          if (typeof item === 'object' && item.label != null) {
            return String(item.label);
          }
          return String(item);
        }).join('\n');
        if (result) {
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
            return formattedContent;
          }
        }

        // If original content doesn't have placeholders or replacement didn't work, return the actual value
        return stringValue;
      }
    }
  }

  // Return original content if no match, but filter out placeholder patterns
  // Only strip if the entire content is a placeholder like "[Full Name]" or "[Date of Birth]"
  if (/^\[[\w\s]+\]$/.test(originalContent.trim())) {
    return '';
  }
  // If original content exists and doesn't look like a placeholder, use it
  if (originalContent && originalContent.trim()) {
    return originalContent;
  }
  return '';
};

/**
 * Resolves a graphic key or name to a full asset URL.
 * When user adds a graphic, content may be stored as a key (e.g. "flower-bg") or name (e.g. "Flower")
 * instead of full URL; preview must resolve these so graphics display.
 */
const resolveGraphicUrl = (content: string | undefined): string | null => {
  if (!content || typeof content !== 'string' || !content.trim()) return null;
  const trimmed = content.trim();
  // Already a URL
  if (trimmed.startsWith('/') || trimmed.startsWith('http') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  // Match by path (e.g. "flower-bg" -> "/img/flower-bg.png")
  const byPath = GRAPHIC_ASSETS.find(
    (a) => a.path === trimmed || a.path.endsWith(trimmed) || a.path.includes(trimmed)
  );
  if (byPath) return byPath.path;
  // Match by name (case-insensitive)
  const key = trimmed.toLowerCase();
  const byName = GRAPHIC_ASSETS.find(
    (a) => a.name.toLowerCase() === key || a.name.toLowerCase().replace(/\s+/g, '-') === key
  );
  if (byName) return byName.path;
  // Try filename without extension (e.g. "flower-bg" matches path "/img/flower-bg.png")
  const withoutExt = trimmed.replace(/\.(png|svg|jpg|jpeg|gif|webp)$/i, '');
  const byBasename = GRAPHIC_ASSETS.find((a) => {
    const base = a.path.replace(/^.*\//, '').replace(/\.(png|svg|jpg|jpeg|gif|webp)$/i, '');
    return base === withoutExt || base === trimmed;
  });
  if (byBasename) return byBasename.path;
  return null;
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

  return null;
};

/**
 * Maps element to image URL from content
 */
const mapElementToImageUrl = (element: TemplateElement, content: TrifoldContent, panelKey: string): string | null => {
  // If element.content is a URL, it's a static graphic or user image URL
  if (element.content && (element.content.startsWith('/') || element.content.startsWith('http') || element.content.startsWith('data:'))) {
    return element.content;
  }

  const imagePath = mapElementToImagePath(element, panelKey);

  if (imagePath) {
    const value = getContentFromPath(imagePath, content);
    if (value && typeof value === 'string' && value.trim()) {
      return value;
    }
  }

  // User-added graphics may store content as a key (e.g. "flower-bg") or name (e.g. "Flower") from the library
  if (element.content && (element.type === 'graphic' || element.type === 'image')) {
    const resolved = resolveGraphicUrl(element.content);
    if (resolved) return resolved;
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
  template: CustomTemplateData,
  formatting?: any,
  imageFrame?: string
): React.ReactNode => {
  // Filter out deleted elements
  if ((element as any)._deleted === true) {
    return null;
  }

  // Get field path for formatting lookup
  const fieldPath = mapElementToContentPath(element, panelKey) || `custom.${panelKey}.${element.id}`;
  const fieldFormatting = formatting?.[fieldPath] || {};

  // Safety check for element.styles
  const elementStyles = element.styles || {};

  const elementStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${element.position.x}px`,
    top: `${element.position.y}px`,
    width: `${element.position.width}px`,
    height: `${element.position.height}px`,
    opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
    transform: elementStyles.transform,
    zIndex: elementStyles.transform ? 20 : 10,
  };

  if (element.type === 'text') {
    const textContent = mapElementToContent(element, content, panelKey);

    // Don't render if content is empty or just placeholder
    if (!textContent || textContent.trim() === '') {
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
            letterSpacing: fieldFormatting.letterSpacing || elementStyles.letterSpacing,
            lineHeight: fieldFormatting.lineHeight || elementStyles.lineHeight,
            color: fieldFormatting.fontColor || elementStyles.color || template.colorScheme.text,
            textAlign: elementStyles.textAlign,
            padding: fieldFormatting.padding || elementStyles.padding,
            backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor,
            borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
            border: fieldFormatting.border || elementStyles.border,
            boxShadow: elementStyles.boxShadow,
            width: '100%',
            height: '100%',
            wordBreak: 'break-word',
            overflowWrap: 'break-word',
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
              borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
              border: fieldFormatting.border || elementStyles.border,
              backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor,
              opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
              padding: fieldFormatting.padding || elementStyles.padding,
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
              borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
              border: fieldFormatting.border || elementStyles.border || '2px dashed #D1D5DB',
              backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor || '#F3F4F6',
              opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
              padding: fieldFormatting.padding || elementStyles.padding,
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

  if (element.type === 'graphic') {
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
              borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
              border: fieldFormatting.border || elementStyles.border,
              backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor || 'transparent',
              opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
              padding: fieldFormatting.padding || elementStyles.padding,
              overflow: 'hidden',
            }}
          >
            <Image
              src={imageUrl}
              alt={element.label || 'Graphic'}
              fill
              className="object-contain"
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (element.type === 'shape') {
    return (
      <div
        key={element.id}
        style={{
          ...elementStyle,
          backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor,
          borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
          border: fieldFormatting.border || elementStyles.border,
          opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
          padding: fieldFormatting.padding || elementStyles.padding,
          clipPath: elementStyles.clipPath,
          boxShadow: elementStyles.boxShadow,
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
    );
  }

  if (element.type === 'divider') {
    return (
      <div
        key={element.id}
        style={{
          ...elementStyle,
          height: '2px',
          backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor || template.colorScheme.accent || '#E5E7EB',
          borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
          opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
          padding: fieldFormatting.padding || elementStyles.padding,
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
  panelTitle: string,
  formatting?: any,
  imageFrame?: string
): React.ReactNode => {
  // Normalize panel data structure - handle different possible structures
  const normalizedPanel = (panelData || {}) as any;

  // Get elements - try multiple possible paths
  let elements: TemplateElement[] = [];
  if (normalizedPanel.elements && Array.isArray(normalizedPanel.elements)) {
    elements = normalizedPanel.elements;
  } else if ((normalizedPanel as any).panelData?.elements && Array.isArray((normalizedPanel as any).panelData.elements)) {
    elements = (normalizedPanel as any).panelData.elements;
  }

  const panelStyle: React.CSSProperties = {
    borderRight: normalizedPanel.styles?.border || (panelKey !== 'frontCover' && panelKey !== 'poemScripture' ? '1px solid rgba(0,0,0,0.1)' : 'none'),
    // padding: normalizedPanel.styles?.padding || '24px', // Removed to prevent double padding
    position: 'relative',
    height: '100%',
    overflow: 'visible',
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
          elements
            .filter((element) => !(element as any)._deleted) // Filter out deleted elements
            .map((element) => {
              if (!element || !element.id) {
                console.warn('⚠️ [RENDERER] Invalid element in panel:', panelKey, element);
                return null;
              }
              return renderElement(element, content, panelKey, template, formatting, imageFrame);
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
  imageFrame,
  formatting,
}) => {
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

  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const totalWidth = panelWidth * 3;
        setScale(Math.min(containerWidth / totalWidth, 1));
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div ref={containerRef} className="w-full relative overflow-visible" style={{ backgroundColor: finalColorScheme.background }}>
      <div className="mx-auto overflow-visible" style={{
        width: `${panelWidth * 3 * scale}px`,
        height: `${panelHeight * scale * (showOutside && showInside ? 2.1 : 1.1)}px`,
        transition: 'all 0.3s ease'
      }}>
        {/* Page 1: Outside panels (backCover, orderOfService, frontCover) */}
        {showOutside && (
          <div className="mb-10" style={{
            width: `${panelWidth * 3}px`,
            height: `${panelHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            display: 'flex'
          }}>
            {renderPanel('backCover', template.panels.backCover, { ...template, colorScheme: finalColorScheme }, content, 'Back Cover', formatting, imageFrame)}
            {renderPanel('orderOfService', template.panels.orderOfService, { ...template, colorScheme: finalColorScheme }, content, 'Order of Service', formatting, imageFrame)}
            {renderPanel('frontCover', template.panels.frontCover, { ...template, colorScheme: finalColorScheme }, content, 'Front Cover', formatting, imageFrame)}
            <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" />
          </div>
        )}

        {/* Page 2: Inside panels (obituary, familyAcknowledgments, poemScripture) */}
        {showInside && (
          <div style={{
            width: `${panelWidth * 3}px`,
            height: `${panelHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            display: 'flex'
          }}>
            {renderPanel('obituary', template.panels.obituary, { ...template, colorScheme: finalColorScheme }, content, 'Obituary', formatting, imageFrame)}
            {renderPanel('familyAcknowledgments', template.panels.familyAcknowledgments, { ...template, colorScheme: finalColorScheme }, content, 'Family Acknowledgments', formatting, imageFrame)}
            {renderPanel('poemScripture', template.panels.poemScripture, { ...template, colorScheme: finalColorScheme }, content, 'Poem/Scripture', formatting, imageFrame)}
            <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" />
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomTemplateRenderer;

