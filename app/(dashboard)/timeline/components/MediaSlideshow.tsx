'use client';

import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MediaItem } from '../timeline.types';

interface MediaSlideshowProps {
  mediaItems: MediaItem[];
  currentSlideIndex: number;
  itemId: string;
  onPrevSlide: (itemId: string, totalItems: number) => void;
  onNextSlide: (itemId: string, totalItems: number) => void;
  onSetSlideIndex: (itemId: string, index: number) => void;
  onImageClick: (itemId: string, slideIndex: number) => void;
  onAddMediaClick?: () => void;
}

export default function MediaSlideshow({
  mediaItems,
  currentSlideIndex,
  itemId,
  onPrevSlide,
  onNextSlide,
  onSetSlideIndex,
  onImageClick,
  onAddMediaClick,
}: MediaSlideshowProps) {
  if (mediaItems.length === 0) {
    if (!onAddMediaClick) return null;
    return (
      <div className="relative w-full rounded-lg overflow-hidden border border-dashed border-gray-200 bg-gray-50 h-28 sm:h-32">
        <div
          onClick={onAddMediaClick}
          className="w-full h-full flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-100/50 hover:text-gray-600 transition duration-300"
        >
          <Plus className="w-6 h-6 mb-1.5 opacity-60" />
          <span className="text-xs font-medium">Add photo or video</span>
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(currentSlideIndex, mediaItems.length - 1);

  return (
    <div className="relative w-full rounded-lg overflow-hidden border border-gray-200 bg-gray-50 aspect-video max-h-[240px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={safeIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="absolute inset-0"
        >
          {mediaItems[safeIndex]?.type === 'image' ? (
            <img
              src={mediaItems[safeIndex].url}
              alt={`Milestone media ${safeIndex + 1}`}
              className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
              onClick={() => onImageClick(itemId, safeIndex)}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
              }}
            />
          ) : (
            <video
              src={mediaItems[safeIndex].url}
              controls
              className="w-full h-full object-contain"
            />
          )}
        </motion.div>
      </AnimatePresence>

      {mediaItems.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrevSlide(itemId, mediaItems.length);
            }}
            className="absolute left-1.5 top-1/2 -translate-y-1/2 p-1 sm:p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNextSlide(itemId, mediaItems.length);
            }}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 sm:p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
            aria-label="Next slide"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1 z-10">
            {mediaItems.map((_, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  onSetSlideIndex(itemId, index);
                }}
                className={`h-1 sm:h-1.5 rounded-full transition-all ${
                  index === safeIndex
                    ? 'bg-white w-3 sm:w-4'
                    : 'bg-white/50 w-1 sm:w-1.5 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
