"use client";
import React, { useEffect, useState, useRef } from 'react';
import { 
  ArrowRight, 
  Crown, 
  Star, 
  Check, 
  Sparkles, 
  Shield,
  Heart,
  Infinity
} from 'lucide-react';

export default function LeagacyPlansEnhanced({ data, useEnhancedDesign = true }: any) {
  const [isVisible, setIsVisible] = useState(false);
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

  if (!useEnhancedDesign) {
    // Original design
    return (
      <div className="w-full bg-cover bg-center relative h-[550px] md:h-[650px]" style={{ backgroundImage: `url(${data?.bgImg || '/img/legacy-bg.png'})` }}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-black/10"></div>
        <div className="relative inset-0 flex flex-col items-center justify-center px-4 text-center">
          <h1 className="text-white font-custom-playfair font-bold text-[33px] md:text-[47px] leading-tight md:leading-tight md:max-w-[650px] max-w-[400px] mb-5 line-clamp-3">
            {data?.Heading || "Plan your legacy your way. Let your voice be heard."}
          </h1>
          <p className="text-white font-custom-sans text-[15px] md:text-[18px] max-w-[540px] font-semibold mb-8 line-clamp-8">
            {data?.description || "You deserve to be remembered the way you want—through your own words, stories, and memories."}
          </p>
          <a href="/signup" className="inline-block px-8 py-3 bg-[#425586] text-white rounded-full hover:bg-[#334466] transition">
            {data?.btn || 'Start Your Journey'}
          </a>
        </div>
      </div>
    );
  }

  // Enhanced modern design
  return (
    <section 
      ref={sectionRef}
      className="relative py-8 md:py-10 overflow-hidden bg-gradient-to-b from-slate-100 via-white to-blue-50/50"
    >
      {/* Background effects */}
      <div className="absolute inset-0">
        {/* Animated gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-200/20 to-purple-200/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-tl from-green-200/20 to-blue-200/20 rounded-full blur-3xl animate-float-delayed" />
        
        {/* Decorative elements */}
        <div className="absolute top-10 right-10 opacity-10">
          <Infinity className="w-24 h-24 text-blue-500 animate-pulse" />
        </div>
        <div className="absolute bottom-10 left-10 opacity-10">
          <Shield className="w-32 h-32 text-purple-500 animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-10">
        {/* Simplified Section */}
        <div className={`text-center mb-8 ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full mb-6 border border-blue-100/50">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Choose Your Plan</span>
          </div>
          
          <h2 className="font-[800] font-custom-playfair text-[28px] md:text-[36px] lg:text-[40px] leading-tight mb-4 text-gray-900">
            {data?.Heading || "Ready to Choose Your Plan?"}
          </h2>
          
          <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            {data?.description || "Explore our flexible pricing plans designed to preserve your legacy in the way that works best for you."}
          </p>
          
          {/* Call to Action */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a 
              href="/pricing" 
              className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <span>View All Plans & Pricing</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Free plan available • No credit card required</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}