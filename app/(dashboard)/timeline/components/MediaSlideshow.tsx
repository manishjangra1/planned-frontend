'use client';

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

/** Shows a single image with "+N" overlay when there are multiple. Click opens fullscreen. */
export default function MediaSlideshow({
  mediaItems,
  itemId,
  onImageClick,
}: MediaSlideshowProps) {
  if (mediaItems.length === 0) return null;

  const first = mediaItems[0];
  const extraCount = mediaItems.length - 1;

  return (
    <div
      className="relative w-full overflow-hidden rounded-t-xl sm:rounded-t-none sm:rounded-l-xl aspect-video max-h-[140px] sm:max-h-[120px] min-h-[80px] sm:min-h-[72px]"
      style={{ backgroundColor: 'var(--color-bg-mist)', boxShadow: 'var(--shadow-soft)' }}
    >
      <div className="absolute inset-0">
        {first?.type === 'image' ? (
          <img
            src={getAccessibleImageUrl(first.url) || ''}
            alt="Timeline media"
            className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
            onClick={() => onImageClick(itemId, 0)}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23f0f0f0" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="12" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
            }}
          />
        ) : (
          <video
            src={getAccessibleImageUrl(first.url) || ''}
            controls
            className="w-full h-full object-contain bg-black/90"
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>

      {extraCount > 0 && (
        <button
          type="button"
          aria-label={`${extraCount} more image${extraCount === 1 ? '' : 's'}`}
          onClick={(e) => { e.stopPropagation(); onImageClick(itemId, 0); }}
          className="absolute bottom-2 right-2 min-w-[32px] h-7 px-2 flex items-center justify-center rounded-md bg-black/60 hover:bg-black/70 text-white text-sm font-semibold z-10 transition-colors"
        >
          +{extraCount}
        </button>
      )}
    </div>
  );
}
