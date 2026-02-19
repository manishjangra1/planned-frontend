'use client';

import { Edit, Trash, Star, ImagePlus } from 'lucide-react';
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
  const isHighlight = item.isHighlight;
  const borderColorClass = category.iconColor.replace('text-', 'border-');
  const hasMedia = mediaItems.length > 0;

  return (
    <motion.div
      data-year={item.year}
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ delay: Math.min(index * 0.04, 0.25), duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className="relative pl-10 sm:pl-12 pb-1.5"
    >
      {/* ── Timeline Node ──────────────────────────────────────── */}
      <div className="absolute left-0 top-4 z-10">
        {isHighlight ? (
          <div className="relative">
            <div className="absolute -inset-1.5 rounded-full bg-[#7B68EE]/10" />
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-[#425586] to-[#7B68EE] flex items-center justify-center shadow-md relative">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white fill-white" />
            </div>
          </div>
        ) : (
          <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white border-2 ${borderColorClass} flex items-center justify-center shadow-sm`}>
            <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${category.iconColor}`} />
          </div>
        )}
      </div>

      {/* ── Card ──────────────────────────────────────────────────── */}
      <div className={`group rounded-xl overflow-hidden transition-all duration-200 mb-3
        ${isHighlight
          ? 'bg-gradient-to-r from-[#f8f6ff] to-white border border-[#7B68EE]/20 shadow-sm hover:shadow-lg'
          : 'bg-white border border-gray-100 shadow-[0_1px_4px_rgba(0,0,0,0.06)] hover:shadow-lg hover:border-gray-200'
        }`}>

        {hasMedia ? (
          /* ── With media: image left + text right ─────────────── */
          <div className="flex">
            <div className="w-[200px] sm:w-[220px] flex-shrink-0">
              <MediaSlideshow
                mediaItems={mediaItems}
                currentSlideIndex={currentSlideIndex}
                itemId={item._id}
                onPrevSlide={onPrevSlide}
                onNextSlide={onNextSlide}
                onSetSlideIndex={onSetSlideIndex}
                onImageClick={onImageClick}
              />
            </div>
            <div className="flex-1 p-3.5 sm:p-4 min-w-0 flex flex-col justify-between">
              <div>
                <MetaRow item={item} category={category} isHighlight={isHighlight} />
                <h3 className={`font-semibold text-gray-800 leading-snug mt-0.5 ${isHighlight ? 'text-[15px]' : 'text-sm'}`}>
                  {item.heading || 'Life Event'}
                </h3>
                {(item.description || item.title) && (
                  <p className="text-xs text-gray-500 leading-relaxed mt-1 line-clamp-2">
                    {item.description || item.title}
                  </p>
                )}
              </div>
              <ActionRow onEdit={onEdit} onDelete={onDelete} />
            </div>
          </div>
        ) : (
          /* ── No media: text card with year accent ────────────── */
          <div className="p-3.5 sm:p-4 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <MetaRow item={item} category={category} isHighlight={isHighlight} />
              <h3 className={`font-semibold text-gray-800 leading-snug mt-0.5 ${isHighlight ? 'text-[15px]' : 'text-sm'}`}>
                {item.heading || 'Life Event'}
              </h3>
              {(item.description || item.title) && (
                <p className="text-xs text-gray-500 leading-relaxed mt-1 line-clamp-2">
                  {item.description || item.title}
                </p>
              )}
              <div className="flex items-center gap-2.5 mt-2">
                <ActionRow onEdit={onEdit} onDelete={onDelete} />
                <button onClick={onAddMedia}
                  className="text-[11px] text-gray-400 hover:text-[#425586] flex items-center gap-1 transition-colors">
                  <ImagePlus className="w-3.5 h-3.5" /> Add photo
                </button>
              </div>
            </div>
            <span className="text-3xl sm:text-4xl font-bold text-gray-100/80 leading-none flex-shrink-0 tabular-nums select-none">
              {String(item.year).slice(-2)}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ── Meta row: date + category + star ──────────────────────────────── */
function MetaRow({ item, category, isHighlight }: { item: TimelineItem; category: CategoryConfig; isHighlight?: boolean }) {
  return (
    <div className="flex items-center gap-2 flex-wrap mb-0.5">
      <span className="text-xs font-semibold text-gray-600 tabular-nums">
        {item.month && `${item.month} `}{item.year}
      </span>
      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${category.bgColor} ${category.iconColor}`}>
        {category.label}
      </span>
      {isHighlight && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
    </div>
  );
}

/* ── Action buttons: edit + delete ─────────────────────────────────── */
function ActionRow({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-1 mt-1.5">
      <button onClick={onEdit}
        className="text-[11px] text-gray-400 hover:text-[#425586] flex items-center gap-1 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors">
        <Edit className="w-3.5 h-3.5" /> Edit
      </button>
      <button onClick={onDelete}
        className="text-[11px] text-gray-400 hover:text-red-500 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-red-50 transition-colors">
        <Trash className="w-3.5 h-3.5" /> Delete
      </button>
    </div>
  );
}
