"use client";
import { useEffect, useRef, useState } from "react";
import {
  FileText,
  Mic,
  CheckCircle2,
  Share2,
  ArrowRight,
  Sparkles,
  Heart,
  Clock,
  Users
} from "lucide-react";

interface TimelineStep {
  step: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  gradient: string;
  bgPattern: string;
  images?: string[];
}

export default function TimelineSectionEnhanced({ data, useEnhancedDesign = true }: any) {
  const [visibleSteps, setVisibleSteps] = useState<number[]>([]);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [animationStarted, setAnimationStarted] = useState(false);
  const [progressWidth, setProgressWidth] = useState(0);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [stepImageIndices, setStepImageIndices] = useState<number[]>([0, 0, 0, 0]);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepImageIndices(prev => prev.map((idx, i) => {
        const step = timelineSteps[i];
        if (step?.images && step.images.length > 1) {
          return (idx + 1) % step.images.length;
        }
        return idx;
      }));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const timelineSteps: TimelineStep[] = [
    {
      step: "Step 1",
      title: "Introduction & Collection",
      description: data?.label1 || "Share your memories and upload your cherished photos, videos, and documents",
      icon: FileText,
      color: "#4A90E2",
      gradient: "from-blue-400 to-blue-600",
      bgPattern: "radial-gradient(circle at 20% 50%, rgba(74, 144, 226, 0.1) 0%, transparent 50%)",
      images: data?.images1 || []
    },
    {
      step: "Step 2",
      title: "Review & Record",
      description: data?.label2 || "Record your voice or video message to add a personal touch to your legacy",
      icon: Mic,
      color: "#7B68EE",
      gradient: "from-purple-400 to-purple-600",
      bgPattern: "radial-gradient(circle at 80% 50%, rgba(123, 104, 238, 0.1) 0%, transparent 50%)",
      images: data?.images2 || []
    },
    {
      step: "Step 3",
      title: "Final Approval",
      description: data?.label3 || "Review and perfect your digital legacy before it's preserved forever",
      icon: CheckCircle2,
      color: "#10B981",
      gradient: "from-green-400 to-green-600",
      bgPattern: "radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.1) 0%, transparent 50%)",
      images: data?.images3 || []
    },
    {
      step: "Step 4",
      title: "Legacy Activation",
      description: data?.label4 || "Your legacy is securely stored and ready to be shared with loved ones",
      icon: Share2,
      color: "#F59E0B",
      gradient: "from-orange-400 to-orange-600",
      bgPattern: "radial-gradient(circle at 50% 80%, rgba(245, 158, 11, 0.1) 0%, transparent 50%)",
      images: data?.images4 || []
    }
  ];

  const startSequentialAnimation = () => {
    if (animationStarted) return;

    setAnimationStarted(true);
    setVisibleSteps([]);
    setProgressWidth(0);
    setActiveStep(0);

    // Animate progress bar and steps
    const animateStep = (index: number) => {
      setTimeout(() => {
        setActiveStep(index);
        setProgressWidth((index + 1) * 25);
        setVisibleSteps(prev => [...prev, index]);
      }, index * 800);
    };

    for (let i = 0; i < timelineSteps.length; i++) {
      animateStep(i);
    }
  };

  const resetAnimation = () => {
    setAnimationStarted(false);
    setProgressWidth(0);
    setVisibleSteps([]);
    setActiveStep(0);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            startSequentialAnimation();
          } else {
            resetAnimation();
          }
        });
      },
      { threshold: 0.2 }
    );

    if (timelineRef.current) {
      observer.observe(timelineRef.current);
    }

    return () => observer.disconnect();
  }, [animationStarted]);

  if (!useEnhancedDesign) {
    // Original design fallback
    return (
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 md:py-20 py-16">
        <div className="flex flex-col items-center text-center justify-center md:mb-10">
          <h1 className="font-[700] font-custom-playfair text-[33px] md:text-[47px] md:leading-[57px] mb-6 text-[#425586]">
            {data?.Heading || `How It Works - 4 Simple Steps`}
          </h1>
          <p className="text-[#0F1419] text-base font-[700] md:text-[18px] mb-10 font-custom-sans">
            {data?.description || `Preserve your voice. Share your story. Leave a legacy—on your terms.`}
          </p>
        </div>
        {/* Simple timeline */}
        <div className="flex justify-between items-center">
          {timelineSteps.map((step, index) => (
            <div key={index} className="flex-1 text-center">
              <div className="w-12 h-12 rounded-full bg-[#425586] text-white mx-auto mb-3 flex items-center justify-center">
                {index + 1}
              </div>
              <h3 className="font-bold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-gray-600">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Enhanced modern design
  return (
    <section
      ref={timelineRef}
      className="relative py-8 md:py-10 overflow-hidden bg-gradient-to-b from-white via-gray-50/30 to-white"
    >
      {/* Background effects */}
      <div className="absolute inset-0">
        {/* Animated gradient mesh */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-0 w-96 h-96 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-gradient-to-tl from-green-100 to-orange-100 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        {/* Dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, #425586 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 md:px-10">
        {/* Section header */}
        <div className={`text-center mb-8 ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-full mb-6 border border-blue-100/50">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Simple 4-Step Process</span>
          </div>

          <h1 className="font-[800] font-custom-playfair text-[40px] md:text-[56px] lg:text-[64px] leading-tight mb-6 text-gray-900">
            {data?.Heading || "Your Life Timeline"}
          </h1>

          <p className="text-gray-600 text-lg md:text-xl max-w-3xl mx-auto">
            {data?.description || "Preserve your voice. Share your story. Leave a legacy—on your terms."}
          </p>
        </div>

        {/* Desktop Timeline */}
        <div className="hidden lg:block relative">
          {/* Progress bar background */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-200 -translate-y-1/2" />

          {/* Animated progress bar */}
          <div
            className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500 -translate-y-1/2 transition-all duration-1000 ease-out"
            style={{ width: `${progressWidth}%` }}
          />

          {/* Timeline steps */}
          <div className="relative flex justify-between items-center">
            {timelineSteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === index;
              const isCompleted = visibleSteps.includes(index);
              const isHovered = hoveredStep === index;

              return (
                <div
                  key={index}
                  className="flex-1 relative"
                  onMouseEnter={() => setHoveredStep(index)}
                  onMouseLeave={() => setHoveredStep(null)}
                >
                  {/* Step content */}
                  <div className={`
                    relative flex flex-col items-center transition-all duration-500
                    ${isCompleted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                  `}>
                    {/* Icon circle */}
                    <div className={`
                      relative z-20 w-20 h-20 rounded-full flex items-center justify-center
                      transition-all duration-500 cursor-pointer overflow-hidden
                      ${isActive
                        ? 'scale-125 shadow-2xl'
                        : isHovered
                          ? 'scale-110 shadow-xl'
                          : 'scale-100 shadow-lg'
                      }
                    `}>
                      {step.images && step.images.length > 0 ? (
                        <div className="absolute inset-0 w-full h-full">
                          {step.images.map((img, imgIdx) => (
                            <div
                              key={imgIdx}
                              className={`absolute inset-0 transition-opacity duration-1000 ${imgIdx === stepImageIndices[index] ? 'opacity-100' : 'opacity-0'}`}
                            >
                              <img src={img} alt="" className="w-full h-full object-cover" />
                            </div>
                          ))}
                          <div className={`absolute inset-0 bg-gradient-to-br ${step.gradient} opacity-20`} />
                        </div>
                      ) : (
                        <>
                          {/* Background with gradient */}
                          <div className={`
                            absolute inset-0 rounded-full bg-gradient-to-br ${step.gradient}
                            ${isActive || isHovered ? 'opacity-100' : 'opacity-90'}
                          `} />

                          {/* Icon */}
                          <Icon className="relative z-10 w-8 h-8 text-white" />
                        </>
                      )}

                      {/* Pulse effect for active */}
                      {isActive && (
                        <div className="absolute inset-0 rounded-full bg-white opacity-30 animate-ping" />
                      )}
                    </div>

                    {/* Step number */}
                    <div className={`
                      mt-4 px-3 py-1 rounded-full text-sm font-bold
                      ${isActive
                        ? 'bg-gradient-to-r ' + step.gradient + ' text-white'
                        : 'bg-gray-100 text-gray-600'
                      }
                    `}>
                      {step.step}
                    </div>

                    {/* Title and description */}
                    <div className={`
                      mt-4 text-center max-w-[200px] transition-all duration-500
                      ${isActive || isHovered ? 'transform scale-105' : ''}
                    `}>
                      <h3 className={`
                        font-bold text-lg mb-2 transition-colors duration-300
                        ${isActive ? 'text-gray-900' : 'text-gray-700'}
                      `}>
                        {step.title}
                      </h3>

                      <p className={`
                        text-sm leading-relaxed transition-all duration-500
                        ${isActive || isHovered
                          ? 'text-gray-600 max-h-20 opacity-100'
                          : 'text-gray-500 max-h-0 opacity-0 overflow-hidden'
                        }
                      `}>
                        {step.description}
                      </p>
                    </div>

                    {/* Connection line decoration */}
                    {index < timelineSteps.length - 1 && (
                      <div className={`
                        absolute top-10 left-[60%] w-full h-px
                        ${isCompleted ? 'opacity-100' : 'opacity-0'}
                        transition-opacity duration-1000 delay-300
                      `}>
                        <div className="relative w-full h-full">
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-300 to-transparent" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Timeline */}
        <div className="lg:hidden space-y-8">
          {timelineSteps.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeStep === index;
            const isCompleted = visibleSteps.includes(index);

            return (
              <div
                key={index}
                className={`
                  relative transition-all duration-500
                  ${isCompleted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}
                `}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                {/* Connection line */}
                {index < timelineSteps.length - 1 && (
                  <div className="absolute top-20 left-10 w-0.5 h-full bg-gradient-to-b from-gray-300 to-transparent" />
                )}

                {/* Step card */}
                <div className={`
                  relative flex gap-4 p-6 bg-white rounded-2xl shadow-lg
                  ${isActive ? 'shadow-2xl scale-[1.02]' : ''}
                  transition-all duration-500
                `}>
                  {/* Icon/Image */}
                  <div className={`
                    flex-shrink-0 w-20 h-20 rounded-full bg-gradient-to-br ${step.gradient}
                    flex items-center justify-center shadow-lg
                    ${isActive ? 'scale-110' : ''}
                    transition-transform duration-500 overflow-hidden relative
                  `}>
                    {step.images && step.images.length > 0 ? (
                      <div className="absolute inset-0 w-full h-full">
                        {step.images.map((img, imgIdx) => (
                          <div
                            key={imgIdx}
                            className={`absolute inset-0 transition-opacity duration-1000 ${imgIdx === stepImageIndices[index] ? 'opacity-100' : 'opacity-0'}`}
                          >
                            <img src={img} alt="" className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Icon className="w-8 h-8 text-white relative z-10" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className={`
                      inline-block px-3 py-1 rounded-full text-xs font-bold mb-2
                      ${isActive
                        ? 'bg-gradient-to-r ' + step.gradient + ' text-white'
                        : 'bg-gray-100 text-gray-600'
                      }
                    `}>
                      {step.step}
                    </div>

                    <h3 className="font-bold text-xl text-gray-900 mb-2">
                      {step.title}
                    </h3>

                    <p className="text-gray-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA section */}
        <div className={`
          mt-20 text-center
          ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}
        `} style={{ animationDelay: '2s' }}>
          <div className="inline-flex flex-col sm:flex-row items-center gap-6 p-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl">
            <div className="flex -space-x-4">
              {[Heart, Users, Clock, Sparkles].map((Icon, i) => (
                <div
                  key={i}
                  className="w-14 h-14 rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center"
                  style={{ zIndex: 4 - i }}
                >
                  <Icon className="w-6 h-6 text-gray-700" />
                </div>
              ))}
            </div>

            <div className="text-left">
              <h3 className="font-bold text-xl text-gray-900 mb-1">
                Ready to start your journey?
              </h3>
              <p className="text-gray-600">
                Join thousands who have already preserved their legacy
              </p>
            </div>

            <a
              href="/signup"
              className="group inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              <span>Get Started</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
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

        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
        }
      `}</style>
    </section>
  );
}