'use client';

import React, { useRef, useState, useEffect } from 'react';
import PrimaryButton from '../ButtonHoverEffect';

interface HeroSectionProps {
  data?: any;
  useEnhancedDesign?: boolean;
}

const HeroSectionEnhanced: React.FC<HeroSectionProps> = ({ data, useEnhancedDesign = true }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showToggle, setShowToggle] = useState(true);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Generate floating particles for enhanced design
  const FloatingParticles = () => {
    if (!useEnhancedDesign) return null;
    
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${15 + i * 2}s`
            }}
          >
            <div 
              className="w-2 h-2 bg-gradient-to-br from-warm-coral/20 to-soft-peach/20 rounded-full blur-sm"
              style={{
                width: `${Math.random() * 4 + 2}px`,
                height: `${Math.random() * 4 + 2}px`,
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  // Original gradient overlay
  const originalOverlay = "bg-gradient-to-b from-[#061333B2] to-[#08102680]";
  
  // Enhanced warm gradient overlay
  const enhancedOverlay = "bg-gradient-to-br from-[#FF9B8540] via-[#FFB5A030] to-[#9EBAA820]";

  return (
    <>
      <style jsx global>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.3;
          }
          25% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.5;
          }
          50% {
            transform: translateY(10px) translateX(-10px);
            opacity: 0.3;
          }
          75% {
            transform: translateY(-10px) translateX(5px);
            opacity: 0.5;
          }
        }

        @keyframes gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-float {
          animation: float 20s ease-in-out infinite;
        }

        .gradient-text-enhanced {
          background: linear-gradient(135deg, #FF9B85 0%, #FFB5A0 25%, #B8A9D9 50%, #A8C4E1 75%, #9EBAA8 100%);
          background-size: 200% 200%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradient-shift 8s ease infinite;
        }

        .btn-enhanced {
          background: linear-gradient(135deg, #FF9B85 0%, #FFB5A0 100%);
          box-shadow: 0 4px 15px rgba(255, 155, 133, 0.3);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .btn-enhanced:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(255, 155, 133, 0.4);
          background: linear-gradient(135deg, #FFB5A0 0%, #FF9B85 100%);
        }

        .play-btn-enhanced {
          background: linear-gradient(135deg, #B8A9D9 0%, #A8C4E1 100%);
          box-shadow: 0 4px 20px rgba(184, 169, 217, 0.4);
        }

        .play-btn-enhanced:hover {
          background: linear-gradient(135deg, #A8C4E1 0%, #B8A9D9 100%);
          transform: scale(1.05);
        }
      `}</style>

      <div className="relative w-full md:h-[calc(100vh-30px)] h-[calc(100vh-130px)] overflow-hidden mx-auto bg-gray-100">
        <video
          ref={videoRef}
          src={data?.bgImg ? data?.bgImg : '/img/banner-vid.mp4'}
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Gradient Overlay - Original or Enhanced based on prop */}
        <div className={`absolute inset-0 z-0 ${useEnhancedDesign ? enhancedOverlay : originalOverlay}`} />
        
        {/* Additional warm overlay for enhanced design */}
        {useEnhancedDesign && (
          <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#FFF9F520] to-transparent" />
        )}

        {/* Floating Particles for enhanced design */}
        <FloatingParticles />

        <div className="absolute top-1/2 w-full max-w-[625px] px-[20px] md:px-[30px] left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 font-custom-sans text-center text-white">
          <h4 className={`font-bold text-[18px] mb-3 ${useEnhancedDesign ? 'text-[#FFF9F5]' : ''}`}>
            {data?.subHeading}
          </h4>
          
          <h1 className={`font-[700] font-custom-playfair text-[40px] md:text-[87px] md:leading-[89px] md:mb-10 mb-6 ${
            useEnhancedDesign ? 'gradient-text-enhanced drop-shadow-lg' : ''
          }`}>
            {data?.Heading}
          </h1>
          
          <p className={`font-semibold md:text-[18px] text-[16px] mb-5 ${
            useEnhancedDesign ? 'text-[#FFF9F5] drop-shadow-md' : ''
          }`}>
            {data?.description}
          </p>
          
          {useEnhancedDesign ? (
            <button 
              onClick={() => window.location.href = '/signup'}
              className="btn-enhanced px-8 py-3 rounded-full text-white font-semibold text-[16px] inline-block cursor-pointer"
            >
              Start Your Journey
            </button>
          ) : (
            <PrimaryButton text="Start Your Journey" url="/signup" />
          )}
        </div>

        <button
          onClick={togglePlay}
          className={`absolute bottom-10 right-10 z-10 text-white w-[60px] h-[60px] flex justify-center items-center rounded-full transition ${
            useEnhancedDesign ? 'play-btn-enhanced' : 'bg-[#919396]/80'
          }`}
          aria-label="Toggle Video"
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-[35px] h-[35px]" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-[35px] h-[35px]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M5 3v18l15-9L5 3z" />
            </svg>
          )}
        </button>

        {/* Design Toggle Button */}
        {showToggle && (
          <div className="absolute top-4 right-4 z-20 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-700 font-medium">Design:</span>
              <button
                onClick={() => window.location.reload()}
                className={`px-3 py-1 rounded ${!useEnhancedDesign ? 'bg-[#425586] text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Original
              </button>
              <button
                className={`px-3 py-1 rounded ${useEnhancedDesign ? 'bg-gradient-to-r from-[#FF9B85] to-[#FFB5A0] text-white' : 'bg-gray-200 text-gray-700'}`}
              >
                Enhanced
              </button>
            </div>
            <button 
              onClick={() => setShowToggle(false)}
              className="absolute -top-2 -right-2 w-5 h-5 bg-gray-500 text-white rounded-full text-xs hover:bg-gray-600"
            >
              ×
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default HeroSectionEnhanced;