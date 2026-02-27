"use client"
import { useState, useEffect } from "react"
import { Play, Star } from "lucide-react"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"

interface TimelineSlideshowProps {
  items: { url: string; type: "image" | "video" }[];
  onMediaClick: (index: number) => void;
  isRight: boolean;
}

const TimelineSlideshow = ({ items, onMediaClick, isRight }: TimelineSlideshowProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    if (items[currentIndex]?.type === "video") return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [items.length, currentIndex]);

  if (!items || items.length === 0) return null;

  if (items.length === 1) {
    return (
      <div className={`flex ${isRight ? 'md:justify-start' : 'md:justify-end'}`}>
        <div
          className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 border-white shadow-soft cursor-pointer transition-transform duration-300 hover:scale-110 flex-shrink-0"
          onClick={() => onMediaClick(0)}
        >
          {items[0].type === "video" ? (
            <div className="w-full h-full bg-black flex items-center justify-center relative">
              <video src={getAccessibleImageUrl(items[0].url) || ""} className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Play className="w-6 h-6 text-white fill-white" />
              </div>
            </div>
          ) : (
            <LazyImg src={getAccessibleImageUrl(items[0].url) || ""} alt="Timeline event" className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isRight ? 'md:justify-start' : 'md:justify-end'}`}>
      <div
        className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-4 border-white shadow-large cursor-pointer transition-all duration-500 hover:scale-[1.05] group"
        onClick={() => onMediaClick(currentIndex)}
      >
        {items.map((item, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${idx === currentIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}
          >
            {item.type === "video" ? (
              <div className="w-full h-full bg-black flex items-center justify-center relative">
                <video
                  src={getAccessibleImageUrl(item.url) || ""}
                  className="w-full h-full object-cover"
                  autoPlay={idx === currentIndex}
                  muted
                  playsInline
                  onEnded={() => setCurrentIndex((prev) => (prev + 1) % items.length)}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>
            ) : (
              <LazyImg src={getAccessibleImageUrl(item.url) || ""} alt={`Slide ${idx}`} className="w-full h-full object-cover" />
            )}
          </div>
        ))}

        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
          {items.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all duration-500 ${idx === currentIndex ? 'w-4 bg-white shadow-sm' : 'w-1 bg-white/50'}`}
            />
          ))}
        </div>

        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-sm border border-white/50 flex items-center justify-center">
            <Star className="w-5 h-5 text-white fill-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineSlideshow
