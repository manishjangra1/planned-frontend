/**
 * Editable Classic Layout Component
 * Makes all text fields directly editable
 */

'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import QRCode from '@/app/components/shared/LazyQRCode';
import { X, Plus } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { TrifoldLayoutProps, ImageFrameType } from './types';
import { createThemedColors, lightenColor } from './utils';
import EditableField from '../EditableField';
import EditableImage from '../EditableImage';
import DraggableField from '../DraggableField';
import { isDarkBackground } from '../backgroundColors';
import { getAdaptiveColorScheme } from './colorAdaptation';
import { FieldOrder, createFieldId, parseFieldId, getSectionFieldOrder } from '@/app/utils/trifoldFieldOrder';

interface EditableClassicLayoutProps extends TrifoldLayoutProps {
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
  // Graphics support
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

/** Helper to parse dimension value (e.g., '2.5in', '150px') to number */
function parseDimension(value: string | number | undefined): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const match = value.toString().match(/(\d+\.?\d*)/);
  return match ? parseFloat(match[1]) : 0;
}

/** Helper to get unit from dimension string */
function getUnit(value: string | number | undefined): string {
  if (typeof value === 'number') return 'px';
  if (!value) return 'px';
  const str = value.toString();
  if (str.includes('in')) return 'in';
  if (str.includes('px')) return 'px';
  if (str.includes('em')) return 'em';
  if (str.includes('rem')) return 'rem';
  return 'px';
}

// Returns CSS style for image frame shape (images only, not graphics)
function getImageFrameStyle(frame: ImageFrameType = 'rectangle', baseStyle?: React.CSSProperties): React.CSSProperties {
  const baseFrameStyle: React.CSSProperties = {
    overflow: 'hidden',
  };

  switch (frame) {
    case 'square':
      return {
        ...baseFrameStyle,
        borderRadius: 0,
        clipPath: 'none',
        aspectRatio: '1 / 1',
        height: 'auto' // Force 1:1 using width
      };
    case 'rectangle':
      return {
        ...baseFrameStyle,
        borderRadius: '12px',
        clipPath: 'none',
        aspectRatio: '3 / 4', // Force portrait rectangle
        height: 'auto'
      };
    case 'oval':
      return {
        ...baseFrameStyle,
        borderRadius: '50%',
        clipPath: 'none',
        aspectRatio: '3 / 4', // Force portrait oval
        height: 'auto'
      };
    case 'circle': {
      return {
        ...baseFrameStyle,
        borderRadius: '50%',
        clipPath: 'circle(50% at 50% 50%)',
        WebkitClipPath: 'circle(50% at 50% 50%)',
        aspectRatio: '1 / 1',
        height: 'auto',
        objectFit: 'cover',
      };
    }
    default:
      return { ...baseFrameStyle, borderRadius: '12px' };
  }
}

