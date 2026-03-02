"use client"
import { Play, Images } from "lucide-react"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"

interface TimelineSlideshowProps {
  items: { url: string; type: "image" | "video" }[];
  onMediaClick: (index: number) => void;
  isRight: boolean;
}

const TimelineSlideshow = ({ items, onMediaClick }: TimelineSlideshowProps) => {
  if (!items || items.length === 0) return null;

  const maxVisible = items.length === 1 ? 1 : items.length === 2 ? 2 : Math.min(items.length, 3);
  const visibleItems = items.slice(0, maxVisible);
  const remainingCount = items.length - maxVisible;

  return (
    <div className="mt-3 pt-3 border-t border-gray-100/60">
      <div className="flex gap-2">
        {visibleItems.map((item, idx) => {
          const isLast = idx === visibleItems.length - 1;
          const showOverlay = isLast && remainingCount > 0;

          return (
            <div
              key={idx}
              className={`relative rounded-xl overflow-hidden cursor-pointer group transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] ${
                items.length === 1
                  ? "w-full max-w-[300px] aspect-[16/10]"
                  : items.length === 2
                    ? "w-1/2 aspect-[4/3]"
                    : "w-1/3 aspect-square"
              }`}
              onClick={() => onMediaClick(idx)}
            >
              {item.type === "video" ? (
                <div className="w-full h-full bg-gray-900 relative">
                  <video
                    src={getAccessibleImageUrl(item.url) || ""}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/25 group-hover:bg-white/30 transition-colors">
                      <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <LazyImg
                    src={getAccessibleImageUrl(item.url) || ""}
                    alt="Timeline media"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </>
              )}

              {showOverlay && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center gap-1 transition-colors group-hover:bg-black/55">
                  <Images className="w-5 h-5 text-white/90" />
                  <span className="text-white font-bold text-base sm:text-lg leading-none">
                    +{remainingCount}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineSlideshow
