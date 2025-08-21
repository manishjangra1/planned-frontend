"use client";
import React, { useEffect, useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { ChevronLeft, ChevronRight, Star, Quote, Users, Sparkles, CheckCircle } from 'lucide-react';

interface Story {
  id?: string;
  name: string;
  heading: string;
  description: string;
  rating?: number;
  location?: string;
  relationship?: string;
}

const defaultStories: Story[] = [
  {
    name: 'Lisa Williams',
    heading: 'A Gift to Future Generations',
    description: 'This isn\'t just about preserving memories - it\'s about giving future family members the gift of knowing their ancestors. The quality and attention to detail was remarkable.',
    relationship: 'Wife',
    location: 'Oregon, USA'
  },
  {
    name: 'Sarah Johnson', 
    heading: 'A Beautiful Tribute to Mom',
    description: 'Creating my mother\'s digital legacy was one of the most meaningful things I\'ve ever done. The process was gentle and supportive, and the final tribute perfectly captured her spirit.',
    relationship: 'Daughter',
    location: 'California, USA'
  },
  {
    name: 'Michael Chen',
    heading: 'Preserved Dad\'s Voice Forever', 
    description: 'Being able to hear my father\'s voice telling his life stories means everything to our family. This service helped us create something truly special.',
    relationship: 'Son',
    location: 'New York, USA'
  },
  {
    name: 'Emily Rodriguez',
    heading: 'Grandma\'s Stories Live On',
    description: 'My grandmother shared incredible stories about our family history. Now my children can hear these stories in her own voice, creating a connection across generations.',
    relationship: 'Granddaughter', 
    location: 'Texas, USA'
  },
  {
    name: 'David Thompson',
    heading: 'Professional and Compassionate',
    description: 'The team understood how important this was to our family. They guided us through every step with such care and professionalism.',
    relationship: 'Husband',
    location: 'Florida, USA'
  }
];

export default function ClientStoriesEnhanced({ data, useEnhancedDesign = true }: any) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.1 }
    );
    sectionRef.current && observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const stories: Story[] = data?.stories?.length > 0 ? data.stories : defaultStories;
  if (!stories.length) return null;

  return (
    <section ref={sectionRef} className="py-16 bg-gradient-to-b from-gray-50/50 to-white overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full mb-4 text-sm font-medium text-blue-700">
            <Users size={16} />
            Client Stories
          </div>
          
          <h2 className="font-custom-playfair font-bold text-3xl md:text-5xl text-gray-900 mb-4">
            Families Love Their Legacy
          </h2>
          
          <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-8">
            Hear from real families who have preserved their precious memories with us
          </p>

          {/* Compact Stats */}
          <div className="flex justify-center gap-8 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">4.9/5</div>
              <div className="flex justify-center gap-0.5 mb-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />)}
              </div>
              <div className="text-xs text-gray-600">Average Rating</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">10K+</div>
              <div className="text-xs text-gray-600 mt-1">Happy Families</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">99%</div>
              <div className="text-xs text-gray-600 mt-1">Would Recommend</div>
            </div>
          </div>
        </div>

        {/* Compact Navigation */}
        <div className="flex justify-center gap-3 mb-8">
          <button ref={prevRef} className="w-10 h-10 bg-white rounded-full shadow-md border flex items-center justify-center text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-all">
            <ChevronLeft size={20} />
          </button>
          <button ref={nextRef} className="w-10 h-10 bg-white rounded-full shadow-md border flex items-center justify-center text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-all">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Compact Stories */}
        <div className={`transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <Swiper
            modules={[Navigation, Autoplay]}
            spaceBetween={20}
            loop={stories.length > 2}
            autoplay={{ delay: 6000, disableOnInteraction: false }}
            onInit={(swiper) => {
              if (swiper.params.navigation && typeof swiper.params.navigation !== 'boolean') {
                swiper.params.navigation.prevEl = prevRef.current;
                swiper.params.navigation.nextEl = nextRef.current;
                swiper.navigation.init();
                swiper.navigation.update();
              }
            }}
            breakpoints={{
              640: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 }
            }}
          >
            {stories.map((story, idx) => (
              <SwiperSlide key={idx}>
                <div className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 h-full border border-gray-100 hover:border-blue-200">
                  {/* Quote + Rating */}
                  <div className="flex items-start justify-between mb-4">
                    <Quote size={24} className="text-blue-500 opacity-60" />
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" />)}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="font-semibold text-lg text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {story.heading}
                  </h3>
                  
                  <p className="text-gray-600 text-sm leading-relaxed mb-6 line-clamp-4">
                    "{story.description}"
                  </p>

                  {/* Author - Compact */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                      <div className="font-medium text-gray-900 flex items-center gap-2 text-sm">
                        {story.name}
                        <CheckCircle size={14} className="text-blue-500" />
                      </div>
                      <div className="text-xs text-gray-500">
                        {story.relationship} • {story.location}
                      </div>
                    </div>
                    <div className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      Verified
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Compact CTA */}
        <div className={`text-center mt-12 transition-all duration-700 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-4 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <Sparkles size={20} className="text-white" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-lg text-gray-900">Ready to Create Your Story?</h3>
              <p className="text-gray-600 text-sm">Join thousands of families preserving their legacy</p>
            </div>
            <a href="/signup" className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold rounded-full hover:shadow-lg transform hover:scale-105 transition-all">
              <span>Start Your Journey</span>
              <ChevronRight size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}