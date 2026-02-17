"use client"

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { PanInfo } from "framer-motion"
import type { MemorialSlideshowData } from "../types"
import { getFrameStyles, mapMediaWithText, getTransitionVariant } from '@/app/utils/slideshow.utils'
import type { SlideshowMediaItem as MediaItem, SlideshowData, SlideGraphic } from '@/app/types/slideshow.types'
import SlideCanvas from '@/app/components/slideshow/canvas/SlideCanvas'

interface SlideshowSectionProps {
  slideshowData: MemorialSlideshowData | null;
}

const ImageWithTextAutoSize: React.FC<{ slide: MediaItem; textBackgroundColor?: string; fontFamily?: string }> = ({ slide, textBackgroundColor = '#0d1324', fontFamily }) => {
  const textRef = useRef<HTMLParagraphElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const frameShape = slide.frameShape || 'none';
  const graphics = slide.graphics || [];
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
      {graphics?.map((g: any) => (
        <div
          key={g.id}
          style={{
            position: 'absolute',
            top: `${g.y}%`,
            left: `${g.x}%`,
            width: `${g.width}px`,
            height: `${g.height}px`,
            transform: `translate(-50%, -50%) rotate(${g.rotation || 0}deg)`,
            zIndex: 20,
            pointerEvents: 'none'
          }}
        >
          <img src={g.url} alt="Graphic" className="w-full h-full object-contain" />
        </div>
      ))}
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
  const graphics = slide.graphics || [];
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
      {graphics?.map((g: any) => (
        <div
          key={g.id}
          style={{
            position: 'absolute',
            top: `${g.y}%`,
            left: `${g.x}%`,
            width: `${g.width}px`,
            height: `${g.height}px`,
            transform: `translate(-50%, -50%) rotate(${g.rotation || 0}deg)`,
            zIndex: 20,
            pointerEvents: 'none'
          }}
        >
          <img src={g.url} alt="Graphic" className="w-full h-full object-contain" />
        </div>
      ))}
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const slidesWithText = useMemo(() => {
    if (!slideshowData) return [];
    return mapMediaWithText(slideshowData.mediaIds || [], slideshowData.slideshowMetaData as any);
  }, [slideshowData]);

  const backgroundMusic = slideshowData?.slideshowMetaData?.backgroundMusic || [];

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

  useEffect(() => {
    if (!isPlaying || slidesWithText.length === 0) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    const duration = parseInt((slideshowData?.slideshowMetaData as any)?.duration || '3') * 1000;
    intervalRef.current = setInterval(nextSlide, duration);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, nextSlide, (slideshowData?.slideshowMetaData as any)?.duration, slidesWithText.length]);

  useEffect(() => {
    if (audioRef.current && backgroundMusic.length > 0) {
      if (isPlaying && hasUserInteracted) {
        audioRef.current.play().catch(() => { });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, hasUserInteracted, backgroundMusic.length]);

  if (!slideshowData || !slideshowData.mediaIds || slideshowData.mediaIds.length === 0) {
    return <div className="text-center py-10"><p className="text-gray-400 text-sm">No slideshow data available.</p></div>;
  }

  const currentSlideData = slidesWithText[currentSlide];
  const variant = getTransitionVariant(slideshowData.slideshowMetaData?.transition || 'zoom');

  const renderMedia = (slide: MediaItem) => {
    return (
      <SlideCanvas
        templateId={slide.templateId}
        elements={slide.elements}
        slideImageUrl={slide.downloadUrl}
        slideText={slide.slideText}
        backgroundColor={slide.backgroundColor || slideshowData.slideshowMetaData?.backgroundColor}
        isPlaying={isPlaying}
      >
        {(() => {
          switch (slide.fileType) {
            case "image":
              return slide.slideText ? (
                <ImageWithTextAutoSize
                  slide={slide}
                  textBackgroundColor={slideshowData.slideshowMetaData?.textBackgroundColor}
                  fontFamily={slideshowData.slideshowMetaData?.fontFamily}
                />
              ) : (
                <ImageOnlySlide slide={slide} />
              );
            case "video":
              return <video src={slide.downloadUrl} autoPlay={isPlaying} onEnded={nextSlide} className="w-full h-full object-contain" />;
            case "text":
              return (
                <div className="w-full h-full flex items-center justify-center text-white p-4" style={{ background: slide.backgroundColor || 'transparent' }}>
                  <div className="w-[80%]" style={{ fontFamily: slideshowData.slideshowMetaData?.fontFamily }}>
                    <h2 className="text-4xl mb-5 font-bold">{slide.title || "Text Slide"}</h2>
                    <p className="text-xl line-clamp-6">{slide.textContent}</p>
                  </div>
                </div>
              );
            case "audio":
              return <div className="text-white text-center">Audio Slide: {slide.title}</div>;
            default:
              return null;
          }
        })()}
      </SlideCanvas>
    );
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
      {backgroundMusic.length > 0 && <audio ref={audioRef} src={backgroundMusic[0].downloadUrl} loop playsInline />}

      <div className="absolute top-6 left-8 right-8 z-10 flex justify-between items-start pointer-events-none">
        <div className="text-white drop-shadow-lg">
          <h3 className="text-2xl font-bold line-clamp-1">{slideshowData.title}</h3>
          <p className="text-white/80 text-sm mt-1 line-clamp-2 max-w-xl">{slideshowData.description}</p>
        </div>
      </div>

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

      <div className="absolute bottom-6 left-0 right-0 z-20 px-8">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-6">
            <button onClick={prevSlide} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"><ChevronLeft size={24} /></button>
            <button onClick={togglePlayPause} className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition shadow-lg">{isPlaying ? <Pause size={28} /> : <Play size={28} className="ml-1" />}</button>
            <button onClick={nextSlide} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"><ChevronRight size={24} /></button>
          </div>

          <div className="flex items-center gap-2">
            {slidesWithText.map((_, index) => (
              <button
                key={index}
                onClick={() => { setCurrentSlide(index); setHasUserInteracted(true); }}
                className={`transition-all duration-300 rounded-full h-1.5 ${index === currentSlide ? 'w-8 bg-white' : 'w-1.5 bg-white/30'}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 z-30">
        <motion.div
          className="h-full bg-blue-500"
          initial={{ width: "0%" }}
          animate={{ width: `${((currentSlide + 1) / slidesWithText.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
    </div>
  );
};

export default SlideshowSection;
