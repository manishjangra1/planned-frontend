'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  X,
  RefreshCcw,
  Maximize,
  Minimize,
  Crop,
  Play,
  Pause
} from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { Tooltip } from '@mui/material';
import SlideCanvas from './canvas/SlideCanvas';
import type { SlideGraphic, ImageFrameType, SlideElement } from '@/app/types/slideshow.types';
import { getFrameStyles } from '@/app/utils/slideshow.utils';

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

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent sliding swipe
    e.preventDefault();
    onSelect(graphic.id);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    graphicStartRef.current = { x: graphic.x, y: graphic.y, width: 0, height: 0 };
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

  // Stable refs to avoid tearing down / re-attaching window listeners every
  // frame during drag or resize.
  const graphicRef = React.useRef(graphic);
  const onUpdateRef = React.useRef(onUpdate);
  graphicRef.current = graphic;
  onUpdateRef.current = onUpdate;

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!parentRef.current) return;
      const parentRect = parentRef.current.getBoundingClientRect();

      if (isDragging) {
        const dx = ((e.clientX - dragStartRef.current.x) / parentRect.width) * 100;
        const dy = ((e.clientY - dragStartRef.current.y) / parentRect.height) * 100;

        onUpdateRef.current({
          ...graphicRef.current,
          x: graphicStartRef.current.x + dx,
          y: graphicStartRef.current.y + dy
        });
      } else if (isResizing && resizeHandleRef.current) {
        const dxPx = e.clientX - dragStartRef.current.x;
        const dyPx = e.clientY - dragStartRef.current.y;

        const dxPercent = (dxPx / parentRect.width) * 100;
        const dyPercent = (dyPx / parentRect.height) * 100;

        let newWidth = graphicStartRef.current.width;
        let newHeight = graphicStartRef.current.height;
        let newX = graphicStartRef.current.x;
        let newY = graphicStartRef.current.y;

        switch (resizeHandleRef.current) {
          case 'se':
            newWidth += dxPx;
            newHeight += dyPx;
            newX += dxPercent / 2;
            newY += dyPercent / 2;
            break;
          case 'sw':
            newWidth -= dxPx;
            newHeight += dyPx;
            newX += dxPercent / 2;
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

        onUpdateRef.current({
          ...graphicRef.current,
          width: Math.max(20, newWidth),
          height: Math.max(20, newHeight),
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

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, parentRef]);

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
      className="group"
    >
      <img
        src={graphic.url}
        alt="Graphic"
        className={`w-full h-full object-contain pointer-events-none transition ${isSelected ? 'drop-shadow-lg' : ''}`}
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
  viewMode?: 'grid' | 'list' | 'filmstrip' | 'none';
  isPlaying?: boolean;
  transition?: string;
  textBackgroundColor?: string;
  backgroundColor?: string;
  className?: string;
  onUpdateGraphics?: (graphics: SlideGraphic[]) => void;
  onUpdateImageSettings?: (settings: { zoom: number; rotation: number; pan: { x: number; y: number } }) => void;
  onUpdateElements?: (elements: SlideElement[]) => void;
  onTogglePlay?: () => void;
  fontFamily?: string;
}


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
  backgroundColor?: string;
  fontFamily?: string;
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
  onSelectGraphic,
  backgroundColor,
  fontFamily,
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

  const displayZoom = zoom;

  return (
    <div ref={rootContainerRef} className="relative w-full h-full flex min-h-0 rounded-2xl overflow-hidden" style={{ background: backgroundColor || 'black' }}>

      {/* Graphics render here to float over entire slide (image + text) */}
      {graphics?.map(g => (
        <DraggableGraphic
          key={g.id}
          graphic={g}
          onUpdate={onUpdateGraphic!}
          onDelete={onDeleteGraphic || (() => { })}
          isSelected={selectedGraphicId === g.id}
          onSelect={onSelectGraphic || (() => { })}
          parentRef={rootContainerRef}
        />
      ))}

      <div
        ref={imageContainerRef}
        className="relative flex-[0_0_70%] h-full flex items-center justify-center p-4 overflow-hidden"
      >
        <div
          className="relative w-full h-full text-center overflow-hidden transition duration-300 flex items-center justify-center"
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
            className={`transition duration-700 ease-out ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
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
              objectFit: 'contain'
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
        <div className="w-full h-full rounded-2xl p-4 sm:p-6 md:p-8 overflow-y-auto custom-scrollbar">
          <p
            ref={textRef}
            className="text-white font-semibold leading-snug whitespace-pre-wrap break-words text-center tracking-wide drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
            style={{
              fontFamily: fontFamily || 'var(--font-custom-playfair), "Playfair Display", "Cormorant Garamond", serif',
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
  backgroundColor,
  className = '',
  onUpdateGraphics,
  onUpdateImageSettings,
  onUpdateElements,
  onTogglePlay,
  fontFamily
}) => {

  const [zoom, setZoom] = useState(0.5);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedGraphicId, setSelectedGraphicId] = useState<string | null>(null);

  const [imageLoading, setImageLoading] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const imageRef = React.useRef<HTMLImageElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null); // Main viewer container
  const dragRef = React.useRef<{ startX: number, startY: number, initialPanX: number, initialPanY: number } | null>(null);

  // Stable callback for image loading to prevent re-renders
  const handleImageLoad = React.useCallback(() => {
    setImageLoading((prev) => {
      // Only update state if it changes to prevent re-renders
      if (prev) return false;
      return prev;
    });
  }, []);

  // Update parent when settings change
  const updateSettings = (newZoom: number, newRotation: number, newPan: { x: number, y: number }) => {
    if (onUpdateImageSettings) {
      onUpdateImageSettings({
        zoom: newZoom,
        rotation: newRotation,
        pan: newPan
      });
    }
  };

  // Refs for tracking latest state to avoid stale closures in event handlers
  const stateRef = React.useRef({ zoom, rotation, pan });
  useEffect(() => {
    stateRef.current = { zoom, rotation, pan };
  }, [zoom, rotation, pan]);

  const onUpdateImageSettingsRef = React.useRef(onUpdateImageSettings);
  onUpdateImageSettingsRef.current = onUpdateImageSettings;

  const pushSettingsToParent = useCallback(() => {
    if (onUpdateImageSettingsRef.current && slides[currentSlide]) {
      const { zoom: curZoom, rotation: curRot, pan: curPan } = stateRef.current;
      const saved = slides[currentSlide].imageSettings;

      // Only push if different from what's in props
      if (
        saved?.zoom !== curZoom ||
        saved?.rotation !== curRot ||
        saved?.pan?.x !== curPan.x ||
        saved?.pan?.y !== curPan.y
      ) {
        onUpdateImageSettingsRef.current({ zoom: curZoom, rotation: curRot, pan: curPan });
      }
    }
  }, [slides, currentSlide]);

  // Handle zoom
  const handleZoomIn = () => {
    setZoom((prev) => {
      const next = Math.min(prev + 0.25, 3);
      setTimeout(pushSettingsToParent, 0);
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(prev - 0.25, 0.5);
      setTimeout(pushSettingsToParent, 0);
      return next;
    });
  };

  const handleResetZoom = () => {
    const nextZoom = 0.5;
    const nextRot = 0;
    const nextPan = { x: 0, y: 0 };
    setZoom(nextZoom);
    setRotation(nextRot);
    setPan(nextPan);
    if (onUpdateImageSettings) {
      onUpdateImageSettings({ zoom: nextZoom, rotation: nextRot, pan: nextPan });
    }
  };

  const handleRotate = () => {
    setRotation((prev) => {
      const next = (prev + 90) % 360;
      setTimeout(pushSettingsToParent, 0);
      return next;
    });
  };

  const handleFill = () => {
    const nextZoom = 1.5;
    const nextPan = { x: 0, y: 0 };
    setZoom(nextZoom);
    setPan(nextPan);
    if (onUpdateImageSettings) {
      onUpdateImageSettings({ zoom: nextZoom, rotation: rotation, pan: nextPan });
    }
  };

  const handleFit = () => {
    const nextZoom = 0.5;
    const nextPan = { x: 0, y: 0 };
    setZoom(nextZoom);
    setPan(nextPan);
    if (onUpdateImageSettings) {
      onUpdateImageSettings({ zoom: nextZoom, rotation: rotation, pan: nextPan });
    }
  };

  // Image Panning Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!e.defaultPrevented) {
      setSelectedGraphicId(null);
    }
    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialPanX: stateRef.current.pan.x,
      initialPanY: stateRef.current.pan.y
    };
  };

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (isDragging && dragRef.current) {
      const dx = (e.clientX - dragRef.current.startX) / stateRef.current.zoom;
      const dy = (e.clientY - dragRef.current.startY) / stateRef.current.zoom;

      setPan({
        x: dragRef.current.initialPanX + dx,
        y: dragRef.current.initialPanY + dy
      });
    }
  }, [isDragging]);

  const handleMouseUp = React.useCallback(() => {
    if (isDragging) {
      pushSettingsToParent();
    }
    setIsDragging(false);
    dragRef.current = null;
  }, [isDragging, pushSettingsToParent]);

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

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (stateRef.current.zoom === 1) {
      if (distance > 50) onNextSlide();
      if (distance < -50) onPrevSlide();
    }
  };

  // Restoring saved settings - SYNC FROM PROPS
  useEffect(() => {
    const saved = slides[currentSlide]?.imageSettings;
    if (saved) {
      if (saved.zoom !== zoom) setZoom(saved.zoom);
      if (saved.rotation !== rotation) setRotation(saved.rotation);
      if (saved.pan?.x !== pan.x || saved.pan?.y !== pan.y) {
        setPan({ x: saved.pan.x, y: saved.pan.y });
      }
    } else {
      if (zoom !== 0.5) setZoom(0.5);
      if (rotation !== 0) setRotation(0);
      if (pan.x !== 0 || pan.y !== 0) setPan({ x: 0, y: 0 });
    }
    setImageLoading(true);
    setSelectedGraphicId(null);
  }, [currentSlide, slides[currentSlide]?.imageSettings]);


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

  // Get transition class
  // ... (rest of the file stays same)

  // Get transition class
  const getTransitionClass = () => {
    switch (transition) {
      case 'slide':
        return 'transition-transform duration-500 ease-in-out';
      case 'zoom':
        return 'transition duration-700 ease-in-out scale-95 hover:scale-100';
      case 'flip':
        return 'transition duration-600 transform-gpu';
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
      <div className={className || "relative w-full h-full bg-gray-100 overflow-hidden"}>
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
                <SlideCanvas
                  templateId={slides[currentSlide]?.templateId}
                  elements={slides[currentSlide]?.elements}
                  slideImageUrl={slides[currentSlide]?.downloadUrl}
                  slideText={slides[currentSlide]?.slideText}
                  backgroundColor={slides[currentSlide]?.backgroundColor || backgroundColor}
                  isPlaying={isPlaying}
                  onUpdateElements={onUpdateElements}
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
                      <p className="text-2xl md:text-3xl italic text-center leading-relaxed" style={{ fontFamily }}>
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
                          backgroundColor={slides[currentSlide]?.backgroundColor}
                          frameShape={slides[currentSlide]?.frameShape}
                          onMouseDown={handleMouseDown}
                          isDragging={isDragging}
                          graphics={slides[currentSlide]?.graphics}
                          onUpdateGraphic={handleGraphicUpdate}
                          onDeleteGraphic={handleGraphicDelete}
                          selectedGraphicId={selectedGraphicId}
                          onSelectGraphic={handleSelectGraphic}
                          fontFamily={fontFamily}
                        />
                      ) : (
                        <div
                          className="relative w-full h-full overflow-hidden flex items-center justify-center rounded-2xl"
                          style={{ background: slides[currentSlide]?.backgroundColor || 'black' }}
                        >
                          {/* Render Graphics */}
                          {slides[currentSlide]?.graphics?.map((g: SlideGraphic) => (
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
                            className="relative overflow-hidden transition duration-300 flex items-center justify-center"
                            style={{
                              ...getFrameStyles(slides[currentSlide]?.frameShape),
                              // Use flexible width/height but constrain
                              width: slides[currentSlide]?.frameShape && slides[currentSlide]?.frameShape !== 'none' ? '85%' : '100%',
                              height: slides[currentSlide]?.frameShape && slides[currentSlide]?.frameShape !== 'none' ? '85%' : '100%',
                              // For certain shapes, aspect ratio 1:1 looks better
                              aspectRatio: ['circle', 'square', 'halo'].includes(slides[currentSlide]?.frameShape || '') ? '1/1' : 'auto',
                              position: 'relative'
                            }}
                            onMouseDown={handleMouseDown}
                          >
                            <img
                              ref={imageRef}
                              src={slides[currentSlide]?.downloadUrl}
                              alt={slides[currentSlide]?.title || 'Slide'}
                              className={`transition duration-700 ease-out ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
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
                                transition: isDragging ? 'none' : 'transform 0.3s ease'
                              }}
                              onLoad={handleImageLoad}
                              onError={handleImageLoad}
                              crossOrigin="anonymous"
                              referrerPolicy="no-referrer"
                              draggable={false}
                            />
                          </div>
                        </div>
                      )
                      }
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
                </SlideCanvas>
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
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition group"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-8 h-8 group-hover:scale-110 transition-transform" />
                </button>

                <button
                  onClick={onNextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition group"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-8 h-8 group-hover:scale-110 transition-transform" />
                </button>

                {/* Slide Counter */}
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2">
                  <span className="text-white font-medium">{currentSlide + 1} / {slides.length}</span>
                  {getSlideTypeIcon(slides[currentSlide]?.fileType)}
                </div>



              </>
            )}
          </div>
        </div>
      </div>

      {viewMode !== 'none' && (
        <div className="bg-gradient-to-b from-gray-100 to-gray-50 p-4">
          {viewMode === 'filmstrip' && (
            <div className="flex items-center space-x-4 overflow-x-auto pb-2 px-2">
              {slides && slides.map((slide, index) => (
                <button
                  key={slide._id}
                  onClick={() => onSelectSlide(index)}
                  className={`relative flex-shrink-0 w-32 h-20 md:w-40 md:h-24 rounded-xl overflow-hidden transition duration-300 ${currentSlide === index
                    ? 'ring-4 ring-[#425586] shadow-xl scale-105'
                    : 'hover:shadow-lg hover:scale-102 opacity-70 hover:opacity-100'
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
            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 p-2">
              {slides && slides.map((slide, index) => (
                <button
                  key={slide._id}
                  onClick={() => onSelectSlide(index)}
                  className={`relative aspect-square rounded-lg overflow-hidden transition duration-300 ${currentSlide === index
                    ? 'ring-2 ring-[#425586] shadow-lg scale-105'
                    : 'hover:shadow-md hover:scale-102'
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
      )}
    </>
  );
};

export default SlideViewer;