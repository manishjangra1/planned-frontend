"use client"

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, Maximize2, Minimize2, Music } from "lucide-react"
import { PanInfo } from "framer-motion"
import type { MemorialSlideshowData } from "../types"
import { getFrameStyles, mapMediaWithText, getTransitionVariant } from '@/app/utils/slideshow.utils'
import { getAccessibleImageUrl } from '@/app/utils/imageUtils'
import type { SlideshowMediaItem as MediaItem } from '@/app/types/slideshow.types'
import SlideCanvas from '@/app/components/slideshow/canvas/SlideCanvas'
import { BrandingWatermark } from '@/app/components/shared/Watermark'
import PlatformBranding from '@/app/components/common/PlatformBranding'

interface SlideshowSectionProps {
  slideshowData: MemorialSlideshowData | null;
}

const ImageWithTextAutoSize: React.FC<{ slide: MediaItem; textBackgroundColor?: string; fontFamily?: string }> = ({ slide, textBackgroundColor = '#0d1324', fontFamily }) => {
  const textRef = useRef<HTMLParagraphElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const frameShape = slide.frameShape || 'none';
  const settings = {
    zoom: slide.imageSettings?.zoom ?? 0.5,
    rotation: slide.imageSettings?.rotation ?? 0,
    pan: {
      x: slide.imageSettings?.pan?.x ?? 0,
      y: slide.imageSettings?.pan?.y ?? 0
    }
  };

  useEffect(() => {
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
  }, [slide.slideText]);

  return (
    <div className="relative w-full h-full flex min-h-0 rounded-2xl overflow-hidden" style={{ background: slide.backgroundColor || 'black' }}>
      <div className="relative flex-[0_0_70%] h-full flex items-center justify-center p-4 overflow-hidden">
        <div
          className="relative w-full h-full transition duration-300 flex items-center justify-center overflow-hidden"
          style={{
            ...getFrameStyles(frameShape),
            width: frameShape !== 'none' ? '90%' : '100%',
            height: frameShape !== 'none' ? '90%' : '100%',
            aspectRatio: ['circle', 'square', 'halo'].includes(frameShape) ? '1/1' : 'auto',
          }}
        >
          <img
            src={slide.downloadUrl || "/placeholder.svg"}
            alt={slide.title || "Slide"}
            className="transition"
            crossOrigin="anonymous"
            referrerPolicy="no-referrer"
            draggable={false}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              minWidth: '100%',
              minHeight: '100%',
              width: 'auto',
              height: 'auto',
              maxWidth: 'none',
              maxHeight: 'none',
              transform: `translate(calc(-50% + ${settings.pan.x}px), calc(-50% + ${settings.pan.y}px)) scale(${settings.zoom}) rotate(${settings.rotation}deg)`,
              objectFit: 'contain'
            }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-black/25 pointer-events-none" />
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
              lineHeight: '1.3',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              hyphens: 'auto',
              fontFamily: fontFamily || 'var(--font-custom-playfair), "Playfair Display", "Cormorant Garamond", serif',
            }}
          >
            {slide.slideText}
          </p>
        </div>
      </div>
    </div>
  );
};

const ImageOnlySlide: React.FC<{ slide: MediaItem }> = ({ slide }) => {
  const frameShape = slide.slideText ? 'none' : (slide.frameShape || 'none');
  const settings = {
    zoom: slide.imageSettings?.zoom ?? 0.5,
    rotation: slide.imageSettings?.rotation ?? 0,
    pan: {
      x: slide.imageSettings?.pan?.x ?? 0,
      y: slide.imageSettings?.pan?.y ?? 0
    }
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center rounded-2xl overflow-hidden" style={{ background: slide.backgroundColor || 'black' }}>
      <div
        className="relative w-full h-full transition-all duration-300 flex items-center justify-center overflow-hidden"
        style={{
          ...getFrameStyles(frameShape),
          width: frameShape !== 'none' ? '90%' : '100%',
          height: frameShape !== 'none' ? '90%' : '100%',
          aspectRatio: ['circle', 'square', 'halo'].includes(frameShape) ? '1/1' : 'auto',
        }}
      >
        <img
          src={slide.downloadUrl || "/placeholder.svg"}
          alt={slide.title || "Slide"}
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          draggable={false}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            minWidth: '100%',
            minHeight: '100%',
            width: 'auto',
            height: 'auto',
            maxWidth: 'none',
            maxHeight: 'none',
            transform: `translate(calc(-50% + ${settings.pan.x}px), calc(-50% + ${settings.pan.y}px)) scale(${settings.zoom}) rotate(${settings.rotation}deg)`,
            objectFit: 'contain'
          }}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-black/10 pointer-events-none" />
    </div>
  );
};

const SlideshowSection = ({ slideshowData }: SlideshowSectionProps) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [direction, setDirection] = useState(1);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const controlsTimerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const slidesWithText = useMemo(() => {
    if (!slideshowData) return [];
    const metaData = slideshowData.slideShowMetaData || (slideshowData as any).slideshowMetaData;
    const baseSlides = mapMediaWithText(slideshowData.mediaIds || [], metaData as any);
    
    // Add Disclaimer slide
    return [
      ...baseSlides,
      { _id: 'disclaimer_slide', fileType: 'disclaimer' } as any
    ];
  }, [slideshowData]);

  const backgroundMusic = slideshowData?.slideShowMetaData?.backgroundMusic || (slideshowData as any)?.slideshowMetaData?.backgroundMusic || [];
  const hasMusic = backgroundMusic.length > 0;

  const nextSlide = useCallback(() => {
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % slidesWithText.length);
    setHasUserInteracted(true);
  }, [slidesWithText.length]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + slidesWithText.length) % slidesWithText.length);
    setHasUserInteracted(true);
  }, [slidesWithText.length]);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
    setHasUserInteracted(true);
  }, []);

  const toggleMute = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
    setIsMuted((prev) => !prev);
  }, [isMuted]);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    if (isPlaying) {
      controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
    } else {
      setShowControls(true);
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    }
    return () => { if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current); };
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || slidesWithText.length === 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    const duration = parseInt((slideshowData?.slideShowMetaData as any)?.duration || '3') * 1000;
    intervalRef.current = setInterval(nextSlide, duration);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, nextSlide, (slideshowData?.slideShowMetaData as any)?.duration, slidesWithText.length]);

  useEffect(() => {
    if (audioRef.current && hasMusic) {
      if (isPlaying && hasUserInteracted) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, hasUserInteracted, hasMusic]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      else if (e.key === 'ArrowLeft') prevSlide();
      else if (e.key === ' ') { e.preventDefault(); togglePlayPause(); }
      else if (e.key === 'm' || e.key === 'M') toggleMute();
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide, togglePlayPause, toggleMute, toggleFullscreen]);

  if (!slideshowData || !slideshowData.mediaIds || slideshowData.mediaIds.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-50 flex items-center justify-center">
          <Play className="w-7 h-7 text-slate-300" />
        </div>
        <p className="text-slate-400 text-sm font-medium">No slideshow available yet.</p>
        <p className="text-slate-300 text-xs mt-1">Slides will appear here once created.</p>
      </div>
    );
  }

  const currentSlideData = slidesWithText[currentSlide];
  const variant = getTransitionVariant(slideshowData.slideShowMetaData?.transition || 'zoom');
  const progress = slidesWithText.length > 0 ? ((currentSlide + 1) / slidesWithText.length) * 100 : 0;

  const renderMedia = (slide: MediaItem) => {
    return (
      <SlideCanvas
        templateId={slide.templateId}
        elements={slide.elements}
        graphics={slide.graphics}
        slideImageUrl={slide.downloadUrl}
        slideText={slide.slideText}
        backgroundColor={slide.backgroundColor || slideshowData.slideShowMetaData?.backgroundColor || (slideshowData as any).slideshowMetaData?.backgroundColor}
        isPlaying={isPlaying}
      >
        {(() => {
          switch (slide.fileType) {
            case "image":
              return slide.slideText ? (
                <ImageWithTextAutoSize
                  slide={slide}
                  textBackgroundColor={slideshowData.slideShowMetaData?.textBackgroundColor}
                  fontFamily={slideshowData.slideShowMetaData?.fontFamily}
                />
              ) : (
                <ImageOnlySlide slide={slide} />
              );
            case "video":
              return <video src={slide.downloadUrl} autoPlay={isPlaying} onEnded={nextSlide} className="w-full h-full object-contain" />;
            case "text":
              return (
                <div className="w-full h-full flex items-center justify-center text-white p-4" style={{ background: slide.backgroundColor || 'transparent' }}>
                  <div className="w-[80%]" style={{ fontFamily: slideshowData.slideShowMetaData?.fontFamily }}>
                    <h2 className="text-4xl mb-5 font-bold">{slide.title || "Text Slide"}</h2>
                    <p className="text-xl line-clamp-6">{slide.textContent}</p>
                  </div>
                </div>
              );
            case "audio":
              return <div className="text-white text-center">Audio Slide: {slide.title}</div>;
            case "disclaimer":
              return (
                <div className="w-full h-full bg-white flex items-center justify-center overflow-hidden">
                  <PlatformBranding variant="page" showDisclaimer={true} />
                </div>
              );
            default:
              return null;
          }
        })()}
      </SlideCanvas>
    );
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full bg-black overflow-hidden select-none group ${isFullscreen ? 'h-screen' : 'aspect-video rounded-2xl shadow-2xl'}`}
      onMouseMove={resetControlsTimer}
      onTouchStart={resetControlsTimer}
    >
      {hasMusic && (
        <audio
          ref={audioRef}
          src={getAccessibleImageUrl(backgroundMusic[0].downloadUrl) || ''}
          loop
          playsInline
        />
      )}

      {/* Top gradient overlay */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 via-black/20 to-transparent z-10 pointer-events-none" />

      {/* Bottom gradient overlay */}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 via-black/30 to-transparent z-10 pointer-events-none" />

      {/* Title & metadata - top left */}
      <motion.div
        className="absolute top-0 left-0 right-0 z-20 px-5 sm:px-8 pt-5 sm:pt-6"
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : -10 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <h3 className="text-white text-lg sm:text-xl font-bold line-clamp-1 drop-shadow-lg">
              {slideshowData.title}
            </h3>
            {slideshowData.description && (
              <p className="text-white/60 text-xs sm:text-sm mt-1 line-clamp-1 max-w-lg">
                {slideshowData.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 ml-4 flex-shrink-0">
            {hasMusic && (
              <button
                onClick={toggleMute}
                className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
            <button
              onClick={toggleFullscreen}
              className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Music playing indicator */}
      {hasMusic && isPlaying && hasUserInteracted && !isMuted && (
        <div className="absolute top-5 sm:top-6 right-20 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md">
          <Music className="w-3 h-3 text-white/70" />
          <div className="flex items-end gap-[2px] h-3">
            {[1, 2, 3].map((i) => (
              <motion.div
                key={i}
                className="w-[2px] bg-white/70 rounded-full"
                animate={{ height: ['4px', '12px', '4px'] }}
                transition={{ duration: 0.6 + i * 0.15, repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Slides */}
      <div className="relative w-full h-full">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${currentSlideData?._id}-${direction}`}
            variants={variant}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute w-full h-full flex items-center justify-center"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info: PanInfo) => {
              if (info.offset.x < -100) nextSlide();
              else if (info.offset.x > 100) prevSlide();
            }}
          >
            {currentSlideData && renderMedia(currentSlideData as any)}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Side navigation arrows */}
      <motion.button
        onClick={prevSlide}
        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/50 transition-all active:scale-95"
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <ChevronLeft className="w-5 h-5" />
      </motion.button>
      <motion.button
        onClick={nextSlide}
        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/30 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/50 transition-all active:scale-95"
        animate={{ opacity: showControls ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <ChevronRight className="w-5 h-5" />
      </motion.button>

      {/* Bottom controls bar */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-20 px-5 sm:px-8 pb-5 sm:pb-6"
        animate={{ opacity: showControls ? 1 : 0, y: showControls ? 0 : 10 }}
        transition={{ duration: 0.3 }}
      >
        {/* Progress bar */}
        <div className="w-full mb-4">
          <div className="flex gap-1">
            {slidesWithText.map((_, index) => (
              <button
                key={index}
                onClick={() => { setCurrentSlide(index); setHasUserInteracted(true); }}
                className="flex-1 h-1 rounded-full overflow-hidden bg-white/20 hover:bg-white/30 transition-colors cursor-pointer"
              >
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={false}
                  animate={{ width: index < currentSlide ? '100%' : index === currentSlide ? '100%' : '0%' }}
                  transition={{ duration: 0.3 }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Controls row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlayPause}
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white flex items-center justify-center text-slate-900 hover:bg-white/90 transition-all shadow-lg active:scale-95"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </button>

            <div className="text-white ml-1">
              <span className="text-sm font-semibold tabular-nums">{currentSlide + 1}</span>
              <span className="text-white/40 text-sm mx-1">/</span>
              <span className="text-white/60 text-sm tabular-nums">{slidesWithText.length}</span>
            </div>
          </div>

          {/* Dot indicators for small slide counts */}
          {slidesWithText.length <= 12 && (
            <div className="hidden sm:flex items-center gap-1.5">
              {slidesWithText.map((_, index) => (
                <button
                  key={index}
                  onClick={() => { setCurrentSlide(index); setHasUserInteracted(true); }}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentSlide
                      ? 'w-6 h-2 bg-white'
                      : 'w-2 h-2 bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            {hasMusic && (
              <button
                onClick={toggleMute}
                className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all sm:hidden"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
            <button
              onClick={toggleFullscreen}
              className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all sm:hidden"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Continuous progress bar at very top */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-white/10 z-30">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-400 to-purple-400"
          initial={{ width: "0%" }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {currentSlide >= slidesWithText.length - 1 && (
        <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" showMusicBlurb={true} />
      )}
    </div>
  );
};

export default SlideshowSection;
