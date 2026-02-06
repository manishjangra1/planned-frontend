'use client';

import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Image as ImageIcon,
  Type,
  Film,
  Music,
  Maximize2,
  Grid3x3,
  X
} from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { Tooltip } from '@mui/material';
// import LazyImg from '@/app/components/shared/LazyImg';

// Graphic interface for slideshow
interface SlideGraphic {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

// Sanitize graphic URLs to prevent XSS via data: or javascript: URIs
const sanitizeGraphicUrl = (url: string): string => {
  if (!url) return '';
  try {
    const parsed = new URL(url, window.location.origin);
    if (!['http:', 'https:', 'blob:'].includes(parsed.protocol)) {
      return '';
    }
    return url;
  } catch {
    return '';
  }
};

// Graphic Component
const DraggableGraphic = ({ 
  graphic, 
  onUpdate, 
  onDelete, 
  isSelected, 
  onSelect, 
  parentRef 
}: { 
  graphic: SlideGraphic, 
  onUpdate: (g: SlideGraphic) => void, 
  onDelete: (id: string) => void,
  isSelected: boolean,
  onSelect: (id: string) => void,
  parentRef: React.RefObject<HTMLDivElement> 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartRef = React.useRef({ x: 0, y: 0 });
  const graphicStartRef = React.useRef({ x: 0, y: 0, width: 0, height: 0 });
  const resizeHandleRef = React.useRef<string | null>(null);
  const handleMouseMoveRef = React.useRef<((e: MouseEvent) => void)>(() => {});
  const handleMouseUpRef = React.useRef<(() => void)>(() => {});
  const graphicIdRef = React.useRef(graphic.id);
  graphicIdRef.current = graphic.id;

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent sliding swipe
    e.preventDefault();
    onSelect(graphic.id);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    graphicStartRef.current = { x: graphic.x, y: graphic.y, width: graphic.width, height: graphic.height };
  };

  const handleResizeStart = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    e.preventDefault();
    onSelect(graphic.id);
    setIsResizing(true);
    resizeHandleRef.current = handle;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    graphicStartRef.current = {
      x: graphic.x,
      y: graphic.y,
      width: graphic.width,
      height: graphic.height
    };
  };

  // Touch version of resize start for mobile
  const handleResizeTouchStart = (e: React.TouchEvent, handle: string) => {
    e.stopPropagation();
    onSelect(graphic.id);
    setIsResizing(true);
    resizeHandleRef.current = handle;
    dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    graphicStartRef.current = { x: graphic.x, y: graphic.y, width: graphic.width, height: graphic.height };
  };

  // Touch version of drag start for mobile
  const handleDragTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    onSelect(graphic.id);
    setIsDragging(true);
    dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    graphicStartRef.current = { x: graphic.x, y: graphic.y, width: graphic.width, height: graphic.height };
  };

  const handleTouchMoveRef = React.useRef<((e: TouchEvent) => void)>(() => {});
  const handleTouchEndRef = React.useRef<(() => void)>(() => {});

  // Force cleanup on unmount to prevent lingering listeners mid-drag
  React.useEffect(() => {
    return () => {
      window.removeEventListener('mousemove', handleMouseMoveRef.current);
      window.removeEventListener('mouseup', handleMouseUpRef.current);
      window.removeEventListener('touchmove', handleTouchMoveRef.current);
      window.removeEventListener('touchend', handleTouchEndRef.current);
    };
  }, []);

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!parentRef.current) return;
      const parentRect = parentRef.current.getBoundingClientRect();

      if (isDragging) {
        const dx = ((e.clientX - dragStartRef.current.x) / parentRect.width) * 100;
        const dy = ((e.clientY - dragStartRef.current.y) / parentRect.height) * 100;

        onUpdate({
          id: graphicIdRef.current,
          url: graphic.url,
          rotation: graphic.rotation,
          width: graphicStartRef.current.width,
          height: graphicStartRef.current.height,
          x: graphicStartRef.current.x + dx,
          y: graphicStartRef.current.y + dy
        });
      } else if (isResizing && resizeHandleRef.current) {
        const dxPx = e.clientX - dragStartRef.current.x;
        const dyPx = e.clientY - dragStartRef.current.y;

        // Convert pixel delta to percentage delta for position updates
        const dxPercent = (dxPx / parentRect.width) * 100;
        const dyPercent = (dyPx / parentRect.height) * 100;

        let newWidth = graphicStartRef.current.width;
        let newHeight = graphicStartRef.current.height;
        let newX = graphicStartRef.current.x;
        let newY = graphicStartRef.current.y;

        // Aspect ratio preservation could be added here
        switch (resizeHandleRef.current) {
          case 'se':
            newWidth += dxPx;
            newHeight += dyPx;
            // Center moves by half the delta to keep top-left fixed?
            // Since x,y are Center, growing Width by dx means center moves right by dx/2
            newX += dxPercent / 2;
            newY += dyPercent / 2;
            break;
          case 'sw':
            newWidth -= dxPx;
            newHeight += dyPx;
            newX += dxPercent / 2; // Actually we moved left, simply adding half delta works for center?
            newY += dyPercent / 2;
            break;
          case 'ne':
            newWidth += dxPx;
            newHeight -= dyPx;
            newX += dxPercent / 2;
            newY += dyPercent / 2;
            break;
          case 'nw':
            newWidth -= dxPx;
            newHeight -= dyPx;
            newX += dxPercent / 2;
            newY += dyPercent / 2;
            break;
        }

        // Clamp dimensions to prevent negative values from intermediate calculations
        newWidth = Math.max(20, newWidth);
        newHeight = Math.max(20, newHeight);

        // Clamp position to stay within bounds (0 to 100)
        newX = Math.max(0, Math.min(100 - newWidth, newX));
        newY = Math.max(0, Math.min(100 - newHeight, newY));

        onUpdate({
          id: graphicIdRef.current,
          url: graphic.url,
          rotation: graphic.rotation,
          width: newWidth,
          height: newHeight,
          x: newX,
          y: newY
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      resizeHandleRef.current = null;
    };

    // Touch equivalents: extract touch coordinates and delegate to mouse logic
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        const fakeMouseEvent = { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY } as MouseEvent;
        handleMouseMove(fakeMouseEvent);
      }
    };
    const handleTouchEnd = () => {
      handleMouseUp();
    };

    // Store in refs so unmount cleanup can reliably remove them
    handleMouseMoveRef.current = handleMouseMove;
    handleMouseUpRef.current = handleMouseUp;
    handleTouchMoveRef.current = handleTouchMove;
    handleTouchEndRef.current = handleTouchEnd;

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, isResizing, graphic, onUpdate, parentRef]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = 1; // 1% increment
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        onUpdate({ ...graphic, x: graphic.x - step });
        break;
      case 'ArrowRight':
        e.preventDefault();
        onUpdate({ ...graphic, x: graphic.x + step });
        break;
      case 'ArrowUp':
        e.preventDefault();
        onUpdate({ ...graphic, y: graphic.y - step });
        break;
      case 'ArrowDown':
        e.preventDefault();
        onUpdate({ ...graphic, y: graphic.y + step });
        break;
      case 'Delete':
      case 'Backspace':
        e.preventDefault();
        onDelete(graphic.id);
        break;
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: `${graphic.y}%`,
        left: `${graphic.x}%`,
        width: `${graphic.width}px`,
        height: `${graphic.height}px`,
        transform: `translate(-50%, -50%) rotate(${graphic.rotation || 0}deg)`,
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isSelected ? 30 : 20, // High z-index when selected
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleDragTouchStart}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="img"
      aria-label={`Graphic sticker at position ${Math.round(graphic.x)}%, ${Math.round(graphic.y)}%`}
      className="group"
    >
      <img
        src={sanitizeGraphicUrl(graphic.url)}
        alt="Graphic"
        className={`w-full h-full object-contain pointer-events-none transition-all ${isSelected ? 'drop-shadow-lg' : ''}`}
        draggable={false}
      />
      
      {/* Selection Border */}
      {isSelected && (
        <div className="absolute inset-0 border-2 border-blue-500 rounded-sm pointer-events-none"></div>
      )}

      {/* Resize Handles & Controls - Only visible when selected */}
      {isSelected && (
        <>
          {/* Delete Button */}
          <button
            className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 z-50 pointer-events-auto cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(graphic.id);
            }}
          >
            <X size={14} />
          </button>

          {/* Resize Handles */}
          {['nw', 'ne', 'sw', 'se'].map((handle) => (
            <div
              key={handle}
              className={`absolute w-3 h-3 bg-white border-2 border-blue-500 rounded-full z-40 pointer-events-auto
                ${handle === 'nw' ? '-top-1.5 -left-1.5 cursor-nw-resize' : ''}
                ${handle === 'ne' ? '-top-1.5 -right-1.5 cursor-ne-resize' : ''}
                ${handle === 'sw' ? '-bottom-1.5 -left-1.5 cursor-sw-resize' : ''}
                ${handle === 'se' ? '-bottom-1.5 -right-1.5 cursor-se-resize' : ''}
              `}
              onMouseDown={(e) => handleResizeStart(e, handle)}
              onTouchStart={(e) => handleResizeTouchStart(e, handle)}
            />
          ))}
        </>
      )}
    </div>
  );
};

interface SlideViewerProps {
  slides: any[];
  currentSlide: number;
  onPrevSlide: () => void;
  onNextSlide: () => void;
  onSelectSlide: (index: number) => void;
  viewMode?: 'grid' | 'list' | 'filmstrip';
  isPlaying?: boolean;
  transition?: string;
  textBackgroundColor?: string;
  className?: string;
  onUpdateGraphics?: (graphics: SlideGraphic[]) => void;
  onUpdateImageSettings?: (settings: { zoom: number; rotation: number; pan: { x: number; y: number } }) => void;
}

// Frame types matching booklet
export type ImageFrameType = 
  | 'none' 
  | 'square' 
  | 'rounded' 
  | 'oval' 
  | 'circle'
  | 'roundedRectangle'
  | 'vignette'
  | 'featheredEdge'
  | 'cathedral'
  | 'cross'
  | 'halo'
  | 'arched';

// Helper to get frame styles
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
      return { borderRadius: '24px', clipPath: 'none' };
    case 'vignette':
      return {
        borderRadius: '8px',
        maskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
      };
    case 'featheredEdge':
      return {
        borderRadius: '16px',
        maskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
        boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)'
      };
    case 'cathedral':
      return {
        clipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
        WebkitClipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
      };
    case 'cross':
      return {
        clipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
        WebkitClipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
      };
    case 'halo':
      return {
        borderRadius: '50%',
        boxShadow: '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
        border: '2px solid rgba(255, 255, 255, 0.8)'
      };
    case 'arched':
      return { borderRadius: '50% 50% 8px 8px', clipPath: 'none' };
    case 'none':
    default:
      return { borderRadius: '0', clipPath: 'none' };
  }
};

interface ImageWithTextSlideProps {
  imageUrl: string;
  alt: string;
  text: string;
  imageLoading: boolean;
  onImageLoad: () => void;
  zoom: number;
  rotation: number;
  pan: { x: number; y: number };
  frameShape?: ImageFrameType;
  onMouseDown: (e: React.MouseEvent) => void;
  isDragging: boolean;
  graphics?: SlideGraphic[];
  onUpdateGraphic?: (graphic: SlideGraphic) => void;
  onDeleteGraphic?: (id: string) => void;
  selectedGraphicId?: string | null;
  onSelectGraphic?: (id: string) => void;
}

const ImageWithTextSlide = React.memo<ImageWithTextSlideProps & { textBackgroundColor?: string }>(({
  imageUrl,
  alt,
  text,
  imageLoading,
  onImageLoad,
  zoom,
  rotation,
  pan,
  textBackgroundColor = '#0d1324',
  frameShape = 'none',
  onMouseDown,
  isDragging,
  graphics,
  onUpdateGraphic,
  onDeleteGraphic,
  selectedGraphicId,
  onSelectGraphic
}) => {
  const textRef = React.useRef<HTMLParagraphElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imageRef = React.useRef<HTMLImageElement>(null);
  const imageContainerRef = React.useRef<HTMLDivElement>(null);

  const rootContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const adjustFontSize = () => {
      if (!textRef.current || !containerRef.current) return;

      const container = containerRef.current;
      const textElement = textRef.current;

      textElement.style.fontSize = '';

      const containerHeight = container.clientHeight;
      const containerWidth = container.clientWidth;

      let fontSize = Math.min(containerWidth * 0.1, containerHeight * 0.5);
      textElement.style.fontSize = `${fontSize}px`;

      while (textElement.scrollHeight > containerHeight && fontSize > 14) {
        fontSize -= 1;
        textElement.style.fontSize = `${fontSize}px`;
      }
    };

    adjustFontSize();
    window.addEventListener('resize', adjustFontSize);
    return () => window.removeEventListener('resize', adjustFontSize);
  }, [text]);

  const displayZoom = imageLoading ? zoom * 1.05 : zoom;

  return (
    <div ref={rootContainerRef} className="relative w-full h-full flex min-h-0 rounded-2xl overflow-hidden bg-black">
      
       {/* Graphics render here to float over entire slide (image + text) */}
       {graphics?.map(g => (
          <DraggableGraphic 
            key={g.id} 
            graphic={g} 
            onUpdate={onUpdateGraphic!} 
            onDelete={onDeleteGraphic || (() => {})}
            isSelected={selectedGraphicId === g.id}
            onSelect={onSelectGraphic || (() => {})}
            parentRef={rootContainerRef} 
          />
        ))}

      <div 
        ref={imageContainerRef}
        className="relative flex-[0_0_70%] h-full flex items-center justify-center p-4 overflow-hidden" 
      >
        <div 
          className="relative w-full h-full text-center overflow-hidden transition-all duration-300 flex items-center justify-center"
          style={{
            ...getFrameStyles(frameShape),
            // Ensure frame fits
            width: frameShape !== 'none' ? '90%' : '100%',
            height: frameShape !== 'none' ? '90%' : '100%',
            aspectRatio: ['circle', 'square', 'halo'].includes(frameShape || '') ? '1/1' : 'auto',
          }}
          onMouseDown={onMouseDown}
        >
          <img
            ref={imageRef}
            src={imageUrl}
            alt={alt}
            className={`transition-all duration-700 ease-out ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              minWidth: '100%',
              minHeight: '100%',
              maxWidth: 'none',
              maxHeight: 'none',
              width: 'auto',
              height: 'auto',
              transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${displayZoom}) rotate(${rotation}deg)`,
              transition: isDragging ? 'none' : 'transform 0.3s ease',
              objectFit: 'contain' // Fallback, though layout sizing overrides mostly
            }}
            onLoad={onImageLoad}
            onError={onImageLoad}
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            draggable={false}
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-tr from-black/35 via-transparent to-black/20 pointer-events-none" />
      </div>

      <div
        ref={containerRef}
        className="flex-[0_0_30%] h-full flex items-center justify-center p-4 sm:p-6 md:p-8"
        style={{ backgroundColor: textBackgroundColor }}
      >
        <div className="w-full h-full rounded-2xl p-4 sm:p-6 md:p-8 overflow-hidden">
          <p
            ref={textRef}
            className="text-white font-semibold leading-snug whitespace-pre-wrap break-words text-center tracking-wide drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
            style={{
              fontFamily: 'var(--font-custom-playfair), "Playfair Display", "Cormorant Garamond", serif',
              lineHeight: '1.3',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              hyphens: 'auto'
            }}
          >
            {text}
          </p>
        </div>
      </div>
    </div>
  );
});

