'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { CustomTemplateData, TemplateElement, PanelConfig } from '@/app/components/admin/TemplateBuilder/types';
import { getSectionFieldOrder } from '@/app/utils/trifoldFieldOrder';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, useDraggable } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import { Trash2 } from 'lucide-react';
import { CSS } from '@dnd-kit/utilities';
import { TrifoldGlobalStyles } from './TrifoldTemplateRenderer';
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

/**
 * A specialized component to handle contentEditable without cursor jumping
 */
const EditableTextField = ({
  value,
  onChange,
  onFocus,
  onBlur,
  style,
  className,
  readOnly,
  suppressContentEditableWarning = true,
  placeholder
}: {
  value: string;
  onChange: (val: string) => void;
  onFocus?: () => void;
  onBlur?: (val: string) => void;
  style?: React.CSSProperties;
  className?: string;
  readOnly?: boolean;
  suppressContentEditableWarning?: boolean;
  placeholder?: string;
}) => {
  const contentRef = React.useRef<HTMLDivElement>(null);

  // Update the DOM only if the prop value is different from the current DOM content
  // This is the key to preventing cursor jumps
  React.useEffect(() => {
    if (contentRef.current && value !== contentRef.current.textContent) {
      contentRef.current.textContent = value;
    }
  }, [value]);

  return (
    <div
      ref={contentRef}
      contentEditable={!readOnly}
      suppressContentEditableWarning={suppressContentEditableWarning}
      onInput={(e) => {
        const newValue = e.currentTarget.textContent || '';
        onChange(newValue);
      }}
      onBlur={(e) => {
        const text = e.currentTarget.textContent || '';
        onBlur?.(text);
      }}
      onFocus={onFocus}
      style={{
        ...style,
        position: 'relative',
        minHeight: style?.minHeight || '1em',
        overflowWrap: 'break-word',
        wordBreak: 'break-word',
        maxWidth: '100%',
      }}
      className={`${className} ${!value ? 'before:content-[attr(data-placeholder)] before:absolute before:text-gray-400 before:pointer-events-none' : ''}`}
      data-placeholder={placeholder}
    />
  );
};

interface EditableCustomTemplateProps {
  template: CustomTemplateData;
  content: TrifoldContent;
  /** Global frame shape for photos only (graphics/static elements are not affected) */
  imageFrame?: 'square' | 'rectangle' | 'oval' | 'circle';
  onContentChange?: (path: string, value: string | any) => void;
  onFormattingChange?: (path: string, formatting: {
    fontFamily?: string;
    fontSize?: string;
    fontColor?: string;
    backgroundColor?: string;
    borderRadius?: string;
    border?: string;
    padding?: string;
    opacity?: number;
    lineHeight?: string;
    letterSpacing?: string
  }) => void;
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
  activeField?: string | null;
  sensors?: any;
  onDragEnd?: (event: DragEndEvent, panelKey: string) => void;
  onMoveElement?: (panelKey: string, elementId: string, x: number, y: number) => void;
  onResizeElement?: (panelKey: string, elementId: string, width: number, height: number, x?: number, y?: number) => void;
  onDeleteElement?: (panelKey: string, elementId: string) => void;
}

type ImageFrameType = 'square' | 'rectangle' | 'oval' | 'circle';

function getFrameClipStyle(frame: ImageFrameType | undefined): React.CSSProperties {
  switch (frame) {
    case 'square':
      return { borderRadius: 0, clipPath: 'none' };
    case 'rectangle':
      return { borderRadius: '8px', clipPath: 'none' };
    case 'oval':
      return { borderRadius: '50%', clipPath: 'none' };
    case 'circle':
      // Clip to a centered circle so it works even when width != height
      return {
        borderRadius: '50%',
        clipPath: 'circle(50% at 50% 50%)',
        WebkitClipPath: 'circle(50% at 50% 50%)',
      };
    default:
      return { borderRadius: '8px', clipPath: 'none' };
  }
}

// Panel dimensions (standard trifold size)
const PANEL_WIDTH = 366;
const PANEL_HEIGHT = 850;

/**
 * Maps element to content path for editing
 */
