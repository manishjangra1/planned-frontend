'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Trash2, Copy, MoveVertical, Image as ImageIcon, Type, Lock, Unlock, AlignHorizontalDistributeCenter, AlignVerticalDistributeCenter, ChevronLeft, ChevronRight } from 'lucide-react';
import QRCode from 'react-qr-code';
import { toast } from 'sonner';

// Page size configurations
export const PAGE_SIZES = {
  A4: {
    width: 210, // mm
    height: 297, // mm
    pixelWidth: 794, // at 96 DPI
    pixelHeight: 1123,
    label: 'A4 (210 × 297 mm)'
  },
  A5: {
    width: 148, // mm
    height: 210, // mm
    pixelWidth: 559, // at 96 DPI
    pixelHeight: 794,
    label: 'A5 (148 × 210 mm)'
  }
};

export type ImageFrameType = 
  | 'none' 
  | 'square' 
  | 'rounded' 
  | 'oval' 
  | 'circle'
  | 'roundedRectangle'  // Gentle, modern, warm
  | 'vignette'          // Soft fade edges, emotional tone
  | 'featheredEdge'     // Peaceful and comforting
  | 'cathedral'         // Cathedral window frame
  | 'cross'             // Cross-inspired frame
  | 'halo'              // Glow or radial highlight
  | 'arched';           // Church-window inspired, traditional

export interface BookletElement {
  id: string;
  type: 'text' | 'image' | 'graphic' | 'qrcode' | 'heading' | 'date' | 'name';
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  style?: {
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
    backgroundColor?: string;
    border?: string;
    borderRadius?: string;
    padding?: string;
    fontStyle?: string;
    textDecoration?: string;
  };
  frameShape?: ImageFrameType; // Frame/clip-path for images
  pageIndex: number;
  zIndex: number;
  locked?: boolean;
}

export interface BookletPage {
  id: string;
  type: 'cover' | 'content' | 'back';
  elements: BookletElement[];
  backgroundColor?: string;
  backgroundImage?: string;
  pageNumber?: number;
  includeInExport?: boolean; // Whether to include this page in preview/export
}

export interface BookletTemplateData {
  pages: BookletPage[];
  pageSize: 'A4' | 'A5';
  showPageNumbers: boolean;
  qrCodeUrl?: string;
  publicSlug?: string;
  type?: string;
}

interface EditableBookletTemplateProps {
  data: BookletTemplateData;
  onChange: (data: BookletTemplateData) => void;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  currentPageIndex: number;
  onPageChange: (index: number) => void;
  zoom?: number;
}

