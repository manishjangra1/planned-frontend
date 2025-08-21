"use client";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { ArrowRight, Sparkles, Play, Mic, FileText, Images, CheckCircle } from "lucide-react";

interface ServiceCard {
  title: string;
  icon: string;
  color: string;
  gradient: string;
  description: string;
  bgPattern: string;
  iconComponent: any;
}

export default function MyLifeMyStorySectionEnhanced({ data, useEnhancedDesign = true }: any) {
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [activeCard, setActiveCard] = useState<number>(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Auto-rotate active card
  useEffect(() => {
    if (useEnhancedDesign) {
      const interval = setInterval(() => {
        setActiveCard((prev) => (prev + 1) % 4);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [useEnhancedDesign]);

  const services: ServiceCard[] = [
    {
      title: data?.label1 || "Video Obituary",
      icon: "/img/video-icon.gif",
      color: "#4A90E2",
      gradient: "from-[#4A90E2] via-[#5BA0F2] to-[#6BB0FF]",
      description: "Record your story in your own voice and presence",
      bgPattern: "radial-gradient(circle at 20% 50%, rgba(74, 144, 226, 0.1) 0%, transparent 50%)",
      iconComponent: Play
    },
    {
      title: data?.label2 || "Voice Obituary",
      icon: "/img/mic-icon.gif",
      color: "#7B68EE",
      gradient: "from-[#7B68EE] via-[#8B78FE] to-[#9B88FF]",
      description: "Share your message through heartfelt audio",
      bgPattern: "radial-gradient(circle at 80% 50%, rgba(123, 104, 238, 0.1) 0%, transparent 50%)",
      iconComponent: Mic
    },
    {
      title: data?.label3 || "Written Obituary",
      icon: "/img/card-icon.gif",
      color: "#425586",
      gradient: "from-[#425586] via-[#526596] to-[#6275A6]",
      description: "Express yourself through written words",
      bgPattern: "radial-gradient(circle at 50% 20%, rgba(66, 85, 134, 0.1) 0%, transparent 50%)",
      iconComponent: FileText
    },
    {
      title: data?.label4 || "Photo Slideshow",
      icon: "/img/photo-icon.gif",
      color: "#00D4FF",
      gradient: "from-[#00D4FF] via-[#10E4FF] to-[#20F4FF]",
      description: "Create visual memories that last forever",
      bgPattern: "radial-gradient(circle at 50% 80%, rgba(0, 212, 255, 0.1) 0%, transparent 50%)",
      iconComponent: Images
    },
  ];

  if (!useEnhancedDesign) {
    // Original design fallback
    return (
      <section className="md:py-20 py-14 relative">
        <div className="mx-auto w-full max-w-[1200px] px-[20px] md:px-[30px] relative">
          <div className="grid xl:grid-cols-[500px_auto] lg:grid-cols-2 gap-20">
            <div>
              <h1 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] mb-10 text-[#425586] md:max-w-[370px] max-w-[280px]">
                {data?.Heading || 'What is "My Life, My Story"?'}
              </h1>
              <p className="text-[#0F1419] text-base md:text-[16px] mb-10 font-custom-sans">
                {data?.description}
              </p>
              <a href="/signup" className="inline-block px-8 py-3 bg-[#425586] text-white rounded-full hover:bg-[#334466] transition">
                {data?.btn || 'Get Started'}
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((service, index) => (
                <div
                  key={index}
                  className="bg-[#FBFCFD] rounded-[10px] grid justify-center items-center text-center px-[20px] md:py-[15px] py-[20px] hover:shadow-lg transition"
                  style={{ boxShadow: "rgba(100, 100, 111, 0.2) 0px 7px 29px 0px" }}
                >
                  <Image src={service.icon} alt={service.title} width={60} height={60} className="mx-auto" unoptimized />
                  <h4 className="font-[700] font-custom-sans text-[18px] text-[#425586] max-w-[195px] mx-auto">
                    {service.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Enhanced modern design with cleaner approach
  return (
    <section 
      ref={sectionRef}
      className="md:py-6 py-4 relative overflow-hidden bg-gradient-to-b from-gray-50 to-white"
    >
      {/* Subtle background elements */}
      <div className="absolute inset-0">
        {/* Soft gradient orbs */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-100/30 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-tl from-purple-100/30 to-transparent rounded-full blur-3xl" />
        
        {/* Subtle grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `linear-gradient(#425586 1px, transparent 1px), linear-gradient(90deg, #425586 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-[1300px] px-[20px] md:px-[30px] relative z-10">
        {/* Main content grid */}
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Left side - Content and CTA */}
          <div className={`${isVisible ? 'animate-fadeInLeft' : 'opacity-0'}`}>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full mb-3">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">Your Story, Your Legacy</span>
            </div>
            
            {/* Main heading - NO GRADIENT */}
            <h1 className="font-[800] font-custom-playfair text-[24px] md:text-[30px] lg:text-[34px] leading-tight mb-3 text-[#1a1a1a]">
              {data?.Heading || 'What is "My Life, My Story"?'}
            </h1>
            
            {/* Description */}
            <p className="text-gray-600 text-xs md:text-sm leading-relaxed mb-4 max-w-[600px]">
              {data?.description}
            </p>

            {/* Features list */}
            <div className="space-y-2 mb-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Preserve your memories in multiple formats</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Share your story with loved ones</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700 text-sm">Create a lasting digital legacy</span>
              </div>
            </div>

            {/* CTA Button */}
            <a 
              href="/signup"
              className="group inline-flex items-center gap-2 px-5 py-2 bg-[#425586] text-white font-semibold text-sm rounded-full shadow-lg hover:shadow-xl hover:bg-[#334466] transform hover:-translate-y-0.5 transition-all duration-300"
            >
              <span>{data?.btn || 'Start Your Journey'}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>

            {/* Trust indicators */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex flex-wrap gap-4">
                <div>
                  <div className="text-2xl font-bold text-[#425586]">100%</div>
                  <div className="text-xs text-gray-600 mt-0.5">Secure & Private</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#4A90E2]">Forever</div>
                  <div className="text-xs text-gray-600 mt-0.5">Preserved</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#7B68EE]">Free</div>
                  <div className="text-xs text-gray-600 mt-0.5">To Start</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Service cards showcase */}
          <div className={`${isVisible ? 'animate-fadeInRight' : 'opacity-0'}`}>
            <div className="relative">
              {/* Service cards in 2x2 grid */}
              <div className="grid grid-cols-2 gap-3">
                {services.map((service, index) => {
                  const isActive = index === activeCard;
                  return (
                    <div
                      key={index}
                      className={`group relative transition-all duration-500 ${
                        isActive ? 'scale-105 z-10' : 'scale-100'
                      }`}
                      onMouseEnter={() => setHoveredCard(index)}
                      onMouseLeave={() => setHoveredCard(null)}
                      onClick={() => setActiveCard(index)}
                    >
                      <div className={`
                        relative h-full p-4 bg-white rounded-2xl cursor-pointer
                        transition-all duration-300 border-2
                        ${isActive 
                          ? 'shadow-2xl border-blue-200' 
                          : 'shadow-lg border-transparent hover:shadow-xl hover:border-gray-100'
                        }
                      `}>
                        {/* Active indicator */}
                        {isActive && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                        )}
                        
                        {/* Background gradient on hover/active */}
                        <div 
                          className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${service.gradient} transition-opacity duration-300`}
                          style={{ opacity: isActive ? 0.03 : hoveredCard === index ? 0.02 : 0 }}
                        />
                        
                        {/* Content */}
                        <div className="relative">
                          {/* Icon */}
                          <div className={`mb-4 inline-block p-3 rounded-xl transition-all duration-300 ${
                            isActive || hoveredCard === index 
                              ? `bg-gradient-to-br ${service.gradient} bg-opacity-10` 
                              : 'bg-gray-50'
                          }`}>
                            <Image 
                              src={service.icon} 
                              alt={service.title}
                              width={isActive ? 45 : 40}
                              height={isActive ? 45 : 40}
                              className="transition-all duration-300"
                              unoptimized
                            />
                          </div>
                          
                          {/* Title */}
                          <h4 className={`font-bold text-lg mb-2 transition-colors duration-300 ${
                            isActive ? 'text-[#425586]' : 'text-gray-800'
                          }`}>
                            {service.title}
                          </h4>
                          
                          {/* Description */}
                          <p className={`text-sm text-gray-600 transition-all duration-300 ${
                            isActive ? 'opacity-100' : 'opacity-80'
                          }`}>
                            {service.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Progress dots */}
              <div className="flex justify-center gap-2 mt-8">
                {services.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveCard(index)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === activeCard 
                        ? 'w-8 bg-[#425586]' 
                        : 'w-2 bg-gray-300 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fadeInLeft {
          animation: fadeInLeft 0.8s ease-out forwards;
        }

        .animate-fadeInRight {
          animation: fadeInRight 0.8s ease-out forwards;
          animation-delay: 0.2s;
        }
      `}</style>
    </section>
  );
}