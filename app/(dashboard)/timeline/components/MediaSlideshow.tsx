'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MediaItem } from '../timeline.types';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

interface MediaSlideshowProps {
  mediaItems: MediaItem[];
  currentSlideIndex: number;
  itemId: string;
  onPrevSlide: (itemId: string, totalItems: number) => void;
  onNextSlide: (itemId: string, totalItems: number) => void;
  onSetSlideIndex: (itemId: string, index: number) => void;
  onImageClick: (itemId: string, slideIndex: number) => void;
  onAddMediaClick?: () => void;
  isHighlight?: boolean;
}

export default function MediaSlideshow({
  mediaItems,
  currentSlideIndex,
  itemId,
  onPrevSlide,
  onNextSlide,
  onSetSlideIndex,
  onImageClick,
}: MediaSlideshowProps) {
  if (mediaItems.length === 0) return null;

  const safeIndex = Math.min(currentSlideIndex, mediaItems.length - 1);

  return (
    <div className="relative w-full h-full overflow-hidden bg-gray-100 rounded-l-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={safeIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="w-full h-full"
        >
          {mediaItems[safeIndex]?.type === 'image' ? (
            <img
              src={getAccessibleImageUrl(mediaItems[safeIndex].url) || ''}
              alt={`Media ${safeIndex + 1}`}
              className="w-full h-full min-h-[140px] max-h-[180px] object-cover cursor-pointer hover:opacity-95 transition-opacity"
              onClick={() => onImageClick(itemId, safeIndex)}
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f0f0f0" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="12" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
              }}
            />
          ) : (
            <video
              src={getAccessibleImageUrl(mediaItems[safeIndex].url) || ''}
              controls
              className="w-full h-full min-h-[140px] max-h-[180px] object-contain bg-gray-900"
            />
          )}
        </motion.div>
      </AnimatePresence>

      {mediaItems.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); onPrevSlide(itemId, mediaItems.length); }}
            className="absolute left-1 top-1/2 -translate-y-1/2 p-1 bg-black/40 hover:bg-black/60 text-white rounded-full transition z-10"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onNextSlide(itemId, mediaItems.length); }}
            className="absolute right-1 top-1/2 -translate-y-1/2 p-1 bg-black/40 hover:bg-black/60 text-white rounded-full transition z-10"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex gap-1 z-10">
            {mediaItems.map((_, i) => (
              <button key={i}
                onClick={(e) => { e.stopPropagation(); onSetSlideIndex(itemId, i); }}
                className={`h-1 rounded-full transition-all ${i === safeIndex ? 'bg-white w-3' : 'bg-white/50 w-1'}`}
              />
            ))}
          </div>
          <div className="absolute top-1.5 right-1.5 bg-black/40 text-white text-[9px] font-medium px-1.5 py-0.5 rounded z-10">
            {safeIndex + 1}/{mediaItems.length}
          </div>
        </>
      )}
    </div>
  );
}
