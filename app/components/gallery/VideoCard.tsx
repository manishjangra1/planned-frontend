import React, { useState, useRef, useEffect, useCallback } from "react";
import { Video as VideoIcon, Trash2, Play } from "lucide-react";
import { formatFileSize, formatDate, formatTime } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface VideoCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  index?: number;
}

const VideoCard: React.FC<VideoCardProps> = ({ item, onClick, onDelete, selectionMode, isSelected, index = 0 }) => {
  const [thumbLoaded, setThumbLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleDeleteClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  }, [onDelete]);

  return (
    <div
      ref={cardRef}
      className={`group relative bg-white rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer h-full flex flex-col ${
        isSelected
          ? "ring-2 ring-[var(--custom-primary-light)] border-[var(--custom-primary-light)]/30 scale-[0.98]"
          : "border-gray-100 hover:border-gray-200 hover:shadow-lg"
      }`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
      role="button"
      tabIndex={0}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {selectionMode && isSelected && (
        <div className="absolute inset-0 bg-[var(--custom-primary-light)]/10 z-10 flex items-start justify-end p-2 pointer-events-none rounded-xl">
          <div className="bg-[var(--custom-primary)] text-white rounded-full p-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      )}

      <div className="relative h-36 sm:h-44 bg-gray-50 overflow-hidden">
        {/* Skeleton */}
        {!thumbLoaded && !videoError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <VideoIcon className="w-8 h-8 text-gray-300" />
            </div>
          </div>
        )}

        {isInView && item?.downloadUrl && !videoError && (
          <video
            src={item.downloadUrl}
            preload="metadata"
            className={`w-full h-full object-cover transition-opacity duration-500 ${thumbLoaded ? "opacity-100" : "opacity-0"}`}
            onLoadedData={() => setThumbLoaded(true)}
            onError={() => setVideoError(true)}
          />
        )}

        {videoError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <VideoIcon className="w-8 h-8 text-gray-300" />
          </div>
        )}

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
          <div className="p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-md opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all">
            <Play className="w-4 h-4 text-gray-800 fill-gray-800 ml-0.5" />
          </div>
        </div>

        {item.metadata?.duration && (
          <span className="absolute bottom-1.5 right-1.5 bg-black/70 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md backdrop-blur-sm">
            {formatTime(item.metadata.duration)}
          </span>
        )}

        {!selectionMode && (
          <button
            onClick={handleDeleteClick}
            aria-label={`Delete ${item.title || "video"}`}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all duration-200 backdrop-blur-sm z-10"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="p-2.5 sm:p-3 mt-auto">
        <h3 className="font-medium text-[13px] text-gray-800 line-clamp-1 mb-0.5 [overflow-wrap:anywhere]">
          {item.title}
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-gray-400">
          <span>{formatFileSize(item.fileSize)}</span>
          <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
          <span>{formatDate(item.createdAt)}</span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(VideoCard);
