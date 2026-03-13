'use client';

import React, { useRef, useState, useEffect } from 'react';
import PrimaryButton from '../ButtonHoverEffect';
import { getMediaSrc } from '@/app/utils/imageHelpers';

interface HeroSectionProps {
  data?: any;
  useModernDesign?: boolean;
}

const HeroSectionModern: React.FC<HeroSectionProps> = ({ data, useModernDesign = true }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const processedDataRef = useRef<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [textVisible, setTextVisible] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [videoSrc, setVideoSrc] = useState(getMediaSrc(null, 'video'));
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    // Trigger text animation after component mounts
    const timer = setTimeout(() => setTextVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Handle API data loading - only run once when data changes
  useEffect(() => {
    const currentDataKey = JSON.stringify(data?.bgImg || '');
    
    if (data && Object.keys(data).length > 0 && currentDataKey !== processedDataRef.current) {
      processedDataRef.current = currentDataKey;
      
      const newVideoSrc = getMediaSrc(data?.bgImg, 'video');
      
      if (newVideoSrc !== videoSrc) {
        setVideoSrc(newVideoSrc);
        setVideoReady(false);
      }
    }
  }, [data, videoSrc]);

  const handleVideoError = () => {
    console.warn('Video failed to load:', videoSrc, 'falling back to default video');
    setVideoSrc(getMediaSrc(null, 'video'));
  };

  // Handle video loading and autoplay
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const handleCanPlay = () => {
        setVideoReady(true);
        // Start playing after data is loaded
        if (data && Object.keys(data).length > 0 && !isPlaying) {
          setTimeout(() => {
            video.play().then(() => {
              setIsPlaying(true);
            }).catch((error) => {
              console.warn('Autoplay failed:', error);
            });
          }, 200);
        }
      };

      video.addEventListener('canplaythrough', handleCanPlay);
      
      return () => {
        video.removeEventListener('canplaythrough', handleCanPlay);
      };
    }
  }, [videoSrc, data]); // Only re-run when video source or data changes

  useEffect(() => {
    if (!useModernDesign) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [useModernDesign]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => {
        setIsPlaying(true);
      }).catch((error) => {
        console.warn('Video play failed:', error);
      });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Premium floating orbs with gradient meshes
  const FloatingOrbs = () => {
    const [mounted, setMounted] = useState(false);
    const [orbPositions, setOrbPositions] = useState<Array<{left: number, top: number}>>([]);

    useEffect(() => {
      setMounted(true);
      // Generate random positions only on client side
      setOrbPositions(
        [...Array(4)].map(() => ({
          left: 20 + Math.random() * 60, // Keep within 20-80% range
          top: 20 + Math.random() * 60
        }))
      );
    }, []);

    if (!useModernDesign) return null;
    
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large gradient mesh orb */}
        <div
          className="absolute animate-float-slow"
          style={{
            left: `${30 + (mousePosition.x - 50) * 0.1}%`,
            top: `${20 + (mousePosition.y - 50) * 0.1}%`,
            animationDuration: '25s'
          }}
        >
          <div 
            className="relative"
            style={{
              width: '300px',
              height: '300px',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#4A90E2]/20 via-[#425586]/15 to-transparent rounded-full blur-3xl" />
            <div className="absolute inset-4 bg-gradient-to-tr from-[#7B68EE]/10 to-transparent rounded-full blur-2xl" />
          </div>
        </div>

        {/* Medium accent orb */}
        <div
          className="absolute animate-float-reverse"
          style={{
            right: `${20 + (50 - mousePosition.x) * 0.15}%`,
            top: `${40 + (mousePosition.y - 50) * 0.15}%`,
            animationDuration: '20s'
          }}
        >
          <div 
            className="bg-gradient-to-br from-[#00D4FF]/15 via-[#6B7AA1]/10 to-transparent rounded-full blur-2xl"
            style={{
              width: '200px',
              height: '200px',
            }}
          />
        </div>

        {/* Small accent orbs - only render on client */}
        {mounted && orbPositions.map((pos, i) => (
          <div
            key={i}
            className="absolute animate-float-slow"
            style={{
              left: `${pos.left}%`,
              top: `${pos.top}%`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${15 + i * 3}s`
            }}
          >
            <div 
              className="bg-gradient-to-br from-[#E0E5FF]/20 to-[#425586]/10 rounded-full blur-xl"
              style={{
                width: `${60 + i * 20}px`,
                height: `${60 + i * 20}px`,
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  // Dynamic geometric grid
  const GeometricGrid = () => {
    if (!useModernDesign) return null;

    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg className="absolute w-full h-full">
          <defs>
            <linearGradient id="grid-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4A90E2" stopOpacity="0.1" />
              <stop offset="50%" stopColor="#425586" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#7B68EE" stopOpacity="0.1" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Animated grid lines */}
          {[...Array(5)].map((_, i) => (
            <g key={i}>
              <line 
                x1={`${20 * i}%`} 
                y1="0" 
                x2={`${20 * i + 10}%`} 
                y2="100%" 
                stroke="url(#grid-gradient)" 
                strokeWidth="0.5"
                className="animate-pulse-slow"
                style={{ animationDelay: `${i * 0.5}s` }}
                filter="url(#glow)"
              />
              <line 
                x1="0" 
                y1={`${20 * i}%`} 
                x2="100%" 
                y2={`${20 * i + 10}%`} 
                stroke="url(#grid-gradient)" 
                strokeWidth="0.5"
                className="animate-pulse-slow"
                style={{ animationDelay: `${i * 0.5 + 0.25}s` }}
                filter="url(#glow)"
              />
            </g>
          ))}

          {/* Animated dots at intersections */}
          {[...Array(3)].map((_, i) => (
            <circle
              key={i}
              cx={`${30 + i * 25}%`}
              cy={`${30 + i * 20}%`}
              r="2"
              fill="#4A90E2"
              opacity="0.3"
              className="animate-pulse"
              style={{ animationDelay: `${i * 0.3}s` }}
              filter="url(#glow)"
            />
          ))}
        </svg>
      </div>
    );
  };

  // Particle system for premium effect
  const ParticleSystem = () => {
    const [mounted, setMounted] = useState(false);
    const [particles, setParticles] = useState<Array<{
      left: number,
      delay: number,
      duration: number,
      width: number,
      height: number
    }>>([]);

    useEffect(() => {
      setMounted(true);
      // Generate random particle properties only on client side
      setParticles(
        [...Array(20)].map(() => ({
          left: Math.random() * 100,
          delay: Math.random() * 10,
          duration: 10 + Math.random() * 10,
          width: 2 + Math.random() * 4,
          height: 20 + Math.random() * 30
        }))
      );
    }, []);

    if (!useModernDesign) return null;

    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {mounted && particles.map((particle, i) => (
          <div
            key={i}
            className="absolute animate-rise"
            style={{
              left: `${particle.left}%`,
              bottom: '-10px',
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`
            }}
          >
            <div 
              className="bg-gradient-to-t from-[#4A90E2]/30 to-transparent rounded-full"
              style={{
                width: `${particle.width}px`,
                height: `${particle.height}px`,
                filter: 'blur(1px)'
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  // Original gradient overlay
  const originalOverlay = "bg-gradient-to-b from-[#061333B2] to-[#08102680]";
  
  // Lighter gradient overlay for better text visibility
  const modernOverlay = "bg-gradient-to-br from-[#06133366] via-[#425586/30] via-[#4A90E2/10] to-[#08102640]";

  return (
    <>
      <style jsx global>{`
        @keyframes float-slow {
          0%,
          100% {
            transform: translate(0, 0) rotate(0deg) scale(1);
            opacity: 0.3;
          }
          25% {
            transform: translate(30px, -30px) rotate(90deg) scale(1.1);
            opacity: 0.5;
          }
          50% {
            transform: translate(-20px, 20px) rotate(180deg) scale(0.95);
            opacity: 0.4;
          }
          75% {
            transform: translate(40px, 10px) rotate(270deg) scale(1.05);
            opacity: 0.45;
          }
        }

        @keyframes float-reverse {
          0%,
          100% {
            transform: translate(0, 0) rotate(0deg) scale(1);
            opacity: 0.3;
          }
          25% {
            transform: translate(-30px, 20px) rotate(-90deg) scale(0.95);
            opacity: 0.4;
          }
          50% {
            transform: translate(20px, -30px) rotate(-180deg) scale(1.1);
            opacity: 0.5;
          }
          75% {
            transform: translate(-40px, -10px) rotate(-270deg) scale(1.05);
            opacity: 0.45;
          }
        }

        @keyframes rise {
          0% {
            transform: translateY(0) translateX(0);
            opacity: 0;
          }
          10% {
            opacity: 0.5;
          }
          90% {
            opacity: 0.5;
          }
          100% {
            transform: translateY(-100vh) translateX(50px);
            opacity: 0;
          }
        }

        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 0.1;
            transform: scale(1);
          }
          50% {
            opacity: 0.3;
            transform: scale(1.05);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes glow-pulse {
          0%,
          100% {
            filter: drop-shadow(0 0 20px rgba(74, 144, 226, 0.5));
          }
          50% {
            filter: drop-shadow(0 0 40px rgba(74, 144, 226, 0.8));
          }
        }

        @keyframes text-gradient {
          0%,
          100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes shine-slide {
          0% {
            transform: translateX(-100%) translateY(-100%) rotate(45deg);
          }
          100% {
            transform: translateX(200%) translateY(200%) rotate(45deg);
          }
        }

        .animate-float-slow {
          animation: float-slow 30s ease-in-out infinite;
        }

        .animate-float-reverse {
          animation: float-reverse 25s ease-in-out infinite;
        }

        .animate-rise {
          animation: rise 15s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-slide-up {
          animation: slide-up 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .text-gradient-animate {
          color: #ffffff;
          text-shadow:
            0 2px 4px rgba(0, 0, 0, 0.8),
            0 4px 8px rgba(0, 0, 0, 0.6),
            0 8px 16px rgba(0, 0, 0, 0.4),
            0 0 40px rgba(74, 144, 226, 0.3),
            0 0 80px rgba(74, 144, 226, 0.2);
        }

        .text-highlight {
          color: #ffffff;
          font-weight: bold;
          text-shadow:
            0 2px 4px rgba(0, 0, 0, 0.9),
            0 4px 8px rgba(0, 0, 0, 0.7),
            0 8px 20px rgba(0, 0, 0, 0.5),
            0 0 30px rgba(255, 255, 255, 0.2);
        }

        .text-glow-premium {
          text-shadow:
            0 0 10px rgba(74, 144, 226, 0.8),
            0 0 20px rgba(74, 144, 226, 0.6),
            0 0 30px rgba(66, 85, 134, 0.4),
            0 0 40px rgba(123, 104, 238, 0.2),
            0 4px 16px rgba(0, 0, 0, 0.3);
        }

        .text-subtitle {
          color: #ffffff;
          font-weight: 600;
          text-shadow:
            0 1px 3px rgba(0, 0, 0, 0.9),
            0 2px 6px rgba(0, 0, 0, 0.7),
            0 4px 12px rgba(0, 0, 0, 0.5);
        }

        .btn-premium {
          background: linear-gradient(
            135deg,
            #425586 0%,
            #4a90e2 50%,
            #7b68ee 100%
          );
          background-size: 200% 100%;
          position: relative;
          overflow: hidden;
          transition:
            transform 0.5s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.5s cubic-bezier(0.4, 0, 0.2, 1),
            background-position 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          animation: text-gradient 3s ease infinite;
          box-shadow:
            0 4px 15px rgba(74, 144, 226, 0.3),
            0 1px 3px rgba(0, 0, 0, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.2);
        }

        .btn-premium::before {
          content: "";
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: linear-gradient(
            45deg,
            transparent,
            rgba(255, 255, 255, 0.3),
            transparent
          );
          transform: rotate(45deg);
          transition:
            opacity 0.6s,
            transform 0.6s;
          opacity: 0;
        }

        .btn-premium:hover::before {
          animation: shine-slide 0.6s ease-out;
          opacity: 1;
        }

        .btn-premium:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow:
            0 8px 25px rgba(74, 144, 226, 0.4),
            0 2px 8px rgba(0, 0, 0, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
          background-position: 100% 0;
        }

        .btn-premium::after {
          content: "";
          position: absolute;
          inset: -2px;
          background: linear-gradient(135deg, #4a90e2, #7b68ee, #425586);
          border-radius: 50px;
          opacity: 0;
          z-index: -1;
          transition: opacity 0.3s;
          filter: blur(10px);
        }

        .btn-premium:hover::after {
          opacity: 0.5;
        }

        .play-btn-premium {
          background: linear-gradient(
            135deg,
            rgba(66, 85, 134, 0.9),
            rgba(74, 144, 226, 0.9)
          );
          backdrop-filter: blur(12px);
          border: 2px solid rgba(255, 255, 255, 0.2);
          position: relative;
          overflow: hidden;
          transition:
            transform 0.4s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .play-btn-premium::before {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(
            circle at center,
            rgba(74, 144, 226, 0.3),
            transparent
          );
          opacity: 0;
          transition: opacity 0.3s;
        }

        .play-btn-premium:hover::before {
          opacity: 1;
        }

        .play-btn-premium:hover {
          transform: scale(1.15) rotate(90deg);
          box-shadow:
            0 0 30px rgba(74, 144, 226, 0.6),
            0 0 60px rgba(123, 104, 238, 0.3),
            inset 0 0 20px rgba(255, 255, 255, 0.2);
          border-color: rgba(74, 144, 226, 0.5);
        }

        .border-glow-premium {
          position: relative;
        }

        .border-glow-premium::before {
          content: "";
          position: absolute;
          inset: -2px;
          background: linear-gradient(
            135deg,
            #4a90e2,
            #7b68ee,
            #425586,
            #00d4ff
          );
          border-radius: 20px;
          opacity: 0.5;
          animation: text-gradient 3s linear infinite;
          filter: blur(4px);
        }

        .border-glow-premium::after {
          content: "";
          position: absolute;
          inset: 0;
          background: rgba(6, 19, 51, 0.9);
          border-radius: 18px;
          z-index: 1;
        }

        .border-glow-premium > * {
          position: relative;
          z-index: 2;
        }

        @keyframes scroll-bounce {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(10px);
          }
        }

        .scroll-indicator {
          animation: scroll-bounce 2s ease-in-out infinite;
        }

        .hero-text-enhanced {
          filter: drop-shadow(0 4px 20px rgba(0, 0, 0, 0.3));
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="relative w-full lg:h-screen min-h-[600px] md:min-h-[700px] h-[100dvh] overflow-hidden mx-auto bg-gradient-to-br from-gray-900 via-[#0a1628] to-[#061333]">
        {/* Add padding div to push content below nav */}
        <div className="absolute top-0 left-0 right-0 h-[100px] md:h-[120px] z-20 pointer-events-none" />

        <video
          ref={videoRef}
          key={videoSrc} // important: forces reload when src changes
          src={videoSrc}
          autoPlay // ✅ REQUIRED for production autoplay
          muted // ✅ required by browser policy
          loop
          playsInline
          preload="auto" // better than metadata for hero videos
          onError={handleVideoError}
          onLoadedData={() => setVideoReady(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-500 ease-out ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Multi-layer gradient overlays */}
        <div
          className={`absolute inset-0 z-0 ${useModernDesign ? modernOverlay : originalOverlay}`}
        />

        {/* Premium gradient layers - lighter for better text visibility */}
        {useModernDesign && (
          <>
            {/* Radial gradient from center - much lighter */}
            <div
              className="absolute inset-0 z-0 bg-radial-gradient"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, transparent 0%, rgba(6, 19, 51, 0.15) 100%)",
              }}
            />

            {/* Dark vignette for text contrast - focused on center */}
            <div
              className="absolute inset-0 z-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(0, 0, 0, 0.3) 0%, transparent 60%)",
              }}
            />

            {/* Top shimmer - very subtle */}
            <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-[#4A90E2]/5 via-transparent to-transparent z-0" />

            {/* Bottom fog - lighter */}
            <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#061333]/30 via-[#425586]/10 to-transparent z-0" />

            {/* Side glows - more subtle */}
            <div className="absolute top-1/2 -translate-y-1/2 -left-32 w-64 h-64 bg-[#4A90E2]/10 rounded-full blur-3xl" />
            <div className="absolute top-1/2 -translate-y-1/2 -right-32 w-64 h-64 bg-[#7B68EE]/10 rounded-full blur-3xl" />
          </>
        )}

        {/* Animated background elements */}
        <FloatingOrbs />
        <GeometricGrid />
        <ParticleSystem />

        {/* Hero Content Container with safe area for navigation */}
        <div className="absolute inset-0 flex items-center justify-center z-10 pt-[100px] md:pt-[120px] lg:pt-[140px]">
          <div
            className={`w-full max-w-[625px] md:max-w-3xl lg:max-w-5xl xl:max-w-6xl 2xl:max-w-[1400px] px-[20px] md:px-[30px] font-custom-sans text-center text-white ${
              useModernDesign && textVisible ? "animate-slide-up" : ""
            }`}
          >
            {/* Premium border frame */}
            {useModernDesign && (
              <div className="border-glow-premium">
                <div className="absolute inset-0" />
              </div>
            )}

            {/* Corner accents */}
            {useModernDesign && (
              <>
                <div className="absolute -top-6 -left-6 w-12 h-12">
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#4A90E2] to-transparent" />
                  <div className="absolute top-0 left-0 h-full w-0.5 bg-gradient-to-b from-[#4A90E2] to-transparent" />
                </div>
                <div className="absolute -top-6 -right-6 w-12 h-12">
                  <div className="absolute top-0 right-0 w-full h-0.5 bg-gradient-to-l from-[#7B68EE] to-transparent" />
                  <div className="absolute top-0 right-0 h-full w-0.5 bg-gradient-to-b from-[#7B68EE] to-transparent" />
                </div>
                <div className="absolute -bottom-6 -left-6 w-12 h-12">
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-[#4A90E2] to-transparent" />
                  <div className="absolute bottom-0 left-0 h-full w-0.5 bg-gradient-to-t from-[#4A90E2] to-transparent" />
                </div>
                <div className="absolute -bottom-6 -right-6 w-12 h-12">
                  <div className="absolute bottom-0 right-0 w-full h-0.5 bg-gradient-to-l from-[#7B68EE] to-transparent" />
                  <div className="absolute bottom-0 right-0 h-full w-0.5 bg-gradient-to-t from-[#7B68EE] to-transparent" />
                </div>
              </>
            )}

            <h4
              className={`font-bold text-[14px] sm:text-[16px] md:text-[18px] mb-3 ${
                useModernDesign
                  ? "text-white uppercase tracking-[0.3em] animate-slide-up text-subtitle"
                  : ""
              }`}
              style={
                useModernDesign
                  ? { animationDelay: "0.2s", animationFillMode: "both" }
                  : {}
              }
            >
              {useModernDesign && (
                <span className="inline-block px-4 py-2 border-2 border-white/30 rounded-full bg-black/30 backdrop-blur-sm">
                  {data?.subHeading}
                </span>
              )}
              {!useModernDesign && data?.subHeading}
            </h4>

            <h1
              className={`font-[700] font-custom-playfair text-[32px] sm:text-[42px] md:text-[60px] lg:text-[87px] leading-tight md:leading-[1.1] md:mb-10 mb-6 ${
                useModernDesign
                  ? "text-gradient-animate animate-slide-up relative"
                  : ""
              }`}
              style={
                useModernDesign
                  ? { animationDelay: "0.4s", animationFillMode: "both" }
                  : {}
              }
            >
              {useModernDesign && (
                <span
                  className="absolute inset-0 text-black/50 blur-md"
                  style={{ transform: "translate(2px, 2px)" }}
                >
                  {data?.Heading}
                </span>
              )}
              <span
                className={useModernDesign ? "relative text-highlight" : ""}
              >
                {data?.Heading}
              </span>
            </h1>

            <p
              className={`font-semibold text-[16px] sm:text-[18px] md:text-[20px] mb-8 leading-relaxed ${
                useModernDesign
                  ? "text-white animate-slide-up text-subtitle max-w-[600px] lg:max-w-[800px] mx-auto"
                  : ""
              }`}
              style={
                useModernDesign
                  ? { animationDelay: "0.6s", animationFillMode: "both" }
                  : {}
              }
            >
              {data?.description}
            </p>

            <div
              className={useModernDesign ? "animate-slide-up" : ""}
              style={
                useModernDesign
                  ? { animationDelay: "0.8s", animationFillMode: "both" }
                  : {}
              }
            >
              {useModernDesign ? (
                <button
                  onClick={() => (window.location.href = "/signup")}
                  className="btn-premium px-10 py-4 rounded-full text-white font-bold text-[16px] uppercase tracking-wider inline-block cursor-pointer"
                >
                  Start Your Journey
                </button>
              ) : (
                <PrimaryButton text="Start Your Journey" url="/signup" />
              )}
            </div>

            {/* Additional CTA elements */}
            {useModernDesign && (
              <div
                className="mt-8 flex items-center justify-center gap-6 md:gap-8 animate-slide-up flex-wrap"
                style={{ animationDelay: "1s", animationFillMode: "both" }}
              >
                <div className="flex items-center gap-2 text-white text-sm font-medium bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-[#4A90E2] rounded-full animate-pulse shadow-lg shadow-[#4A90E2]/50" />
                  <span>Free to Start</span>
                </div>
                <div className="flex items-center gap-2 text-white text-sm font-medium bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-[#7B68EE] rounded-full animate-pulse shadow-lg shadow-[#7B68EE]/50" />
                  <span>Secure & Private</span>
                </div>
                <div className="flex items-center gap-2 text-white text-sm font-medium bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-[#00D4FF] rounded-full animate-pulse shadow-lg shadow-[#00D4FF]/50" />
                  <span>Forever Preserved</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* <button
          onClick={togglePlay}
          className={`absolute bottom-10 right-10 z-10 text-white w-[60px] h-[60px] flex justify-center items-center rounded-full transition ${
            useModernDesign ? "play-btn-premium" : "bg-[#919396]/80"
          }`}
          aria-label="Toggle Video"
        >
          {isPlaying ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-[35px] h-[35px]"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-[35px] h-[35px]"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M5 3v18l15-9L5 3z" />
            </svg>
          )}
        </button> */}

        {/* Premium scroll indicator */}
        {useModernDesign && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 scroll-indicator">
            <div className="relative">
              <div className="w-6 h-10 border-2 border-[#4A90E2]/50 rounded-full flex justify-center backdrop-blur-sm bg-white/5">
                <div className="w-1 h-3 bg-gradient-to-b from-[#4A90E2] to-[#7B68EE] rounded-full mt-2 animate-pulse" />
              </div>
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[#B8C4DB] text-xs uppercase tracking-wider">
                Scroll
              </div>
            </div>
          </div>
        )}

        {/* Interactive light effect following mouse */}
        {useModernDesign && (
          <div
            className="absolute pointer-events-none z-[5] w-96 h-96 opacity-20"
            style={{
              left: `${mousePosition.x}%`,
              top: `${mousePosition.y}%`,
              transform: "translate(-50%, -50%)",
              background: `radial-gradient(circle at center, rgba(74, 144, 226, 0.3), transparent 70%)`,
              filter: "blur(40px)",
              transition: "all 0.3s ease-out",
            }}
          />
        )}
      </div>
    </>
  );
};

export default HeroSectionModern;