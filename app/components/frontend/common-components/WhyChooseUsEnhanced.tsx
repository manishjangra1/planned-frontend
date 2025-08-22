"use client";
import { useEffect, useState, useRef } from "react";
import { Shield, Heart, Clock, Award, ArrowRight, CheckCircle, Sparkles, Users, Star, TrendingUp } from "lucide-react";

const trustStats = [
  {
    number: "100%",
    label: "Secure & Private",
    description: "Bank-level security for your memories",
    icon: Shield,
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-50",
    hoverColor: "hover:bg-blue-100"
  },
  {
    number: "10K+", 
    label: "Families Served",
    description: "Trusted by families worldwide",
    icon: Heart,
    color: "from-pink-500 to-pink-600", 
    bgColor: "bg-pink-50",
    hoverColor: "hover:bg-pink-100"
  },
  {
    number: "∞",
    label: "Forever Preserved",
    description: "Your legacy lives on eternally",
    icon: Clock,
    color: "from-green-500 to-green-600",
    bgColor: "bg-green-50", 
    hoverColor: "hover:bg-green-100"
  },
  {
    number: "98%",
    label: "Satisfaction Rate",
    description: "Exceeded family expectations",
    icon: Award,
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-50",
    hoverColor: "hover:bg-purple-100"
  }
];

export default function WhyChooseUsEnhanced({ data, useEnhancedDesign = true }: any) {
  const [isVisible, setIsVisible] = useState(false);
  const [animatedStats, setAnimatedStats] = useState([false, false, false, false]);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Animate stats with staggered delay
          trustStats.forEach((_, index) => {
            setTimeout(() => {
              setAnimatedStats(prev => {
                const newStats = [...prev];
                newStats[index] = true;
                return newStats;
              });
            }, index * 200);
          });
        }
      },
      { threshold: 0.3 }
    );

    sectionRef.current && observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  if (!useEnhancedDesign) {
    // Original design fallback
    return (
      <div className="mx-auto max-w-[1200px] px-[20px] md:px-[30px] md:py-20 py-16">
        <div className="text-center mb-8">
          <h2 className="font-custom-playfair text-[#425586] text-[33px] md:text-[47px] md:leading-[57px] mb-6">
            {data?.Heading || 'Why Choose Us?'}
          </h2>
          <p className="text-[#0F1419] font-custom-sans text-[16px] md:text-[18px] max-w-[650px] mx-auto">
            {data?.description || 'Experience the difference of working with industry experts'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <section ref={sectionRef} className="py-16 bg-gradient-to-b from-slate-100 via-gray-50 to-slate-100 relative overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-br from-blue-200/40 to-purple-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-gradient-to-tl from-green-200/40 to-blue-200/40 rounded-full blur-3xl" />
      </div>

      {/* Light dot pattern */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `radial-gradient(circle at 2px 2px, rgba(75,85,99,0.3) 1px, transparent 1px)`,
        backgroundSize: '40px 40px'
      }} />

      <div className="relative max-w-6xl mx-auto px-6">
        {/* Enhanced Header */}
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full mb-6 border border-gray-200 shadow-sm">
            <Star className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-gray-700">Why Families Trust Us</span>
          </div>
          
          <h2 className="font-custom-playfair font-bold text-3xl md:text-5xl text-gray-800 mb-4">
            {data?.Heading || 'Why Choose Us?'}
          </h2>
          
          <p className="text-gray-600 text-lg max-w-3xl mx-auto leading-relaxed">
            Join thousands of families who have trusted us to preserve their most precious memories
          </p>
        </div>

        {/* Enhanced Trust Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {trustStats.map((stat, index) => {
            const Icon = stat.icon;
            const isAnimated = animatedStats[index];
            
            return (
              <div
                key={index}
                className="group relative p-6 rounded-2xl transition-all duration-500 cursor-pointer transform hover:scale-105 bg-white/90 backdrop-blur-sm border border-gray-200 shadow-lg hover:shadow-xl hover:bg-white"
              >
                {/* Animated background glow */}
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                
                <div className="relative text-center">
                  {/* Icon with animated glow */}
                  <div className={`w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  
                  {/* Animated number */}
                  <div className={`text-3xl font-bold text-gray-800 mb-2 transition-all duration-500 ${isAnimated ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
                    {stat.number}
                  </div>
                  
                  {/* Title */}
                  <h3 className="font-bold text-gray-800 mb-2 text-sm group-hover:text-gray-700">
                    {data?.[`label${index + 1}`] || stat.label}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-xs text-gray-600 leading-relaxed group-hover:text-gray-700">
                    {stat.description}
                  </p>
                </div>

                {/* Hover effect border */}
                <div className={`absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-opacity-20 group-hover:bg-gradient-to-r group-hover:${stat.color.replace('from-', 'border-').replace(' to-', '-border-')} transition-all duration-300 -z-10`} />
              </div>
            );
          })}
        </div>

        {/* Enhanced Trust Indicators */}
        <div className={`bg-white/95 backdrop-blur-sm rounded-3xl p-8 border border-gray-200 shadow-xl transition-all duration-700 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-8">
            <h3 className="font-bold text-xl text-gray-800 mb-2">Trusted by Industry Leaders</h3>
            <p className="text-gray-600">Experience the difference that sets us apart</p>
          </div>

          {/* Trust Features */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="text-center group">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">Enterprise Security</h4>
              <p className="text-sm text-gray-600">Bank-level encryption protects your memories</p>
            </div>

            <div className="text-center group">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">Proven Results</h4>
              <p className="text-sm text-gray-600">98% customer satisfaction rate</p>
            </div>

            <div className="text-center group">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-800 mb-1">Expert Support</h4>
              <p className="text-sm text-gray-600">24/7 dedicated customer care</p>
            </div>
          </div>

          {/* Enhanced CTA */}
          <div className="text-center">
            <p className="text-gray-600 mb-6">
              Join <span className="font-bold text-blue-600">10,000+ families</span> who trust us with their precious memories
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="/signup"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-bold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 hover:from-[#4A90E2] hover:to-[#425586]"
              >
                <span>{data?.btnText || 'Start Preserving Your Story'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
              {/* <a 
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-8 py-4 border border-gray-300 text-gray-700 font-semibold rounded-full hover:border-[#425586] hover:bg-gray-50 transition-all duration-300"
              >
                <span>See How It Works</span>
                <CheckCircle className="w-5 h-5" />
              </a> */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}