// Free Drag Graphic Component for Predefined Templates
const FreeDragGraphic = ({
  graphic,
  isSelected,
  onSelect,
  onMove,
  onResize,
  onDelete,
  readOnly
}: {
  graphic: { id: string; url: string; name: string; position: { x: number; y: number }; size: { width: number; height: number }; rotation?: number };
  isSelected: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onMove: (id: string, pos: { x: number; y: number }) => void;
  onResize: (id: string, size: { width: number; height: number }) => void;
  onDelete: (id: string) => void;
  readOnly?: boolean;
}) => {
  const resizeMoveRef = React.useRef<((e: PointerEvent) => void) | null>(null);
  const resizeUpRef = React.useRef<(() => void) | null>(null);
  const dragMoveRef = React.useRef<((e: PointerEvent) => void) | null>(null);
  const dragUpRef = React.useRef<(() => void) | null>(null);

  // Cleanup listeners
  React.useEffect(() => {
    return () => {
      if (resizeMoveRef.current) window.removeEventListener('pointermove', resizeMoveRef.current);
      if (resizeUpRef.current) window.removeEventListener('pointerup', resizeUpRef.current);
      if (dragMoveRef.current) window.removeEventListener('pointermove', dragMoveRef.current);
      if (dragUpRef.current) window.removeEventListener('pointerup', dragUpRef.current);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (readOnly) return;
    e.stopPropagation(); // Prevent ensuring parent click
    e.preventDefault(); // Prevent text selection
    onSelect(e);

    const startX = e.clientX;
    const startY = e.clientY;
    const startLeft = graphic.position.x;
    const startTop = graphic.position.y;

    // Calculate scale to handle zoom
    const target = e.currentTarget as HTMLElement;
    const parentRect = target.parentElement?.getBoundingClientRect();
    // Default width is 1098px (3 panels * 366). If parentRect is different, we are zoomed.
    const scale = parentRect ? parentRect.width / 1098 : 1;

    const handleMouseMove = (moveEvent: PointerEvent) => {
      moveEvent.preventDefault();
      const deltaX = (moveEvent.clientX - startX) / scale;
      const deltaY = (moveEvent.clientY - startY) / scale;

      onMove(graphic.id, {
        x: startLeft + deltaX,
        y: startTop + deltaY
      });
    };

    const handleMouseUp = () => {
      window.removeEventListener('pointermove', handleMouseMove);
      window.removeEventListener('pointerup', handleMouseUp);
      dragMoveRef.current = null;
      dragUpRef.current = null;
    };

    dragMoveRef.current = handleMouseMove;
    dragUpRef.current = handleMouseUp;
    window.addEventListener('pointermove', handleMouseMove);
    window.addEventListener('pointerup', handleMouseUp);
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${graphic.position.x}px`,
        top: `${graphic.position.y}px`,
        width: `${graphic.size.width}px`,
        height: `${graphic.size.height}px`,
        transform: graphic.rotation ? `rotate(${graphic.rotation}deg)` : 'none',
        cursor: readOnly ? 'default' : 'move',
        zIndex: isSelected ? 100 : 10,
        touchAction: 'none'
      }}
      onPointerDown={handlePointerDown}
      onClick={(e) => e.stopPropagation()}
      className={`group ${isSelected ? 'ring-2 ring-purple-500' : 'hover:ring-1 hover:ring-purple-300'}`}
    >
      <img
        src={graphic.url}
        alt={graphic.name}
        style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }}
      />

      {/* Selection Controls */}
      {isSelected && !readOnly && (
        <>
          {/* Delete Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(graphic.id);
            }}
            className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors z-50"
            title="Remove graphic"
          >
            <X className="w-3 h-3" />
          </button>

          {/* Resize Handles */}
          {['nw', 'ne', 'sw', 'se'].map((handle) => (
            <div
              key={handle}
              className={`absolute w-3 h-3 bg-white border border-purple-500 rounded-full z-10
                ${handle === 'nw' ? '-top-1.5 -left-1.5 cursor-nwse-resize' : ''}
                ${handle === 'ne' ? '-top-1.5 -right-1.5 cursor-nesw-resize' : ''}
                ${handle === 'sw' ? '-bottom-1.5 -left-1.5 cursor-nesw-resize' : ''}
                ${handle === 'se' ? '-bottom-1.5 -right-1.5 cursor-nwse-resize' : ''}
              `}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();

                const startX = e.clientX;
                const startY = e.clientY;
                const startWidth = graphic.size.width;
                const startHeight = graphic.size.height;
                const startLeft = graphic.position.x;
                const startTop = graphic.position.y;

                const target = e.currentTarget as HTMLElement;
                const parentRect = target.closest('.trifold-page-container')?.getBoundingClientRect();
                const scale = parentRect ? parentRect.width / 1098 : 1;

                const handleResizeMove = (moveEvent: PointerEvent) => {
                  moveEvent.preventDefault();
                  const deltaX = (moveEvent.clientX - startX) / scale;
                  const deltaY = (moveEvent.clientY - startY) / scale;

                  let newWidth = startWidth;
                  let newHeight = startHeight;
                  let newX = startLeft;
                  let newY = startTop;

                  if (handle.includes('e')) {
                    newWidth = Math.max(20, startWidth + deltaX);
                  }
                  if (handle.includes('w')) {
                    const proposedWidth = startWidth - deltaX;
                    if (proposedWidth >= 20) {
                      newWidth = proposedWidth;
                      newX = startLeft + deltaX;
                    }
                  }

                  if (handle.includes('s')) {
                    newHeight = Math.max(20, startHeight + deltaY);
                  }
                  if (handle.includes('n')) {
                    const proposedHeight = startHeight - deltaY;
                    if (proposedHeight >= 20) {
                      newHeight = proposedHeight;
                      newY = startTop + deltaY;
                    }
                  }

                  onResize(graphic.id, { width: newWidth, height: newHeight });
                  if (newX !== startLeft || newY !== startTop) {
                    onMove(graphic.id, { x: newX, y: newY });
                  }
                };

                const handleResizeUp = () => {
                  window.removeEventListener('pointermove', handleResizeMove);
                  window.removeEventListener('pointerup', handleResizeUp);
                  resizeMoveRef.current = null;
                  resizeUpRef.current = null;
                };

                resizeMoveRef.current = handleResizeMove;
                resizeUpRef.current = handleResizeUp;
                window.addEventListener('pointermove', handleResizeMove);
                window.addEventListener('pointerup', handleResizeUp);
              }}
            />
          ))}
        </>
      )}
    </div>
  );
};

const EditableClassicLayout: React.FC<EditableClassicLayoutProps> = ({
  content,
  config,
  memorialUrl,
  showPage = 'both',
  formatting = {},
  backgroundColor,
  imageFrame = 'rectangle',
  onFieldChange,
  onFieldFocus,
  activeField,
  onImageClick,
  onAddEvent,
  onRemoveEvent,
  onAddPallbearer,
  onRemovePallbearer,
  readOnly = false,
  fieldOrder,
  onFieldOrderChange,
  graphics,
  onAddGraphic,
  onMoveGraphic,
  onResizeGraphic,
  onDeleteGraphic
}) => {
  // Helper to get frame style for an image with its base style
  // This applies the selected imageFrame to all photo images (not graphics)
  const getFrameStyleForImage = (baseStyle: React.CSSProperties) => {
    return getImageFrameStyle(imageFrame, baseStyle);
  };

  // Universal width constant - ALL sections and ALL pages use the same width (Canva-like uniformity)
  // This ensures every editable field has the exact same width across all sections and pages
  const UNIVERSAL_FIELD_WIDTH = '100%'; // All fields everywhere use 100% of container

  // Fixed dimensions to match custom templates (Ensures consistency)
  const PANEL_WIDTH = 366;
  const PANEL_HEIGHT = 850;
  const TOTAL_WIDTH = PANEL_WIDTH * 3;

  // Set up drag and drop sensors with activation constraints
  // Optimized for smooth dragging performance (Canva-like smoothness)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 2, // Very responsive - start dragging quickly
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Graphic selection state
  const [selectedGraphicId, setSelectedGraphicId] = React.useState<string | null>(null);

  // Clear selection when clicking elsewhere (if not handled by graphic itself)
  React.useEffect(() => {
    const handleClickOutside = () => setSelectedGraphicId(null);
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleGraphicDrop = (e: React.DragEvent, page: 'page1' | 'page2') => {
    e.preventDefault();
    e.stopPropagation();
    if (!onAddGraphic) return;

    try {
      const dataStr = e.dataTransfer.getData('application/json');
      if (!dataStr) return;

      const graphicData = JSON.parse(dataStr);
      const pageRect = e.currentTarget.getBoundingClientRect();

      // Calculate scale factor to handle responsive resizing
      const scale = pageRect.width / TOTAL_WIDTH;

      // Calculate position relative to page, adjusted for scale
      let x = (e.clientX - pageRect.left) / scale;
      let y = (e.clientY - pageRect.top) / scale;

      // Center the graphic on cursor (assuming ~100px size)
      x = Math.max(0, x - 50);
      y = Math.max(0, y - 50);

      onAddGraphic(graphicData, { x, y, page });
    } catch (err) {
      console.error('Drop failed', err);
    }
  };

  const handleGraphicDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  // Handle drag end event
  const handleDragEnd = (event: DragEndEvent, page: 'page1' | 'page2', section: 'section1' | 'section2' | 'section3', allFieldNames: string[]) => {
    const { active, over } = event;

    if (!over || !onFieldOrderChange) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeParsed = parseFieldId(activeId);
    const overParsed = parseFieldId(overId);

    if (!activeParsed || !overParsed ||
      activeParsed.page !== page || activeParsed.section !== section ||
      overParsed.page !== page || overParsed.section !== section) {
      return; // Only allow reordering within same section
    }

    // Get current order, or use default order from fields if not set
    let currentOrder = fieldOrder ? getSectionFieldOrder(fieldOrder, page, section) : [];

    // If current order is empty, use the default order from allFieldNames
    if (currentOrder.length === 0) {
      currentOrder = [...allFieldNames];
    }

    // Ensure both fields are in the current order
    if (!currentOrder.includes(activeParsed.field)) {
      currentOrder.push(activeParsed.field);
    }
    if (!currentOrder.includes(overParsed.field)) {
      currentOrder.push(overParsed.field);
    }

    const oldIndex = currentOrder.indexOf(activeParsed.field);
    const newIndex = currentOrder.indexOf(overParsed.field);

    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      const newOrder = [...currentOrder];
      const [removed] = newOrder.splice(oldIndex, 1);
      newOrder.splice(newIndex, 0, removed);
      onFieldOrderChange(page, section, newOrder);
    }
  };

  // Handle array item reordering (for eventList and pallbearers)
  const handleArrayDragEnd = (event: DragEndEvent, arrayPath: string, arrayItems: any[]) => {
    const { active, over } = event;
    if (!over || readOnly) return;

    // Parse IDs like "eventList.0" or "pallbearers.1"
    const activeId = active.id.toString();
    const overId = over.id.toString();

    const activeIndex = parseInt(activeId.split('.').pop() || '-1');
    const overIndex = parseInt(overId.split('.').pop() || '-1');

    if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex ||
      activeIndex >= arrayItems.length || overIndex >= arrayItems.length) {
      return;
    }

    const newArray = [...arrayItems];
    const [removed] = newArray.splice(activeIndex, 1);
    newArray.splice(overIndex, 0, removed);

    onFieldChange(arrayPath, JSON.stringify(newArray));
  };
  const showOutside = showPage === 'both' || showPage === 'outside';
  const showInside = showPage === 'both' || showPage === 'inside';

  const elegantColors = React.useMemo(() => createThemedColors(config?.colorScheme), [config]);
  const headingFont = config?.fonts?.heading || "'Playfair Display', serif";
  const bodyFont = config?.fonts?.body || "'Open Sans', sans-serif";

  // Create adaptive color scheme based on template config only (not user backgroundColor)
  // backgroundColor should only affect Panel 3 (page1.section3), not other panels
  const adaptiveColors = React.useMemo(() => {
    const bgColor = config?.colorScheme?.background || '#FAFAF7';
    return getAdaptiveColorScheme(bgColor);
  }, [config]);

  const getFieldFormatting = (path: string) => {
    return formatting[path] || {};
  };

  // Helper to create a field component (EditableField or DraggableField)
  const createFieldComponent = (
    page: 'page1' | 'page2',
    section: 'section1' | 'section2' | 'section3',
    field: string,
    props: {
      value: string;
      onChange: (value: string) => void;
      onFocus?: () => void;
      style?: React.CSSProperties;
      placeholder?: string;
      formatting?: any;
      isEditing?: boolean;
      readOnly?: boolean;
      multiline?: boolean;
    },
    useDragDrop: boolean = false // Explicitly pass whether to use drag and drop
  ) => {
    const fieldId = createFieldId(page, section, field);

    // Apply universal width - ALL sections and ALL pages use the same width
    // This ensures every editable field has the exact same width everywhere
    const styleWithWidth = {
      ...props.style,
      width: UNIVERSAL_FIELD_WIDTH, // Always use universal width for all fields
    };

    if (useDragDrop) {
      return (
        <DraggableField
          id={fieldId}
          value={props.value}
          onChange={props.onChange}
          onFocus={props.onFocus}
          formatting={props.formatting}
          isEditing={props.isEditing}
          style={styleWithWidth}
          placeholder={props.placeholder}
          readOnly={props.readOnly}
          multiline={props.multiline}
        />
      );
    } else {
      return (
        <EditableField
          value={props.value}
          onChange={props.onChange}
          onFocus={props.onFocus}
          formatting={props.formatting}
          isEditing={props.isEditing}
          style={styleWithWidth}
          placeholder={props.placeholder}
          readOnly={props.readOnly}
          multiline={props.multiline}
        />
      );
    }
  };

  // Helper to render a draggable section
  const renderDraggableSection = (
    page: 'page1' | 'page2',
    section: 'section1' | 'section2' | 'section3',
    fields: Array<{ field: string; render: (useDragDrop: boolean) => React.ReactNode }>
  ) => {
    // Get field order for this section, or use default order from fields array
    const sectionFieldOrder = fieldOrder ? getSectionFieldOrder(fieldOrder, page, section) : [];
    const fieldMap = new Map(fields.map(f => [f.field, f.render]));
    const allFieldNames = fields.map(f => f.field);

    // Build ordered list: use fieldOrder if available, otherwise use original order
    const orderedFields: string[] = [];

    if (sectionFieldOrder && sectionFieldOrder.length > 0) {
      // First, add fields in the order specified by fieldOrder
      sectionFieldOrder.forEach(field => {
        if (fieldMap.has(field) && !orderedFields.includes(field)) {
          orderedFields.push(field);
        }
      });
    }

    // Then, add any fields that weren't in the fieldOrder (or all fields if no order exists)
    allFieldNames.forEach(field => {
      if (!orderedFields.includes(field)) {
        orderedFields.push(field);
      }
    });

    // If read-only mode, render fields in the correct order without drag-and-drop
    if (readOnly) {
      return (
        <>
          {orderedFields
            .filter(field => fieldMap.has(field))
            .map(field => {
              const fieldId = createFieldId(page, section, field);
              const renderFn = fieldMap.get(field)!;
              return (
                <React.Fragment key={fieldId}>
                  {renderFn(false)} {/* Pass false since we're not using drag-and-drop */}
                </React.Fragment>
              );
            })}
        </>
      );
    }

    // Always use drag and drop if we have a handler, even if fieldOrder is not yet set
    const shouldUseDragDrop = !!onFieldOrderChange;

    if (!shouldUseDragDrop) {
      // No drag-and-drop handler, but still respect fieldOrder if it exists
      return (
        <>
          {orderedFields
            .filter(field => fieldMap.has(field))
            .map(field => {
              const fieldId = createFieldId(page, section, field);
              const renderFn = fieldMap.get(field)!;
              return (
                <React.Fragment key={fieldId}>
                  {renderFn(false)} {/* Pass false since we're not using drag-and-drop */}
                </React.Fragment>
              );
            })}
        </>
      );
    }

    // Get field IDs for SortableContext (only for fields that exist)
    const fieldIds = orderedFields
      .filter(field => fieldMap.has(field))
      .map(field => createFieldId(page, section, field));

    // If no valid fields, render normally
    if (fieldIds.length === 0) {
      return <>{fields.map((f, idx) => <React.Fragment key={`field-${idx}`}>{f.render(false)}</React.Fragment>)}</>;
    }

    // Render with drag-and-drop functionality
    // Optimized for Canva-like smooth performance
    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={(e) => handleDragEnd(e, page, section, allFieldNames)}
        // Performance optimizations for smooth dragging
        autoScroll={{
          threshold: {
            x: 0.2,
            y: 0.2,
          },
          acceleration: 10,
          interval: 5,
        }}
      >
        <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
          {orderedFields
            .filter(field => fieldMap.has(field))
            .map(field => {
              const fieldId = createFieldId(page, section, field);
              const renderFn = fieldMap.get(field)!;
              return (
                <div key={fieldId}>
                  {renderFn(true)} {/* Pass true to indicate we're in drag mode */}
                </div>
              );
            })}
        </SortableContext>
      </DndContext>
    );
  };

  return (
    <>
      {/* OUTSIDE PANELS - always rendered for PDF capture; hidden off-screen when not active on mobile */}
      <div
        onDrop={(e) => handleGraphicDrop(e, 'page1')}
        onDragOver={handleGraphicDragOver}
        className="print-container trifold-outside-panel trifold-responsive mx-auto mb-8 trifold-page-container"
        style={{
          backgroundColor: config?.colorScheme?.background || '#ffffff',
          boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 1px rgba(0,0,0,0.1)',
          ...(!showOutside ? { position: 'absolute' as const, left: '-9999px', pointerEvents: 'none' as const } : {}),
          width: `${TOTAL_WIDTH}px`,
          height: `${PANEL_HEIGHT}px`,
          minWidth: `${TOTAL_WIDTH}px`,
          minHeight: `${PANEL_HEIGHT}px`,
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: `${PANEL_WIDTH}px ${PANEL_WIDTH}px ${PANEL_WIDTH}px`, height: '100%', width: '100%' }}>
          {/* Panel 1 - Left (Back Cover) */}
          <div
            className="trifold-panel"
            style={{
              padding: '0.4in 0.35in', // Slightly reduced padding to better fit fixed height
              background: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                ? config.colorScheme.background
                : adaptiveColors.cardBg,
              borderRight: `1px solid ${adaptiveColors.border}`,
              boxShadow: adaptiveColors.shadow,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              height: '100%',
              overflow: 'hidden'
            }}
          >
            <div style={{ width: '100%', maxWidth: '90%' }}>
              {(() => {
                // Define field configurations for section1
                const section1Fields = [
                  {
                    field: 'intermentTitle',
                    render: (useDragDrop: boolean) => createFieldComponent('page1', 'section1', 'intermentTitle', {
                      value: content.page1.section1.intermentTitle || '',
                      onChange: (value) => onFieldChange('page1.section1.intermentTitle', value),
                      onFocus: () => onFieldFocus?.('page1.section1.intermentTitle'),
                      formatting: getFieldFormatting('page1.section1.intermentTitle'),
                      isEditing: activeField === 'page1.section1.intermentTitle',
                      style: {
                        fontFamily: headingFont,
                        fontSize: '20pt',
                        color: adaptiveColors.text.heading,
                        marginBottom: '0.38in',
                        fontWeight: '600',
                        textAlign: 'center',
                        borderBottom: `1px solid ${adaptiveColors.border}`,
                        paddingBottom: '0.15in',
                        letterSpacing: '0.4px',
                        display: 'block',
                        width: UNIVERSAL_FIELD_WIDTH // Universal width for all fields
                      },
                      placeholder: "Final Resting Place",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                  {
                    field: 'intermentLocationName',
                    render: (useDragDrop: boolean) => createFieldComponent('page1', 'section1', 'intermentLocationName', {
                      value: content.page1.section1.intermentLocationName || '',
                      onChange: (value) => onFieldChange('page1.section1.intermentLocationName', value),
                      onFocus: () => onFieldFocus?.('page1.section1.intermentLocationName'),
                      formatting: getFieldFormatting('page1.section1.intermentLocationName'),
                      isEditing: activeField === 'page1.section1.intermentLocationName',
                      style: {
                        fontSize: '12pt',
                        lineHeight: '1.8',
                        color: adaptiveColors.text.label,
                        textAlign: 'center',
                        marginBottom: '0.28in',
                        fontFamily: headingFont,
                        fontWeight: '600',
                        display: 'block',
                        width: UNIVERSAL_FIELD_WIDTH // Universal width for all fields
                      },
                      placeholder: "Location Name",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                  {
                    field: 'intermentAddress',
                    render: (useDragDrop: boolean) => createFieldComponent('page1', 'section1', 'intermentAddress', {
                      value: content.page1.section1.intermentAddress || '',
                      onChange: (value) => onFieldChange('page1.section1.intermentAddress', value),
                      onFocus: () => onFieldFocus?.('page1.section1.intermentAddress'),
                      formatting: getFieldFormatting('page1.section1.intermentAddress'),
                      isEditing: activeField === 'page1.section1.intermentAddress',
                      style: {
                        fontSize: '10pt',
                        lineHeight: '1.6',
                        color: adaptiveColors.text.label,
                        textAlign: 'center',
                        marginBottom: '0.33in',
                        fontFamily: bodyFont,
                        display: 'block',
                        width: UNIVERSAL_FIELD_WIDTH // Universal width for all fields
                      },
                      placeholder: "Address",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                  {
                    field: 'receptionDetails',
                    render: (useDragDrop: boolean) => {
                      const fieldId = createFieldId('page1', 'section1', 'receptionDetails');
                      const cardContent = (
                        <div style={{
                          background: adaptiveColors.cardBg,
                          padding: '0.33in',
                          borderRadius: '10px',
                          marginBottom: '0.28in',
                          border: `1px solid ${adaptiveColors.border}`,
                          boxShadow: adaptiveColors.shadow,
                          textAlign: 'center'
                        }}>
                          <EditableField
                            value={content.page1.section1.receptionDetails || ''}
                            onChange={(value) => onFieldChange('page1.section1.receptionDetails', value)}
                            onFocus={() => onFieldFocus?.('page1.section1.receptionDetails')}
                            formatting={getFieldFormatting('page1.section1.receptionDetails')}
                            isEditing={activeField === 'page1.section1.receptionDetails'}
                            multiline={true}
                            style={{
                              fontSize: '10pt',
                              color: adaptiveColors.text.body,
                              textAlign: 'center',
                              lineHeight: '1.6',
                              fontFamily: bodyFont,
                              display: 'block'
                            }}
                            placeholder="Reception Details"
                            readOnly={readOnly}
                          />
                        </div>
                      );

                      if (useDragDrop) {
                        return (
                          <DraggableField
                            id={fieldId}
                            value=""
                            onChange={() => { }}
                            readOnly={readOnly}
                            style={{ marginBottom: '0.28in' }}
                          >
                            {cardContent}
                          </DraggableField>
                        );
                      }

                      return cardContent;
                    },
                  },
                  {
                    field: 'finalMessage',
                    render: (useDragDrop: boolean) => createFieldComponent('page1', 'section1', 'finalMessage', {
                      value: content.page1.section1.finalMessage || '',
                      onChange: (value) => onFieldChange('page1.section1.finalMessage', value),
                      onFocus: () => onFieldFocus?.('page1.section1.finalMessage'),
                      formatting: getFieldFormatting('page1.section1.finalMessage'),
                      isEditing: activeField === 'page1.section1.finalMessage',
                      multiline: true,
                      style: {
                        fontSize: '11pt',
                        fontStyle: 'italic',
                        color: adaptiveColors.text.body,
                        textAlign: 'center',
                        marginBottom: '0.28in',
                        fontFamily: headingFont,
                        lineHeight: '1.8',
                        borderTop: `1px solid ${adaptiveColors.border}`,
                        paddingTop: '0.15in',
                        display: 'block',
                        width: UNIVERSAL_FIELD_WIDTH // Universal width for all fields
                      },
                      placeholder: "Final Message or Prayer",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                ];

                return renderDraggableSection('page1', 'section1', section1Fields);
              })()}
            </div>
            {/* QR Code section - not editable */}
            <div style={{
              backgroundColor: adaptiveColors.cardBg,
              padding: '0.28in',
              borderRadius: '8px',
              marginTop: 'auto',
              border: `1px dashed ${adaptiveColors.border}`,
              textAlign: 'center',
              boxShadow: adaptiveColors.shadow
            }}>
              <p style={{ fontSize: '9pt', color: adaptiveColors.text.heading, fontWeight: '600', marginBottom: '0.1in', fontFamily: headingFont, letterSpacing: '0.3px' }}>View Online Memorial</p>
              <div style={{ width: '1.2in', height: '1.2in', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'white', padding: '0.1in', borderRadius: '6px', border: '1px solid rgba(214, 180, 106, 0.5)', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                <QRCode value={memorialUrl} size={96} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox={`0 0 256 256`} fgColor={elegantColors.brownDark} bgColor="#FFFFFF" />
              </div>
              <p style={{ fontSize: '7pt', color: elegantColors.textMedium, marginTop: '0.05in', fontFamily: bodyFont }}>Scan to view online</p>
            </div>
            <div style={{ textAlign: 'center', paddingTop: '0.15in', marginTop: '0.28in', borderTop: '1px solid rgba(214, 180, 106, 0.5)' }}>
              <Image src="/img/logo-new.png" alt="My Life, My Story" width={50} height={25} style={{ objectFit: 'contain', margin: '0 auto' }} />
              <p style={{ fontSize: '6pt', color: elegantColors.textMedium, marginTop: '2pt', fontFamily: bodyFont }}>Created with My Life, My Story</p>
            </div>
          </div>

            {/* Panel 2 - Center (Order of Service) */}
            <div 
              className="trifold-panel" 
              style={{ 
                padding: '0.4in 0.35in', // Slightly reduced padding to better fit fixed height
                backgroundColor: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? config.colorScheme.background
                  : adaptiveColors.cardBg, 
                borderRight: `1px solid ${adaptiveColors.border}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
                height: '100%',
                overflow: 'hidden'
              }}
            >
              {(() => {
                // Define field configurations for section2 main fields
                const section2Fields = [
                  {
                    field: 'heading',
                    render: (useDragDrop: boolean) => createFieldComponent('page1', 'section2', 'heading', {
                      value: content.page1.section2.heading || '',
                      onChange: (value) => onFieldChange('page1.section2.heading', value),
                      onFocus: () => onFieldFocus?.('page1.section2.heading'),
                      formatting: getFieldFormatting('page1.section2.heading'),
                      isEditing: activeField === 'page1.section2.heading',
                      style: {
                        fontFamily: headingFont,
                        fontSize: '22pt',
                        color: adaptiveColors.text.heading,
                        marginBottom: '0.38in',
                        textAlign: 'center',
                        fontWeight: '600',
                        borderBottom: `1px solid ${adaptiveColors.border}`,
                        paddingBottom: '0.15in',
                        letterSpacing: '0.5px',
                        display: 'block'
                      },
                      placeholder: "Order of Service",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                  {
                    field: 'date',
                    render: (useDragDrop: boolean) => {
                      const fieldId = createFieldId('page1', 'section2', 'date');
                      // Inner fields for reordering within the box - ALWAYS include all of these
                      // Calculate ordering once for both drag-drop and non-drag-drop modes
                      const innerFields = ['date', 'visitation', 'service', 'location'];
                      
                      // Get the order from fieldOrder (if any inner fields are specified)
                      const innerFieldOrder = getSectionFieldOrder(fieldOrder || {}, 'page1', 'section2')
                        .filter(f => innerFields.includes(f));
                      const uniqueInnerOrder = Array.from(new Set(innerFieldOrder));
                      
                      // Build orderedInnerFields: always include ALL inner fields
                      // Use fieldOrder to determine the order, but ensure all fields are present
                      const orderedInnerFields: string[] = [];
                      
                      if (uniqueInnerOrder.length > 0) {
                        // We have some order from fieldOrder - use it as a guide
                        // First, add fields in the order specified by fieldOrder
                        uniqueInnerOrder.forEach(field => {
                          if (innerFields.includes(field) && !orderedInnerFields.includes(field)) {
                            orderedInnerFields.push(field);
                          }
                        });
                        // Then, add any inner fields that weren't in fieldOrder (preserving their default order)
                        innerFields.forEach(field => {
                          if (!orderedInnerFields.includes(field)) {
                            orderedInnerFields.push(field);
                          }
                        });
                      } else {
                        // No order in fieldOrder, use default order (all inner fields)
                        orderedInnerFields.push(...innerFields);
                      }
                      
                      // Final safety check: ensure we have exactly all inner fields
                      innerFields.forEach(field => {
                        if (!orderedInnerFields.includes(field)) {
                          orderedInnerFields.push(field);
                        }
                      });
                      
                      if (useDragDrop) {
                        return (
                          <DraggableField
                            id={fieldId}
                            value=""
                            onChange={() => {}}
                            readOnly={readOnly}
                            style={{ marginBottom: '0.28in' }}
                          >
                            <DndContext
                              sensors={sensors}
                              collisionDetection={closestCenter}
                              onDragEnd={(e) => {
                                const { active, over } = e;
                                if (!over || !onFieldOrderChange) return;
                                
                                const activeId = active.id.toString();
                                const overId = over.id.toString();
                                
                                if (!activeId.startsWith('inner.') || !overId.startsWith('inner.')) return;
                                
                                const activeField = activeId.replace('inner.', '');
                                const overField = overId.replace('inner.', '');
                                
                                // Use the current orderedInnerFields as the source of truth (captured at render time)
                                const currentOrder = [...orderedInnerFields];
                                const oldIndex = currentOrder.indexOf(activeField);
                                const newIndex = currentOrder.indexOf(overField);
                                
                                if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
                                  // Create new order by reordering the inner fields
                                  const newInnerOrder = [...currentOrder];
                                  const [removed] = newInnerOrder.splice(oldIndex, 1);
                                  newInnerOrder.splice(newIndex, 0, removed);
                                  
                                  // Get the current section order
                                  const sectionOrder = getSectionFieldOrder(fieldOrder || {}, 'page1', 'section2');
                                  
                                  // Build the final order by replacing inner fields with the new order
                                  const finalOrder: string[] = [];
                                  let innerFieldsInserted = false;
                                  
                                  for (const field of sectionOrder) {
                                    if (innerFields.includes(field)) {
                                      // When we encounter the first inner field, insert all inner fields in their new order
                                      if (!innerFieldsInserted) {
                                        finalOrder.push(...newInnerOrder);
                                        innerFieldsInserted = true;
                                      }
                                      // Skip other inner fields (they're already added)
                                    } else {
                                      // Add non-inner fields as-is
                                      finalOrder.push(field);
                                    }
                                  }
                                  
                                  // If no inner fields were found in section order, add them after heading or at the start
                                  if (!innerFieldsInserted) {
                                    const headingIndex = finalOrder.indexOf('heading');
                                    if (headingIndex >= 0) {
                                      finalOrder.splice(headingIndex + 1, 0, ...newInnerOrder);
                                    } else {
                                      // If no heading, add inner fields at the start (after any existing fields)
                                      finalOrder.unshift(...newInnerOrder);
                                    }
                                  }
                                  
                                  // Ensure all inner fields are present in the final order (in case some were missing)
                                  for (const innerField of newInnerOrder) {
                                    if (!finalOrder.includes(innerField)) {
                                      // Find a good position to insert (after heading or date, or at the end)
                                      const insertAfter = finalOrder.indexOf('heading') >= 0 ? 'heading' : 
                                                         finalOrder.indexOf('date') >= 0 ? 'date' : null;
                                      if (insertAfter) {
                                        const insertIndex = finalOrder.indexOf(insertAfter) + 1;
                                        finalOrder.splice(insertIndex, 0, innerField);
                                      } else {
                                        finalOrder.push(innerField);
                                      }
                                    }
                                  }
                                  
                                  // Call the handler to update the field order
                                  onFieldOrderChange('page1', 'section2', finalOrder);
                                }
                              }}
                            >
                              <SortableContext
                                items={orderedInnerFields.map(f => `inner.${f}`)}
                                strategy={verticalListSortingStrategy}
                              >
                                <div style={{ 
                                  background: adaptiveColors.cardBg,
                                  padding: '0.38in', 
                                  borderRadius: '10px', 
                                  border: `1px solid ${adaptiveColors.border}`,
                                  boxShadow: adaptiveColors.shadow,
                                }}>
                                  {orderedInnerFields.map((fieldName, index) => {
                                    const innerFieldId = `inner.${fieldName}`;
                                    const isLast = fieldName === orderedInnerFields[orderedInnerFields.length - 1];
                                    
                                    return (
                                      <DraggableField
                                        key={innerFieldId}
                                        id={innerFieldId}
                                        value=""
                                        onChange={() => {}}
                                        readOnly={readOnly}
                                        style={{ marginBottom: isLast ? '0' : '0.15in' }}
                                      >
                                        <div>
                                          <span style={{ 
                                            color: fieldName === 'date' ? adaptiveColors.text.label : '#6B7280', 
                                            fontFamily: headingFont, 
                                            fontWeight: '600' 
                                          }}>
                                            {fieldName === 'date' ? 'Date: ' : 
                                             fieldName === 'visitation' ? 'Visitation: ' :
                                             fieldName === 'service' ? 'Service: ' :
                                             'Location: '}
                                          </span>
                                          <EditableField
                                            value={content.page1.section2[fieldName as keyof typeof content.page1.section2] as string || ''}
                                            onChange={(value) => onFieldChange(`page1.section2.${fieldName}`, value)}
                                            onFocus={() => onFieldFocus?.(`page1.section2.${fieldName}`)}
                                            formatting={getFieldFormatting(`page1.section2.${fieldName}`)}
                                            isEditing={activeField === `page1.section2.${fieldName}`}
                                            multiline={fieldName === 'location'}
                                            style={{ 
                                              fontFamily: bodyFont, 
                                              fontSize: '10pt', 
                                              color: fieldName === 'location' ? adaptiveColors.text.body : elegantColors.textDark, 
                                              display: fieldName === 'location' ? 'block' : 'inline',
                                              marginTop: fieldName === 'location' ? '0.05in' : '0'
                                            }}
                                            placeholder={fieldName === 'date' ? 'Date' : 
                                                         fieldName === 'visitation' ? 'Time' :
                                                         fieldName === 'service' ? 'Time' :
                                                         'Location'}
                                            readOnly={readOnly}
                                          />
                                        </div>
                                      </DraggableField>
                                    );
                                  })}
                                </div>
                              </SortableContext>
                            </DndContext>
                          </DraggableField>
                        );
                      }
                      // Use the same ordering logic calculated above (orderedInnerFields is already computed)
                      return (
                        <div style={{ 
                          background: adaptiveColors.cardBg,
                          padding: '0.38in', 
                          borderRadius: '10px', 
                          border: `1px solid ${adaptiveColors.border}`,
                          boxShadow: adaptiveColors.shadow,
                          marginBottom: '0.28in' 
                        }}>
                          {orderedInnerFields.map((fieldName, index) => {
                            const isLast = index === orderedInnerFields.length - 1;
                            const fieldLabel = fieldName === 'date' ? 'Date' : 
                                             fieldName === 'visitation' ? 'Visitation' :
                                             fieldName === 'service' ? 'Service' :
                                             'Location';
                            const fieldValue = content.page1.section2[fieldName as keyof typeof content.page1.section2] as string || '';
                            const fieldPath = `page1.section2.${fieldName}`;
                            const isMultiline = fieldName === 'location';
                            
                            return (
                              <div key={fieldName} style={{ marginBottom: isLast ? '0' : '0.15in' }}>
                                <span style={{ 
                                  color: fieldName === 'date' ? adaptiveColors.text.label : '#6B7280', 
                                  fontFamily: headingFont, 
                                  fontWeight: '600' 
                                }}>
                                  {fieldLabel}: 
                                </span>
                                <EditableField
                                  value={fieldValue}
                                  onChange={(value) => onFieldChange(fieldPath, value)}
                                  onFocus={() => onFieldFocus?.(fieldPath)}
                                  formatting={getFieldFormatting(fieldPath)}
                                  isEditing={activeField === fieldPath}
                                  multiline={isMultiline}
                                  style={{ 
                                    fontFamily: bodyFont, 
                                    fontSize: '10pt', 
                                    color: isMultiline ? adaptiveColors.text.body : elegantColors.textDark, 
                                    display: isMultiline ? 'block' : 'inline',
                                    marginTop: isMultiline ? '0.05in' : '0'
                                  }}
                                  placeholder={fieldName === 'date' ? 'Date' : 
                                               fieldName === 'visitation' ? 'Time' :
                                               fieldName === 'service' ? 'Time' :
                                               'Location'}
                                  readOnly={readOnly}
                                />
                              </div>
                            );
                          })}
                        </div>
                      );
                    },
                  },
                  {
                    field: 'visitation',
                    render: (useDragDrop: boolean) => null, // Handled inside date box
                  },
                  {
                    field: 'service',
                    render: (useDragDrop: boolean) => null, // Handled inside date box
                  },
                  {
                    field: 'location',
                    render: (useDragDrop: boolean) => null, // Handled inside date box
                  },
                  {
                    field: 'eventList',
                    render: (useDragDrop: boolean) => {
                      const eventListContent = (
                        <>
                          {content.page1.section2.eventList && content.page1.section2.eventList.length > 0 && (
                            <DndContext
                              sensors={sensors}
                              collisionDetection={closestCenter}
                              onDragEnd={(e) => handleArrayDragEnd(e, 'page1.section2.eventList', content.page1.section2.eventList || [])}
                            >
                              <SortableContext
                                items={(content.page1.section2.eventList || []).map((_, idx) => `eventList.${idx}`)}
                                strategy={verticalListSortingStrategy}
                              >
                                {(content.page1.section2.eventList || []).map((event: any, index: number) => {
                                  const eventId = `eventList.${index}`;
                                  return (
                                    <DraggableField
                                      key={eventId}
                                      id={eventId}
                                      value=""
                                      onChange={() => {}}
                                      readOnly={readOnly}
                                      style={{ marginBottom: '0.23in' }}
                                    >
                                      <div className="group" style={{ 
                                        padding: '0.23in', 
                                        background: adaptiveColors.cardBg,
                                        borderRadius: '8px', 
                                        borderLeft: `3px solid ${adaptiveColors.border}`,
                                        boxShadow: adaptiveColors.shadow,
                                        position: 'relative' 
                                      }}>
                                        {onRemoveEvent && !readOnly && (
                                          <button
                                            onClick={() => onRemoveEvent(index)}
                                            className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center text-red-400 hover:text-red-600 rounded transition duration-200 z-10 opacity-0 group-hover:opacity-100"
                                            style={{
                                              backgroundColor: 'transparent',
                                              border: 'none',
                                              cursor: 'pointer',
                                              padding: 0
                                            }}
                                            title="Remove event"
                                          >
                                            <X className="w-4 h-4" />
                                          </button>
                                        )}
                                        <EditableField
                                          value={event.label || ''}
                                          onChange={(value) => {
                                            const newEventList = [...(content.page1.section2.eventList || [])];
                                            newEventList[index] = { ...newEventList[index], label: value };
                                            onFieldChange('page1.section2.eventList', JSON.stringify(newEventList));
                                          }}
                                          onFocus={() => onFieldFocus?.(`page1.section2.eventList.${index}.label`)}
                                          formatting={getFieldFormatting(`page1.section2.eventList.${index}.label`)}
                                          isEditing={activeField === `page1.section2.eventList.${index}.label`}
                                          style={{ fontFamily: headingFont, fontSize: '11pt', fontWeight: '600', color: adaptiveColors.text.heading, marginBottom: '0.05in', display: 'block', paddingRight: onRemoveEvent ? '30px' : '0', letterSpacing: '0.3px' }}
                                          placeholder="Event Label"
                                          readOnly={readOnly}
                                        />
                                        <EditableField
                                          value={event.description || ''}
                                          onChange={(value) => {
                                            const newEventList = [...(content.page1.section2.eventList || [])];
                                            newEventList[index] = { ...newEventList[index], description: value };
                                            onFieldChange('page1.section2.eventList', JSON.stringify(newEventList));
                                          }}
                                          onFocus={() => onFieldFocus?.(`page1.section2.eventList.${index}.description`)}
                                          formatting={getFieldFormatting(`page1.section2.eventList.${index}.description`)}
                                          isEditing={activeField === `page1.section2.eventList.${index}.description`}
                                          style={{ fontFamily: bodyFont, fontSize: '9pt', color: adaptiveColors.text.body, paddingLeft: '0.125in', display: 'block' }}
                                          placeholder="Event Description"
                                          readOnly={readOnly}
                                        />
                                      </div>
                                    </DraggableField>
                                  );
                                })}
                              </SortableContext>
                            </DndContext>
                          )}
                          {onAddEvent && !readOnly && (
                            <button
                              onClick={onAddEvent}
                              className="mt-2 flex items-center justify-center gap-1.5 rounded transition duration-200 w-full py-1"
                              style={{
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '6px',
                                fontSize: '10pt',
                                fontWeight: '600',
                                fontFamily: bodyFont,
                                color: '#059669'
                              }}
                              title="Add event"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Add Event</span>
                            </button>
                          )}
                        </>
                      );

                    if (useDragDrop) {
                      const fieldId = createFieldId('page1', 'section2', 'eventList');
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginBottom: '0.2in' }}
                        >
                          {eventListContent}
                        </DraggableField>
                      );
                    }

                      return eventListContent;
                    },
                  },
                  {
                    field: 'pallbearers',
                    render: (useDragDrop: boolean) => {
                      const pallbearersContent = (
                        <>
                          {(content.page1.section2.pallbearers || ['']).length > 0 && (
                            <DndContext
                              sensors={sensors}
                              collisionDetection={closestCenter}
                              onDragEnd={(e) => handleArrayDragEnd(e, 'page1.section2.pallbearers', content.page1.section2.pallbearers || [''])}
                            >
                              <SortableContext
                                items={(content.page1.section2.pallbearers || ['']).map((_, idx) => `pallbearers.${idx}`)}
                                strategy={verticalListSortingStrategy}
                              >
                                {(content.page1.section2.pallbearers || ['']).map((pallbearer: string, index: number) => {
                                  const pallbearerId = `pallbearers.${index}`;
                                  return (
                                    <DraggableField
                                      key={pallbearerId}
                                      id={pallbearerId}
                                      value=""
                                      onChange={() => {}}
                                      readOnly={readOnly}
                                      style={{ marginBottom: '0.05in' }}
                                    >
                                      <div className="group" style={{ 
                                        padding: '0.05in 0.08in', 
                                        backgroundColor: adaptiveColors.cardBg, 
                                        borderRadius: '4px', 
                                        border: `1px solid ${adaptiveColors.borderSubtle}`,
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.05in'
                                      }}>
                                        {onRemovePallbearer && !readOnly && (content.page1.section2.pallbearers?.length || 0) > 1 && (
                                          <button
                                            onClick={() => onRemovePallbearer(index)}
                                            className="w-6 h-6 flex items-center justify-center text-red-400 hover:text-red-600 rounded transition duration-200 flex-shrink-0 opacity-0 group-hover:opacity-100"
                                            style={{
                                              backgroundColor: 'transparent',
                                              border: 'none',
                                              cursor: 'pointer',
                                              padding: 0
                                            }}
                                            title="Remove pallbearer"
                                          >
                                            <X className="w-4 h-4" />
                                          </button>
                                        )}
                                        <EditableField
                                          value={pallbearer || ''}
                                          onChange={(value) => {
                                            const newPallbearers = [...(content.page1.section2.pallbearers || [''])];
                                            newPallbearers[index] = value;
                                            onFieldChange('page1.section2.pallbearers', JSON.stringify(newPallbearers));
                                          }}
                                          onFocus={() => onFieldFocus?.(`page1.section2.pallbearers.${index}`)}
                                          formatting={getFieldFormatting(`page1.section2.pallbearers.${index}`)}
                                          isEditing={activeField === `page1.section2.pallbearers.${index}`}
                                          style={{ 
                                            fontSize: '9pt', 
                                            color: adaptiveColors.text.body, 
                                            textAlign: 'left', 
                                            lineHeight: '1.2', 
                                            fontFamily: bodyFont,
                                            flex: 1,
                                            margin: 0,
                                            padding: 0
                                          }}
                                          placeholder={`Pallbearer ${index + 1}`}
                                          readOnly={readOnly}
                                        />
                                      </div>
                                    </DraggableField>
                                  );
                                })}
                              </SortableContext>
                            </DndContext>
                          )}
                          {onAddPallbearer && !readOnly && (
                            <button
                              onClick={onAddPallbearer}
                              className="mt-2 flex items-center justify-center gap-1.5 rounded transition duration-200 w-full py-1"
                              style={{
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '6px',
                                fontSize: '10pt',
                                fontWeight: '600',
                                fontFamily: bodyFont,
                                color: '#059669'
                              }}
                              title="Add pallbearer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Add Pallbearer</span>
                            </button>
                          )}
                        </>
                      );

                    if (useDragDrop) {
                      const fieldId = createFieldId('page1', 'section2', 'pallbearers');
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginTop: '0.2in', marginBottom: '0.2in' }}
                        >
                          {pallbearersContent}
                        </DraggableField>
                      );
                    }

                    return <div style={{ marginTop: '0.2in' }}>{pallbearersContent}</div>;
                  },
                },
              ];

              return renderDraggableSection('page1', 'section2', section2Fields);
            })()}

          </div>

          {/* Panel 3 - Right (Front Cover) - Only panel that uses exact backgroundColor */}
          <div
            className="trifold-panel"
            style={{
              padding: '0.4in 0.3in', // Slightly reduced padding for fixed height
              background: backgroundColor
                ? backgroundColor  // Use exact color as entered
                : (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                  ? `linear-gradient(180deg, #FFFFFF 0%, ${config.colorScheme.primary} 100%)`
                  : `linear-gradient(180deg, ${elegantColors.brownMedium} 0%, ${elegantColors.brownDark} 100%)`,
              color: backgroundColor ? (isDarkBackground(backgroundColor) ? 'white' : elegantColors.brownDark) : 'white',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              height: '100%'
            }}
          >
            <p style={{
              fontSize: '10pt',
              letterSpacing: '3px',
              marginBottom: '0.15in',
              opacity: 0.95,
              fontFamily: headingFont,
              fontWeight: '300',
              color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                ? config.colorScheme.text
                : 'white'
            }}>IN LOVING MEMORY OF</p>
            {(() => {
              // Define field configurations for section3
              const section3Fields = [
                {
                  field: 'bgImg',
                  render: (useDragDrop: boolean) => {
                    const imageContent = (
                      <EditableImage
                        src={content.page1.section3.bgImg || ''}
                        alt={content.page1.section3.name || 'Front Cover'}
                        width={250}
                        height={250}
                        onClick={() => onImageClick?.('page1.section3.bgImg')}
                        style={{
                          width: '2.5in',
                          height: '2.5in',
                          border: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                            ? `4px solid ${config.colorScheme.accent}`
                            : '2px solid rgba(255, 255, 255, 0.3)',
                          marginBottom: '0.15in',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
                          transition: 'transform 0.3s ease',
                          ...getFrameStyleForImage({ width: '2.5in', height: '2.5in' }),
                        }}
                        placeholder="Click to upload front cover image"
                        readOnly={readOnly}
                      />
                    );

                    if (useDragDrop) {
                      const fieldId = createFieldId('page1', 'section3', 'bgImg');
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginBottom: '0.15in' }}
                        >
                          {imageContent}
                        </DraggableField>
                      );
                    }

                    return imageContent;
                  },
                },
                {
                  field: 'name',
                  render: (useDragDrop: boolean) => createFieldComponent('page1', 'section3', 'name', {
                    value: content.page1.section3.name || '',
                    onChange: (value) => onFieldChange('page1.section3.name', value),
                    onFocus: () => onFieldFocus?.('page1.section3.name'),
                    formatting: getFieldFormatting('page1.section3.name'),
                    isEditing: activeField === 'page1.section3.name',
                    style: {
                      fontFamily: headingFont,
                      fontSize: '32pt',
                      color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                        ? config.colorScheme.text
                        : 'white',
                      marginBottom: '0.2in',
                      fontWeight: '700',
                      textAlign: 'center',
                      textShadow: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                        ? '0 1px 3px rgba(255,255,255,0.5)'
                        : '1px 1px 2px rgba(0,0,0,0.1)',
                      letterSpacing: '0.6px',
                      display: 'block'
                    },
                    placeholder: "Name",
                    readOnly: readOnly,
                  }, useDragDrop),
                },
                {
                  field: 'DOB',
                  render: (useDragDrop: boolean) => {
                    const dobContent = (
                      <div style={{
                        fontSize: '14pt',
                        marginBottom: '0.3in',
                        fontFamily: headingFont,
                        fontWeight: '600',
                        borderTop: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                          ? `1px solid ${config.colorScheme.primary}40`
                          : '1px solid ' + elegantColors.brownAccent,
                        borderBottom: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                          ? `1px solid ${config.colorScheme.primary}40`
                          : '1px solid ' + elegantColors.brownAccent,
                        padding: '0.15in 0',
                        textAlign: 'center'
                      }}>
                        <EditableField
                          value={content.page1.section3.DOB || ''}
                          onChange={(value) => onFieldChange('page1.section3.DOB', value)}
                          onFocus={() => onFieldFocus?.('page1.section3.DOB')}
                          formatting={getFieldFormatting('page1.section3.DOB')}
                          isEditing={activeField === 'page1.section3.DOB'}
                          style={{
                            color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                              ? config.colorScheme.text
                              : 'white',
                            display: 'inline'
                          }}
                          placeholder="DOB"
                          readOnly={readOnly}
                        />
                        <span style={{
                          margin: '0 0.1in',
                          color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                            ? config.colorScheme.text
                            : 'white'
                        }}> - </span>
                        <EditableField
                          value={content.page1.section3.DOD || ''}
                          onChange={(value) => onFieldChange('page1.section3.DOD', value)}
                          onFocus={() => onFieldFocus?.('page1.section3.DOD')}
                          formatting={getFieldFormatting('page1.section3.DOD')}
                          isEditing={activeField === 'page1.section3.DOD'}
                          style={{
                            color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                              ? config.colorScheme.text
                              : 'white',
                            display: 'inline'
                          }}
                          placeholder="DOD"
                          readOnly={readOnly}
                        />
                      </div>
                    );

                    if (useDragDrop) {
                      const fieldId = createFieldId('page1', 'section3', 'DOB');
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginBottom: '0.3in' }}
                        >
                          {dobContent}
                        </DraggableField>
                      );
                    }

                    return dobContent;
                  },
                },
                {
                  field: 'bibleVerse',
                  render: (useDragDrop: boolean) => (
                    content.page1.section3.bibleVerse ? (
                      <div style={{
                        marginTop: '0.3in',
                        padding: '0.15in',
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '4px',
                        border: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                          ? `1px solid ${config.colorScheme.primary}60`
                          : `1px solid ${elegantColors.creamOffWhite}40`
                      }}>
                        {createFieldComponent('page1', 'section3', 'bibleVerse', {
                          value: content.page1.section3.bibleVerse || '',
                          onChange: (value) => onFieldChange('page1.section3.bibleVerse', value),
                          onFocus: () => onFieldFocus?.('page1.section3.bibleVerse'),
                          formatting: getFieldFormatting('page1.section3.bibleVerse'),
                          isEditing: activeField === 'page1.section3.bibleVerse',
                          multiline: true,
                          style: {
                            fontSize: '10pt',
                            fontStyle: 'italic',
                            lineHeight: '1.6',
                            textAlign: 'center',
                            fontFamily: headingFont,
                            marginBottom: '4pt',
                            color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                              ? config.colorScheme.text
                              : 'white',
                            display: 'block'
                          },
                          placeholder: "Bible Verse",
                          readOnly: readOnly,
                        }, useDragDrop)}
                        {content.page1.section3.bibleVerseReference && (
                          <EditableField
                            value={content.page1.section3.bibleVerseReference || ''}
                            onChange={(value) => onFieldChange('page1.section3.bibleVerseReference', value)}
                            onFocus={() => onFieldFocus?.('page1.section3.bibleVerseReference')}
                            formatting={getFieldFormatting('page1.section3.bibleVerseReference')}
                            isEditing={activeField === 'page1.section3.bibleVerseReference'}
                            style={{
                              fontSize: '9pt',
                              textAlign: 'center',
                              fontFamily: bodyFont,
                              opacity: 0.9,
                              color: (config?.id === 'red' || config?.id === 'pink' || config?.id === 'lavender')
                                ? config.colorScheme.text
                                : 'white',
                              display: 'block'
                            }}
                            placeholder="Reference"
                            readOnly={readOnly}
                          />
                        )}
                      </div>
                    ) : null
                  ),
                },
              ];

              return renderDraggableSection('page1', 'section3', section3Fields);
            })()}
          </div>
          {graphics?.filter(g => g.page === 'page1').map(g => (
            <FreeDragGraphic
              key={g.id}
              graphic={g}
              isSelected={selectedGraphicId === g.id}
              onSelect={() => setSelectedGraphicId(g.id)}
              onMove={onMoveGraphic || (() => { })}
              onResize={onResizeGraphic || (() => { })}
              onDelete={onDeleteGraphic || (() => { })}
              readOnly={readOnly}
            />
          ))}
        </div>
      </div >

      {/* INSIDE PANELS - always rendered for PDF capture; hidden off-screen when not active on mobile */}
      < div
        onDrop={(e) => handleGraphicDrop(e, 'page2')}
        onDragOver={handleGraphicDragOver}
        className="print-container trifold-inside-panel trifold-responsive mx-auto shadow-xl trifold-page-container"
        style={{
          backgroundColor: config?.colorScheme?.background || '#ffffff',
          ...(!showInside ? { position: 'absolute' as const, left: '-9999px', pointerEvents: 'none' as const } : {}),
          width: `${TOTAL_WIDTH}px`,
          height: `${PANEL_HEIGHT}px`,
          minWidth: `${TOTAL_WIDTH}px`,
          minHeight: `${PANEL_HEIGHT}px`,
          overflow: 'hidden',
          position: 'relative',
          pageBreakBefore: 'always'
        }}
      >
        <div className="trifold-grid" style={{ display: 'grid', gridTemplateColumns: `${PANEL_WIDTH}px ${PANEL_WIDTH}px ${PANEL_WIDTH}px`, height: '100%', width: '100%' }}>
          <div className="trifold-panel" style={{ padding: '0.4in 0.35in', backgroundColor: adaptiveColors.cardBg, borderRight: `1px solid ${adaptiveColors.border}`, height: '100%', overflow: 'hidden' }}>
            {(() => {
              // Define field configurations for page2.section1
              // Handle images specially to maintain grid layout while allowing individual drag
              const hasBothImages = !!(content.page2.section1.bgImg1 && content.page2.section1.bgImg2);

              const page2Section1Fields = [
                {
                  field: 'heading',
                  render: (useDragDrop: boolean) => createFieldComponent('page2', 'section1', 'heading', {
                    value: content.page2.section1.heading || '',
                    onChange: (value) => onFieldChange('page2.section1.heading', value),
                    onFocus: () => onFieldFocus?.('page2.section1.heading'),
                    formatting: getFieldFormatting('page2.section1.heading'),
                    isEditing: activeField === 'page2.section1.heading',
                    style: {
                      fontFamily: headingFont,
                      fontSize: '22pt',
                      color: elegantColors.brownDark,
                      marginBottom: '0.25in',
                      textAlign: 'center',
                      fontWeight: '600',
                      letterSpacing: '0.5px',
                      display: 'block'
                    },
                    placeholder: "Obituary",
                    readOnly: readOnly,
                  }, useDragDrop),
                },
                {
                  field: 'bgImg1',
                  render: (useDragDrop: boolean) => {
                    const fieldId = createFieldId('page2', 'section1', 'bgImg1');
                    if (useDragDrop) {
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginBottom: '0.25in' }}
                        >
                          {hasBothImages ? (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.125in' }}>
                              <EditableImage
                                src={content.page2.section1.bgImg1 || ''}
                                alt="Memory"
                                width={150}
                                height={150}
                                onClick={() => onImageClick?.('page2.section1.bgImg1')}
                                style={{
                                  border: '2px solid rgba(214, 180, 106, 0.4)',
                                  height: '1.25in',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                  ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                                }}
                                placeholder="Click to upload image 1"
                                readOnly={readOnly}
                              />
                              <EditableImage
                                src={content.page2.section1.bgImg2 || ''}
                                alt="Memory"
                                width={150}
                                height={150}
                                onClick={() => onImageClick?.('page2.section1.bgImg2')}
                                style={{
                                  border: '2px solid rgba(214, 180, 106, 0.4)',
                                  height: '1.25in',
                                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                  ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                                }}
                                placeholder="Click to upload image 2"
                                readOnly={readOnly}
                              />
                            </div>
                          ) : (
                            <EditableImage
                              src={content.page2.section1.bgImg1 || ''}
                              alt="Memory"
                              width={150}
                              height={150}
                              onClick={() => onImageClick?.('page2.section1.bgImg1')}
                              style={{
                                border: '2px solid rgba(214, 180, 106, 0.4)',
                                height: '1.25in',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                              }}
                              placeholder="Click to upload image 1"
                              readOnly={readOnly}
                            />
                          )}
                        </DraggableField>
                      );
                    }
                    return hasBothImages ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.125in', marginBottom: '0.25in' }}>
                        <EditableImage
                          src={content.page2.section1.bgImg1 || ''}
                          alt="Memory"
                          width={150}
                          height={150}
                          onClick={() => onImageClick?.('page2.section1.bgImg1')}
                          style={{
                            border: '2px solid rgba(214, 180, 106, 0.4)',
                            height: '1.25in',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                            ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                          }}
                          placeholder="Click to upload image 1"
                          readOnly={readOnly}
                        />
                        <EditableImage
                          src={content.page2.section1.bgImg2 || ''}
                          alt="Memory"
                          width={150}
                          height={150}
                          onClick={() => onImageClick?.('page2.section1.bgImg2')}
                          style={{
                            border: '2px solid rgba(214, 180, 106, 0.4)',
                            height: '1.25in',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                            ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                          }}
                          placeholder="Click to upload image 2"
                          readOnly={readOnly}
                        />
                      </div>
                    ) : (
                      <EditableImage
                        src={content.page2.section1.bgImg1 || ''}
                        alt="Memory"
                        width={150}
                        height={150}
                        onClick={() => onImageClick?.('page2.section1.bgImg1')}
                        style={{
                          border: '2px solid rgba(214, 180, 106, 0.4)',
                          height: '1.25in',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                          marginBottom: '0.25in',
                          ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                        }}
                        placeholder="Click to upload image 1"
                        readOnly={readOnly}
                      />
                    );
                  },
                },
                {
                  field: 'bgImg2',
                  render: (useDragDrop: boolean) => {
                    // Only render separately if bgImg2 exists but bgImg1 doesn't
                    // Otherwise, it's rendered inside bgImg1
                    if (!content.page2.section1.bgImg2 || content.page2.section1.bgImg1) {
                      return null;
                    }
                    const fieldId = createFieldId('page2', 'section1', 'bgImg2');
                    if (useDragDrop) {
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginBottom: '0.25in' }}
                        >
                          <EditableImage
                            src={content.page2.section1.bgImg2 || ''}
                            alt="Memory"
                            width={150}
                            height={150}
                            onClick={() => onImageClick?.('page2.section1.bgImg2')}
                            style={{
                              border: '2px solid rgba(214, 180, 106, 0.4)',
                              height: '1.25in',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                              ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                            }}
                            placeholder="Click to upload image 2"
                            readOnly={readOnly}
                          />
                        </DraggableField>
                      );
                    }
                    return (
                      <EditableImage
                        src={content.page2.section1.bgImg2 || ''}
                        alt="Memory"
                        width={150}
                        height={150}
                        onClick={() => onImageClick?.('page2.section1.bgImg2')}
                        style={{
                          border: '2px solid rgba(214, 180, 106, 0.4)',
                          height: '1.25in',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                          marginBottom: '0.25in',
                          ...getFrameStyleForImage({ width: 'auto', height: '1.25in' }),
                        }}
                        placeholder="Click to upload image 2"
                        readOnly={readOnly}
                      />
                    );
                  },
                },
                {
                  field: 'description',
                  render: (useDragDrop: boolean) => createFieldComponent('page2', 'section1', 'description', {
                    value: content.page2.section1.description || '',
                    onChange: (value) => onFieldChange('page2.section1.description', value),
                    onFocus: () => onFieldFocus?.('page2.section1.description'),
                    formatting: getFieldFormatting('page2.section1.description'),
                    isEditing: activeField === 'page2.section1.description',
                    multiline: true,
                    style: {
                      fontSize: '10pt',
                      lineHeight: '1.6',
                      textAlign: 'justify',
                      color: adaptiveColors.text.body,
                      marginBottom: '0.33in',
                      fontFamily: bodyFont,
                      display: 'block'
                    },
                    placeholder: "Life Story Description",
                    readOnly: readOnly,
                  }, useDragDrop),
                },
              ];

              return renderDraggableSection('page2', 'section1', page2Section1Fields);
            })()}
          </div>

          <div className="trifold-panel" style={{ padding: '0.4in 0.35in', backgroundColor: adaptiveColors.cardBg, borderRight: `1px solid ${adaptiveColors.border}`, height: '100%', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center'
            }}>
              {(() => {
                // Define field configurations for page2.section3
                const page2Section3Fields = [
                  {
                    field: 'title',
                    render: (useDragDrop: boolean) => createFieldComponent('page2', 'section3', 'title', {
                      value: content.page2.section3.title || '',
                      onChange: (value) => onFieldChange('page2.section3.title', value),
                      onFocus: () => onFieldFocus?.('page2.section3.title'),
                      formatting: getFieldFormatting('page2.section3.title'),
                      isEditing: activeField === 'page2.section3.title',
                      style: {
                        fontSize: '20pt',
                        color: adaptiveColors.text.heading,
                        marginBottom: '0.28in',
                        fontFamily: headingFont,
                        fontWeight: '600',
                        letterSpacing: '0.5px',
                        display: 'block'
                      },
                      placeholder: "Poem Title",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                  {
                    field: 'content',
                    render: (useDragDrop: boolean) => createFieldComponent('page2', 'section3', 'content', {
                      value: content.page2.section3.content || '',
                      onChange: (value) => onFieldChange('page2.section3.content', value),
                      onFocus: () => onFieldFocus?.('page2.section3.content'),
                      formatting: getFieldFormatting('page2.section3.content'),
                      isEditing: activeField === 'page2.section3.content',
                      multiline: true,
                      style: {
                        fontSize: '10pt',
                        lineHeight: '1.8',
                        color: adaptiveColors.text.body,
                        fontFamily: bodyFont,
                        whiteSpace: 'pre-line',
                        marginBottom: '0.23in',
                        display: 'block'
                      },
                      placeholder: "Poem or Scripture Content",
                      readOnly: readOnly,
                    }, useDragDrop),
                  },
                  {
                    field: 'author',
                    render: (useDragDrop: boolean) => (
                      content.page2.section3.author ? (
                        createFieldComponent('page2', 'section3', 'author', {
                          value: content.page2.section3.author || '',
                          onChange: (value) => onFieldChange('page2.section3.author', value),
                          onFocus: () => onFieldFocus?.('page2.section3.author'),
                          formatting: getFieldFormatting('page2.section3.author'),
                          isEditing: activeField === 'page2.section3.author',
                          style: {
                            fontSize: '10pt',
                            color: elegantColors.brownMedium,
                            marginTop: '0.2in',
                            fontFamily: headingFont,
                            fontStyle: 'italic',
                            textAlign: 'right',
                            width: '100%',
                            maxWidth: '80%',
                            display: 'block'
                          },
                          placeholder: "Author",
                          readOnly: readOnly,
                        }, useDragDrop)
                      ) : null
                    ),
                  },
                ];

                return renderDraggableSection('page2', 'section3', page2Section3Fields);
              })()}
            </div>
          </div>

          {/* Panel 3 - Right (Family Acknowledgments) */}
          <div className="trifold-panel" style={{ padding: '0.4in 0.35in', backgroundColor: adaptiveColors.cardBg, height: '100%', overflow: 'hidden' }}>
            {(() => {
              // Define field configurations for page2.section2
              const page2Section2Fields = [
                {
                  field: 'heading',
                  render: (useDragDrop: boolean) => createFieldComponent('page2', 'section2', 'heading', {
                    value: content.page2.section2.heading || '',
                    onChange: (value) => onFieldChange('page2.section2.heading', value),
                    onFocus: () => onFieldFocus?.('page2.section2.heading'),
                    formatting: getFieldFormatting('page2.section2.heading'),
                    isEditing: activeField === 'page2.section2.heading',
                    style: {
                      fontFamily: headingFont,
                      fontSize: '22pt',
                      color: elegantColors.brownDark,
                      marginBottom: '0.25in',
                      textAlign: 'center',
                      fontWeight: '600',
                      letterSpacing: '0.5px',
                      display: 'block'
                    },
                    placeholder: "Acknowledgments",
                    readOnly: readOnly,
                  }, useDragDrop),
                },
                {
                  field: 'description',
                  render: (useDragDrop: boolean) => (
                    content.page2.section2.description ? (
                      createFieldComponent('page2', 'section2', 'description', {
                        value: content.page2.section2.description || '',
                        onChange: (value) => onFieldChange('page2.section2.description', value),
                        onFocus: () => onFieldFocus?.('page2.section2.description'),
                        formatting: getFieldFormatting('page2.section2.description'),
                        isEditing: activeField === 'page2.section2.description',
                        multiline: true,
                        style: {
                          fontSize: '10pt',
                          fontStyle: 'italic',
                          textAlign: 'center',
                          color: adaptiveColors.text.label,
                          marginBottom: '0.33in',
                          padding: '0 0.25in',
                          fontFamily: headingFont,
                          lineHeight: '1.6',
                          display: 'block'
                        },
                        placeholder: "Description",
                        readOnly: readOnly,
                      }, useDragDrop)
                    ) : null
                  ),
                },
                {
                  field: 'bgImg',
                  render: (useDragDrop: boolean) => {
                    const fieldId = createFieldId('page2', 'section2', 'bgImg');
                    if (useDragDrop) {
                      return (
                        <DraggableField
                          id={fieldId}
                          value=""
                          onChange={() => { }}
                          readOnly={readOnly}
                          style={{ marginBottom: '0.25in' }}
                        >
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.125in' }}>
                            <EditableImage
                              src={content.page2.section2.bgImg || ''}
                              alt="Family"
                              width={250}
                              height={200}
                              onClick={() => onImageClick?.('page2.section2.bgImg')}
                              style={{
                                width: '2.5in',
                                height: '2in',
                                margin: '0 auto',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                border: '2px solid rgba(214, 180, 106, 0.5)',
                                ...getFrameStyleForImage({ width: '2.5in', height: '2in' }),
                              }}
                              placeholder="Click to upload family image"
                              readOnly={readOnly}
                            />
                          </div>
                        </DraggableField>
                      );
                    }
                    return (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.125in', marginBottom: '0.25in' }}>
                        <EditableImage
                          src={content.page2.section2.bgImg || ''}
                          alt="Family"
                          width={250}
                          height={200}
                          onClick={() => onImageClick?.('page2.section2.bgImg')}
                          style={{
                            width: '2.5in',
                            height: '2in',
                            margin: '0 auto',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                            border: '2px solid rgba(214, 180, 106, 0.5)',
                            ...getFrameStyleForImage({ width: '2.5in', height: '2in' }),
                          }}
                          placeholder="Click to upload family image"
                          readOnly={readOnly}
                        />
                      </div>
                    );
                  },
                },
              ];

              return renderDraggableSection('page2', 'section2', page2Section2Fields);
            })()}
            {content.page1.section2.acknowledgement && (
              <div style={{ backgroundColor: '#FAFAF7', padding: '0.28in', borderRadius: '0', marginBottom: '0.28in', border: '1px solid rgba(214, 180, 106, 0.4)' }}>
                <EditableField
                  value={content.page1.section2.acknowledgement || ''}
                  onChange={(value) => onFieldChange('page1.section2.acknowledgement', value)}
                  onFocus={() => onFieldFocus?.('page1.section2.acknowledgement')}
                  formatting={getFieldFormatting('page1.section2.acknowledgement')}
                  isEditing={activeField === 'page1.section2.acknowledgement'}
                  multiline
                  style={{
                    fontSize: '9pt',
                    lineHeight: '1.6',
                    color: adaptiveColors.text.body,
                    textAlign: 'center',
                    fontFamily: bodyFont,
                    display: 'block'
                  }}
                  placeholder="Acknowledgments"
                />
              </div>
            )}
            {content.page1.section2.survivedBy && (
              <div style={{ backgroundColor: '#FAFAF7', padding: '0.28in', borderRadius: '0', marginBottom: '0.28in', border: '1px solid rgba(214, 180, 106, 0.4)' }}>
                <h3 style={{ fontSize: '14pt', color: '#1F2937', marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600', letterSpacing: '0.3px' }}>Survived By</h3>
                <EditableField
                  value={content.page1.section2.survivedBy || ''}
                  onChange={(value) => onFieldChange('page1.section2.survivedBy', value)}
                  onFocus={() => onFieldFocus?.('page1.section2.survivedBy')}
                  formatting={getFieldFormatting('page1.section2.survivedBy')}
                  isEditing={activeField === 'page1.section2.survivedBy'}
                  multiline
                  style={{
                    fontSize: '9pt',
                    lineHeight: '1.5',
                    color: elegantColors.textDark,
                    textAlign: 'center',
                    fontFamily: bodyFont,
                    display: 'block'
                  }}
                  placeholder="Survived By"
                  readOnly={readOnly}
                />
              </div>
            )}
            {content.page1.section2.precededBy && (
              <div style={{ backgroundColor: '#FAFAF7', padding: '0.28in', borderRadius: '0', marginTop: '0.28in', border: '1px solid rgba(214, 180, 106, 0.4)' }}>
                <h3 style={{ fontSize: '14pt', color: '#1F2937', marginBottom: '0.125in', textAlign: 'center', fontFamily: headingFont, fontWeight: '600', letterSpacing: '0.3px' }}>Preceded in Death By</h3>
                <EditableField
                  value={content.page1.section2.precededBy || ''}
                  onChange={(value) => onFieldChange('page1.section2.precededBy', value)}
                  onFocus={() => onFieldFocus?.('page1.section2.precededBy')}
                  formatting={getFieldFormatting('page1.section2.precededBy')}
                  isEditing={activeField === 'page1.section2.precededBy'}
                  multiline
                  style={{
                    fontSize: '9pt',
                    lineHeight: '1.5',
                    color: elegantColors.textDark,
                    textAlign: 'center',
                    fontFamily: bodyFont,
                    display: 'block'
                  }}
                  placeholder="Preceded By"
                  readOnly={readOnly}
                />
              </div>
            )}
          </div>
        </div>
        {graphics?.filter(g => g.page === 'page2').map(g => (
          <FreeDragGraphic
            key={g.id}
            graphic={g}
            isSelected={selectedGraphicId === g.id}
            onSelect={() => setSelectedGraphicId(g.id)}
            onMove={onMoveGraphic || (() => { })}
            onResize={onResizeGraphic || (() => { })}
            onDelete={onDeleteGraphic || (() => { })}
            readOnly={readOnly}
          />
        ))}
      </div>
    </>
  );
};

export default EditableClassicLayout;



