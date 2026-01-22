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
  Grid3x3
} from 'lucide-react';
import AudioPlayer from './AudioPlayer';
import { Tooltip } from '@mui/material';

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
}

interface ImageWithTextSlideProps {
  imageUrl: string;
  alt: string;
  text: string;
  imageLoading: boolean;
  setImageLoading: (loading: boolean) => void;
  zoom: number;
  rotation: number;
}

const ImageWithTextSlide: React.FC<ImageWithTextSlideProps & { textBackgroundColor?: string }> = ({ 
  imageUrl, 
  alt, 
  text, 
  imageLoading, 
  setImageLoading, 
  zoom, 
  rotation,
  textBackgroundColor = '#0d1324'
}) => {
  const textRef = React.useRef<HTMLParagraphElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imageRef = React.useRef<HTMLImageElement>(null);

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

  // Check if image is already loaded (cached)
  React.useEffect(() => {
    if (imageRef.current?.complete && imageRef.current.naturalHeight !== 0) {
      setImageLoading(false);
    }
  }, [imageUrl, setImageLoading]);

  const displayZoom = imageLoading ? zoom * 1.05 : zoom;

  return (
    <div className="w-full h-full flex min-h-0 rounded-2xl overflow-hidden bg-black">
      <div className="relative flex-[0_0_70%] h-full">
        {imageLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/40">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/30 border-t-transparent" />
          </div>
        )}

        <img
          ref={imageRef}
          src={imageUrl}
          alt={alt}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
          style={{
            transform: `scale(${displayZoom}) rotate(${rotation}deg)`,
            transition: 'transform 0.3s ease, opacity 0.6s ease'
          }}
          onLoad={() => setImageLoading(false)}
          onError={() => setImageLoading(false)}
        />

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
};

const SlideViewer: React.FC<SlideViewerProps> = ({
  slides,
  currentSlide,
  onPrevSlide,
  onNextSlide,
  onSelectSlide,
  viewMode = 'filmstrip',
  isPlaying = false,
  transition = 'fade',
  textBackgroundColor = '#0d1324'
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const imageRef = React.useRef<HTMLImageElement>(null);

  console.log("slides", slides);
  console.log("currentSlide", currentSlide);
  console.log("viewMode", viewMode);
  console.log("isPlaying", isPlaying);
  console.log("transition", transition);

  // Handle zoom
  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setRotation(0);
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      onNextSlide();
    }
    if (isRightSwipe) {
      onPrevSlide();
    }
  };

  // Reset zoom when slide changes
  useEffect(() => {
    setZoom(1);
    setRotation(0);
    setImageLoading(true);
    
    // Check if image is already loaded (cached) when slide changes
    // Use setTimeout to ensure the image element is rendered
    const timer = setTimeout(() => {
      if (imageRef.current?.complete && imageRef.current.naturalHeight !== 0) {
        setImageLoading(false);
      }
    }, 0);
    
    return () => clearTimeout(timer);
  }, [currentSlide]);

  // Get transition class
  const getTransitionClass = () => {
    switch(transition) {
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
    switch(fileType) {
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
      <div className="relative h-[500px] md:h-[600px] bg-gray-100 overflow-hidden">
        <div 
          className="absolute inset-0 flex items-center justify-center"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div className={`relative w-full h-full ${getTransitionClass()}`}>
            {slides && slides.length > 0 ? (
              <div className="w-full h-full flex items-center justify-center p-4">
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
                    {imageLoading && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent"></div>
                      </div>
                    )}
                    {slides[currentSlide]?.slideText ? (
                      <ImageWithTextSlide
                        imageUrl={slides[currentSlide]?.downloadUrl}
                        alt={slides[currentSlide]?.title || 'Slide'}
                        text={slides[currentSlide]?.slideText || ''}
                        imageLoading={imageLoading}
                        setImageLoading={setImageLoading}
                        zoom={zoom}
                        rotation={rotation}
                        textBackgroundColor={textBackgroundColor}
                      />
                    ) : (
                      <img
                        ref={imageRef}
                        src={slides[currentSlide]?.downloadUrl}
                        alt={slides[currentSlide]?.title || 'Slide'}
                        className={`w-full h-full object-contain rounded-lg shadow-2xl ${imageLoading ? 'opacity-0' : 'opacity-100'}`}
                        style={{
                          transform: `scale(${zoom}) rotate(${rotation}deg)`,
                          transition: 'transform 0.3s ease, opacity 0.5s ease'
                        }}
                        onLoad={() => setImageLoading(false)}
                        onError={() => setImageLoading(false)}
                      />
                    )}
                  </>
                )}

                {slides[currentSlide]?.fileType === 'audio' && (
                  <div className='w-full h-full gap-4 flex flex-col items-center justify-center'>
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8">
                      <AudioPlayer 
                        item={slides[currentSlide]} 
                        onEdit={() => {}} 
                        onDelete={() => {}} 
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
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all group"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-8 h-8 group-hover:scale-110 transition-transform" />
                </button>
                
                <button
                  onClick={onNextSlide}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all group"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-8 h-8 group-hover:scale-110 transition-transform" />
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
                    
                    <span className="text-white text-sm font-medium px-2">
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
                    
                    <Tooltip title="Reset">
                      <button
                        onClick={handleResetZoom}
                        className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
                        aria-label="Reset view"
                      >
                        <Maximize2 className="w-5 h-5" />
                      </button>
                    </Tooltip>
                  </div>
                )}

                {/* Slide Title */}
                {slides[currentSlide]?.title && (
                  <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md px-4 py-2 rounded-lg">
                    <p className="text-white font-medium">{slides[currentSlide].title}</p>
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
                className={`relative flex-shrink-0 w-32 h-20 md:w-40 md:h-24 rounded-xl overflow-hidden transition-all duration-300 ${
                  currentSlide === index 
                    ? 'ring-4 ring-[#425586] shadow-xl scale-105' 
                    : 'hover:shadow-lg hover:scale-102 opacity-70 hover:opacity-100'
                }`}
              >
                {slide.fileType === 'image' && (
                  <img
                    src={slide.downloadUrl}
                    alt={slide.title || `Slide ${index + 1}`}
                    className="w-full h-full object-cover"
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
                className={`relative aspect-square rounded-lg overflow-hidden transition-all duration-300 ${
                  currentSlide === index 
                    ? 'ring-2 ring-[#425586] shadow-lg scale-105' 
                    : 'hover:shadow-md hover:scale-102'
                }`}
              >
                {slide.fileType === 'image' && (
                  <img
                    src={slide.downloadUrl}
                    alt={slide.title || `Slide ${index + 1}`}
                    className="w-full h-full object-cover"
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

export default SlideViewer;