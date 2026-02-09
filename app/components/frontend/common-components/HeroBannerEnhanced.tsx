"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Play, Sparkles, Heart, Users } from 'lucide-react';

interface HeroBannerEnhancedProps {
  headline: string;
  subheadline: string;
  buttonText: string;
  backgroundSrc?: string;
  useEnhancedDesign?: boolean;
}

const HeroBannerEnhanced: React.FC<HeroBannerEnhancedProps> = ({
  headline,
  subheadline,
  buttonText,
  backgroundSrc = "/img/banner-vid.mp4",
  useEnhancedDesign = true,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const isYouTube = backgroundSrc?.includes("youtube.com") || backgroundSrc?.includes("youtu.be");
  const isVideo = backgroundSrc?.endsWith(".mp4") || backgroundSrc?.endsWith(".webm") || backgroundSrc?.endsWith(".mov") || backgroundSrc?.endsWith(".ogg");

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
    } catch (error: any) {
      console.error("Invalid YouTube URL:", backgroundSrc, error?.message);
    }
  }

  if (!useEnhancedDesign) {
    // Original design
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
          <a href="/signup" className="inline-block px-8 py-3 bg-[#425586] text-white rounded-full hover:bg-[#334466] transition">
            {buttonText}
          </a>
        </div>

        <div className="bg-gradient-to-b from-[#061333B2] to-[#08102680] absolute inset-0" />
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen max-h-[700px] min-h-[600px] overflow-hidden">
      {/* Background Media */}
      <div className="absolute inset-0 z-0">
        {isYouTube ? (
          <iframe
            src={youtubeEmbedUrl}
            title="YouTube video background"
            allow="autoplay; fullscreen"
            allowFullScreen
            className="w-full h-full object-cover"
          />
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
      </div>

      {/* Enhanced Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80 z-10" />

      {/* Floating Elements */}
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-br from-white/20 to-transparent rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-24 h-24 bg-gradient-to-tl from-blue-300/20 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Content */}
      <div className="relative z-30 h-full flex items-center justify-center">
        <div className="max-w-5xl mx-auto px-6 text-center">
          {/* Enhanced Badge */}
          <div className={`inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full mb-6 border border-white/20 transition duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Heart className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">{subheadline || "Creating Lasting Memories"}</span>
            <Sparkles className="w-4 h-4 text-white" />
          </div>

          {/* Enhanced Headline */}
          <h1 className={`font-custom-playfair font-bold text-4xl md:text-7xl text-white mb-6 leading-tight transition duration-700 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            {headline || "Your Story. Your Legacy. Your Way."}
          </h1>

          {/* Enhanced Subtitle */}
          <p className={`text-white/90 text-lg md:text-xl max-w-3xl mx-auto mb-8 leading-relaxed font-medium transition duration-700 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            Join thousands of families who trust us to preserve their most precious memories and create meaningful legacies that last forever.
          </p>

          {/* Enhanced Stats */}
          <div className={`flex flex-wrap justify-center gap-8 mb-10 transition duration-700 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-white">10K+</div>
              <div className="text-white/80 text-sm">Families Served</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-white">98%</div>
              <div className="text-white/80 text-sm">Satisfaction Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl md:text-3xl font-bold text-white">∞</div>
              <div className="text-white/80 text-sm">Forever Preserved</div>
            </div>
          </div>

          {/* Enhanced CTA Buttons */}
          <div className={`flex flex-col sm:flex-row gap-4 justify-center transition duration-700 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <a 
              href="/signup"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-bold rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-105 transition duration-300 hover:from-[#4A90E2] hover:to-[#425586]"
            >
              <span>{buttonText || "Start Your Journey"}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            
            <button className="group inline-flex items-center gap-2 px-8 py-4 bg-white/20 backdrop-blur-md text-white font-semibold rounded-full border border-white/30 hover:bg-white/30 transition duration-300">
              <Play className="w-5 h-5" />
              <span>Watch Stories</span>
            </button>
          </div>

          {/* Trust Indicators */}
          <div className={`flex flex-wrap justify-center items-center gap-6 mt-10 text-white/70 text-sm transition duration-700 delay-600 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Trusted by 10,000+ families</span>
            </div>
            <span className="hidden sm:block">•</span>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Bank-level security</span>
            </div>
            <span className="hidden sm:block">•</span>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              <span>Forever preserved</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroBannerEnhanced;