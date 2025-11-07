import React, { useEffect, useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import AudioPlayer from '@/app/components/slideshow/AudioPlayer';
import PlatformBranding from '@/app/components/common/PlatformBranding';

interface MediaItem {
  _id: string;
  downloadUrl: string;
  title: string;
  textContent?: string;
  slideText?: string; // Optional text for image slides
  fileType: 'image' | 'audio' | 'video' | 'text';
}

interface SlideshowMetaData {
  duration: string;
  transition: string;
  backgroundMusic?: MediaItem[];
  media?: Array<{
    mediaId: string | { _id: string } | { $oid: string };
    order?: number;
    duration?: string;
    transition?: string;
    text?: string;
  }>;
}

interface SlideshowData {
  title: string;
  description: string;
  mediaIds: MediaItem[];
  slideshowMetaData: SlideshowMetaData;
}

interface SimpleSlideshowProps {
  slideshowData: SlideshowData;
  currentSlides: MediaItem[];
  backgroundMusic: MediaItem[];
}

// Utility function to map media with text from slideshowMetaData.media
const mapMediaWithText = (
  mediaIds: MediaItem[],
  slideshowMetaData?: SlideshowMetaData
): MediaItem[] => {
  if (!slideshowMetaData?.media || !Array.isArray(slideshowMetaData.media)) {
    return mediaIds;
  }

  return mediaIds.map((media: MediaItem) => {
    // Find the corresponding media entry in slideshowMetaData.media
    const mediaMeta = slideshowMetaData.media?.find((m: any) => {
      const mediaIdValue = typeof m.mediaId === 'object' 
        ? (m.mediaId?._id || m.mediaId?.$oid || m.mediaId)
        : m.mediaId;
      const mediaId = typeof mediaIdValue === 'object' 
        ? mediaIdValue?.toString() 
        : mediaIdValue?.toString();
      const currentMediaId = media._id?.toString();
      
      return mediaId === currentMediaId;
    });
    
    return {
      ...media,
      slideText: mediaMeta?.text || media.slideText || '',
    };
  });
};

// Single Responsibility Principle: Separate component for Image with Text
interface ImageWithTextProps {
  imageUrl: string;
  alt: string;
  text: string;
}

const ImageWithText: React.FC<ImageWithTextProps> = ({ imageUrl, alt, text }) => {
  const textRef = React.useRef<HTMLParagraphElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const adjustFontSize = () => {
      if (!textRef.current || !containerRef.current) return;
      
      const container = containerRef.current;
      const textElement = textRef.current;
      
      // Reset to base size
      textElement.style.fontSize = '';
      
      // Get container dimensions
      const containerHeight = container.clientHeight;
      const containerWidth = container.clientWidth;
      
      // Start with a reasonable font size
      let fontSize = Math.min(containerWidth * 0.08, containerHeight * 0.1);
      textElement.style.fontSize = `${fontSize}px`;
      
      // Check if text fits, if not, reduce font size
      while (textElement.scrollHeight > containerHeight && fontSize > 10) {
        fontSize -= 1;
        textElement.style.fontSize = `${fontSize}px`;
      }
    };

    adjustFontSize();
    window.addEventListener('resize', adjustFontSize);
    return () => window.removeEventListener('resize', adjustFontSize);
  }, [text]);

  return (
    <div className="w-full h-full flex min-h-0">
      <div className="w-[70%] h-full flex items-center justify-center bg-gray-900 min-h-0">
        <img
          src={imageUrl}
          alt={alt}
          className="max-w-full max-h-full object-contain"
        />
      </div>
      <div 
        ref={containerRef}
        className="w-[30%] h-full flex items-stretch p-4 sm:p-6 md:p-8 lg:p-10 bg-gradient-to-br from-white/98 via-gray-50/95 to-gray-100/95 backdrop-blur-md shadow-inner min-h-0 overflow-hidden"
      >
        <div className="slideshow-text-container w-full h-full">
          <p 
            ref={textRef}
            className="slideshow-text-content text-gray-900 leading-tight sm:leading-snug whitespace-pre-wrap break-words font-bold tracking-wide drop-shadow-md text-center m-0" 
            style={{ 
              fontFamily: 'var(--font-cormorant-garamond), "Cormorant Garamond", "Garamond", "Palatino Linotype", "Book Antiqua", Palatino, serif',
              lineHeight: '1.4',
              wordBreak: 'break-word',
              overflowWrap: 'break-word',
              hyphens: 'auto',
              display: 'block',
              width: '100%',
              maxWidth: '100%',
              overflow: 'hidden'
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

const ImageOnly: React.FC<ImageOnlyProps> = ({ imageUrl, alt }) => {
  return (
    <img
      src={imageUrl}
      alt={alt}
      className="w-full h-full object-contain"
    />
  );
};

const SlideShowPreview: React.FC<SimpleSlideshowProps> = ({
  slideshowData,
  currentSlides,
  backgroundMusic,
}) => {
  // Map media with text from slideshowMetaData.media
  const slidesWithText = React.useMemo(() => {
    return mapMediaWithText(currentSlides, slideshowData.slideshowMetaData);
  }, [currentSlides, slideshowData.slideshowMetaData]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const swiperRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === slidesWithText?.length - 1;

  console.log("ads", slideshowData);
  console.log("ads", currentSlides);
  console.log("ads", backgroundMusic);


  console.log(currentSlides)
  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

  useEffect(() => {
    if (swiperRef.current) {
      if (isPlaying) {
        swiperRef.current.autoplay.start();
      } else {
        swiperRef.current.autoplay.stop();
      }
    }
  }, [isPlaying]);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, currentSlide]);

  // Single Responsibility Principle: Separate rendering logic for each media type
  const renderMedia = (slide: MediaItem) => {
    switch (slide.fileType) {
      case 'image':
        // When image has slideText, show unified 70/30 layout
        if (slide.slideText) {
          return (
            <ImageWithText
              imageUrl={slide.downloadUrl}
              alt={slide.title || 'Slide'}
              text={slide.slideText}
            />
          );
        }
        // When image has no text, show full image
        return (
          <ImageOnly
            imageUrl={slide.downloadUrl}
            alt={slide.title || 'Slide'}
          />
        );
      case 'video':
        return (
          <video
            ref={videoRef}
            src={slide.downloadUrl}
            controls
            autoPlay={isPlaying}
            onEnded={() => swiperRef.current?.slideNext()}
            className="w-full h-full object-contain"
          />
        );
      case 'text':
        return (
          <div className="w-full h-full flex items-center justify-center text-white p-4">
            <div className="md:w-[80%] w-[90%]">
              <h2 className="md:text-4xl text-2xl mb-5 font-bold line-clamp-2">
                {slide.title ? slide.title : 'Title for this Text'}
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
            isPlaying={isPlaying}
            onEnded={() => swiperRef.current?.slideNext()}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative w-full bg-black flex flex-col md:rounded-2xl rounded-[12px] overflow-hidden">
      {backgroundMusic && backgroundMusic.length > 0 && (
        <audio
          ref={audioRef}
          src={backgroundMusic[0].downloadUrl}
          autoPlay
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
              {slidesWithText.map((slide) => (
                <SwiperSlide key={slide._id} className="!h-full">
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 md:rounded-2xl rounded-[12px] flex items-center justify-center min-h-0">
                    {renderMedia(slide)}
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
                transition-all active:scale-90 focus:outline-none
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
                transition-all active:scale-90 focus:outline-none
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
              className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all"
              aria-label="Skip to first slide"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={togglePlayPause}
              className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-all shadow-lg"
              aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
            >
              {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-0.5" />}
            </button>
            <button
              onClick={() => swiperRef.current?.slideNext()}
              disabled={isLastSlide && !isPlaying}
              className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all"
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
                  w-2 h-2 rounded-full transition-all 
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