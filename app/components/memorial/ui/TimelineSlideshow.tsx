"use client"
import { Play } from "lucide-react"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"

interface TimelineSlideshowProps {
  items: { url: string; type: "image" | "video" }[];
  onMediaClick: (index: number) => void;
  isRight?: boolean;
}

/** Shows a single image (or video) with "+N" overlay when there are multiple. Click opens popup. */
const TimelineSlideshow = ({ items, onMediaClick }: TimelineSlideshowProps) => {
  if (!items || items.length === 0) return null;

  const first = items[0];
  const extraCount = items.length - 1;

  return (
    <div className="mt-3 pt-3 border-t rounded-xl overflow-hidden" style={{ borderColor: 'var(--color-bg-mist)' }}>
      <div
        className="relative w-full max-w-[320px] aspect-video rounded-xl overflow-hidden cursor-pointer group transition-all duration-300 hover:opacity-95"
        style={{ backgroundColor: 'var(--color-bg-mist)', boxShadow: 'var(--shadow-soft)' }}
        onClick={() => onMediaClick(0)}
      >
        {first.type === "video" ? (
          <div className="w-full h-full bg-black/90 relative">
            <video
              src={getAccessibleImageUrl(first.url) || ""}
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
          <LazyImg
            src={getAccessibleImageUrl(first.url) || ""}
            alt="Timeline media"
            className="w-full h-full object-cover"
          />
        )}

        {extraCount > 0 && (
          <div
            className="absolute bottom-2 right-2 min-w-[32px] h-7 px-2 flex items-center justify-center rounded-md bg-black/60 text-white text-sm font-semibold z-10 pointer-events-none"
            aria-hidden
          >
            +{extraCount}
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineSlideshow
