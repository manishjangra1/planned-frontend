import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import AudioPlayer from '@/app/components/slideshow/AudioPlayer';
import PlatformBranding from '@/app/components/common/PlatformBranding';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';
import { getFrameStyles, getTransitionVariant, mapMediaWithText } from '@/app/utils/slideshow.utils';
import type { SlideshowMediaItem as MediaItem, SlideshowMetaData, SlideshowData, SlideGraphic } from '@/app/types/slideshow.types';
import SlideCanvas from '@/app/components/slideshow/canvas/SlideCanvas';

interface SimpleSlideshowProps {
  slideshowData: any; // Using any to avoid strict type issues with slightly different interfaces
  currentSlides: MediaItem[];
  backgroundMusic: MediaItem[];
}


// Single Responsibility Principle: Separate component for Image with Text
interface ImageWithTextProps {
  imageUrl: string;
  alt: string;
  text: string;
  textBackgroundColor?: string;
  fontFamily?: string;
}

const ImageWithText: React.FC<ImageWithTextProps & { slide: MediaItem }> = ({ slide, imageUrl, alt, text, textBackgroundColor = '#0d1324', fontFamily }) => {
  const textRef = React.useRef<HTMLParagraphElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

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

  return (
    <div className="w-full h-full flex min-h-0 rounded-2xl overflow-hidden bg-black" style={{ background: slide.backgroundColor || 'black' }}>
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
            src={getAccessibleImageUrl(imageUrl) || ''}
            alt={alt}
            className="transition"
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
        <div className="w-full h-full rounded-2xl p-4 sm:p-6 md:p-8 overflow-y-auto custom-scrollbar pb-24">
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
};

// Single Responsibility Principle: Separate component for Image without Text
interface ImageOnlyProps {
  imageUrl: string;
  alt: string;
}

const ImageOnly: React.FC<{ slide: MediaItem }> = ({ slide }) => {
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
          src={getAccessibleImageUrl(slide.downloadUrl) || ''}
          alt={slide.title || 'Slide'}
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

const SlideShowPreview: React.FC<SimpleSlideshowProps> = ({
  slideshowData,
  currentSlides,
  backgroundMusic,
}) => {
  // Map media with text using the shared utility
  const slidesWithText = useMemo(() => {
    return mapMediaWithText(currentSlides, slideshowData.slideshowMetaData || slideshowData.slideShowMetaData);
  }, [currentSlides, slideshowData.slideshowMetaData, slideshowData.slideShowMetaData]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const swiperRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());
  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === slidesWithText?.length - 1;

  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

  // Background music control
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => { });
        swiperRef.current?.autoplay.start();
      } else {
        audioRef.current.pause();
        swiperRef.current?.autoplay.stop();
      }
    } else if (swiperRef.current) {
      // Handle case where audio might fail but we still need to control slides
      if (isPlaying) {
        swiperRef.current.autoplay.start();
      } else {
        swiperRef.current.autoplay.stop();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    const currentVideo = videoRefs.current.get(currentSlide);
    if (currentVideo) {
      if (isPlaying) {
        currentVideo.play().catch(() => { });
      } else {
        currentVideo.pause();
      }
    }
    // Pause all other videos
    videoRefs.current.forEach((video, index) => {
      if (index !== currentSlide) {
        video.pause();
      }
    });
  }, [isPlaying, currentSlide]);

  // Single Responsibility Principle: Separate rendering logic for each media type
  const renderMedia = (slide: MediaItem, slideIndex: number) => {
    return (
      <SlideCanvas
        templateId={slide.templateId}
        elements={slide.elements}
        slideImageUrl={slide.downloadUrl}
        slideText={slide.slideText}
        backgroundColor={slide.backgroundColor || slideshowData.slideshowMetaData?.backgroundColor}
        isPlaying={isPlaying && slideIndex === currentSlide}
      >
        {(() => {
          switch (slide.fileType) {
            case 'image':
              if (slide.slideText) {
                return (
                  <ImageWithText
                    slide={slide}
                    imageUrl={slide.downloadUrl}
                    alt={slide.title || 'Slide'}
                    text={slide.slideText}
                    textBackgroundColor={slideshowData.slideshowMetaData?.textBackgroundColor}
                    fontFamily={slideshowData.slideshowMetaData?.fontFamily}
                  />
                );
              }
              return <ImageOnly slide={slide} />;
            case 'video':
              return (
                <video
                  ref={(el) => {
                    if (el) videoRefs.current.set(slideIndex, el);
                    else videoRefs.current.delete(slideIndex);
                  }}
                  src={getAccessibleImageUrl(slide.downloadUrl) || ''}
                  controls
                  autoPlay={isPlaying && slideIndex === currentSlide}
                  onEnded={() => swiperRef.current?.slideNext()}
                  className="w-full h-full object-contain"
                />
              );
            case 'text':
              return (
                <div className="w-full h-full flex items-center justify-center text-white p-4" style={{ background: slide.backgroundColor || 'transparent' }}>
                  <div className="md:w-[80%] w-[90%]" style={{ fontFamily: slideshowData.slideshowMetaData?.fontFamily }}>
                    <h2 className="md:text-4xl text-2xl mb-5 font-bold line-clamp-2">
                      {slide.title || 'Text Slide'}
                    </h2>
                    <p className="md:text-xl text-base line-clamp-6">{slide.textContent}</p>
                  </div>
                </div>
              );
            case 'audio':
              return (
                <AudioPlayer
                  item={slide}
                  onEdit={() => { }}
                  onDelete={() => { }}
                  isPlaying={isPlaying && slideIndex === currentSlide}
                  onEnded={() => swiperRef.current?.slideNext()}
                />
              );
            default:
              return null;
          }
        })()}
      </SlideCanvas>
    );
  };

  return (
    <div className="relative w-full bg-black flex flex-col md:rounded-2xl rounded-[12px] overflow-hidden">
      {backgroundMusic && backgroundMusic.length > 0 && (
        <audio
          ref={audioRef}
          src={getAccessibleImageUrl(backgroundMusic[0].downloadUrl) || ''}
          // Remove autoPlay to let the useEffect manage it based on isPlaying state
          loop
          playsInline
          muted={
            slidesWithText[currentSlide]?.fileType === 'audio' ||
            slidesWithText[currentSlide]?.fileType === 'video'
          }
        />
      )}

      {/* Title and Description */}
      <div className="md:p-6 p-4 absolute w-full top-0 z-20">
        <div className="text-white [overflow-wrap:anywhere]">
          <h3 className="text-2xl font-bold line-clamp-2">{slideshowData.title}</h3>
          <p className="text-white/80 mt-1 line-clamp-3">{slideshowData.description}</p>
        </div>
      </div>

      {/* Slideshow */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative w-full">
          <div className="relative w-full h-[400px] md:h-[500px] xl:h-[80vh]">
            <Swiper
              slidesPerView={1}
              onSlideChange={(swiper) => setCurrentSlide(swiper.realIndex)}
              modules={[Autoplay]}
              autoplay={{
                delay: parseInt(slideshowData.slideshowMetaData.duration) * 1000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              className="h-full md:rounded-2xl rounded-[12px]"
              onSwiper={(swiper) => (swiperRef.current = swiper)}
            >
              {slidesWithText.map((slide, index) => (
                <SwiperSlide key={slide._id} className="!h-full">
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 md:rounded-2xl rounded-[12px] flex items-center justify-center min-h-0">
                    {renderMedia(slide, index)}
                    {slide.fileType === 'image' && slide.title && !slide.slideText && (
                      <div className="">
                        <div className="absolute bottom-[100px] w-fit left-1/2  -translate-x-1/2 bg-[#000]/50 rounded-[5px] right-0 flex items-center px-4 py-2">
                          <h3 className="text-white text-[17px] leading-[24px] font-bold line-clamp-2 lg:max-w-[600px] max-w-[300px]">
                            {slide.title}
                          </h3>
                        </div>
                      </div>
                    )}
                  </div>
                </SwiperSlide>
              ))}
              {/* Add disclaimer slide at the end */}
              <SwiperSlide>
                <div className="w-full h-full md:rounded-2xl rounded-[12px] overflow-hidden">
                  <PlatformBranding variant="page" showDisclaimer={true} />
                </div>
              </SwiperSlide>
            </Swiper>

            {/* Slide controls */}
            {/* <button
              onClick={() => swiperRef.current?.slidePrev()}
              disabled={isFirstSlide && !isPlaying}
              className={`
                absolute md:left-8 left-4 top-1/2 -translate-y-1/2 md:w-16 md:h-16 h-10 w-10 z-10
                ${isFirstSlide && !isPlaying ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/30'}
                bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white
                transition active:scale-90 focus:outline-none
              `}
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-8 h-8" />
            </button> */}
            {/* <button
              onClick={() => swiperRef.current?.slideNext()}
              disabled={isLastSlide && !isPlaying}
              className={`
                absolute md:right-8 right-4 top-1/2 -translate-y-1/2 md:w-16 md:h-16 h-10 w-10 z-10
                ${isLastSlide && !isPlaying ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/30'}
                bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white
                transition active:scale-90 focus:outline-none
              `}
              aria-label="Next slide"
            >
              <ChevronRight className="w-8 h-8" />
            </button> */}
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="p-6 absolute bottom-0 z-20 w-full">
        <div className="max-w-7xl mx-auto">
          {/* Play/Pause and navigation */}
          <div className="flex items-center justify-center space-x-6">
            <button
              onClick={() => swiperRef.current?.slidePrev()}
              disabled={isFirstSlide && !isPlaying}
              className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
              aria-label="Skip to first slide"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={togglePlayPause}
              className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition shadow-lg"
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            >
              {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-0.5" />}
            </button>
            <button
              onClick={() => swiperRef.current?.slideNext()}
              disabled={isLastSlide && !isPlaying}
              className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
              aria-label="Skip to last slide"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Dots */}
          <div className="mt-6 flex items-center justify-center space-x-2">
            {[...slidesWithText, { _id: 'disclaimer' }].map((_, index) => (
              <button
                key={index}
                onClick={() => swiperRef.current?.slideTo(index)}
                className={`
                  w-2 h-2 rounded-full transition 
                  ${currentSlide === index ? 'w-8 bg-white' : 'bg-white/40 hover:bg-white/60'}
                `}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlideShowPreview;