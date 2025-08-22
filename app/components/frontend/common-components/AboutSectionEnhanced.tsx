'use client';

import React, { useEffect, useRef, useState } from 'react';
import { 
  Pen, Heart, BookOpen, Gift, CalendarCheck, CheckCircle,
  Users, Shield, Award, Sparkles, Target, Globe,
  TrendingUp, Clock, Star, ChevronRight, Play
} from 'lucide-react';
import Image from 'next/image';
import PrimaryButton from '../ButtonHoverEffect';
import Link from 'next/link';

// Static data for better performance
const defaultFeatures = {
  left: [
    {
      icon: <Pen className="w-6 h-6" />,
      title: 'Stories',
      desc: 'Capture meaningful life stories in words, preserving memories and emotions for generations to come.',
      color: 'from-blue-500 to-purple-500'
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: 'Tributes',
      desc: 'Create heartfelt tributes for loved ones, celebrating their life, legacy, and the joy they brought.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: 'Life Timelines',
      desc: 'Chronicle life\'s journey through visual timelines, highlighting key milestones and cherished moments.',
      color: 'from-pink-500 to-red-500'
    },
  ],
  right: [
    {
      icon: <Gift className="w-6 h-6" />,
      title: 'Memorial Gifts',
      desc: 'Curate virtual keepsakes or memory gifts that symbolize love, remembrance, and gratitude.',
      color: 'from-orange-500 to-yellow-500'
    },
    {
      icon: <CalendarCheck className="w-6 h-6" />,
      title: 'Milestone Planning',
      desc: 'Plan and commemorate significant dates with special messages, photos, or virtual events.',
      color: 'from-green-500 to-teal-500'
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: 'Seamless Sharing',
      desc: 'Share your memorial pages privately or publicly, with easy controls for privacy and collaboration.',
      color: 'from-teal-500 to-blue-500'
    },
  ]
};

const missionValues = [
  {
    icon: <Target className="w-8 h-8" />,
    title: "Our Mission",
    description: "To empower individuals to create, preserve, and share their life stories in meaningful digital formats that last forever.",
    gradient: "from-blue-500 to-purple-500"
  },
  {
    icon: <Heart className="w-8 h-8" />,
    title: "Our Values",
    description: "We believe every life has a story worth telling and every memory deserves to be preserved with dignity and respect.",
    gradient: "from-purple-500 to-pink-500"
  },
  {
    icon: <Globe className="w-8 h-8" />,
    title: "Our Vision",
    description: "To become the world's most trusted platform for creating digital legacies that connect generations.",
    gradient: "from-pink-500 to-orange-500"
  }
];

const companyStats = [
  { number: "10K+", label: "Families Served", icon: <Users className="w-5 h-5" /> },
  { number: "50K+", label: "Stories Preserved", icon: <BookOpen className="w-5 h-5" /> },
  { number: "100%", label: "Secure & Private", icon: <Shield className="w-5 h-5" /> },
  { number: "4.9★", label: "User Rating", icon: <Star className="w-5 h-5" /> }
];

const timeline = [
  { year: "2020", event: "Founded with a vision", description: "Started our journey to help families preserve their stories" },
  { year: "2021", event: "Platform Launch", description: "Released our first version with core features" },
  { year: "2022", event: "10K Users Milestone", description: "Reached our first major milestone of serving 10,000 families" },
  { year: "2024", event: "Global Expansion", description: "Expanded services worldwide with multi-language support" }
];

const AboutSectionEnhanced = ({ data, section4 }: any) => {
  const [activeFeature, setActiveFeature] = useState<number | null>(null);
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());
  const [currentYear, setCurrentYear] = useState(0);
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
    if (visibleSections.has('timeline')) {
      const interval = setInterval(() => {
        setCurrentYear((prev) => (prev < 3 ? prev + 1 : prev));
      }, 500);
      return () => clearInterval(interval);
    }
  }, [visibleSections]);

  const leftFeatures = data?.feature1 ? [
    {
      icon: <Pen className="w-6 h-6" />,
      title: data.feature1.label,
      desc: data.feature1.description,
      color: 'from-blue-500 to-purple-500'
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: data.feature2?.label || defaultFeatures.left[1].title,
      desc: data.feature2?.description || defaultFeatures.left[1].desc,
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: data.feature3?.label || defaultFeatures.left[2].title,
      desc: data.feature3?.description || defaultFeatures.left[2].desc,
      color: 'from-pink-500 to-red-500'
    }
  ] : defaultFeatures.left;

  const rightFeatures = data?.feature4 ? [
    {
      icon: <Gift className="w-6 h-6" />,
      title: data.feature4.label,
      desc: data.feature4.description,
      color: 'from-orange-500 to-yellow-500'
    },
    {
      icon: <CalendarCheck className="w-6 h-6" />,
      title: data.feature5?.label || defaultFeatures.right[1].title,
      desc: data.feature5?.description || defaultFeatures.right[1].desc,
      color: 'from-green-500 to-teal-500'
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: data.feature6?.label || defaultFeatures.right[2].title,
      desc: data.feature6?.description || defaultFeatures.right[2].desc,
      color: 'from-teal-500 to-blue-500'
    }
  ] : defaultFeatures.right;

  return (
    <section className="bg-gradient-to-b from-white via-blue-50/20 to-white overflow-hidden">
      {/* Hero Section */}
      <div 
        ref={(el) => { sectionRefs.current['hero'] = el; }}
        id="hero"
        className={`py-20 px-[20px] md:px-[30px] max-w-[1400px] mx-auto transition-all duration-1000 ${
          visibleSections.has('hero') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        {/* Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-blue-900">
              {data?.label || 'My Life, My Story'}
            </span>
          </div>
          
          <h2 className="font-bold font-custom-playfair text-[40px] md:text-[56px] leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#425586] to-[#7B68EE] mb-4">
            {data?.heading || 'Preserving Stories. Celebrating Lives.'}
          </h2>
          
          <p className="text-[18px] text-gray-700 max-w-3xl mx-auto">
            Every life is a unique story worth preserving. We help you capture, celebrate, and share your journey.
          </p>
        </div>

        {/* Mission, Values, Vision Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {missionValues.map((item, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
              <div className="relative z-10">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${item.gradient} p-4 text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  {item.icon}
                </div>
                <h3 className="font-bold text-xl mb-3 text-gray-900">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 xl:grid-cols-[auto_400px_auto] lg:grid-cols-3 gap-10 mb-20">
          {/* Left Features */}
          <div className="space-y-10">
            {leftFeatures.map((feature, i) => (
              <div
                key={i}
                className={`group flex items-start gap-4 p-4 rounded-xl transition-all duration-300 cursor-pointer ${
                  activeFeature === i ? 'bg-gradient-to-r ' + feature.color + ' bg-opacity-10 scale-105' : 'hover:bg-gray-50'
                }`}
                onMouseEnter={() => setActiveFeature(i)}
                onMouseLeave={() => setActiveFeature(null)}
              >
                <div className={`p-3 rounded-xl bg-gradient-to-br ${feature.color} text-white group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-[#425586] font-bold text-[20px] md:text-[24px] mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-[15px]">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Center Image */}
          <div className="flex justify-center">
            <div className="relative w-full xl:min-h-[550px] md:min-h-[450px] min-h-[500px] group overflow-hidden rounded-2xl shadow-2xl">
              <img
                src={data?.centerImg || "/img/tree-memorial.png"}
                alt="Memorial Tree"
                className="rounded-2xl object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                <button className="flex items-center gap-2 px-6 py-3 bg-white/95 backdrop-blur rounded-full font-semibold text-[#425586] hover:bg-white transition-colors duration-300">
                  <Play className="w-5 h-5" />
                  Watch Our Story
                </button>
              </div>
            </div>
          </div>

          {/* Right Features */}
          <div className="space-y-10">
            {rightFeatures.map((feature, i) => (
              <div
                key={i}
                className={`group flex items-start gap-4 p-4 rounded-xl transition-all duration-300 cursor-pointer ${
                  activeFeature === i + 3 ? 'bg-gradient-to-r ' + feature.color + ' bg-opacity-10 scale-105' : 'hover:bg-gray-50'
                }`}
                onMouseEnter={() => setActiveFeature(i + 3)}
                onMouseLeave={() => setActiveFeature(null)}
              >
                <div className={`p-3 rounded-xl bg-gradient-to-br ${feature.color} text-white group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-[#425586] font-bold text-[20px] md:text-[24px] mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-[15px]">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Company Stats */}
      <div 
        ref={(el) => { sectionRefs.current['stats'] = el; }}
        id="stats"
        className={`py-16 bg-gradient-to-r from-[#425586] to-[#7B68EE] transition-all duration-1000 ${
          visibleSections.has('stats') ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="px-[20px] md:px-[30px] max-w-[1200px] mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {companyStats.map((stat, i) => (
              <div
                key={i}
                className="text-center text-white group"
              >
                <div className="flex justify-center mb-3">
                  <div className="p-3 bg-white/20 backdrop-blur rounded-full group-hover:scale-110 transition-transform duration-300">
                    {stat.icon}
                  </div>
                </div>
                <p className="text-[36px] md:text-[42px] font-bold mb-1">
                  {visibleSections.has('stats') ? stat.number : '0'}
                </p>
                <p className="text-white/90 text-[16px]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Company Timeline */}
      <div 
        ref={(el) => { sectionRefs.current['timeline'] = el; }}
        id="timeline"
        className={`py-20 px-[20px] md:px-[30px] max-w-[1200px] mx-auto transition-all duration-1000 ${
          visibleSections.has('timeline') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        <h3 className="text-center font-bold text-[32px] md:text-[40px] text-[#425586] mb-12">Our Journey</h3>
        
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gray-200 hidden md:block" />
          <div 
            className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-blue-500 to-purple-500 hidden md:block transition-all duration-1000"
            style={{ height: `${(currentYear + 1) * 25}%` }}
          />
          
          {/* Timeline Items */}
          <div className="space-y-12">
            {timeline.map((item, index) => (
              <div
                key={index}
                className={`flex flex-col md:flex-row items-center gap-8 ${
                  index % 2 === 0 ? 'md:flex-row-reverse' : ''
                } transition-all duration-700 ${
                  currentYear >= index ? 'opacity-100 translate-x-0' : 'opacity-0 ' + (index % 2 === 0 ? 'translate-x-10' : '-translate-x-10')
                }`}
              >
                <div className="flex-1 text-center md:text-left">
                  <div className={`bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 ${
                    index % 2 === 0 ? 'md:text-right' : ''
                  }`}>
                    <span className="inline-block px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full text-sm font-semibold text-blue-900 mb-2">
                      {item.year}
                    </span>
                    <h4 className="font-bold text-xl text-gray-900 mb-2">{item.event}</h4>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                </div>
                
                <div className="relative z-10">
                  <div className={`w-12 h-12 rounded-full border-4 border-white shadow-lg flex items-center justify-center transition-all duration-500 ${
                    currentYear >= index 
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 scale-110' 
                      : 'bg-gray-300'
                  }`}>
                    {currentYear >= index && (
                      <CheckCircle className="w-6 h-6 text-white" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Stats from section4 */}
      {section4?.data && (
        <div className="py-16 bg-gray-50">
          <div className="px-[20px] md:px-[30px] max-w-[1200px] mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {section4.data.map((item: any, i: number) => (
                <div
                  key={i}
                  className="group bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 text-center"
                >
                  <p className="text-[#425586] font-bold text-[28px] md:text-[36px] mb-2 group-hover:scale-110 transition-transform duration-300">
                    {item.title}
                  </p>
                  <p className="text-gray-600 text-[15px]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <div className="py-20 px-[20px] md:px-[30px] max-w-[1200px] mx-auto">
        <div className="relative bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-3xl p-12 md:p-16 overflow-hidden">
          <div className="absolute inset-0 bg-[url('/img/pattern.png')] opacity-10" />
          <div className="relative z-10 text-center text-white">
            <h2 className="font-bold text-3xl md:text-4xl mb-4">Join Our Mission</h2>
            <p className="text-xl mb-8 text-white/90">Help us preserve millions of stories for future generations</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
              <button className="px-8 py-4 bg-white text-[#425586] rounded-full font-bold hover:scale-105 transition-transform duration-300 shadow-lg flex items-center justify-center gap-2">
                Start Your Story <ChevronRight className="w-5 h-5" />
              </button>
              </Link>
              {/* <button className="px-8 py-4 bg-white/20 backdrop-blur text-white rounded-full font-bold border-2 border-white/50 hover:bg-white/30 transition-all duration-300">
                Learn More
              </button> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSectionEnhanced;