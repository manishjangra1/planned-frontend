'use client';

import { Edit, Trash, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  TimelineItem,
  CategoryConfig,
  getMediaItemsFromTimelineItem,
} from '../timeline.types';
import MediaSlideshow from './MediaSlideshow';

interface TimelineEventCardProps {
  item: TimelineItem;
  index: number;
  totalItems: number;
  category: CategoryConfig;
  currentSlideIndex: number;
  onEdit: () => void;
  onDelete: () => void;
  onAddMedia: () => void;
  onPrevSlide: (itemId: string, totalItems: number) => void;
  onNextSlide: (itemId: string, totalItems: number) => void;
  onSetSlideIndex: (itemId: string, index: number) => void;
  onImageClick: (itemId: string, slideIndex: number) => void;
}

export default function TimelineEventCard({
  item,
  index,
  totalItems,
  category,
  currentSlideIndex,
  onEdit,
  onDelete,
  onAddMedia,
  onPrevSlide,
  onNextSlide,
  onSetSlideIndex,
  onImageClick,
}: TimelineEventCardProps) {
  const Icon = category.icon;
  const mediaItems = getMediaItemsFromTimelineItem(item);
  const borderColorClass = category.iconColor.replace('text-', 'border-');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative pl-11 sm:pl-14 pb-1"
    >
      {/* Timeline node */}
      <div
        className={`absolute left-0 top-[6px] w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white border-2 ${borderColorClass} flex items-center justify-center shadow-sm z-10`}
      >
        <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${category.iconColor}`} />
      </div>

      {/* Card */}
      <div className="group bg-white rounded-xl p-3.5 sm:p-5 border border-gray-100 hover:border-[#425586]/30 shadow-sm hover:shadow-lg transition-all duration-300 mb-3 sm:mb-4">
        {/* Top row: year + category + highlight + actions */}
        <div className="flex items-center justify-between mb-1.5 sm:mb-2">
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap min-w-0">
            <span className="text-lg sm:text-xl font-bold text-gray-900 tabular-nums leading-none">
              {item.year}
            </span>
            {item.month && (
              <span className="text-[10px] sm:text-xs text-gray-400 font-medium leading-none">
                {item.month}
              </span>
            )}
            <span
              className={`text-[10px] sm:text-xs px-2 py-0.5 rounded-full font-medium ${category.bgColor} ${category.iconColor} leading-none`}
            >
              {category.label}
            </span>
            {item.isHighlight && (
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-400 fill-yellow-400 flex-shrink-0" />
            )}
          </div>

          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0">
            <button
              onClick={onEdit}
              className="p-1.5 hover:bg-orange-50 rounded-lg text-gray-400 hover:text-orange-500 transition-colors"
              aria-label="Edit milestone"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
              aria-label="Delete milestone"
            >
              <Trash className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Heading */}
        <h3 className="font-semibold text-gray-800 text-sm sm:text-base leading-snug mb-0.5 sm:mb-1">
          {item.heading || 'Life Event'}
        </h3>

        {/* Description */}
        {(item.description || item.title) && (
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-2.5 sm:mb-3 line-clamp-2">
            {item.description || item.title}
          </p>
        )}

        {/* Media slideshow */}
        <MediaSlideshow
          mediaItems={mediaItems}
          currentSlideIndex={currentSlideIndex}
          itemId={item._id}
          onPrevSlide={onPrevSlide}
          onNextSlide={onNextSlide}
          onSetSlideIndex={onSetSlideIndex}
          onImageClick={onImageClick}
          onAddMediaClick={onAddMedia}
        />
      </div>
    </motion.div>
  );
}
