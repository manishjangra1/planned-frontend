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
  backgroundSrc = "/img/banner-vid.mp4",
}) => {
  const isYouTube =
    backgroundSrc?.includes("youtube.com") || backgroundSrc?.includes("youtu.be");

  let youtubeEmbedUrl = "";
  if (isYouTube) {
    try {
      const url = new URL(backgroundSrc);
      let videoId = "";

      if (url.hostname === "youtu.be") {
        videoId = url.pathname.slice(1);
      } else {
        videoId = url.searchParams.get("v") || "";
      }

      youtubeEmbedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}`;
    } catch (error:any) {
      console.error("Invalid YouTube URL:", backgroundSrc ,error?.message);
    }
  }

  const isVideo =
    backgroundSrc?.endsWith(".mp4") ||
    backgroundSrc?.endsWith(".webm") ||
    backgroundSrc?.endsWith(".mov") ||
    backgroundSrc?.endsWith(".ogg");

  return (
    <div className="relative w-full md:h-[500px] h-[calc(100vh-300px)] overflow-hidden mx-auto bg-gray-100">
      {isYouTube ? (
        <iframe
          src={youtubeEmbedUrl}
          title="YouTube video background"
          allow="autoplay; fullscreen"
          allowFullScreen
          className="w-full h-full object-cover"
        ></iframe>
      ) : isVideo ? (
        <video
          src={backgroundSrc}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={backgroundSrc}
          alt="Hero background"
          className="w-full h-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
      )}

      <div className="absolute top-1/2 pt-[70px] w-full max-w-[1007px] px-[20px] md:px-[30px] left-1/2 -translate-x-1/2 -translate-y-1/2 z-4 font-custom-sans text-center text-white">
        <h4 className="font-bold text-[18px] md:mb-3">{subheadline}</h4>
        <h1 className="font-[700] font-custom-playfair text-[40px] md:text-[87px] md:leading-[89px] leading-[48px] md:mb-10 mb-5">
          {headline}
        </h1>
        <PrimaryButton text={buttonText} url="/signup" />
      </div>

      <div className="bg-gradient-to-b from-[#061333B2] to-[#08102680] absolute inset-0" />
    </div>
  );
};

export default HeroBanner;