const SlideViewer: React.FC<SlideViewerProps> = ({
  slides,
  currentSlide,
  onPrevSlide,
  onNextSlide,
  onSelectSlide,
  viewMode = 'filmstrip',
  isPlaying = false,
  transition = 'fade',
  textBackgroundColor = '#0d1324',
  className = '',
  onUpdateGraphics,
  onUpdateImageSettings
}) => {

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedGraphicId, setSelectedGraphicId] = useState<string | null>(null);
  
  const [imageLoading, setImageLoading] = useState(true);
  const touchStartRef = React.useRef<number | null>(null);
  const touchEndRef = React.useRef<number | null>(null);
  const pinchStartDistRef = React.useRef<number | null>(null);
  const pinchStartZoomRef = React.useRef<number>(1);
  const imageRef = React.useRef<HTMLImageElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null); // Main viewer container
  const dragRef = React.useRef<{ startX: number, startY: number, initialPanX: number, initialPanY: number } | null>(null);

  // Helper to calculate distance between two touch points (for pinch-to-zoom)
  const getTouchDistance = (touches: React.TouchList) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  // Accessibility: respect prefers-reduced-motion
  const prefersReducedMotion = React.useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // Stable callback for image loading to prevent re-renders
  const handleImageLoad = React.useCallback(() => {
    setImageLoading((prev) => {
      // Only update state if it changes to prevent re-renders
      if (prev) return false;
      return prev;
    });
  }, []);

  // Update parent when settings change
  const updateSettings = (newZoom: number, newRotation: number, newPan: {x: number, y: number}) => {
    if (onUpdateImageSettings) {
      onUpdateImageSettings({
         zoom: newZoom,
         rotation: newRotation,
         pan: newPan
      });
    }
  };

  // Handle zoom
  const handleZoomIn = () => {
    setZoom((prev) => {
      const next = Math.min(prev + 0.25, 3);
      updateSettings(next, rotation, pan);
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(prev - 0.25, 0.5);
      updateSettings(next, rotation, pan);
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    updateSettings(1, 0, { x: 0, y: 0 });
  };

  const handleRotate = () => {
    setRotation((prev) => {
       const next = (prev + 90) % 360;
       updateSettings(zoom, next, pan);
       return next;
    });
  };

  // Image Panning Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    // If clicking on the background/image, deselect graphic
    // We check defaultPrevented to see if a graphic handled it
    if (!e.defaultPrevented) {
        setSelectedGraphicId(null);
    }

    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialPanX: pan.x,
      initialPanY: pan.y
    };
  };

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (isDragging && dragRef.current) {
      const dx = (e.clientX - dragRef.current.startX) / zoom;
      const dy = (e.clientY - dragRef.current.startY) / zoom;
      
      setPan({
        x: dragRef.current.initialPanX + dx,
        y: dragRef.current.initialPanY + dy
      });
    }
  }, [isDragging, zoom]);

  const handleMouseUp = React.useCallback(() => {
    if (isDragging && dragRef.current) {
         // Save final pan state
         // We need current pan calculation or just rely on state? 
         // State 'pan' might be stale in callback if not in dependency. 
         // But we updated state during move.
         // However, access to 'pan' inside useCallback depends on deps.
         // Let's use functional update or refs if needed. 
         // But basically we just need to trigger the save.
         // Since we can't easily get the 'final' pan here without recalculating or adding 'pan' to deps (which re-adds listener)
         // A safe way is to call updateSettings with the latest pan from state? 
         // BUT handleMouseUp doesn't have access to latest 'pan' due to closure if not in deps.
         // And adding 'pan' to deps makes it re-bind on every move.
         // Solution: Use the dragRef to calculate final pos OR assume effect handles it?
         // No, effect shouldn't auto-save on drag.
         // Let's update updateSettings in the MouseMove? No, expensive.
         
         // Let's just defer the save logic to a separate useEffect that watches isDragging?
         // When isDragging goes true -> false, save.
    }
    setIsDragging(false);
    dragRef.current = null;
  }, [isDragging]); // Removed pan from deps

  // Effect to save pan when dragging stops
  useEffect(() => {
     if (!isDragging && onUpdateImageSettings) {
        onUpdateImageSettings({ zoom, rotation, pan });
     }
  }, [isDragging, onUpdateImageSettings]); 
  // Note: we need zoom, rotation, pan in deps here. But only trigger when !isDragging. 
  // Wait, if I add pan to deps, it will trigger on every pan update even if isDragging is true (but we check !isDragging).
  // Yes, but pan updates happen WHILE dragging.
  // So when dragging stops, isDragging changes to false. effect runs. pan is latest. Save happens. Correct.

  // Add global mouse listeners for dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Touch handlers for mobile swipe (using refs to avoid unnecessary re-renders)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.targetTouches[0].clientX;
    touchEndRef.current = null;

    // Pinch-to-zoom: track initial distance between two fingers
    if (e.touches.length === 2) {
      pinchStartDistRef.current = getTouchDistance(e.touches);
      pinchStartZoomRef.current = zoom;
    }

    // Touch-based panning when zoomed in
    if (zoom > 1 && e.touches.length === 1) {
      setIsDragging(true);
      dragRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        initialPanX: pan.x,
        initialPanY: pan.y
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndRef.current = e.targetTouches[0].clientX;

    // Pinch-to-zoom: calculate new zoom from finger distance ratio
    if (e.touches.length === 2 && pinchStartDistRef.current !== null) {
      e.preventDefault();
      const currentDist = getTouchDistance(e.touches);
      const scale = currentDist / pinchStartDistRef.current;
      const newZoom = Math.min(3, Math.max(0.5, pinchStartZoomRef.current * scale));
      setZoom(newZoom);
    }

    // Touch-based panning when zoomed in
    if (isDragging && dragRef.current && e.touches.length === 1) {
      const dx = (e.touches[0].clientX - dragRef.current.startX) / zoom;
      const dy = (e.touches[0].clientY - dragRef.current.startY) / zoom;
      setPan({ x: dragRef.current.initialPanX + dx, y: dragRef.current.initialPanY + dy });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    // End touch-based panning
    if (isDragging) setIsDragging(false);

    // Reset pinch state when fewer than 2 fingers remain
    if (e.touches.length < 2) {
      pinchStartDistRef.current = null;
    }

    if (touchStartRef.current === null || touchEndRef.current === null) return;

    const distance = touchStartRef.current - touchEndRef.current;
    const isLeftSwipe = distance > 30;
    const isRightSwipe = distance < -30;

    // Only swipe if zoom is 1 and not actively intent on panning details
    if (zoom === 1) {
       if (isLeftSwipe) {
         onNextSlide();
       }
       if (isRightSwipe) {
         onPrevSlide();
       }
    }

    touchStartRef.current = null;
    touchEndRef.current = null;
  };

  // Restoring saved settings
  useEffect(() => {
    const savedSettings = slides[currentSlide]?.imageSettings;
    if (savedSettings) {
      setZoom(savedSettings.zoom);
      setRotation(savedSettings.rotation);
      setPan(savedSettings.pan);
    } else {
      setZoom(1);
      setRotation(0);
      setPan({ x: 0, y: 0 });
    }
    setImageLoading(true);
    setSelectedGraphicId(null);
  }, [currentSlide]); // Only update when switching slides, not when slides updates (avoids loop)

  // Reset image loading state when slide changes so the loading indicator shows again
  React.useEffect(() => {
    setImageLoading(true);
  }, [currentSlide]);

  // Graphics update helper
  const handleGraphicUpdate = (updatedGraphic: SlideGraphic) => {
    if (!onUpdateGraphics || !slides[currentSlide]?.graphics) return;
    
    const updatedGraphics = slides[currentSlide].graphics.map((g: SlideGraphic) => 
      g.id === updatedGraphic.id ? updatedGraphic : g
    );
    onUpdateGraphics(updatedGraphics);
  };
  
  const handleGraphicDelete = (graphicId: string) => {
    if (!onUpdateGraphics || !slides[currentSlide]?.graphics) return;
    
    const updatedGraphics = slides[currentSlide].graphics.filter((g: SlideGraphic) => g.id !== graphicId);
    onUpdateGraphics(updatedGraphics);
    setSelectedGraphicId(null);
  };

  const handleSelectGraphic = (id: string) => {
    setSelectedGraphicId(id);
  };

  // Memoize current slide's graphics array to prevent unnecessary re-renders
  const currentGraphics = React.useMemo(() => slides[currentSlide]?.graphics || [], [slides, currentSlide]);

  // Get transition class
  // ... (rest of the file stays same)

  // Get transition class - returns empty string for 'none' or when user prefers reduced motion
  const getTransitionClass = () => {
    if (prefersReducedMotion) return 'transition-none';
    switch (transition) {
      case 'none':
        return ''; // No transition
      case 'slide':
        return 'transition-transform duration-500 ease-in-out';
      case 'zoom':
        return 'transition-all duration-700 ease-in-out scale-95 hover:scale-100';
      case 'flip':
        return 'transition-all duration-600 transform-gpu';
      case 'fade':
      default:
        return 'transition-opacity duration-500 ease-in-out';
    }
  };

  // Get slide type icon
  const getSlideTypeIcon = (fileType: string) => {
    switch (fileType) {
      case 'image':
        return <ImageIcon className="w-3 h-3" />;
      case 'text':
        return <Type className="w-3 h-3" />;
      case 'video':
        return <Film className="w-3 h-3" />;
      case 'audio':
        return <Music className="w-3 h-3" />;
      default:
        return null;
    }
  };

  return (
    <>
      <div className={className || "relative h-[500px] md:h-[600px] bg-gray-100 overflow-hidden"}>
        <div
          className="absolute inset-0 flex items-center justify-center"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className={`relative w-full h-full ${getTransitionClass()}`}>
            {slides && slides.length > 0 ? (
              <div 
                ref={containerRef}
                className="w-full h-full flex items-center justify-center p-4 relative"
              >
                {slides[currentSlide]?.fileType === 'video' && (
                  <video
                    src={slides[currentSlide]?.downloadUrl}
                    controls
                    autoPlay
                    className="w-full h-full object-contain rounded-lg shadow-2xl"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transition: 'transform 0.3s ease'
                    }}
                  />
                )}

                {slides[currentSlide]?.fileType === 'text' && (
                  <div
                    className="w-[80%] max-w-4xl h-auto min-h-[300px] flex items-center justify-center bg-gradient-to-br from-white to-gray-100 text-gray-800 p-8 rounded-2xl shadow-2xl"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      transition: 'transform 0.3s ease'
                    }}
                  >
                    <p className="text-2xl md:text-3xl italic text-center leading-relaxed font-serif">
                      "{slides[currentSlide]?.textContent}"
                    </p>
                  </div>
                )}

                {slides[currentSlide]?.fileType === 'image' && (
                  <>
                    {slides[currentSlide]?.slideText ? (
                      <ImageWithTextSlide
                        imageUrl={slides[currentSlide]?.downloadUrl}
                        alt={slides[currentSlide]?.title || 'Slide'}
                        text={slides[currentSlide]?.slideText || ''}
                        imageLoading={imageLoading}
                        onImageLoad={handleImageLoad}
                        zoom={zoom}
                        rotation={rotation}
                        pan={pan}
                        textBackgroundColor={textBackgroundColor}
                        frameShape={slides[currentSlide]?.frameShape}
                        onMouseDown={handleMouseDown}
                        isDragging={isDragging}
                        graphics={slides[currentSlide]?.graphics}
                        onUpdateGraphic={handleGraphicUpdate}
                        onDeleteGraphic={handleGraphicDelete}
                        selectedGraphicId={selectedGraphicId}
                        onSelectGraphic={handleSelectGraphic}
                      />
                    ) : (
                      <>
                        <div 
                           className="relative w-full h-full overflow-hidden flex items-center justify-center"
                        >
                           {/* Render Graphics */}
                           {currentGraphics.map((g: SlideGraphic) => (
                              <DraggableGraphic 
                                key={g.id} 
                                graphic={g} 
                                onUpdate={handleGraphicUpdate} 
                                onDelete={handleGraphicDelete}
                                isSelected={selectedGraphicId === g.id}
                                onSelect={handleSelectGraphic}
                                parentRef={containerRef} 
                              />
                            ))}

                           <div
                              className="relative overflow-hidden transition-all duration-300 flex items-center justify-center"
                              style={{
                                ...getFrameStyles(slides[currentSlide]?.frameShape),
                                // Use flexible width/height but constrain
                                width: slides[currentSlide]?.frameShape && slides[currentSlide]?.frameShape !== 'none' ? '85%' : '100%',
                                height: slides[currentSlide]?.frameShape && slides[currentSlide]?.frameShape !== 'none' ? '85%' : '100%',
                                // For certain shapes, aspect ratio 1:1 looks better
                                aspectRatio: ['circle', 'square', 'halo'].includes(slides[currentSlide]?.frameShape || '') ? '1/1' : 'auto',
                                position: 'relative'
                              }}
                              tabIndex={0}
                              onMouseDown={handleMouseDown}
                              onKeyDown={(e) => {
                                if (zoom > 1) {
                                  const step = 10;
                                  if (e.key === 'ArrowLeft') { e.preventDefault(); setPan(p => ({ ...p, x: p.x + step })); }
                                  if (e.key === 'ArrowRight') { e.preventDefault(); setPan(p => ({ ...p, x: p.x - step })); }
                                  if (e.key === 'ArrowUp') { e.preventDefault(); setPan(p => ({ ...p, y: p.y + step })); }
                                  if (e.key === 'ArrowDown') { e.preventDefault(); setPan(p => ({ ...p, y: p.y - step })); }
                                }
                              }}
                              onTouchStart={(e) => {
                                // Pinch-to-zoom: track initial distance between two fingers
                                if (e.touches.length === 2) {
                                  pinchStartDistRef.current = getTouchDistance(e.touches);
                                  pinchStartZoomRef.current = zoom;
                                }
                                // Touch-based panning when zoomed in
                                if (zoom > 1 && e.touches.length === 1) {
                                  setIsDragging(true);
                                  dragRef.current = {
                                    startX: e.touches[0].clientX,
                                    startY: e.touches[0].clientY,
                                    initialPanX: pan.x,
                                    initialPanY: pan.y
                                  };
                                }
                              }}
                              onTouchMove={(e) => {
                                // Pinch-to-zoom: calculate new zoom from finger distance ratio
                                if (e.touches.length === 2 && pinchStartDistRef.current !== null) {
                                  e.preventDefault();
                                  const currentDist = getTouchDistance(e.touches);
                                  const scale = currentDist / pinchStartDistRef.current;
                                  const newZoom = Math.min(3, Math.max(0.5, pinchStartZoomRef.current * scale));
                                  setZoom(newZoom);
                                }
                                // Touch-based panning when zoomed in
                                if (isDragging && dragRef.current && e.touches.length === 1) {
                                  const dx = (e.touches[0].clientX - dragRef.current.startX) / zoom;
                                  const dy = (e.touches[0].clientY - dragRef.current.startY) / zoom;
                                  setPan({ x: dragRef.current.initialPanX + dx, y: dragRef.current.initialPanY + dy });
                                }
                              }}
                              onTouchEnd={(e) => {
                                if (isDragging) setIsDragging(false);
                                // Reset pinch state when fewer than 2 fingers remain
                                if (e.touches.length < 2) {
                                  pinchStartDistRef.current = null;
                                }
                              }}
                           >
                            <img
                              ref={imageRef}
                              src={slides[currentSlide]?.downloadUrl}
                              alt={slides[currentSlide]?.title || 'Slide'}
                              className={`transition-all duration-700 ease-out ${imageLoading ? 'opacity-0' : 'opacity-100'} ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                              style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                minWidth: '100%',
                                minHeight: '100%',
                                maxWidth: 'none',
                                maxHeight: 'none',
                                width: 'auto',
                                height: 'auto',
                                transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom}) rotate(${rotation}deg)`,
                                transition: isDragging ? 'none' : 'transform 0.3s ease, opacity 0.5s ease'
                              }}
                              onLoad={() => setImageLoading(false)}
                              onError={() => setImageLoading(false)}
                              crossOrigin="anonymous"
                              referrerPolicy="no-referrer"
                              draggable={false}
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
                {slides[currentSlide]?.fileType === 'audio' && (
                  <div className='w-full h-full gap-4 flex flex-col items-center justify-center'>
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8">
                      <AudioPlayer
                        item={slides[currentSlide]}
                        onEdit={() => { }}
                        onDelete={() => { }}
                        isPlaying={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-gray-500 text-lg">No slides available</p>
              </div>
            )}

            {/* Enhanced Navigation Controls */}
            {slides && slides.length > 0 && (
              <>
                <button
                  onClick={onPrevSlide}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all group"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-8 sm:h-8 group-hover:scale-110 transition-transform" />
                </button>

                <button
                  onClick={onNextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all group"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-5 h-5 sm:w-8 sm:h-8 group-hover:scale-110 transition-transform" />
                </button>

                {/* Slide Counter */}
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2">
                  <span className="text-white font-medium">{currentSlide + 1} / {slides.length}</span>
                  {getSlideTypeIcon(slides[currentSlide]?.fileType)}
                </div>

                {/* Image Controls (only for images) */}
                {slides[currentSlide]?.fileType === 'image' && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md px-3 py-2 rounded-full flex items-center gap-2">
                    <Tooltip title="Zoom Out">
                      <button
                        onClick={handleZoomOut}
                        className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                        aria-label="Zoom out"
                      >
                        <ZoomOut className="w-5 h-5" />
                      </button>
                    </Tooltip>

                    <span className="text-white text-sm font-medium px-2" aria-live="polite" aria-atomic="true">
                      {Math.round(zoom * 100)}%
                    </span>

                    <Tooltip title="Zoom In">
                      <button
                        onClick={handleZoomIn}
                        className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                        aria-label="Zoom in"
                      >
                        <ZoomIn className="w-5 h-5" />
                      </button>
                    </Tooltip>

                    <div className="w-px h-6 bg-white/30 mx-1" />

                    <Tooltip title="Rotate">
                      <button
                        onClick={handleRotate}
                        className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                        aria-label="Rotate"
                      >
                        <RotateCw className="w-5 h-5" />
                      </button>
                    </Tooltip>

                    {/* <Tooltip title="Reset">
                      <button
                        onClick={handleResetZoom}
                        className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                        aria-label="Reset view"
                      >
                        <Maximize2 className="w-5 h-5" />
                      </button>
                    </Tooltip> */}
                  </div>
                )}

              </>
            )}
          </div>
        </div>
      </div>

      {/* Thumbnail Strip */}
      <div className="bg-gradient-to-b from-gray-100 to-gray-50 p-4">
        {viewMode === 'filmstrip' && (
          <div className="flex items-center space-x-4 overflow-x-auto pb-2 px-2">
            {slides && slides.map((slide, index) => (
              <button
                key={slide._id}
                onClick={() => onSelectSlide(index)}
                className={`relative flex-shrink-0 w-32 h-20 md:w-40 md:h-24 rounded-xl overflow-hidden transition-all duration-300 ${currentSlide === index
                  ? 'ring-4 ring-[#425586] shadow-xl scale-105'
                  : 'hover:shadow-lg hover:scale-102 active:scale-100 opacity-70 hover:opacity-100'
                  }`}
              >
                {slide.fileType === 'image' && (
                  <img
                    src={slide.downloadUrl}
                    alt={slide.title || `Slide ${index + 1}`}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                  />
                )}
                {slide.fileType === 'video' && (
                  <video
                    src={slide.downloadUrl}
                    muted
                    className="w-full h-full object-cover"
                  />
                )}
                {slide.fileType === 'text' && (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100 p-2">
                    <Type className="w-6 h-6 text-gray-600" />
                  </div>
                )}
                {slide.fileType === 'audio' && (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-100 to-orange-100 p-2">
                    <Music className="w-6 h-6 text-gray-600" />
                  </div>
                )}

                {currentSlide === index && (
                  <div className="absolute inset-0 bg-[#425586]/20 flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-1">
                  <p className="text-white text-xs font-medium text-center">{index + 1}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {viewMode === 'grid' && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 p-2">
            {slides && slides.map((slide, index) => (
              <button
                key={slide._id}
                onClick={() => onSelectSlide(index)}
                className={`relative aspect-square rounded-lg overflow-hidden transition-all duration-300 ${currentSlide === index
                  ? 'ring-2 ring-[#425586] shadow-lg scale-105'
                  : 'hover:shadow-md hover:scale-102 active:scale-100'
                  }`}
              >
                {slide.fileType === 'image' && (
                  <img
                    src={slide.downloadUrl}
                    alt={slide.title || `Slide ${index + 1}`}
                    className="w-full h-full object-cover"
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                  />
                )}
                {slide.fileType === 'video' && (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200">
                    <Film className="w-6 h-6 text-gray-500" />
                  </div>
                )}
                {slide.fileType === 'text' && (
                  <div className="w-full h-full flex items-center justify-center bg-blue-100">
                    <Type className="w-6 h-6 text-blue-600" />
                  </div>
                )}
                {slide.fileType === 'audio' && (
                  <div className="w-full h-full flex items-center justify-center bg-pink-100">
                    <Music className="w-6 h-6 text-pink-600" />
                  </div>
                )}

                <div className="absolute top-1 right-1 bg-black/50 rounded px-1 py-0.5">
                  <p className="text-white text-xs font-bold">{index + 1}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default React.memo(SlideViewer);