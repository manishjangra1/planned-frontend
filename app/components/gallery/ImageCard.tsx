import React, { useState, useEffect, useRef, useCallback } from "react";
import { Image, Trash2 } from "lucide-react";
import { formatFileSize, formatDate } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface ImageCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  index?: number;
}

const ImageCard: React.FC<ImageCardProps> = ({ item, onClick, onDelete, selectionMode, isSelected, index = 0 }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const errorHandledRef = useRef(false);
  const currentUrlRef = useRef<string | undefined>(item?.downloadUrl);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentUrlRef.current !== item?.downloadUrl) {
      currentUrlRef.current = item?.downloadUrl;
      setImageError(false);
      setImageLoaded(false);
      errorHandledRef.current = false;
    }
  }, [item?.downloadUrl]);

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

  const handleImageError = useCallback((e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (!errorHandledRef.current) {
      errorHandledRef.current = true;
      setImageError(true);
      const img = e.currentTarget;
      img.onerror = null;
      img.src = "";
    }
  }, []);

  const hasValidUrl = item?.downloadUrl && typeof item.downloadUrl === "string" && item.downloadUrl.trim() !== "";
  const shouldRenderImage = hasValidUrl && !imageError && isInView;

  const imgRef = useRef<HTMLImageElement>(null);

  // Handle case where image is already loaded from cache or SSR before hydration
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setImageLoaded(true);
    }
  }, [item?.downloadUrl, isInView]);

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

      {/* Image area with skeleton */}
      <div className="relative h-36 sm:h-44 bg-gray-50 overflow-hidden">
        {/* Skeleton shimmer */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Image className="w-8 h-8 text-gray-300" />
            </div>
          </div>
        )}

        {shouldRenderImage && (
          <img
            ref={imgRef}
            src={item.downloadUrl}
            alt={item.title || "Image"}
            className={`w-full h-full object-cover transition-opacity duration-500 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
            onError={handleImageError}
            onLoad={() => setImageLoaded(true)}
            loading="lazy"
            key={`img-${item.downloadUrl}`}
          />
        )}

        {imageError && (
          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <Image className="w-8 h-8 text-gray-300" />
          </div>
        )}

        {/* Delete button on hover */}
        {!selectionMode && (
          <button
            onClick={handleDeleteClick}
            aria-label={`Delete ${item.title || "image"}`}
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

export default React.memo(ImageCard);
