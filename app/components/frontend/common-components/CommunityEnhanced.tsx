"use client";
import React, { useEffect, useState, useRef } from 'react';
import { Users, Heart, Building2, ArrowRight, CheckCircle, Sparkles, Quote } from 'lucide-react';

interface TargetGroup {
  icon: any;
  title: string;
  description: string;
  features: string[];
  color: string;
}

const targetGroups: TargetGroup[] = [
  {
    icon: Heart,
    title: 'Families',
    description: 'Preserve precious family memories and stories for future generations',
    features: ['Multi-generational storytelling', 'Family photo albums', 'Shared memory creation', 'Legacy preservation'],
    color: 'text-pink-600'
  },
  {
    icon: Users,
    title: 'Seniors',
    description: 'Empower seniors to share their life experiences and wisdom',
    features: ['Life story documentation', 'Historical perspectives', 'Wisdom sharing', 'Personal memoirs'],
    color: 'text-blue-600'
  },
  {
    icon: Building2,
    title: 'Care Communities',
    description: 'Support care facilities in helping residents preserve their legacies',
    features: ['Resident story programs', 'Community engagement', 'Professional support', 'Group activities'],
    color: 'text-green-600'
  }
];

export default function CommunityEnhanced({ data, useEnhancedDesign = true }: any) {
  const [isVisible, setIsVisible] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const sectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.1 }
    );
    sectionRef.current && observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (useEnhancedDesign) {
      const interval = setInterval(() => setActivePhoto((prev) => (prev + 1) % 3), 4000);
      return () => clearInterval(interval);
    }
  }, [useEnhancedDesign]);

  const bulletPoints = [
    data?.section8?.label1 || 'Families seeking to preserve their heritage',
    data?.section8?.label2 || 'Seniors wanting to share their life stories', 
    data?.section8?.label3 || 'Care communities supporting resident legacies'
  ];

  const photos = [
    { src: data?.section9?.bgImg1 || "/img/photo1.png", alt: "Family memories", caption: "Preserving family stories" },
    { src: data?.section9?.bgImg2 || "/img/photo2.png", alt: "Senior storytelling", caption: "Sharing life experiences" },
    { src: data?.section9?.bgImg3 || "/img/photo3.png", alt: "Community care", caption: "Community support" }
  ];

  if (!useEnhancedDesign) {
    // Original design
    return (
      <>
        <div className="w-full px-[20px] md:px-[30px] max-w-[1200px] mx-auto py-10 md:py-20">
          <div className="bg-[#425586] rounded-[14px] md:p-6 p-4 grid xl:grid-cols-[auto_590px] lg:grid-cols-2 overflow-hidden">
            <div className="w-full">
              <img
                src={data?.section8?.bgImg || "/img/richard-photo.png"}
                alt="Richard"
                className="w-full md:h-full md:min-h-[370px] h-full min-h-[300px] max-h-[400px] object-cover object-bottom-left rounded-[10px]"
              />
            </div>
            <div className="w-full text-white py-[35px] xl:pl-[50px] md:pl-[30px] flex flex-col justify-center">
              <h2 className="font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] mb-6">
                {data?.section8?.Heading || `For Families, Seniors And Care Communities`}
              </h2>
              <p className="font-custom-sans text-[16px] md:text-[25px] mb-5 font-[500]">
                {data?.section8?.description || `Our services are ideal for:`}
              </p>
              <ul className="space-y-2 font-custom-sans text-[16px] md:text-[18px] font-[700]">
                {bulletPoints.map((text, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 min-w-[20px]" />
                    <span className="text-[16px] font-custom-sans">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        
        <div className="w-full px-[20px] md:px-[30px] max-w-[1200px] mx-auto pb-10 md:pb-20 pt-5 md:pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-[auto_55%] items-center justify-between gap-10">
            <div className="w-full text-center">
              <h2 className="font-custom-playfair text-[#425586] text-[33px] md:text-[47px] md:leading-[57px] mb-6 mx-auto max-w-[250px] md:max-w-[350px]">
                {data?.section9?.Heading || 'Ready to Start Your Story?'}
              </h2>
              <p className="text-[#0F1419] font-custom-sans text-[16px] md:text-[18px] mb-8 max-w-[410px] mx-auto">
                {data?.section9?.description || `Watch how others have shared their lives, memories, and messages in their own words — beautifully preserved for generations.`}
              </p>
              <a href="/signup" className="inline-block px-8 py-3 bg-[#425586] text-white rounded-full hover:bg-[#334466] transition">
                {data?.section9?.btnText || "Start Your Journey"}
              </a>
            </div>
            
            <div className="w-full flex justify-center relative">
              {/* Photo display similar to original */}
              <div className='rotate-[350deg] md:w-[198px] md:min-w-[198px] md:h-[290px] w-[160px] h-[200px] rounded-[2px] p-[6px] bg-[#f1f1f1]'>
                <img src={photos[0].src} alt={photos[0].alt} className="w-full h-full object-cover" />
              </div>
              <div className='relative'>
                <div className='rotate-[4deg] md:w-[294px] md:min-w-[294px] md:h-[210px] relative top-[35px] left-[15px] w-[204px] h-[120px] rounded-[2px] p-[6px] bg-[#f1f1f1]'>
                  <img src={photos[1].src} alt={photos[1].alt} className="w-full h-full object-cover" />
                </div>
                <div className='relative md:w-[246px] md:min-w-[246px] md:h-[131px] right-[-35px] bottom-[5px] w-[156px] h-[90px] rounded-[2px] p-[6px] bg-[#f1f1f1]'>
                  <img src={photos[2].src} alt={photos[2].alt} className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <section ref={sectionRef} className="py-16 bg-gradient-to-b from-white to-gray-50/50">
      <div className="max-w-6xl mx-auto px-6">
        {/* Who We Serve Section */}
        <div className={`mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full mb-4 text-sm font-medium text-blue-700">
              <Users size={16} />
              Who We Serve
            </div>
            
            <h2 className="font-custom-playfair font-bold text-3xl md:text-5xl text-gray-900 mb-4">
              {data?.section8?.Heading || "For Families, Seniors & Care Communities"}
            </h2>
            
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              {data?.section8?.description || "Our services are designed to meet the unique needs of different communities"}
            </p>
          </div>

          {/* Target Groups - Compact Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {targetGroups.map((group, index) => {
              const Icon = group.icon;
              return (
                <div
                  key={index}
                  className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg border border-gray-100 hover:border-gray-200 transition-all duration-300"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${group.color}`}>
                    <Icon size={24} />
                  </div>
                  
                  <h3 className="font-bold text-xl text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {group.title}
                  </h3>
                  
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    {group.description}
                  </p>
                  
                  <div className="space-y-2">
                    {group.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                        <div className={`w-1.5 h-1.5 rounded-full ${group.color.replace('text-', 'bg-')}`} />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ready to Start Section */}
        <div className={`grid lg:grid-cols-2 gap-12 items-center transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-50 to-pink-50 rounded-full mb-4 text-sm font-medium text-orange-700">
              <Sparkles size={16} />
              Start Your Journey
            </div>
            
            <h2 className="font-custom-playfair font-bold text-3xl md:text-4xl text-gray-900 mb-4">
              {data?.section9?.Heading || "Ready to Start Your Story?"}
            </h2>
            
            <p className="text-gray-600 text-lg mb-6 leading-relaxed">
              {data?.section9?.description || "Watch how others have shared their lives, memories, and messages in their own words — beautifully preserved for generations."}
            </p>
            
            <div className="space-y-3 mb-8">
              {bulletPoints.map((point, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                  <span className="text-gray-700">{point}</span>
                </div>
              ))}
            </div>
            
            <a href="/signup" className="group inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold rounded-full hover:shadow-lg transform hover:scale-105 transition-all">
              <span>{data?.section9?.btnText || "Start Your Journey"}</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
            
            {/* Compact Stats */}
            <div className="flex gap-6 mt-8">
              <div><div className="text-2xl font-bold text-blue-600">10K+</div><div className="text-sm text-gray-600">Stories</div></div>
              <div><div className="text-2xl font-bold text-green-600">98%</div><div className="text-sm text-gray-600">Satisfaction</div></div>
              <div><div className="text-2xl font-bold text-purple-600">50+</div><div className="text-sm text-gray-600">Communities</div></div>
            </div>
          </div>

          {/* Compact Photo Showcase */}
          <div className="relative">
            <div className="relative h-80 bg-gray-100 rounded-2xl overflow-hidden shadow-lg">
              <img src={photos[activePhoto].src} alt={photos[activePhoto].alt} className="w-full h-full object-cover transition-all duration-700" />
              
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                <div className="text-white">
                  <Quote size={20} className="mb-2 opacity-70" />
                  <p className="font-medium text-sm">{photos[activePhoto].caption}</p>
                  <div className="flex gap-1 mt-2">
                    {photos.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActivePhoto(idx)}
                        className={`h-1.5 rounded-full transition-all ${idx === activePhoto ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Mini floating photos */}
            <div className="absolute -top-3 -right-3 w-16 h-16 bg-white rounded-xl p-1 shadow-lg rotate-6 hover:rotate-0 transition-transform">
              <img src={photos[1].src} alt="Mini" className="w-full h-full object-cover rounded-lg" />
            </div>
            <div className="absolute -bottom-3 -left-3 w-14 h-14 bg-white rounded-xl p-1 shadow-lg -rotate-12 hover:rotate-0 transition-transform">
              <img src={photos[2].src} alt="Mini" className="w-full h-full object-cover rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}