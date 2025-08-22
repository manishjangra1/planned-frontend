"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Accordian from "./HowItsWorkAccordian";
import { CheckCircle, ArrowRight, PlayCircle, Shield, Users, Clock, Heart, Star, Zap } from 'lucide-react';
import Link from "next/link";

// Static data for better performance
const defaultSteps = [
  {
    title: "Sign Up & Create Profile",
    description: "Start your journey by creating a secure account and personalizing your profile with your story.",
    icon: <Users className="w-6 h-6" />
  },
  {
    title: "Upload Your Memories",
    description: "Add photos, videos, audio recordings, and written stories to build your digital legacy.",
    icon: <Heart className="w-6 h-6" />
  },
  {
    title: "Share & Preserve",
    description: "Choose trusted contacts and set release conditions to ensure your legacy lives on.",
    icon: <Shield className="w-6 h-6" />
  }
];

const processSteps = [
  {
    number: "01",
    title: "Create Your Account",
    description: "Sign up in minutes with our secure platform",
    color: "from-blue-500 to-purple-500"
  },
  {
    number: "02",
    title: "Build Your Story",
    description: "Upload memories and create your digital timeline",
    color: "from-purple-500 to-pink-500"
  },
  {
    number: "03",
    title: "Choose Trustees",
    description: "Select trusted people to manage your legacy",
    color: "from-pink-500 to-orange-500"
  },
  {
    number: "04",
    title: "Set Triggers",
    description: "Define when and how your story is shared",
    color: "from-orange-500 to-red-500"
  }
];

const features = [
  {
    icon: <Shield className="w-8 h-8" />,
    title: "Bank-Level Security",
    description: "Your memories are encrypted and protected"
  },
  {
    icon: <Clock className="w-8 h-8" />,
    title: "Lifetime Storage",
    description: "Preserve your legacy for generations"
  },
  {
    icon: <Zap className="w-8 h-8" />,
    title: "Easy to Use",
    description: "Intuitive interface for all ages"
  }
];

