import React, { useEffect, useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import AudioPlayer from '@/app/components/slideshow/AudioPlayer';
import PlatformBranding from '@/app/components/common/PlatformBranding';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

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
  textBackgroundColor?: string;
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
  textBackgroundColor?: string;
}

const ImageWithText: React.FC<ImageWithTextProps> = ({ imageUrl, alt, text, textBackgroundColor = '#0d1324' }) => {
  const textRef = React.useRef<HTMLParagraphElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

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
    <div className="w-full h-full flex min-h-0 rounded-2xl overflow-hidden bg-black">
      <div className="relative flex-[0_0_70%] h-full">
        <img
          src={getAccessibleImageUrl(imageUrl) || ''}
          alt={alt}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-black/25" />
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

// Single Responsibility Principle: Separate component for Image without Text
interface ImageOnlyProps {
  imageUrl: string;
  alt: string;
}

const ImageOnly: React.FC<ImageOnlyProps> = ({ imageUrl, alt }) => {
  return (
    <img
      src={getAccessibleImageUrl(imageUrl) || ''}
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
  // Changed from single ref to a map of refs to handle multiple videos
  const videoRefs = useRef<{ [key: number]: HTMLVideoElement | null }>({});
  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === slidesWithText?.length - 1;

  console.log("ads", slideshowData);
  console.log("ads", currentSlides);
  console.log("ads", backgroundMusic);


  console.log(currentSlides)
  const togglePlayPause = () => {
    if (!isPlaying) {
      // Try to play immediately to capture user gesture
      const currentVideo = videoRefs.current[currentSlide];
      if (currentVideo) {
        currentVideo.play().catch(console.error);
      }
    }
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
    // Pause all videos first
    Object.values(videoRefs.current).forEach(video => {
      if (video) video.pause();
    });

    // Play the current video if valid and isPlaying is true
    const currentVideo = videoRefs.current[currentSlide];
    if (currentVideo && isPlaying) {
      const playPromise = currentVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Video play failed:", error);
          if (error.name === 'NotAllowedError') {
            setIsPlaying(false);
          }
        });
      }
    }
  }, [isPlaying, currentSlide]);

  /* Updated renderMedia to handle missing fileType */
  const renderMedia = (slide: MediaItem, index: number) => {
    const fileType = slide.fileType || (slide.downloadUrl ? 'image' : null);

    switch (fileType) {
      case 'image':
        // When image has slideText, show unified 70/30 layout
        if (slide.slideText) {
          return (
            <ImageWithText
              imageUrl={getAccessibleImageUrl(slide.downloadUrl) || ''}
              alt={slide.title || 'Slide'}
              text={slide.slideText}
              textBackgroundColor={slideshowData.slideshowMetaData.textBackgroundColor}
            />
          );
        }
        // When image has no text, show full image
        return (
          <ImageOnly
            imageUrl={getAccessibleImageUrl(slide.downloadUrl) || ''}
            alt={slide.title || 'Slide'}
          />
        );
      case 'video':
        return (
          <video
            ref={(el) => {
              if (el) videoRefs.current[index] = el;
              else delete videoRefs.current[index];
            }}
            src={getAccessibleImageUrl(slide.downloadUrl) || ''}
            controls
            playsInline // Essential for mobile playback
            // Removing autoPlay attribute here to control it fully via useEffect
            // autoPlay={isPlaying} 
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
        // Fallback: If we have a download URL, try to render it as an image
        if (slide.downloadUrl) {
          return (
            <ImageOnly
              imageUrl={getAccessibleImageUrl(slide.downloadUrl) || ''}
              alt={slide.title || 'Slide'}
            />
          );
        }
        return (
          <div className="flex flex-col items-center justify-center text-white/50 p-10 text-center">
            <p className="mb-2 text-lg font-semibold">Media not found or unsupported</p>
            <p className="text-sm text-white/30">{slide.fileType || 'Unknown Type'}</p>
          </div>
        );
    }
  };

  return (
    <div className="relative w-full bg-black flex flex-col md:rounded-2xl rounded-[12px] overflow-hidden">
      {backgroundMusic && backgroundMusic.length > 0 && (
        <audio
          ref={audioRef}
          src={getAccessibleImageUrl(backgroundMusic[0].downloadUrl) || ''}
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
          <div className="relative w-full aspect-video max-h-[600px]">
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
                  <div className="swiper-backface-hidden">
                    {renderMedia(slide, index)}
                    {/* Render title if it's treated as an image and has a title but no slide text */}
                    {((slide.fileType === 'image' || (!slide.fileType && slide.downloadUrl)) && slide.title && !slide.slideText) && (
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