const mapElementToContentPath = (element: TemplateElement, panelKey: string): string | null => {
  // 1. Prioritize explicitly assigned contentPath from admin builder
  if (element.contentPath) {
    return element.contentPath;
  }

  const label = element.label?.toLowerCase() || '';
  const elementContent = element.content?.toLowerCase() || '';

  // Skip heuristic mapping for elements that look like static titles/headers
  const isStaticLabel = label.includes('title') || label.includes('header') || label.includes('heading') || label.includes('label');

  if (panelKey === 'backCover') {
    if (label.includes('interment title') || label.includes('final resting title')) return 'page1.section1.intermentTitle';
    if (!isStaticLabel && (label.includes('interment location') || label.includes('resting place') || (label === 'location' && elementContent.includes('location')))) return 'page1.section1.intermentLocationName';
    if (label.includes('address')) return 'page1.section1.intermentAddress';
    if (label.includes('reception')) return 'page1.section1.receptionDetails';
    if (label.includes('final message') || (label.includes('message') && !label.includes('title'))) return 'page1.section1.finalMessage';
  }

  if (panelKey === 'orderOfService') {
    if (label.includes('heading') && (label.includes('order') || label.includes('service'))) return 'page1.section2.heading';
    if (!isStaticLabel && label === 'date') return 'page1.section2.date';
    if (!isStaticLabel && (label.includes('visitation team') || label === 'visitation')) return 'page1.section2.visitation';
    if (!isStaticLabel && (label === 'service' || label === 'service details')) return 'page1.section2.service';
    if (!isStaticLabel && (label.includes('service location') || (label === 'location' && panelKey === 'orderOfService'))) return 'page1.section2.location';
    if (label.includes('survived') || label.includes('surviving')) return 'page1.section2.survivedBy';
    if (label.includes('preceded')) return 'page1.section2.precededBy';
    if (label.includes('acknowledgment') || label.includes('acknowledgement')) return 'page1.section2.acknowledgement';
  }

  if (panelKey === 'frontCover') {
    if (!isStaticLabel && (label === 'name' || label === 'full name' || elementContent === '[full name]')) return 'page1.section3.name';
    if (!isStaticLabel && (label.includes('birth') || label.includes('born') || elementContent.includes('[date of birth]'))) return 'page1.section3.DOB';
    if (!isStaticLabel && (label.includes('passing') || label.includes('death') || label.includes('died') || elementContent.includes('[date of passing]'))) return 'page1.section3.DOD';
    if (label.includes('bible verse') || elementContent.includes('verse')) return 'page1.section3.bibleVerse';
    if (label.includes('bible reference') || elementContent.includes('reference')) return 'page1.section3.bibleVerseReference';
  }

  if (panelKey === 'obituary') {
    if (!isStaticLabel && (label === 'obituary heading' || (label === 'heading' && panelKey === 'obituary'))) return 'page2.section1.heading';
    if (label.includes('obituary text') || label.includes('obituary description') || (label === 'description' && panelKey === 'obituary')) return 'page2.section1.description';
  }

  if (panelKey === 'familyAcknowledgments') {
    if (!isStaticLabel && (label.includes('acknowledgment heading') || (label === 'heading' && panelKey === 'familyAcknowledgments'))) return 'page2.section2.heading';
    if (label.includes('acknowledgment text') || (label === 'description' && panelKey === 'familyAcknowledgments')) return 'page2.section2.description';
  }

  if (panelKey === 'poemScripture') {
    if (!isStaticLabel && (label.includes('poem title') || (label === 'title' && panelKey === 'poemScripture'))) return 'page2.section3.title';
    if (label.includes('poem content') || label.includes('scripture content')) return 'page2.section3.content';
    if (label.includes('author')) return 'page2.section3.author';
  }

  // Fallback: use element ID under a verified section to ensure persistence
  // We use page1.section1 as it is a common stable path in the obituary content structure
  return `page1.section1.customText.${element.id}`;
};

/**
 * Maps element to image path for editing
 */
const mapElementToImagePath = (element: TemplateElement, panelKey: string): string | null => {
  // 1. Prioritize explicitly assigned contentPath from admin builder
  if (element.contentPath) {
    return element.contentPath;
  }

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

  // Fallback: use element ID under a verified section to ensure persistence
  return `page1.section1.customImages.${element.id}`;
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

  return value !== undefined && value !== null ? String(value) : '';
};

/**
 * Resolves a graphic key or name to full asset URL (same logic as CustomTemplateRenderer)
 */
const resolveGraphicUrl = (content: string | undefined): string | null => {
  if (!content || typeof content !== 'string' || !content.trim()) return null;
  const trimmed = content.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('http') || trimmed.startsWith('data:')) return trimmed;
  const byPath = GRAPHIC_ASSETS.find((a) => a.path === trimmed || a.path.endsWith(trimmed) || a.path.includes(trimmed));
  if (byPath) return byPath.path;
  const key = trimmed.toLowerCase();
  const byName = GRAPHIC_ASSETS.find((a) => a.name.toLowerCase() === key || a.name.toLowerCase().replace(/\s+/g, '-') === key);
  if (byName) return byName.path;
  const withoutExt = trimmed.replace(/\.(png|svg|jpg|jpeg|gif|webp)$/i, '');
  const byBasename = GRAPHIC_ASSETS.find((a) => {
    const base = a.path.replace(/^.*\//, '').replace(/\.(png|svg|jpg|jpeg|gif|webp)$/i, '');
    return base === withoutExt || base === trimmed;
  });
  return byBasename ? byBasename.path : null;
};

/**
 * Gets image URL for element
 */
const getElementImageUrl = (element: TemplateElement, content: TrifoldContent, panelKey: string): string | null => {
  const imagePath = mapElementToImagePath(element, panelKey);

  if (imagePath) {
    const pathParts = imagePath.split('.');
    let value: any = content;
    for (const part of pathParts) {
      value = value?.[part];
      if (value === undefined) break;
    }

    if (value !== undefined && value !== null) return value;
  }

  // 2. If no saved data, check if element has fixed content (like a graphic)
  if (element.content && (element.content.startsWith('/') || element.content.startsWith('http') || element.content.startsWith('data:'))) {
    return element.content;
  }

  // 3. User-added graphics may store content as key (e.g. "flower-bg") or name (e.g. "Flower")
  if (element.content && (element.type === 'graphic' || element.type === 'image')) {
    const resolved = resolveGraphicUrl(element.content);
    if (resolved) return resolved;
  }

  return null;
};

/**
 * Sortable Element Component
 */
/**
 * Draggable Element Component
 */
