'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { SlideElement } from '../types/slideshow.types';
import CanvasTextElement from './CanvasTextElement';

interface CanvasElementProps {
  element: SlideElement;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onUpdate: (element: SlideElement) => void;
  onDelete: (id: string) => void;
  parentRef: React.RefObject<HTMLDivElement>;
  isPlaying?: boolean;
}

import { getFrameStyles } from '@/app/utils/slideshow.utils';

const RESIZE_HANDLES = ['nw', 'ne', 'sw', 'se'] as const;
type ResizeHandle = (typeof RESIZE_HANDLES)[number];

const CanvasElement: React.FC<CanvasElementProps> = ({
  element,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  parentRef,
  isPlaying = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isEditingText, setIsEditingText] = useState(false);

  const dragStartRef = useRef({ x: 0, y: 0 });
  const elementStartRef = useRef({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const resizeHandleRef = useRef<ResizeHandle | null>(null);

  // Stable refs to avoid tearing down / re-attaching window listeners every
  // frame during drag or resize (the effect now only re-runs when
  // isDragging / isResizing toggles, not on every position update).
  const elementRef = useRef(element);
  const onUpdateRef = useRef(onUpdate);
  elementRef.current = element;
  onUpdateRef.current = onUpdate;

  // ── Drag start ──────────────────────────────────────────────────────────
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (isPlaying || isEditingText) return;
      e.stopPropagation();
      e.preventDefault();

      onSelect(element.id);
      setIsDragging(true);
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      elementStartRef.current = {
        x: element.position.x,
        y: element.position.y,
        width: element.position.width,
        height: element.position.height,
      };
    },
    [isPlaying, isEditingText, onSelect, element.id, element.position],
  );

  // ── Resize start ────────────────────────────────────────────────────────
  const handleResizeStart = useCallback(
    (e: React.MouseEvent, handle: ResizeHandle) => {
      if (isPlaying) return;
      e.stopPropagation();
      e.preventDefault();

      onSelect(element.id);
      setIsResizing(true);
      resizeHandleRef.current = handle;
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      elementStartRef.current = {
        x: element.position.x,
        y: element.position.y,
        width: element.position.width,
        height: element.position.height,
      };
    },
    [isPlaying, onSelect, element.id, element.position],
  );

  // ── Mouse move / mouse up via window (same pattern as DraggableGraphic) ─
  // Uses refs for element/onUpdate so the effect only re-runs when
  // isDragging or isResizing toggles — NOT on every position update.
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!parentRef.current) return;
      const parentRect = parentRef.current.getBoundingClientRect();

      if (isDragging) {
        const dx =
          ((e.clientX - dragStartRef.current.x) / parentRect.width) * 100;
        const dy =
          ((e.clientY - dragStartRef.current.y) / parentRect.height) * 100;

        const newX = elementStartRef.current.x + dx;
        const newY = elementStartRef.current.y + dy;

        const el = elementRef.current;
        onUpdateRef.current({
          ...el,
          position: {
            ...el.position,
            x: newX,
            y: newY,
          },
        });
      } else if (isResizing && resizeHandleRef.current) {
        const dxPercent =
          ((e.clientX - dragStartRef.current.x) / parentRect.width) * 100;
        const dyPercent =
          ((e.clientY - dragStartRef.current.y) / parentRect.height) * 100;

        let newX = elementStartRef.current.x;
        let newY = elementStartRef.current.y;
        let newWidth = elementStartRef.current.width;
        let newHeight = elementStartRef.current.height;

        const MIN_SIZE = 5; // minimum 5%

        switch (resizeHandleRef.current) {
          case 'se':
            newWidth += dxPercent;
            newHeight += dyPercent;
            break;
          case 'sw':
            newX += dxPercent;
            newWidth -= dxPercent;
            newHeight += dyPercent;
            break;
          case 'ne':
            newWidth += dxPercent;
            newY += dyPercent;
            newHeight -= dyPercent;
            break;
          case 'nw':
            newX += dxPercent;
            newY += dyPercent;
            newWidth -= dxPercent;
            newHeight -= dyPercent;
            break;
        }

        // Enforce minimum size
        if (newWidth < MIN_SIZE) {
          if (resizeHandleRef.current === 'nw' || resizeHandleRef.current === 'sw') {
            newX = elementStartRef.current.x + elementStartRef.current.width - MIN_SIZE;
          }
          newWidth = MIN_SIZE;
        }
        if (newHeight < MIN_SIZE) {
          if (resizeHandleRef.current === 'nw' || resizeHandleRef.current === 'ne') {
            newY = elementStartRef.current.y + elementStartRef.current.height - MIN_SIZE;
          }
          newHeight = MIN_SIZE;
        }

        const el = elementRef.current;
        onUpdateRef.current({
          ...el,
          position: {
            ...el.position,
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight,
          },
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      resizeHandleRef.current = null;
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, parentRef]);

  // ── Text editing handlers ───────────────────────────────────────────────
  const handleStartTextEdit = useCallback(() => {
    if (isPlaying) return;
    setIsEditingText(true);
  }, [isPlaying]);

  const handleTextContentChange = useCallback(
    (newContent: string) => {
      onUpdate({
        ...element,
        content: newContent,
      });
    },
    [element, onUpdate],
  );

  const handleStopTextEdit = useCallback(() => {
    setIsEditingText(false);
  }, []);

  // ── Delete handler ──────────────────────────────────────────────────────
  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onDelete(element.id);
    },
    [onDelete, element.id],
  );

  // ── Content rendering ──────────────────────────────────────────────────
  const renderContent = () => {
    switch (element.type) {
      case 'image':
        if (!element.content) {
          return (
            <div className="w-full h-full flex items-center justify-center bg-gray-200/50">
              <ImageIcon className="w-8 h-8 text-gray-400" />
            </div>
          );
        }
        return (
          <img
            src={element.content}
            alt=""
            draggable={false}
            className="w-full h-full pointer-events-none"
            style={{
              objectFit: 'cover',
              ...getFrameStyles(element.frameShape),
            }}
          />
        );

      case 'text':
        return (
          <CanvasTextElement
            content={element.content || ''}
            fontSize={element.fontSize}
            fontFamily={element.fontFamily}
            fontColor={element.fontColor}
            textAlign={element.textAlign}
            isEditing={isEditingText}
            onStartEdit={handleStartTextEdit}
            onContentChange={handleTextContentChange}
            onStopEdit={handleStopTextEdit}
          />
        );

      case 'graphic':
        if (!element.graphicUrl) return null;
        return (
          <img
            src={element.graphicUrl}
            alt=""
            draggable={false}
            className="w-full h-full pointer-events-none"
            style={{ objectFit: 'contain' }}
          />
        );

      case 'decorative':
        return (
          <div
            className="w-full h-full pointer-events-none"
            style={{
              border: '2px solid rgba(66, 85, 134, 0.3)',
              borderRadius: 8,
              boxShadow: 'inset 0 0 20px rgba(66, 85, 134, 0.08)',
            }}
          />
        );

      default:
        return null;
    }
  };

  // ── Resolve z-index ─────────────────────────────────────────────────────
  const baseZIndex = element.position.zIndex ?? 1;
  const resolvedZIndex = isSelected ? baseZIndex + 10 : baseZIndex;

  // ── Cursor ──────────────────────────────────────────────────────────────
  const getCursor = () => {
    if (isPlaying) return 'default';
    if (isDragging) return 'grabbing';
    if (isEditingText) return 'text';
    return 'grab';
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: `${element.position.width}%`,
        height: `${element.position.height}%`,
        zIndex: resolvedZIndex,
        cursor: getCursor(),
        willChange: isDragging || isResizing ? 'transform' : 'auto',
        transform: 'translate3d(0, 0, 0)',
        border: isSelected && !isPlaying
          ? '2px solid #425586'
          : (!isPlaying && element.type === 'text')
            ? '2px dashed rgba(66, 85, 134, 0.5)'
            : '2px solid transparent',
        borderRadius: 4,
        boxSizing: 'border-box',
        backgroundColor: !isPlaying && element.type === 'text' && !isSelected ? 'rgba(66, 85, 134, 0.08)' : undefined,
      }}
      onMouseDown={handleMouseDown}
      onClick={(e) => e.stopPropagation()}
      className="group"
    >
      {renderContent()}

      {/* Selection controls (only visible when selected and not playing) */}
      {isSelected && !isPlaying && (
        <>
          {/* Delete button */}
          <button
            className="absolute flex items-center justify-center w-6 h-6 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 z-50 pointer-events-auto cursor-pointer"
            style={{ top: -8, right: -8 }}
            onClick={handleDelete}
          >
            <X size={14} />
          </button>

          {/* Resize handles */}
          {RESIZE_HANDLES.map((handle) => {
            const positionStyles: React.CSSProperties = {};
            const cursorMap: Record<ResizeHandle, string> = {
              nw: 'nw-resize',
              ne: 'ne-resize',
              sw: 'sw-resize',
              se: 'se-resize',
            };

            switch (handle) {
              case 'nw':
                positionStyles.top = -5;
                positionStyles.left = -5;
                break;
              case 'ne':
                positionStyles.top = -5;
                positionStyles.right = -5;
                break;
              case 'sw':
                positionStyles.bottom = -5;
                positionStyles.left = -5;
                break;
              case 'se':
                positionStyles.bottom = -5;
                positionStyles.right = -5;
                break;
            }

            return (
              <div
                key={handle}
                className="absolute z-40 pointer-events-auto"
                style={{
                  ...positionStyles,
                  width: 10,
                  height: 10,
                  backgroundColor: '#ffffff',
                  border: '2px solid #425586',
                  borderRadius: '50%',
                  cursor: cursorMap[handle],
                }}
                onMouseDown={(e) => handleResizeStart(e, handle)}
              />
            );
          })}
        </>
      )}
    </div>
  );
};

export default CanvasElement;
