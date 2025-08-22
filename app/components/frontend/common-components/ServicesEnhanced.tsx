"use client";
import React, { useEffect, useState, useRef } from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  Play, 
  Mic, 
  FileText, 
  Camera, 
  Heart,
  Shield,
  Clock,
  Star
} from 'lucide-react';

interface Service {
  id?: string;
  title: string;
  label?: string;
  description: string;
  img?: string;
  image?: string;
  icon?: any;
  color?: string;
  gradient?: string;
  features?: string[];
}

export default function ServicesEnhanced({ data, useEnhancedDesign = true }: any) {
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredService, setHoveredService] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const sectionRef = useRef<HTMLDivElement | null>(null);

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

  // Handle both data structures - from API and from static content
  const rawServices = data?.data || data?.services || [];
  const heading = data?.section5?.heading || data?.Heading || "Our Services";
  const description = data?.section5?.description || data?.description || "Discover our comprehensive suite of digital legacy services designed to preserve your memories forever.";

  // Enhanced default services with more details - Only 3 services
  const defaultServices: Service[] = [
    {
      id: 'video-obituary',
      title: 'Video Obituary',
      label: 'Video Obituary',
      description: 'Record your story in your own voice and presence with professional video quality that captures your essence forever.',
      img: '/img/self-written.png',
      icon: Play,
      color: '#4A90E2',
      gradient: 'from-[#425586] to-[#4A90E2]',
    },
    {
      id: 'voice-recording',
      title: 'Voice Recording',
      label: 'Voice Recording',
      description: 'Share your message through heartfelt audio recordings that capture your voice and preserve your words for generations.',
      img: '/img/self-written.png',
      icon: Mic,
      color: '#425586',
      gradient: 'from-[#4A90E2] to-[#425586]',
    },
    {
      id: 'written-legacy',
      title: 'Written Legacy',
      label: 'Written Legacy',
      description: 'Express yourself through beautifully formatted written words, stories, and memories that tell your unique life story.',
      img: '/img/self-written.png',
      icon: FileText,
      color: '#425586',
      gradient: 'from-[#425586]/80 to-[#4A90E2]/90',
    }
  ];

  // Use API data if available, otherwise use defaults - limit to 3 services
  const services: Service[] = rawServices.length > 0 
    ? rawServices.slice(0, 3).map((service: any, index: number) => ({
        ...service,
        title: service.label || service.title,
        icon: defaultServices[index]?.icon || FileText,
        color: defaultServices[index]?.color || '#425586',
        gradient: defaultServices[index]?.gradient || 'from-[#425586] to-[#4A90E2]',
      }))
    : defaultServices.slice(0, 3);

  if (!useEnhancedDesign) {
    // Original design fallback
    return (
      <div className="w-full max-w-[1200px] mx-auto px-[20px] md:px-[30px] pb-16 md:pb-20">
        <h2 className="text-center text-[#425586] font-[700] font-custom-playfair text-[33px] md:text-[47px] mb-6">
          {heading}
        </h2>
        {description && (
          <p className="text-center text-[#0F1419] text-[16px] mb-8 max-w-[800px] mx-auto">
            {description}
          </p>
        )}
        <div className="grid grid-cols-1 xl:grid-cols-3 md:grid-cols-2 gap-4">
          {services.map((service: Service, index: number) => {
            const isVideo = service.img?.endsWith(".mp4") || service.image?.endsWith(".mp4");
            const imageSrc = service.img || service.image || "/img/self-written.png";

            return (
              <div
                key={index}
                className="bg-[#FBFCFD] rounded-[10px] border border-[#EFEFEF] overflow-hidden p-4 shadow hover:shadow-lg transition-all duration-300"
              >
                {isVideo ? (
                  <video
                    src={imageSrc}
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls={false}
                    className="w-full md:h-[194px] max-h-[500px] rounded-[10px] object-cover"
                  />
                ) : (
                  <img
                    src={imageSrc}
                    alt={service.title}
                    className="w-full md:h-[194px] max-h-[500px] rounded-[10px] object-cover"
                  />
                )}

                <div className="py-5 px-3 flex flex-col justify-between">
                  <h3 className="text-[#425586] font-bold text-[18px] md:text-[20px] mb-1 font-custom-sans">
                    {service.title}
                  </h3>
                  <p className="text-[#0F1419] text-[15px] md:text-[16px] font-custom-sans mb-5">
                    {service.description}
                  </p>
                  {/* <a href="/signup" className="inline-block px-6 py-2 bg-[#425586] text-white rounded-full hover:bg-[#334466] transition">
                    Learn More
                  </a> */}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Enhanced modern design
  return (
    <section 
      id='services'
      ref={sectionRef}
      className="relative py-4 md:py-6 overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50/30"
    >
      {/* Background effects */}
      <div className="absolute inset-0">
        {/* Floating gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-gradient-to-br from-[#425586]/20 to-[#4A90E2]/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-[#4A90E2]/15 to-[#425586]/25 rounded-full blur-3xl animate-float-delayed" />
        
        {/* Decorative pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23425586' fill-opacity='1'%3E%3Cpath d='M0 0h40v40H0V0zm40 40h40v40H40V40zm0-40h2l-2 2V0zm0 4l4-4h2l-6 6V4zm0 4l8-8h2L40 10V8zm0 4L52 0h2L40 14v-2zm0 4L56 0h2L40 18v-2zm0 4L60 0h2L40 22v-2zm0 4L64 0h2L40 26v-2zm0 4L68 0h2L40 30v-2zm0 4L72 0h2L40 34v-2zm0 4L76 0h2L40 38v-2zm0 4L80 0v2L42 40h-2zm4 0L80 4v2L46 40h-2zm4 0L80 8v2L50 40h-2zm4 0l28-28v2L54 40h-2zm4 0l24-24v2L58 40h-2zm4 0l20-20v2L62 40h-2zm4 0l16-16v2L66 40h-2zm4 0l12-12v2L70 40h-2zm4 0l8-8v2l-6 6h-2zm4 0l4-4v2l-2 2h-2z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10">
        {/* Section header */}
        <div className={`text-center mb-8 ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full mb-3 border border-blue-100/50">
            <Sparkles className="w-3 h-3 text-blue-600" />
            <span className="text-xs font-medium text-blue-700">Premium Services</span>
          </div>
          
          <h2 className="font-[800] font-custom-playfair text-[24px] md:text-[32px] lg:text-[38px] leading-tight mb-3 text-gray-900">
            {heading}
          </h2>
          
          <p className="text-gray-600 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            {description}
          </p>
        </div>

        {/* Services grid - 3 columns full width */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {services.map((service: Service, index: number) => {
            const Icon = service.icon || FileText;
            const isHovered = hoveredService === index;
            const isVideo = service.img?.endsWith(".mp4") || service.image?.endsWith(".mp4");
            const imageSrc = service.img || service.image || "/img/self-written.png";
            
            return (
              <div
                key={service.id || index}
                className={`
                  group relative transition-all duration-500 cursor-pointer
                  ${isVisible ? 'animate-slideInUp' : 'opacity-0'}
                  ${isHovered ? 'transform -translate-y-2 scale-[1.02]' : ''}
                `}
                style={{ animationDelay: `${index * 150}ms` }}
                onMouseEnter={() => setHoveredService(index)}
                onMouseLeave={() => setHoveredService(null)}
              >
                {/* Main card - Enhanced for full width */}
                <div className={`
                  relative h-full bg-white rounded-3xl overflow-hidden transition-all duration-500
                  ${isHovered ? 'shadow-2xl' : 'shadow-lg'}
                  min-h-[400px] flex flex-col
                `}>
                  {/* Image/Video section - Compact */}
                  <div className="relative h-48 lg:h-56 overflow-hidden flex-shrink-0">
                    {isVideo ? (
                      <video
                        src={imageSrc}
                        autoPlay
                        muted
                        loop
                        playsInline
                        controls={false}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <img
                        src={imageSrc}
                        alt={service.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    )}
                    
                    {/* Overlay gradient */}
                    <div className={`
                      absolute inset-0 bg-gradient-to-t from-black/20 to-transparent
                      ${isHovered ? 'opacity-100' : 'opacity-0'}
                      transition-opacity duration-300
                    `} />
                    
                    {/* Icon overlay */}
                    <div className={`
                      absolute top-4 right-4 w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm
                      flex items-center justify-center transition-all duration-300
                      ${isHovered ? 'scale-110' : 'scale-100'}
                    `}>
                      <Icon className="w-6 h-6" style={{ color: service.color }} />
                    </div>
                  </div>

                  {/* Content section - Compact */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    {/* Title with gradient on hover */}
                    <h3 className={`
                      font-bold text-lg lg:text-xl mb-2 transition-all duration-300
                      ${isHovered 
                        ? `bg-gradient-to-r ${service.gradient} bg-clip-text text-transparent`
                        : 'text-gray-900'
                      }
                    `}>
                      {service.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-gray-600 text-sm leading-relaxed mb-3">
                      {service.description}
                    </p>
                    
                    
                    {/* CTA Button - Enhanced for full width */}
                    {/* <a href="/signup" className="text-sm font-medium text-blue-600 hover:text-blue-800 underline transition-colors duration-300">
                      Learn More →
                    </a> */}
                  </div>
                </div>

                {/* Decorative border */}
                <div className={`
                  absolute -inset-0.5 rounded-3xl bg-gradient-to-r ${service.gradient}
                  transition-opacity duration-300 -z-10
                  ${isHovered ? 'opacity-100' : 'opacity-0'}
                `} />
              </div>
            );
          })}
        </div>

        {/* Bottom section with trust indicators - Ultra Compact */}
        <div className={`
          ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}
        `} style={{ animationDelay: '600ms' }}>
          <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-xl p-4 md:p-5 text-white">
            
            {/* Single row layout - Title + Stats + CTA */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* Title section */}
              <div className="text-center md:text-left">
                <h3 className="text-lg md:text-xl font-bold mb-1">
                  Trusted by Thousands
                </h3>
                <p className="text-xs opacity-90">
                  Join 10K+ families preserving memories
                </p>
              </div>

              {/* Trust indicators - Horizontal inline */}
              <div className="flex items-center gap-4 md:gap-6">
                <div className="flex items-center gap-1">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-bold">100%</span>
                  <span className="text-xs opacity-80">Secure</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <Heart className="w-4 h-4" />
                  <span className="text-sm font-bold">10K+</span>
                  <span className="text-xs opacity-80">Families</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4" />
                  <span className="text-sm font-bold">4.9★</span>
                </div>
              </div>

              {/* CTA - Inline */}
              <a 
                href="/signup"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#425586] font-semibold text-sm rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 whitespace-nowrap"
              >
                <span>Start Today</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          33% {
            transform: translateY(-20px) rotate(1deg);
          }
          66% {
            transform: translateY(10px) rotate(-1deg);
          }
        }

        @keyframes float-delayed {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          33% {
            transform: translateY(10px) rotate(-1deg);
          }
          66% {
            transform: translateY(-20px) rotate(1deg);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
        }

        .animate-slideInUp {
          animation: slideInUp 0.6s ease-out forwards;
        }

        .animate-float {
          animation: float 20s ease-in-out infinite;
        }

        .animate-float-delayed {
          animation: float-delayed 20s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}