const EditableBookletTemplate: React.FC<EditableBookletTemplateProps> = ({
  data,
  onChange,
  selectedElementId,
  onSelectElement,
  currentPageIndex,
  onPageChange,
  zoom = 1,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0, startX: 0, startY: 0 });
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [hoveredElementId, setHoveredElementId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [dragHasMoved, setDragHasMoved] = useState(false);
  const [dragInitialMouse, setDragInitialMouse] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(false);

  const currentPage = data.pages?.[currentPageIndex] || data.pages?.[0];
  const pageSize = PAGE_SIZES[data.pageSize || 'A4'];

  // Helper function to get frame styles based on frame shape
  const getFrameStyles = (frameShape?: ImageFrameType): React.CSSProperties => {
    switch (frameShape) {
      case 'square':
        return { borderRadius: '0', clipPath: 'none' };
      
      case 'rounded':
        return { borderRadius: '12px', clipPath: 'none' };
      
      case 'oval':
        return { borderRadius: '50%', clipPath: 'none' };
      
      case 'circle':
        return { 
          borderRadius: '50%', 
          clipPath: 'circle(50% at 50% 50%)',
          WebkitClipPath: 'circle(50% at 50% 50%)'
        };
      
      case 'roundedRectangle':
        // Gentle, modern, warm - softer rounded corners
        return { 
          borderRadius: '24px',
          clipPath: 'none'
        };
      
      case 'vignette':
        // Soft fade edges - using mask for soft edge effect
        return {
          borderRadius: '8px',
          maskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
        };
      
      case 'featheredEdge':
        // Peaceful and comforting - soft feathered edges
        return {
          borderRadius: '16px',
          maskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
          boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)'
        };
      
      case 'cathedral':
        // Cathedral window - gothic arch shape
        return {
          clipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
          WebkitClipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
        };
      
      case 'cross':
        // Cross-inspired frame - Christian symbolism
        return {
          clipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
          WebkitClipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
        };
      
      case 'halo':
        // Halo light - glowing radial effect
        return {
          borderRadius: '50%',
          boxShadow: '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
          border: '2px solid rgba(255, 255, 255, 0.8)'
        };
      
      case 'arched':
        // Church-window arch - traditional memorial style
        return {
          borderRadius: '50% 50% 8px 8px',
          clipPath: 'none'
        };
      
      case 'none':
      default:
        return { borderRadius: '8px', clipPath: 'none' };
    }
  };

  // Get selected element
  const selectedElement = currentPage?.elements.find(el => el.id === selectedElementId);

  // Snap to grid helper
  const snapToGrid = (value: number, gridSize: number = 10) => {
    return Math.round(value / gridSize) * gridSize;
  };

  // Handle element selection
  const handleElementClick = (e: React.MouseEvent, elementId: string) => {
    e.stopPropagation();
    onSelectElement(elementId);
  };

  // Handle canvas click (deselect)
  const handleCanvasClick = () => {
    onSelectElement(null);
  };

  // Start dragging
  const handleMouseDown = (e: React.MouseEvent, elementId: string) => {
    const element = currentPage.elements.find(el => el.id === elementId);
    if (!element || element.locked || isEditing) return;
    
    e.stopPropagation();
    
    // Select element immediately on mouse down
    if (selectedElementId !== elementId) {
      onSelectElement(elementId);
    }
    
    // Store initial mouse position and element position for threshold check
    setDragInitialMouse({ x: e.clientX, y: e.clientY });
    setDragStart({
      x: e.clientX - element.position.x,
      y: e.clientY - element.position.y,
    });
    setDragHasMoved(false);
    setIsDragging(true);
    
    document.body.style.cursor = 'grabbing';
  };

  // Handle mouse move - SIMPLIFIED
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!selectedElement) return;

    if (isDragging) {
      // Check for threshold (3 pixels)
      const dist = Math.sqrt(
        Math.pow(e.clientX - dragInitialMouse.x, 2) + 
        Math.pow(e.clientY - dragInitialMouse.y, 2)
      );
      
      if (!dragHasMoved && dist < 3) return;
      if (!dragHasMoved) setDragHasMoved(true);

      // Calculate new position directly
      let newX = e.clientX - dragStart.x;
      let newY = e.clientY - dragStart.y;

      // Snap to grid if enabled
      if (showGrid) {
        newX = snapToGrid(newX);
        newY = snapToGrid(newY);
      }

      // Constrain to page bounds
      const maxX = pageSize.pixelWidth - selectedElement.size.width;
      const maxY = pageSize.pixelHeight - selectedElement.size.height;

      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));

      updateElement(selectedElement.id, {
        position: { x: newX, y: newY },
      });
    } else if (isResizing && resizeHandle) {
      handleResize(e);
    }
  }, [isDragging, isResizing, selectedElement, dragStart, resizeHandle, showGrid]);

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setDragHasMoved(false);
    setResizeHandle(null);
    document.body.style.cursor = '';
  }, []);

  // Add mouse event listeners
  useEffect(() => {
    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);

  // Start resizing
  const handleResizeStart = (e: React.MouseEvent, handle: string) => {
    if (!selectedElement || selectedElement.locked) return;
    
    e.stopPropagation();
    e.preventDefault();
    
    setIsResizing(true);
    setResizeHandle(handle);
    
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: selectedElement.size.width,
      height: selectedElement.size.height,
      startX: selectedElement.position.x,
      startY: selectedElement.position.y,
    });
    
    document.body.style.cursor = `${handle}-resize`;
  };

  // Handle resize - FIXED
  const handleResize = (e: MouseEvent) => {
    if (!selectedElement || !resizeHandle) return;

    const deltaX = e.clientX - resizeStart.x;
    const deltaY = e.clientY - resizeStart.y;

    let newWidth = resizeStart.width;
    let newHeight = resizeStart.height;
    let newX = resizeStart.startX; // Use initial position
    let newY = resizeStart.startY; // Use initial position

    const minWidth = 50;
    const minHeight = 30;

    switch (resizeHandle) {
      case 'se':
        newWidth = Math.max(minWidth, resizeStart.width + deltaX);
        newHeight = Math.max(minHeight, resizeStart.height + deltaY);
        break;
      case 'sw':
        newWidth = Math.max(minWidth, resizeStart.width - deltaX);
        newHeight = Math.max(minHeight, resizeStart.height + deltaY);
        newX = resizeStart.startX + (resizeStart.width - newWidth);
        break;
      case 'ne':
        newWidth = Math.max(minWidth, resizeStart.width + deltaX);
        newHeight = Math.max(minHeight, resizeStart.height - deltaY);
        newY = resizeStart.startY + (resizeStart.height - newHeight);
        break;
      case 'nw':
        newWidth = Math.max(minWidth, resizeStart.width - deltaX);
        newHeight = Math.max(minHeight, resizeStart.height - deltaY);
        newX = resizeStart.startX + (resizeStart.width - newWidth);
        newY = resizeStart.startY + (resizeStart.height - newHeight);
        break;
      case 'e':
        newWidth = Math.max(minWidth, resizeStart.width + deltaX);
        break;
      case 'w':
        newWidth = Math.max(minWidth, resizeStart.width - deltaX);
        newX = resizeStart.startX + (resizeStart.width - newWidth);
        break;
      case 'n':
        newHeight = Math.max(minHeight, resizeStart.height - deltaY);
        newY = resizeStart.startY + (resizeStart.height - newHeight);
        break;
      case 's':
        newHeight = Math.max(minHeight, resizeStart.height + deltaY);
        break;
    }

    // Snap to grid if enabled
    if (showGrid) {
      newWidth = snapToGrid(newWidth);
      newHeight = snapToGrid(newHeight);
      newX = snapToGrid(newX);
      newY = snapToGrid(newY);
    }

    // Constrain to page bounds
    if (newX < 0) {
      newWidth += newX;
      newX = 0;
    }
    if (newY < 0) {
      newHeight += newY;
      newY = 0;
    }
    if (newX + newWidth > pageSize.pixelWidth) {
      newWidth = pageSize.pixelWidth - newX;
    }
    if (newY + newHeight > pageSize.pixelHeight) {
      newHeight = pageSize.pixelHeight - newY;
    }

    updateElement(selectedElement.id, {
      position: { x: newX, y: newY },
      size: { width: newWidth, height: newHeight },
    });
  };

  // Update element
  const updateElement = (elementId: string, updates: Partial<BookletElement>) => {
    const updatedPages = data.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: page.elements.map(el =>
            el.id === elementId ? { ...el, ...updates } : el
          ),
        };
      }
      return page;
    });

    onChange({ ...data, pages: updatedPages });
  };

  // Delete element
  const deleteElement = (elementId: string) => {
    const updatedPages = data.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: page.elements.filter(el => el.id !== elementId),
        };
      }
      return page;
    });

    onChange({ ...data, pages: updatedPages });
    onSelectElement(null);
    toast.success('Element deleted');
  };

  // Duplicate element
  const duplicateElement = (elementId: string) => {
    const element = currentPage.elements.find(el => el.id === elementId);
    if (!element) return;

    const newElement: BookletElement = {
      ...element,
      id: `element-${Date.now()}-${Math.random()}`,
      position: {
        x: Math.min(element.position.x + 20, pageSize.pixelWidth - element.size.width),
        y: Math.min(element.position.y + 20, pageSize.pixelHeight - element.size.height),
      },
      zIndex: Math.max(...currentPage.elements.map(el => el.zIndex), 0) + 1,
    };

    const updatedPages = data.pages.map((page, idx) => {
      if (idx === currentPageIndex) {
        return {
          ...page,
          elements: [...page.elements, newElement],
        };
      }
      return page;
    });

    onChange({ ...data, pages: updatedPages });
    onSelectElement(newElement.id);
    toast.success('Element duplicated');
  };

  // Bring to front
  const bringToFront = (elementId: string) => {
    const maxZIndex = Math.max(...currentPage.elements.map(el => el.zIndex), 0);
    updateElement(elementId, { zIndex: maxZIndex + 1 });
  };

  // Send to back
  const sendToBack = (elementId: string) => {
    const minZIndex = Math.min(...currentPage.elements.map(el => el.zIndex), 0);
    updateElement(elementId, { zIndex: minZIndex - 1 });
  };

  // Toggle lock
  const toggleLock = (elementId: string) => {
    const element = currentPage.elements.find(el => el.id === elementId);
    if (!element) return;
    updateElement(elementId, { locked: !element.locked });
    toast.success(element.locked ? 'Element unlocked' : 'Element locked');
  };

  // Render element
  const renderElement = (element: BookletElement) => {
    const isSelected = element.id === selectedElementId;
    const isHovered = element.id === hoveredElementId;

    const elementStyle: React.CSSProperties = {
      position: 'absolute',
      left: `${element.position.x}px`,
      top: `${element.position.y}px`,
      width: `${element.size.width}px`,
      height: `${element.size.height}px`,
      zIndex: element.zIndex,
      cursor: element.locked ? 'not-allowed' : (isDragging ? 'grabbing' : 'move'),
      transition: isDragging || isResizing ? 'none' : 'box-shadow 0.2s ease, transform 0.1s ease',
      transform: isSelected ? 'scale(1.001)' : 'scale(1)',
      // For images and graphics, only show selection outline, no default shadow/border/background
      boxShadow: (element.type === 'image' || element.type === 'graphic')
        ? (isSelected 
          ? '0 0 0 2px #3b82f6, 0 4px 12px rgba(59, 130, 246, 0.3)' 
          : isHovered
          ? '0 0 0 2px #93c5fd, 0 2px 8px rgba(147, 197, 253, 0.2)'
          : 'none')
        : (isSelected 
          ? '0 0 0 2px #3b82f6, 0 4px 12px rgba(59, 130, 246, 0.3)' 
          : isHovered 
          ? '0 0 0 2px #93c5fd, 0 2px 8px rgba(147, 197, 253, 0.2)' 
          : '0 1px 3px rgba(0, 0, 0, 0.1)'),
      ...element.style,
      // For images and graphics, force transparent background and no border (must be AFTER element.style spread)
      ...(element.type === 'image' || element.type === 'graphic' ? {
        backgroundColor: 'transparent',
        border: 'none',
      } : {}),
    };

    return (
      <div
        key={element.id}
        style={elementStyle}
        onClick={(e) => handleElementClick(e, element.id)}
        onMouseDown={(e) => {
          // Always allow drag unless locked
          if (!element.locked) {
            handleMouseDown(e, element.id);
          }
        }}
        onMouseEnter={() => setHoveredElementId(element.id)}
        onMouseLeave={() => setHoveredElementId(null)}
        className="group"
      >
        {/* Element content */}
        {element.type === 'text' || element.type === 'heading' || element.type === 'name' || element.type === 'date' ? (
          <div
            contentEditable={false}
            suppressContentEditableWarning
            onDoubleClick={(e) => {
              // Double-click to edit text
              if (!element.locked && isSelected) {
                e.stopPropagation();
                setIsEditing(true);
                const target = e.currentTarget;
                target.contentEditable = 'true';
                target.focus();
                // Select all text
                const range = document.createRange();
                range.selectNodeContents(target);
                const sel = window.getSelection();
                sel?.removeAllRanges();
                sel?.addRange(range);
              }
            }}
            onBlur={(e) => {
              e.currentTarget.contentEditable = 'false';
              setIsEditing(false);
              updateElement(element.id, { content: e.currentTarget.textContent || '' });
            }}
            onKeyDown={(e) => {
              // Press Escape or Enter (without shift) to stop editing
              if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) {
                e.preventDefault();
                (e.currentTarget as HTMLElement).blur();
              }
            }}
            style={{
              width: '100%',
              height: '100%',
              outline: 'none',
              overflow: 'auto',
              wordWrap: 'break-word',
              userSelect: isEditing ? 'text' : 'none',
              padding: element.style?.padding || '8px',
              boxSizing: 'border-box',
              pointerEvents: 'auto', // Allow double-click to bubble up or trigger
            }}
          >
            {element.content}
          </div>
        ) : element.type === 'image' || element.type === 'graphic' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              overflow: 'hidden',
              ...getFrameStyles(element.frameShape),
            }}
          >
           <img
            src={element.content || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="%239ca3af"%3ENo Image%3C/text%3E%3C/svg%3E'}
            alt="Element"
            style={{
              width: '100%',
              height: '100%',
              objectFit: element.type === 'graphic' ? 'contain' : 'cover', // Contain for graphics to preserve transparency
              pointerEvents: 'none',
              userSelect: 'none',
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23f3f4f6"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" fill="%239ca3af"%3ENo Image%3C/text%3E%3C/svg%3E';
            }}
            draggable={false}
          />
          </div>
        ) : element.type === 'qrcode' ? (
          <div className="flex items-center justify-center w-full h-full bg-white p-2"
            style={{
               // Allow click to pass through to underlying div for selection
               pointerEvents: 'none'
            }}
          >
             <QRCode 
              value={element.content || (data.publicSlug ? `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data.publicSlug}` : 'https://myliifemystory.com')} 
              size={Math.min(element.size.width, element.size.height) - 10}
              fgColor="#425586"
              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
            />
          </div>
        ) : null}

        {/* Resize handles (only when selected and not locked) */}
        {isSelected && !element.locked && (
          <>
            {/* Corner handles - larger and more visible */}
            <div
              className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-nw-resize hover:bg-blue-50 hover:scale-125 transition-all shadow-md"
              onMouseDown={(e) => handleResizeStart(e, 'nw')}
            />
            <div
              className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-ne-resize hover:bg-blue-50 hover:scale-125 transition-all shadow-md"
              onMouseDown={(e) => handleResizeStart(e, 'ne')}
            />
            <div
              className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-sw-resize hover:bg-blue-50 hover:scale-125 transition-all shadow-md"
              onMouseDown={(e) => handleResizeStart(e, 'sw')}
            />
            <div
              className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 rounded-full cursor-se-resize hover:bg-blue-50 hover:scale-125 transition-all shadow-md"
              onMouseDown={(e) => handleResizeStart(e, 'se')}
            />

            {/* Edge handles - visible on hover */}
            <div
              className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-white border border-blue-500 rounded-full cursor-n-resize opacity-0 group-hover:opacity-100 hover:bg-blue-50 transition-all"
              onMouseDown={(e) => handleResizeStart(e, 'n')}
            />
            <div
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 bg-white border border-blue-500 rounded-full cursor-s-resize opacity-0 group-hover:opacity-100 hover:bg-blue-50 transition-all"
              onMouseDown={(e) => handleResizeStart(e, 's')}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-6 bg-white border border-blue-500 rounded-full cursor-w-resize opacity-0 group-hover:opacity-100 hover:bg-blue-50 transition-all"
              onMouseDown={(e) => handleResizeStart(e, 'w')}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 -right-1 w-2 h-6 bg-white border border-blue-500 rounded-full cursor-e-resize opacity-0 group-hover:opacity-100 hover:bg-blue-50 transition-all"
              onMouseDown={(e) => handleResizeStart(e, 'e')}
            />

            {/* Action buttons - Canva style */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex gap-1 bg-white rounded-lg shadow-xl p-1.5 border border-gray-200">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  duplicateElement(element.id);
                }}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title="Duplicate"
              >
                <Copy className="w-4 h-4 text-gray-700" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleLock(element.id);
                }}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title={element.locked ? "Unlock" : "Lock"}
              >
                {element.locked ? <Lock className="w-4 h-4 text-gray-700" /> : <Unlock className="w-4 h-4 text-gray-700" />}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  bringToFront(element.id);
                }}
                className="p-1.5 hover:bg-blue-50 rounded transition-colors"
                title="Bring to front"
              >
                <MoveVertical className="w-4 h-4 text-gray-700" />
              </button>
              <div className="w-px bg-gray-200" />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteElement(element.id);
                }}
                className="p-1.5 hover:bg-red-50 rounded transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </>
        )}

        {/* Locked indicator */}
        {element.locked && (
          <div className="absolute top-2 right-2 bg-gray-800 text-white p-1 rounded">
            <Lock className="w-3 h-3" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center w-full h-full overflow-auto bg-gradient-to-br from-gray-50 to-gray-100 p-8 relative">
      {/* Canvas */}
      <div
        ref={canvasRef}
        className="relative bg-white shadow-2xl rounded-sm"
        style={{
          width: `${pageSize.pixelWidth * zoom}px`,
          height: `${pageSize.pixelHeight * zoom}px`,
          transformOrigin: 'top center',
          backgroundImage: showGrid 
            ? 'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)'
            : 'none',
          backgroundSize: showGrid ? `${10 * zoom}px ${10 * zoom}px` : 'auto',
        }}
        onClick={handleCanvasClick}
      >
        {/* Background */}
        {currentPage?.backgroundImage && (
          <img
            src={currentPage.backgroundImage}
            alt="Background"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ zIndex: 0 }}
          />
        )}
        {currentPage?.backgroundColor && (
          <div
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ backgroundColor: currentPage.backgroundColor, zIndex: 0 }}
          />
        )}

        {/* Page info overlay */}
        <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2">
          <span>Page {currentPageIndex + 1} of {data.pages.length}</span>
        </div>

        {/* Page type indicator */}
        <div className="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium capitalize">
          {currentPage?.type} Page
        </div>

        {/* Left Navigation Arrow - Middle of sheet */}
        <button
          onClick={() => {
            if (currentPageIndex > 0) {
              onPageChange(currentPageIndex - 1);
              toast.success(`Navigated to page ${currentPageIndex}`);
            }
          }}
          disabled={currentPageIndex === 0}
          className={`absolute -left-16 top-1/2 -translate-y-1/2 p-3 rounded-full shadow-xl transition-all z-10 ${
            currentPageIndex === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
              : 'bg-white text-gray-800 hover:bg-blue-500 hover:text-white hover:scale-110 hover:shadow-2xl'
          }`}
          title={currentPageIndex === 0 ? 'First page' : 'Previous page'}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Right Navigation Arrow - Middle of sheet */}
        <button
          onClick={() => {
            if (currentPageIndex < data.pages.length - 1) {
              onPageChange(currentPageIndex + 1);
              toast.success(`Navigated to page ${currentPageIndex + 2}`);
            }
          }}
          disabled={currentPageIndex === data.pages.length - 1}
          className={`absolute -right-16 top-1/2 -translate-y-1/2 p-3 rounded-full shadow-xl transition-all z-10 ${
            currentPageIndex === data.pages.length - 1
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-50'
              : 'bg-white text-gray-800 hover:bg-blue-500 hover:text-white hover:scale-110 hover:shadow-2xl'
          }`}
          title={currentPageIndex === data.pages.length - 1 ? 'Last page' : 'Next page'}
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Elements */}
        <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', width: pageSize.pixelWidth, height: pageSize.pixelHeight }}>
          {[...(currentPage?.elements || [])]
            .sort((a, b) => a.zIndex - b.zIndex)
            .map(element => renderElement(element))}
        </div>
      </div>
    </div>
  );
};

export default EditableBookletTemplate;