const DraggableElement = ({
  element,
  content,
  panelKey,
  template,
  props
}: {
  element: TemplateElement;
  content: TrifoldContent;
  panelKey: string;
  template: CustomTemplateData;
  props: EditableCustomTemplateProps;
}) => {
  // Refs to track active resize listeners for cleanup on unmount
  const resizeMoveRef = useRef<((e: PointerEvent) => void) | null>(null);
  const resizeUpRef = useRef<(() => void) | null>(null);

  // Cleanup resize listeners on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (resizeMoveRef.current) {
        window.removeEventListener('pointermove', resizeMoveRef.current);
      }
      if (resizeUpRef.current) {
        window.removeEventListener('pointerup', resizeUpRef.current);
      }
    };
  }, []);

  const contentPath = mapElementToContentPath(element, panelKey);
  const imagePath = mapElementToImagePath(element, panelKey);
  const fieldPath = contentPath || imagePath || `element.${element.id}`;
  const isEditing = props.activeField === fieldPath;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: element.id,
    disabled: props.readOnly || isEditing,
    data: {
      panelKey,
      elementId: element.id,
      position: element.position
    }
  });

  const dndStyle: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    zIndex: isDragging ? 2000 : isEditing ? 100 : ((element.styles as any)?.zIndex || 10),
    cursor: props.readOnly ? 'default' : isEditing ? 'text' : isDragging ? 'grabbing' : 'grab',
    position: 'absolute',
    left: `${element.position?.x || 0}px`,
    top: `${element.position?.y || 0}px`,
    width: `${element.position?.width || 100}px`,
    height: `${element.position?.height || 40}px`,
    touchAction: 'none',
    transition: 'none'
  };

  return (
    <div
      ref={setNodeRef}
      style={dndStyle}
      {...attributes}
      {...listeners}
      className={`group ${!isEditing && !props.readOnly ? 'hover:ring-2 hover:ring-blue-400/50 hover:ring-offset-1 rounded-sm' : ''} ${isDragging ? 'opacity-70 ring-2 ring-blue-500 shadow-2xl' : ''}`}
    >
      <EditableImageElement
        element={element}
        content={content}
        panelKey={panelKey}
        template={template}
        props={props}
        elementStyle={{ width: '100%', height: '100%' }}
        fieldPath={fieldPath}
        imagePath={mapElementToImagePath(element, panelKey)}
        isFocused={isEditing}
      />

      {/* Resize Handles - Only when editing/focused */}
      {!props.readOnly && isEditing && (
        <>
          {['nw', 'ne', 'sw', 'se'].map((handle) => (
            <div
              key={handle}
              className={`absolute w-3 h-3 bg-white border-2 border-[#4F46E5] rounded-full z-[2001] transition-transform hover:scale-125
                ${handle === 'nw' ? '-top-1.5 -left-1.5 cursor-nwse-resize' : ''}
                ${handle === 'ne' ? '-top-1.5 -right-1.5 cursor-nesw-resize' : ''}
                ${handle === 'sw' ? '-bottom-1.5 -left-1.5 cursor-nesw-resize' : ''}
                ${handle === 'se' ? '-bottom-1.5 -right-1.5 cursor-nwse-resize' : ''}
              `}
              onPointerDown={(e) => {
                e.stopPropagation(); // Prevent drag start
                e.preventDefault();

                const startX = e.clientX;
                const startY = e.clientY;
                const startWidth = element.position?.width || 100;
                const startHeight = element.position?.height || 40;
                const startLeft = element.position?.x || 0;
                const startTop = element.position?.y || 0;

                // Calculate scale to handle zoom
                const target = e.currentTarget as HTMLElement;
                const parentRect = target.parentElement?.getBoundingClientRect();
                // Scale is rendered width / logic width
                const scale = parentRect ? parentRect.width / startWidth : 1;

                // Remove any previously active resize listeners
                if (resizeMoveRef.current) {
                  window.removeEventListener('pointermove', resizeMoveRef.current);
                }
                if (resizeUpRef.current) {
                  window.removeEventListener('pointerup', resizeUpRef.current);
                }

                const handleMouseMove = (moveEvent: PointerEvent) => {
                  moveEvent.preventDefault();
                  const deltaX = (moveEvent.clientX - startX) / scale;
                  const deltaY = (moveEvent.clientY - startY) / scale;

                  let newWidth = startWidth;
                  let newHeight = startHeight;
                  let newX = startLeft;
                  let newY = startTop;

                  // Width & X logic
                  if (handle.includes('e')) {
                    newWidth = Math.max(20, startWidth + deltaX);
                  }
                  if (handle.includes('w')) {
                    const maxDelta = startWidth - 20;
                    const validDelta = Math.min(maxDelta, deltaX);
                    newWidth = startWidth - validDelta;
                    newX = startLeft + validDelta;
                  }

                  // Height & Y logic
                  if (handle.includes('s')) {
                    newHeight = Math.max(20, startHeight + deltaY);
                  }
                  if (handle.includes('n')) {
                    const maxDelta = startHeight - 20;
                    const validDelta = Math.min(maxDelta, deltaY);
                    newHeight = startHeight - validDelta;
                    newY = startTop + validDelta;
                  }

                  // Call resize handler (which now handles x/y updates too)
                  props.onResizeElement?.(panelKey, element.id, newWidth, newHeight, newX, newY);
                };

                const handleMouseUp = () => {
                  window.removeEventListener('pointermove', handleMouseMove);
                  window.removeEventListener('pointerup', handleMouseUp);
                  resizeMoveRef.current = null;
                  resizeUpRef.current = null;
                };

                // Store refs so cleanup can remove them on unmount
                resizeMoveRef.current = handleMouseMove;
                resizeUpRef.current = handleMouseUp;

                window.addEventListener('pointermove', handleMouseMove);
                window.addEventListener('pointerup', handleMouseUp);
              }}
            />
          ))}
        </>
      )}
    </div>
  );
};

/**
 * Editable Image Element Component
 * Extracted to its own component so that React hooks (useState) are called
 * at the top level of a component, satisfying the Rules of Hooks.
 */
