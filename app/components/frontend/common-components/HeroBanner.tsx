"use client";

import React from "react";
import PrimaryButton from "../ButtonHoverEffect";

interface HeroBannerProps {
  headline: string;
  subheadline: string;
  buttonText: string;
  backgroundSrc?: string;
}

const HeroBanner: React.FC<HeroBannerProps> = ({
  headline,
  subheadline,
  buttonText,
  backgroundSrc,
}) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const imgRef = React.useRef<HTMLImageElement>(null);
  
  const currentBg = backgroundSrc || "";
  
  const isYouTube =
    currentBg?.includes("youtube.com") || currentBg?.includes("youtu.be");

  let youtubeEmbedUrl = "";
  if (isYouTube) {
    try {
      const url = new URL(currentBg);
      let videoId = "";

      if (url.hostname === "youtu.be") {
        videoId = url.pathname.slice(1);
      } else {
        videoId = url.searchParams.get("v") || "";
      }

      youtubeEmbedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}`;
    } catch (error: any) {
      console.error("Invalid YouTube URL:", currentBg, error?.message);
    }
  }

  const isVideo =
    currentBg?.endsWith(".mp4") ||
    currentBg?.endsWith(".webm") ||
    currentBg?.endsWith(".mov") ||
    currentBg?.endsWith(".ogg");

  // Handle case where image is already loaded from cache or SSR before hydration
  React.useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setIsLoaded(true);
    }
  }, [currentBg]);

  return (
    <div className="relative w-full md:h-[500px] h-[calc(100vh-300px)] overflow-hidden mx-auto bg-gray-900">
      {currentBg ? (
        <>
          {isYouTube ? (
            <iframe
              src={youtubeEmbedUrl}
              title="YouTube video background"
              allow="autoplay; fullscreen"
              allowFullScreen
              className={`w-full h-full object-cover transition-opacity duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setIsLoaded(true)}
            ></iframe>
          ) : isVideo ? (
            <video
              src={currentBg}
              autoPlay
              muted
              loop
              playsInline
              className={`w-full h-full object-cover transition-opacity duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoadedData={() => setIsLoaded(true)}
            />
          ) : (
            <img
              ref={imgRef}
              src={currentBg}
              alt="Hero background"
              className={`w-full h-full object-cover transition-opacity duration-700 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
              loading="eager"
              fetchPriority="high"
              onLoad={() => setIsLoaded(true)}
            />
          )}
          
          {/* Subtle loading placeholder while media is loading */}
          {!isLoaded && (
            <div className="absolute inset-0 bg-gray-800 animate-pulse" />
          )}
        </>
      ) : (
        /* Default background if no src is provided yet */
        <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />
      )}

      <div className="absolute inset-0 flex items-center justify-center z-10 pt-[80px] md:pt-[100px]">
        <div className="w-full max-w-4xl lg:max-w-6xl 2xl:max-w-7xl px-[20px] md:px-[30px] font-custom-sans text-center text-white">
          <div className="animate-in fade-in slide-in-from-bottom-5 duration-700 delay-200 fill-mode-both">
            <h4 className="font-bold text-[14px] sm:text-[16px] md:text-[18px] uppercase tracking-[0.3em] mb-3 opacity-90">
              <span className="inline-block px-4 py-1.5 border border-white/20 rounded-full bg-black/20 backdrop-blur-sm">
                {subheadline}
              </span>
            </h4>
            <h1 className="font-[700] font-custom-playfair text-[32px] sm:text-[48px] md:text-[64px] lg:text-[87px] leading-tight md:leading-[1.1] mb-6 md:mb-10 drop-shadow-2xl">
              {headline}
            </h1>
            <div className="transform hover:scale-105 transition-transform duration-300 inline-block">
              <PrimaryButton text={buttonText} url="/signup" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-b from-black/60 via-black/20 to-black/60 absolute inset-0 z-0" />
    </div>
  );
};

export default HeroBanner;
