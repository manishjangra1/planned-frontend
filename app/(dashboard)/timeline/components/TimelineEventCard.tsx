'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  align?: 'left' | 'right';
  hideNode?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onAddMedia: () => void;
  onPrevSlide: (itemId: string, totalItems: number) => void;
  onNextSlide: (itemId: string, totalItems: number) => void;
  onSetSlideIndex: (itemId: string, index: number) => void;
  onImageClick: (itemId: string, slideIndex: number) => void;
}

function DescriptionBlock({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (expanded) return;
    const checkTruncation = () => {
      if (textRef.current) {
        setIsTruncated(textRef.current.scrollHeight > textRef.current.clientHeight);
      }
    };
    const handle = requestAnimationFrame(checkTruncation);
    window.addEventListener('resize', checkTruncation);
    return () => {
      cancelAnimationFrame(handle);
      window.removeEventListener('resize', checkTruncation);
    };
  }, [text, expanded]);

  return (
    <div className="relative mt-1">
      <p
        ref={textRef}
        className={`text-xs leading-relaxed ${!expanded ? 'line-clamp-2' : ''}`}
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {text}
      </p>
      {(isTruncated || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="text-[11px] font-semibold mt-0.5 text-[#425586] hover:underline focus:outline-none"
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

export default function TimelineEventCard({
  item,
  index,
  totalItems,
  category,
  currentSlideIndex,
  align,
  hideNode = false,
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
  const hasMedia = mediaItems.length > 0;
  const descriptionText = item.description || item.title || '';

  return (
    <motion.div
      data-year={item.year}
      initial={{ opacity: 0, x: align === 'left' ? -12 : 12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ delay: Math.min(index * 0.04, 0.25), duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className={`relative pb-0.5 ${hideNode ? '' : 'pl-8 sm:pl-10 md:pl-12'}`}
    >
      {/* ── Timeline Node (only when not alternating layout) ──────────────────────────────────────── */}
      {!hideNode && (
        <div className="absolute left-0 top-4 z-10">
          {isHighlight ? (
            <div className="relative">
              <div className="absolute -inset-1.5 rounded-full opacity-60" style={{ backgroundColor: 'var(--color-primary-coral)' }} />
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center relative" style={{ background: 'var(--gradient-sunset)', boxShadow: 'var(--shadow-soft)' }}>
                <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white fill-white" />
              </div>
            </div>
          ) : (
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2" style={{ backgroundColor: 'var(--color-bg-soft-white)', borderColor: 'var(--color-primary-lavender)', boxShadow: 'var(--shadow-soft)' }}>
              <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${category.iconColor}`} />
            </div>
          )}
        </div>
      )}

      {/* ── Card: same style for all; star on path + Highlight tag indicate highlight ── */}
      <div
        className="group rounded-xl overflow-hidden transition-all duration-200 mb-1.5 hover:shadow-lg"
        style={{ backgroundColor: 'var(--color-bg-soft-white)', border: '1px solid var(--color-bg-mist)', boxShadow: 'var(--shadow-card)' }}
      >
        {hasMedia ? (
          /* ── With media: image left, content right; padding matches no-media exactly ── */
          <div className="flex flex-col sm:flex-row sm:items-center">
            <div className="w-full sm:w-[200px] shrink-0 pl-2.5 pr-2.5 pt-1.5 pb-1.5 sm:pl-2.5 sm:pr-2.5 sm:pt-1.5 sm:pb-1.5">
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
            <div className="flex-1 p-2.5 sm:p-2.5 min-w-0 flex flex-col justify-between">
              <div>
                <MetaRow item={item} category={category} isHighlight={isHighlight} />
                <h3 className="text-sm sm:text-[15px] font-semibold leading-snug mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
                  {item.heading || 'Life Event'}
                </h3>
                {descriptionText && (
                  <DescriptionBlock text={descriptionText} />
                )}
              </div>
              <ActionRow onEdit={onEdit} onDelete={onDelete} />
            </div>
          </div>
        ) : (
          /* ── No media: text card with year accent (same padding as with-media) ── */
          <div className="p-2.5 sm:p-2.5 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <MetaRow item={item} category={category} isHighlight={isHighlight} />
              <h3 className="text-sm sm:text-[15px] font-semibold leading-snug mt-0.5" style={{ color: 'var(--color-text-primary)' }}>
                {item.heading || 'Life Event'}
              </h3>
              {descriptionText && (
                <DescriptionBlock text={descriptionText} />
              )}
              <div className="flex items-center gap-2.5 mt-2">
                <ActionRow onEdit={onEdit} onDelete={onDelete} />
                <button
                  type="button"
                  onClick={onAddMedia}
                  className="text-[11px] flex items-center gap-1 py-1.5 pr-1 transition-colors hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-lavender)] focus-visible:ring-offset-1 rounded-md"
                  style={{ color: 'var(--color-text-light)' }}
                >
                  <ImagePlus className="w-3.5 h-3.5" /> Add photo
                </button>
              </div>
            </div>
            <span className="text-3xl sm:text-4xl font-bold leading-none flex-shrink-0 tabular-nums select-none opacity-60" style={{ color: 'var(--color-text-light)' }}>
              {String(item.year).slice(-2)}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ── Meta row: date + category (Highlight tag hidden) ───────────────────────────── */
function MetaRow({ item, category }: { item: TimelineItem; category: CategoryConfig; isHighlight?: boolean }) {
  return (
    <div className="flex items-center gap-2 flex-wrap mb-0.5">
      <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--color-text-secondary)' }}>
        {item.month && `${item.month} `}{item.year}
      </span>
      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-[#425586]/10 text-[#425586]">
        {category.label}
      </span>
    </div>
  );
}

/* ── Action buttons: edit + delete ─────────────────────────────────── */
function ActionRow({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex items-center gap-1 mt-1.5">
      <button onClick={onEdit}
        className="text-[11px] flex items-center gap-1 px-2 py-1 rounded-md transition-colors hover:opacity-80"
        style={{ color: 'var(--color-text-light)' }}>
        <Edit className="w-3.5 h-3.5" /> Edit
      </button>
      <button onClick={onDelete}
        className="text-[11px] text-red-500 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-red-50 transition-colors">
        <Trash className="w-3.5 h-3.5" /> Delete
      </button>
    </div>
  );
}
