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
import { getFrameStyles, getFrameSizePercent, getCroppedImageStyles } from '@/app/utils/slideshow.utils';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

import DraggableGraphic from './canvas/DraggableGraphic';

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
  textColor?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  isFullscreen?: boolean;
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
  frameSize?: 'small' | 'medium' | 'large';
  onMouseDown: (e: React.MouseEvent) => void;
  isDragging: boolean;
  backgroundColor?: string;
  fontFamily?: string;
  textColor?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  isFullscreen?: boolean;
  crop?: { x: number; y: number; width: number; height: number } | null;
  positionLocked?: boolean;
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
  frameSize = 'medium',
  onMouseDown,
  isDragging,
  backgroundColor,
  fontFamily,
  textColor = '#ffffff',
  fontWeight = 'normal',
  fontStyle = 'normal',
  isFullscreen = false,
  crop,
  positionLocked = false,
}) => {
  const framePercent = getFrameSizePercent(frameSize);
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
    <div ref={rootContainerRef} className="relative w-full h-full flex min-h-0 rounded-2xl overflow-hidden" style={{ background: backgroundColor || 'white' }}>

      <div
        ref={imageContainerRef}
        className="relative flex-[0_0_70%] h-full flex items-center justify-center p-4 overflow-hidden"
      >
        <div
          className="relative w-full h-full text-center overflow-hidden transition duration-300 flex items-center justify-center"
          style={{
            ...getFrameStyles(frameShape),
            width: frameShape !== 'none' ? framePercent : '100%',
            height: frameShape !== 'none' ? framePercent : '100%',
            aspectRatio: ['circle', 'square', 'halo'].includes(frameShape || '') ? '1/1' : 'auto',
          }}
          onMouseDown={onMouseDown}
        >
          {crop && crop.width > 0 && crop.height > 0 ? (
            (() => {
              const { wrapperStyle, innerStyle } = getCroppedImageStyles(crop);
              return (
                <div style={{ ...wrapperStyle, width: '100%', height: '100%' }}>
                  <div style={{ ...innerStyle, position: 'absolute' as const }}>
                    <img
                      ref={imageRef}
                      src={getAccessibleImageUrl(imageUrl) || ''}
                      alt={alt}
                      className={`transition duration-700 ease-out ${positionLocked || isFullscreen ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transform: `translate(calc(${pan.x}px), calc(${pan.y}px)) scale(${zoom}) rotate(${rotation}deg)`,
                      }}
                      onLoad={onImageLoad}
                      onError={onImageLoad}
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      draggable={false}
                    />
                  </div>
                </div>
              );
            })()
          ) : (
            <img
              ref={imageRef}
              src={getAccessibleImageUrl(imageUrl) || ''}
              alt={alt}
              className={`transition duration-700 ease-out ${positionLocked || isFullscreen ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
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
                objectFit: 'contain',
              }}
              onLoad={onImageLoad}
              onError={onImageLoad}
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
              draggable={false}
            />
          )}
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
            className="leading-snug whitespace-pre-wrap break-words text-center tracking-wide drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
            style={{
              color: textColor,
              fontWeight,
              fontStyle,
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
  fontFamily,
  textColor = '#ffffff',
  fontWeight = 'normal',
  fontStyle = 'normal',
  isFullscreen = false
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

  const positionLocked = Boolean(slides[currentSlide]?.imageSettings?.positionLocked);

  // Image Panning Handlers (disabled in fullscreen or when position is locked)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isFullscreen || positionLocked) return;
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
                  isFullscreen={isFullscreen}
                  slideImageUrl={getAccessibleImageUrl(slides[currentSlide]?.downloadUrl) || ''}
                  slideText={slides[currentSlide]?.slideText}
                  backgroundColor={slides[currentSlide]?.backgroundColor || backgroundColor || 'white'}
                  isPlaying={isPlaying}
                  onUpdateElements={onUpdateElements}
                  graphics={slides[currentSlide]?.graphics}
                  onUpdateGraphic={handleGraphicUpdate}
                  onDeleteGraphic={handleGraphicDelete}
                  selectedGraphicId={selectedGraphicId}
                  onSelectGraphic={handleSelectGraphic}
                >
                  {slides[currentSlide]?.fileType === 'video' && (
                    <video
                      src={getAccessibleImageUrl(slides[currentSlide]?.downloadUrl) || ''}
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
                      className="w-[80%] max-w-4xl h-auto min-h-[300px] flex items-center justify-center bg-gradient-to-br from-white to-gray-100 p-8 rounded-2xl shadow-2xl"
                      style={{
                        transform: `scale(${zoom}) rotate(${rotation}deg)`,
                        transition: 'transform 0.3s ease',
                        color: textColor || '#1f2937',
                        fontFamily,
                        fontWeight: fontWeight || 'normal',
                        fontStyle: fontStyle || 'normal',
                      }}
                    >
                      <p className="text-2xl md:text-3xl text-center leading-relaxed">
                        "{slides[currentSlide]?.textContent}"
                      </p>
                    </div>
                  )}

                  {slides[currentSlide]?.fileType === 'image' && (
                    <>
                      {slides[currentSlide]?.slideText ? (
                        <ImageWithTextSlide
                          imageUrl={getAccessibleImageUrl(slides[currentSlide]?.downloadUrl) || ''}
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
                          frameSize={slides[currentSlide]?.frameSize}
                          onMouseDown={handleMouseDown}
                          isDragging={isDragging}
                          fontFamily={fontFamily}
                          textColor={textColor}
                          fontWeight={fontWeight}
                          fontStyle={fontStyle}
                          isFullscreen={isFullscreen}
                          crop={slides[currentSlide]?.crop}
                          positionLocked={positionLocked}
                        />
                      ) : (
                        <div
                          className="relative w-full h-full overflow-hidden flex items-center justify-center rounded-2xl"
                          style={{ background: slides[currentSlide]?.backgroundColor || 'white' }}
                        >

                        <div
                          className="relative overflow-hidden transition duration-300 flex items-center justify-center"
                          style={{
                              ...getFrameStyles(slides[currentSlide]?.frameShape),
                              width: slides[currentSlide]?.frameShape && slides[currentSlide]?.frameShape !== 'none'
                                ? getFrameSizePercent(slides[currentSlide]?.frameSize)
                                : '100%',
                              height: slides[currentSlide]?.frameShape && slides[currentSlide]?.frameShape !== 'none'
                                ? getFrameSizePercent(slides[currentSlide]?.frameSize)
                                : '100%',
                              aspectRatio: ['circle', 'square', 'halo'].includes(slides[currentSlide]?.frameShape || '') ? '1/1' : 'auto',
                              position: 'relative'
                            }}
                            onMouseDown={handleMouseDown}
                          >
                            {slides[currentSlide]?.crop && slides[currentSlide].crop.width > 0 && slides[currentSlide].crop.height > 0 ? (
                              (() => {
                                const { wrapperStyle, innerStyle } = getCroppedImageStyles(slides[currentSlide].crop!);
                                return (
                                  <div style={{ ...wrapperStyle, width: '100%', height: '100%' }}>
                                    <div style={{ ...innerStyle, position: 'absolute' as const }}>
                                      <img
                                        ref={imageRef}
                                        src={getAccessibleImageUrl(slides[currentSlide]?.downloadUrl) || ''}
                                        alt={slides[currentSlide]?.title || 'Slide'}
                                        className={`transition duration-700 ease-out ${positionLocked || isFullscreen ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                                        style={{
                                          position: 'absolute',
                                          inset: 0,
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover',
                                          transform: `translate(calc(${pan.x}px), calc(${pan.y}px)) scale(${zoom}) rotate(${rotation}deg)`,
                                          transition: isDragging ? 'none' : 'transform 0.3s ease',
                                        }}
                                        onLoad={handleImageLoad}
                                        onError={handleImageLoad}
                                        crossOrigin="anonymous"
                                        referrerPolicy="no-referrer"
                                        draggable={false}
                                      />
                                    </div>
                                  </div>
                                );
                              })()
                            ) : (
                              <img
                                ref={imageRef}
                                src={getAccessibleImageUrl(slides[currentSlide]?.downloadUrl) || ''}
                                alt={slides[currentSlide]?.title || 'Slide'}
                                className={`transition duration-700 ease-out ${positionLocked || isFullscreen ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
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
                                  transition: isDragging ? 'none' : 'transform 0.3s ease',
                                }}
                                onLoad={handleImageLoad}
                                onError={handleImageLoad}
                                crossOrigin="anonymous"
                                referrerPolicy="no-referrer"
                                draggable={false}
                              />
                            )}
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
                    slide.crop && slide.crop.width > 0 && slide.crop.height > 0 ? (
                      (() => {
                        const { wrapperStyle, innerStyle } = getCroppedImageStyles(slide.crop);
                        return (
                          <div style={{ ...wrapperStyle, width: '100%', height: '100%' }}>
                            <div style={innerStyle}>
                              <img
                                src={getAccessibleImageUrl(slide.downloadUrl) || ''}
                                alt={slide.title || `Slide ${index + 1}`}
                                className="w-full h-full object-cover"
                                crossOrigin="anonymous"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <img
                        src={getAccessibleImageUrl(slide.downloadUrl) || ''}
                        alt={slide.title || `Slide ${index + 1}`}
                        className="w-full h-full object-cover"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                      />
                    )
                  )}
                  {slide.fileType === 'video' && (
                    <video
                      src={getAccessibleImageUrl(slide.downloadUrl) || ''}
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
                    slide.crop && slide.crop.width > 0 && slide.crop.height > 0 ? (
                      (() => {
                        const { wrapperStyle, innerStyle } = getCroppedImageStyles(slide.crop);
                        return (
                          <div style={{ ...wrapperStyle, width: '100%', height: '100%' }}>
                            <div style={innerStyle}>
                              <img
                                src={getAccessibleImageUrl(slide.downloadUrl) || ''}
                                alt={slide.title || `Slide ${index + 1}`}
                                className="w-full h-full object-cover"
                                crossOrigin="anonymous"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <img
                        src={getAccessibleImageUrl(slide.downloadUrl) || ''}
                        alt={slide.title || `Slide ${index + 1}`}
                        className="w-full h-full object-cover"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                      />
                    )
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