const EditableImageElement = ({
  element,
  content,
  panelKey,
  template,
  props,
  elementStyle,
  fieldPath,
  imagePath,
  isFocused,
}: {
  element: TemplateElement;
  content: TrifoldContent;
  panelKey: string;
  template: CustomTemplateData;
  props: EditableCustomTemplateProps;
  elementStyle: React.CSSProperties;
  fieldPath: string;
  imagePath: string | null;
  isFocused: boolean;
}) => {
  const [isDragging, setIsDragging] = React.useState(false);

  const imageUrl = getElementImageUrl(element, content, panelKey);
  const contentPath = mapElementToContentPath(element, panelKey);
  const elementStyles = element.styles || {};
  const elementHeight = element.position?.height || 0;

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
    padding: fieldFormatting.padding || elementStyles.padding || '0',
    backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor || 'transparent',
    borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius || '0',
    border: fieldFormatting.border || elementStyles.border || 'none',
    opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
    boxShadow: elementStyles.boxShadow || 'none',
    width: '100%',
    height: '100%',
    minHeight: elementHeight > 0 ? `${elementHeight}px` : 'auto',
  };

  if (element.type === 'text') {
    const textContent = getElementContent(element, content, panelKey);

    return (
      <div
        key={element.id}
        style={{ ...elementStyle, minWidth: 0, minHeight: 0, overflow: 'hidden' }}
        className="group relative h-full w-full"
        onFocus={() => props.onFieldFocus?.(fieldPath)}
      >
        <EditableTextField
          readOnly={props.readOnly}
          value={textContent}
          placeholder={element.content}
          onChange={(newValue) => {
            if (contentPath && props.onContentChange) {
              props.onContentChange(contentPath, newValue);
            }
          }}
          onBlur={(newValue) => {
            if (contentPath && props.onContentChange) {
              props.onContentChange(contentPath, newValue);
            }
          }}
          onFocus={() => props.onFieldFocus?.(fieldPath)}
          style={{
            ...finalStyles,
            backgroundColor: finalStyles.backgroundColor,
            boxShadow: props.activeField === fieldPath ? '0 0 0 2px #3b82f6, 0 10px 15px -3px rgba(0, 0, 0, 0.1)' : finalStyles.boxShadow,
          }}
          className={`w-full h-full overflow-hidden whitespace-pre-wrap break-words flex flex-col justify-center outline-none transition rounded ${props.activeField === fieldPath ? 'z-50' : ''}`}
        />

        {/* Delete button on hover or focus */}
        {!props.readOnly && props.onDeleteElement && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              props.onDeleteElement?.(panelKey, element.id);
            }}
            className={`absolute -top-10 right-0 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition z-[1001]
              ${isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            `}
            title="Delete this element"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  if (element.type === 'image') {
    // Is this a static graphic from admin?
    // Graphics are identified by having 'content' set to a path and no user-assigned data override
    const isGraphic = !!element.content && (element.content.startsWith('/') || element.content.startsWith('http'));
    const frameStyle = !isGraphic ? getFrameClipStyle(props.imageFrame || 'rectangle') : {};

    const handleDrop = async (e: React.DragEvent) => {
      if (isGraphic) return;
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        // Create a temporary URL for immediate preview and handle upload
        const reader = new FileReader();
        reader.onload = (uploadEvent) => {
          const base64 = uploadEvent.target?.result as string;
          if (imagePath && props.onContentChange) {
            props.onContentChange(imagePath, base64);
          }
        };
        reader.readAsDataURL(file);
      }
    };

    return (
      <div
        key={element.id}
        style={elementStyle}
        className={`group transition h-full w-full ${isGraphic ? '' : 'cursor-pointer'} ${!isGraphic && isDragging ? 'ring-4 ring-blue-400 ring-offset-2 scale-[1.02]' : ''}`}
        onClick={(e) => {
          e.stopPropagation(); // Prevent ensuring parent click
          props.onFieldFocus?.(fieldPath); // Select the field

          if (isGraphic) return;
          // Fix: Ensure clicking an image always opens the gallery even if mapping is loose
          const effectivePath = imagePath || `customImages.${element.id}`;
          if (props.onImageClick) {
            props.onImageClick(effectivePath);
          }
        }}
        onFocus={() => props.onFieldFocus?.(fieldPath)}
        onDragOver={(e) => {
          if (isGraphic) return;
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {imageUrl ? (
          <div
            className="w-full h-full relative group"
            style={{
              border: elementStyles.border || (isGraphic ? 'none' : '2px solid #E5E7EB'),
              backgroundColor: elementStyles.backgroundColor || (isGraphic ? 'transparent' : '#F3F4F6'),
              overflow: 'hidden',
              minHeight: '100%',
              // Apply frame styles for photos, or element styles for graphics
              ...(isGraphic ? {
                borderRadius: elementStyles.borderRadius,
              } : frameStyle),
            }}
          >
            {imageUrl.startsWith('/') || imageUrl.startsWith('http') || imageUrl.startsWith('data:') ? (
              <Image
                src={imageUrl}
                alt={element.label || 'Image'}
                fill
                className={`transition-transform ${isGraphic ? 'object-contain' : 'object-cover group-hover:scale-105'}`}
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
            ) : null}
            {!props.readOnly && !isGraphic && (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex flex-col items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="bg-white/90 p-2 rounded-full shadow-lg mb-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-white text-[10px] font-bold uppercase tracking-wider bg-blue-600/80 px-2 py-0.5 rounded">Click or Drop Image</span>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`w-full h-full border-2 border-dashed rounded flex flex-col items-center justify-center transition ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-white'}`}
            style={{
              border: fieldFormatting.border || elementStyles.border || (isGraphic ? 'none' : '2px dashed #D1D5DB'),
              backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor || (isGraphic ? 'transparent' : '#F3F4F6'),
              opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
              padding: fieldFormatting.padding || elementStyles.padding || '0',
              maskImage: elementStyles.maskImage,
              WebkitMaskImage: elementStyles.WebkitMaskImage,
              maskSize: elementStyles.maskSize,
              WebkitMaskSize: elementStyles.WebkitMaskSize,
              maskRepeat: elementStyles.maskRepeat,
              WebkitMaskRepeat: elementStyles.WebkitMaskRepeat,
              // Apply frame styles for photos, or element styles for graphics
              ...(isGraphic ? {
                borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
              } : {
                ...frameStyle,
                borderRadius: fieldFormatting.borderRadius || frameStyle.borderRadius || '0px'
              }),
            }}
          >
            {!isGraphic && (
              <>
                <div className={`p-3 rounded-full mb-2 ${isDragging ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-500'}`}>
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <span className="text-xs font-medium text-gray-500 group-hover:text-blue-600">
                  {isDragging ? 'Drop Image Here' : 'Click or Drop Image'}
                </span>
              </>
            )}
          </div>
        )}

        {/* Delete button on hover or focus */}
        {!props.readOnly && props.onDeleteElement && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              props.onDeleteElement?.(panelKey, element.id);
            }}
            className={`absolute -top-10 right-0 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition z-[1001]
              ${isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            `}
            title="Delete this element"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  if (element.type === 'shape') {
    return (
      <div
        key={element.id}
        className="group relative h-full w-full"
        onClick={(e) => {
          e.stopPropagation();
          props.onFieldFocus?.(fieldPath);
        }}
      >
        <div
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
          }}
          className={`w-full h-full transition ${isFocused ? 'ring-2 ring-blue-500' : 'hover:ring-1 hover:ring-blue-300'}`}
        />

        {/* Delete button on hover or focus */}
        {!props.readOnly && props.onDeleteElement && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              props.onDeleteElement?.(panelKey, element.id);
            }}
            className={`absolute -top-10 right-0 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition z-[1001]
              ${isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            `}
            title="Delete this element"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  if (element.type === 'divider') {
    return (
      <div
        key={element.id}
        className="group relative h-full w-full flex items-center"
        onClick={(e) => {
          e.stopPropagation();
          props.onFieldFocus?.(fieldPath);
        }}
      >
        <div
          style={{
            ...elementStyle,
            height: '2px',
            backgroundColor: fieldFormatting.backgroundColor || elementStyles.backgroundColor || template.colorScheme.accent || '#E5E7EB',
            borderRadius: fieldFormatting.borderRadius || elementStyles.borderRadius,
            opacity: fieldFormatting.opacity ?? elementStyles.opacity ?? 1,
          }}
          className={`w-full transition ${isFocused ? 'ring-2 ring-blue-500' : 'hover:ring-1 hover:ring-blue-300'}`}
        />

        {/* Delete button on hover or focus */}
        {!props.readOnly && props.onDeleteElement && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              props.onDeleteElement?.(panelKey, element.id);
            }}
            className={`absolute -top-10 right-0 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition z-[1001]
              ${isFocused ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
            `}
            title="Delete this element"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>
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

  // Map panelKey to page/section for fieldOrder
  let page: 'page1' | 'page2';
  let section: 'section1' | 'section2' | 'section3';

  switch (panelKey) {
    case 'backCover': page = 'page1'; section = 'section1'; break;
    case 'orderOfService': page = 'page1'; section = 'section2'; break;
    case 'frontCover': page = 'page1'; section = 'section3'; break;
    case 'obituary': page = 'page2'; section = 'section1'; break;
    case 'familyAcknowledgments': page = 'page2'; section = 'section2'; break;
    case 'poemScripture': page = 'page2'; section = 'section3'; break;
    default: return null;
  }

  const sectionFieldOrder = props.fieldOrder ? getSectionFieldOrder(props.fieldOrder, page, section) : [];

  // Filter out deleted elements first
  const activeElements = elements.filter((el: any) => !el._deleted);

  // Sort elements based on fieldOrder
  const sortedElements = [...activeElements];
  if (sectionFieldOrder && sectionFieldOrder.length > 0) {
    sortedElements.sort((a, b) => {
      const indexA = sectionFieldOrder.indexOf(a.id);
      const indexB = sectionFieldOrder.indexOf(b.id);
      if (indexA === -1 && indexB === -1) return 0;
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });
  }

  // Debug logging
  if (sortedElements.length === 0) {
    console.warn(`⚠️ [RENDERER] Panel "${panelKey}" has no elements:`, {
      panelData,
      hasElements: !!normalizedPanel.elements,
      elementsType: typeof normalizedPanel.elements,
      isArray: Array.isArray(normalizedPanel.elements),
      normalizedPanel
    });
  } else {
  }

  const panelStyle: React.CSSProperties = {
    borderRight: normalizedPanel.styles?.border || (panelKey !== 'frontCover' && panelKey !== 'poemScripture' ? '1px solid rgba(0,0,0,0.1)' : 'none'),
    padding: 0,
    position: 'relative',
    height: '100%',
    overflow: 'hidden',
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
  };

  // Debug logging for styles
  if (normalizedPanel.styles?.background) {
    panelStyle.background = normalizedPanel.styles.background;
  } else if (normalizedPanel.styles?.backgroundColor && normalizedPanel.styles.backgroundColor !== 'transparent') {
    panelStyle.backgroundColor = normalizedPanel.styles.backgroundColor;
  } else {
    panelStyle.backgroundColor = props.backgroundColor || template.colorScheme.background || '#ffffff';
  }

  // Paper Background Color: when user sets a custom color, apply it to page 1 section 3 (frontCover) and page 2 section 1 (obituary) so template panel styles do not override
  if (props.backgroundColor && (panelKey === 'frontCover' || panelKey === 'obituary')) {
    panelStyle.background = props.backgroundColor;
    panelStyle.backgroundColor = props.backgroundColor;
  }

  return (
    <div
      key={panelKey}
      style={panelStyle}
      className="custom-panel-container trifold-panel flex-1"
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={(e) => {
        e.preventDefault();
        try {
          const graphicData = e.dataTransfer.getData('application/json');
          if (!graphicData) return;

          const payload = JSON.parse(graphicData);
          // Support both { type: 'graphic', graphic: { name, path } } (FloatingToolbar) and raw { name, path }
          const graphic = payload?.graphic ?? payload;
          const graphicName = graphic?.name ?? graphic?.originalName ?? graphic?.fileName ?? 'Graphic';
          const graphicPath = graphic?.path ?? graphic?.url ?? '';

          // Calculate drop position relative to the panel
          const panelRect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - panelRect.left;
          const y = e.clientY - panelRect.top;

          // Create new graphic element
          const newElement = {
            id: `graphic-${Date.now()}`,
            type: 'image',
            label: graphicName,
            content: graphicPath,
            position: { x, y, z: 10, width: 100, height: 100 },
            size: { width: 100, height: 100 },
            styles: {
              borderRadius: '0px',
              backgroundColor: 'transparent',
              opacity: 1
            },
            _deleted: false
          };

          // Determine which page/section this panel corresponds to
          let page: 'page1' | 'page2' = 'page1';
          let section: 'section1' | 'section2' | 'section3' = 'section1';

          switch (panelKey) {
            case 'backCover': page = 'page1'; section = 'section1'; break;
            case 'orderOfService': page = 'page1'; section = 'section2'; break;
            case 'frontCover': page = 'page1'; section = 'section3'; break;
            case 'obituary': page = 'page2'; section = 'section1'; break;
            case 'familyAcknowledgments': page = 'page2'; section = 'section2'; break;
            case 'poemScripture': page = 'page2'; section = 'section3'; break;
            default: return;
          }

          // Add the element to the template via parent's handler
          if (props.onContentChange) {
            // We need to notify the parent to add this element to the correct panel
            // This will be handled through a custom event or callback
            const event = new CustomEvent('addGraphicElement', {
              detail: { panelKey, element: newElement }
            });
            window.dispatchEvent(event);
          }
        } catch (error) {
          console.error('Error handling graphic drop:', error);
        }
      }}
    >
      <div className="relative w-full flex-1 min-h-0 overflow-y-auto overflow-x-hidden" style={{ padding: normalizedPanel.styles?.padding || '24px' }}>
        {sortedElements && sortedElements.length > 0 ? (
          <DndContext
            sensors={props.sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToParentElement]}
            onDragEnd={(e) => props.onDragEnd?.(e, panelKey)}
          >
            {sortedElements.map((element) => (
              <DraggableElement
                key={element.id}
                element={element}
                content={content}
                panelKey={panelKey}
                template={template}
                props={props}
              />
            ))}
          </DndContext>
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
  imageFrame, // Add imageFrame to destructuring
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
  activeField,
  onMoveElement,
  onResizeElement, // Added to props
  onDeleteElement,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent, panelKey: string) => {
    const { active, over, delta } = event;

    // 1. Handle free movement - update X, Y coordinates
    if (onMoveElement) {
      const position = (active.data.current as any)?.position;
      if (position) {
        const newX = Math.round(position.x + delta.x);
        const newY = Math.round(position.y + delta.y);
        onMoveElement(panelKey, active.id as string, newX, newY);
      }
    }

    // 2. Handle reordering (for layering/z-index)
    if (over && active.id !== over.id && onFieldOrderChange) {
      const panelElements = template.panels[panelKey as keyof CustomTemplateData['panels']]?.elements;
      if (!panelElements) return;

      const oldIndex = panelElements.findIndex(e => e.id === active.id);
      const newIndex = panelElements.findIndex(e => e.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        let page: 'page1' | 'page2';
        let section: 'section1' | 'section2' | 'section3';

        switch (panelKey) {
          case 'backCover': page = 'page1'; section = 'section1'; break;
          case 'orderOfService': page = 'page1'; section = 'section2'; break;
          case 'frontCover': page = 'page1'; section = 'section3'; break;
          case 'obituary': page = 'page2'; section = 'section1'; break;
          case 'familyAcknowledgments': page = 'page2'; section = 'section2'; break;
          case 'poemScripture': page = 'page2'; section = 'section3'; break;
          default: return;
        }

        const activeOrder = panelElements.map(e => e.id);
        const newOrder = [...activeOrder];
        newOrder.splice(oldIndex, 1);
        newOrder.splice(newIndex, 0, active.id as string);

        onFieldOrderChange(page, section, newOrder);
      }
    }
  };

  const sharedProps = {
    template,
    content,
    imageFrame, // Add imageFrame to sharedProps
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
    onFieldOrderChange,
    activeField,
    onMoveElement,
    onResizeElement, // Added to sharedProps
    sensors,
    onDragEnd: handleDragEnd,
    onDeleteElement,
  };

  // Determine which panels to show
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  return (
    <>
      <TrifoldGlobalStyles />
      <div className="flex flex-col items-center gap-12 py-10 w-full max-w-full z-[1]">
        {/* Page 1: Outside panels (3 upper) - horizontal scroll to view all 3 sections */}
        <div className="flex flex-col items-center gap-4 w-full max-w-full" style={!showOutside ? { position: 'absolute', left: '-9999px', pointerEvents: 'none' } : undefined}>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] w-full max-w-full text">Outside Panels (Back, Middle, Front)</div>
          <div className="w-full max-w-full overflow-x-auto overflow-y-visible scroll-smooth" style={{ scrollbarGutter: 'stable' }}>
            <div
              className="print-container trifold-outside-panel trifold-responsive mx-auto mb-8 trifold-page-container shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] bg-white"
              style={{
                boxSizing: 'border-box',
                transition: 'all 0.3s ease',
              }}
            >
              <div className="trifold-grid w-full h-full">
                {renderEditablePanel('backCover', template.panels.backCover, template, content, sharedProps)}
                {renderEditablePanel('orderOfService', template.panels.orderOfService, template, content, sharedProps)}
                {renderEditablePanel('frontCover', template.panels.frontCover, template, content, sharedProps)}
              </div>
              <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" />
            </div>
          </div>
        </div>

        {/* Page 2: Inside panels (3 lower) - horizontal scroll to view all 3 sections */}
        <div className="flex flex-col items-center gap-4 w-full max-w-full" style={!showInside ? { position: 'absolute', left: '-9999px', pointerEvents: 'none' } : undefined}>
          <div className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] w-full max-w-full">Inside Panels (Left, Center, Right)</div>
          <div className="w-full max-w-full overflow-x-auto overflow-y-visible scroll-smooth" style={{ scrollbarGutter: 'stable' }}>
            <div
              className="print-container trifold-inside-panel trifold-responsive mx-auto mb-8 trifold-page-container shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] bg-white"
              style={{
                boxSizing: 'border-box',
                transition: 'all 0.3s ease',
              }}
            >
              <div className="trifold-grid w-full h-full">
                {renderEditablePanel('obituary', template.panels.obituary, template, content, sharedProps)}
                {renderEditablePanel('familyAcknowledgments', template.panels.familyAcknowledgments, template, content, sharedProps)}
                {renderEditablePanel('poemScripture', template.panels.poemScripture, template, content, sharedProps)}
              </div>
              <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditableCustomTemplate;