const HowItsWorkEnhanced = ({ data }: any) => {
  const [activeStep, setActiveStep] = useState(0);
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => new Set(prev).add(entry.target.id));
          }
        });
      },
      { threshold: 0.1 }
    );

    Object.values(sectionRefs.current).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const steps = data?.section2?.features || defaultSteps;

  return (
    <section className="bg-gradient-to-b from-white via-blue-50/20 to-white">
      {/* Hero Section */}
      <div 
        ref={(el) => { sectionRefs.current['hero'] = el; }}
        id="hero"
        className={`pt-20 pb-16 px-[20px] md:px-[30px] max-w-[1400px] mx-auto transition-all duration-1000 ${
          visibleSections.has('hero') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-6">
            <Zap className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-900">Simple 4-Step Process</span>
          </div>
          
          <h1 className="font-bold font-custom-playfair text-[40px] md:text-[56px] leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#425586] to-[#7B68EE] mb-6">
            {data?.section2?.heading || "Create Your Digital Legacy"}
          </h1>
          
          <p className="text-[18px] md:text-[20px] text-gray-700 max-w-3xl mx-auto">
            {data?.section2?.description || "Preserve your memories, share your story, and create a lasting legacy for generations to come."}
          </p>
        </div>

        {/* Interactive Timeline */}
        <div className="relative mb-20">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2 hidden md:block" />
          <div 
            className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500 -translate-y-1/2 hidden md:block transition-all duration-500"
            style={{ width: `${(activeStep + 1) * 25}%` }}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {processSteps.map((step, index) => (
              <div
                key={index}
                className={`relative transition-all duration-500 ${
                  index <= activeStep ? 'scale-105' : 'scale-100 opacity-70'
                }`}
                onMouseEnter={() => setActiveStep(index)}
              >
                <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${step.color} flex items-center justify-center text-white font-bold text-xl mb-4 mx-auto`}>
                    {step.number}
                  </div>
                  <h3 className="font-bold text-lg mb-2 text-gray-900">{step.title}</h3>
                  <p className="text-gray-600 text-sm">{step.description}</p>
                  {index === activeStep && (
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-2xl bg-white p-8 shadow-md hover:shadow-xl transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <div className="text-blue-600">{feature.icon}</div>
                </div>
                <h3 className="font-bold text-xl mb-2 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Steps Section */}
      <div 
        ref={(el) => { sectionRefs.current['visual'] = el; }}
        id="visual"
        className={`relative py-20 transition-all duration-1000 ${
          visibleSections.has('visual') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-50" />
        
        <div className="relative px-[20px] md:px-[30px] max-w-[1400px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-bold font-custom-playfair text-[36px] md:text-[48px] text-[#425586] mb-4">
              {data?.section3?.heading || "See It In Action"}
            </h2>
            <p className="text-[18px] text-gray-700 max-w-2xl mx-auto">
              {data?.section3?.description || "Watch how easy it is to create and preserve your digital legacy"}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Main Feature */}
            <div className="group">
              {(data?.section3?.items || []).slice(0, 1).map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="relative bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500"
                >
                  <div className="relative h-[400px] md:h-[500px] overflow-hidden">
                    <Image
                      src={item.imageUrl || "/img/gallery-13.png"}
                      alt={item.title || "Feature"}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                      <div className="flex items-center gap-2 mb-3">
                        <PlayCircle className="w-6 h-6" />
                        <span className="text-sm font-semibold">Watch Demo</span>
                      </div>
                      <h3 className="font-bold text-2xl md:text-3xl mb-3">{item.title}</h3>
                      <p className="text-white/90">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Secondary Features */}
            <div className="space-y-6">
              {(data?.section3?.items || []).slice(1, 3).map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500"
                >
                  <div className="flex flex-col md:flex-row">
                    <div className="relative w-full md:w-2/5 h-48 md:h-auto">
                      <Image
                        src={item.imageUrl || "/img/gallery-14.png"}
                        alt={item.title || "Feature"}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-700"
                        sizes="(max-width: 768px) 100vw, 30vw"
                      />
                    </div>
                    <div className="p-6 md:w-3/5">
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="text-sm font-semibold text-gray-600">Quick Setup</span>
                      </div>
                      <h3 className="font-bold text-xl mb-2 text-gray-900">{item.title}</h3>
                      <p className="text-gray-600 text-sm">{item.description}</p>
                      <button className="mt-4 flex items-center gap-2 text-blue-600 font-semibold hover:gap-3 transition-all duration-300">
                        Learn More <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div 
        ref={(el) => { sectionRefs.current['cta'] = el; }}
        id="cta"
        className={`py-20 transition-all duration-1000 ${
          visibleSections.has('cta') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <div className="px-[20px] md:px-[30px] max-w-[1200px] mx-auto">
          <div className="relative bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-3xl p-12 md:p-16 overflow-hidden">
            <div className="absolute inset-0 bg-[url('/img/pattern.png')] opacity-10" />
            <div className="relative z-10 text-center text-white">
              <h2 className="font-bold text-3xl md:text-4xl mb-4">Ready to Start Your Legacy?</h2>
              <p className="text-xl mb-8 text-white/90">Join thousands preserving their stories for future generations</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/signup">
                <button className="px-8 py-4 bg-white text-[#425586] rounded-full font-bold hover:scale-105 transition-transform duration-300 shadow-lg">
                  Get Started Free
                </button>
                </Link>
                {/* <button className="px-8 py-4 bg-white/20 backdrop-blur text-white rounded-full font-bold border-2 border-white/50 hover:bg-white/30 transition-all duration-300">
                  Watch Video Tour
                </button> */}
              </div>
              <div className="flex items-center justify-center gap-8 mt-12">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-current" />
                  <span className="font-semibold">4.9/5 Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span className="font-semibold">10,000+ Users</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  <span className="font-semibold">100% Secure</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <Accordian data={data} />
    </section>
  );
};

export default HowItsWorkEnhanced;