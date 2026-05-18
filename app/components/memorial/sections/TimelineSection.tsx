"use client"
import React from "react"
import { motion } from "framer-motion"
import { Star, Calendar } from "lucide-react"
import PostCard from "../ui/PostCard"
import TimelineSlideshow from "../ui/TimelineSlideshow"
import { getMediaFromTimeline } from "../ui/helpers"
import type { MemorialTimelineItem, MemorialGalleryItem, PopupState } from "../types"

interface TimelineSectionProps {
  timelineData: MemorialTimelineItem[];
  galleryData: MemorialGalleryItem[];
  profileData: any;
  onPopupOpen: (state: Partial<PopupState>) => void;
}

const TimelineSection = ({ timelineData, galleryData, profileData, onPopupOpen }: TimelineSectionProps) => {
  if (timelineData.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-bg-mist)' }}>
          <Calendar className="w-7 h-7" style={{ color: 'var(--color-text-light)' }} />
        </div>
        <p className="text-sm font-medium" style={{ color: 'var(--color-text-light)' }}>No timeline events yet.</p>
      </div>
    );
  }

  const sorted = [...timelineData].sort((a: any, b: any) => (a.year || 0) - (b.year || 0));

  return (
    <div className="max-w-4xl mx-auto pt-10 sm:pt-12 pb-6 px-2 sm:px-4">
      <div className="relative">
        {/* Straight vertical path: center line from top to bottom (all viewports) */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-full z-0 pointer-events-none rounded-full"
          style={{
            background: 'linear-gradient(180deg, #425586, #7B68EE)',
            boxShadow: '0 0 6px rgba(66, 85, 134, 0.35)',
          }}
          aria-hidden
        />

        {/* Rows: min height so cards are never cropped; each row stacks below previous */}
        {sorted.map((item: any, idx) => {
          const isHighlight = item.isHighlight
          const timelineMedia = getMediaFromTimeline(item)

          return (
            <motion.div
              key={item._id || idx}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -16 : 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: Math.min(idx * 0.05, 0.25), duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="grid grid-cols-1 sm:grid-cols-[1fr_56px_1fr] gap-0 items-start sm:gap-2 sm:min-h-[220px]"
            >
              {/* Left column: card when even */}
              <div className="flex w-full sm:justify-end sm:pr-1 order-2 sm:order-1 min-w-0">
                {idx % 2 === 0 ? (
                  <div className="w-full sm:max-w-[calc(100%-2rem)]">
                    <EventCard
                      item={item}
                      isHighlight={isHighlight}
                      timelineMedia={timelineMedia}
                      onPopupOpen={onPopupOpen}
                    />
                  </div>
                ) : <div className="hidden sm:block" aria-hidden />}
              </div>

              {/* Center: node centered on the path (same for all rows) */}
              <div className="flex sm:self-stretch min-h-[220px] sm:min-h-0 items-center justify-center z-10 order-1 sm:order-2 shrink-0">
                <Node isHighlight={isHighlight} />
              </div>

              {/* Right column: card when odd */}
              <div className="flex w-full sm:justify-start sm:pl-1 order-3 min-w-0">
                {idx % 2 === 1 ? (
                  <div className="w-full sm:max-w-[calc(100%-2rem)]">
                    <EventCard
                      item={item}
                      isHighlight={isHighlight}
                      timelineMedia={timelineMedia}
                      onPopupOpen={onPopupOpen}
                    />
                  </div>
                ) : <div className="hidden sm:block" aria-hidden />}
              </div>
            </motion.div>
          );
        })}

        {/* End cap */}
        <div className="flex justify-center pt-4 pb-6">
          <div className="w-6 h-6 rounded-full flex items-center justify-center border-2" style={{ backgroundColor: 'var(--color-bg-mist)', borderColor: '#425586' }}>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#425586' }} />
          </div>
        </div>
      </div>

      {/* Text posts (shared memories) */}
      {galleryData?.some((item: any) => item?.fileType === "text" || item?.textContent) && (
        <div className="mt-12">
          <h3 className="text-xl font-custom-playfair font-bold mb-5" style={{ color: 'var(--color-primary-lavender)' }}>Shared Memories</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {galleryData
              ?.filter((item: any) => item?.fileType === "text" || item?.textContent)
              .map((post, index) => (
                <PostCard key={index} post={post} profileData={profileData} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

function Node({ isHighlight }: { isHighlight: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="shrink-0"
    >
      {isHighlight ? (
        <div className="relative">
          <div className="absolute -inset-1.5 rounded-full opacity-50" style={{ backgroundColor: '#425586' }} />
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
            <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
          </div>
        </div>
      ) : (
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2" style={{ backgroundColor: 'var(--color-bg-soft-white)', borderColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
          <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full" style={{ backgroundColor: '#425586' }} />
        </div>
      )}
    </motion.div>
  );
}

function EventCard({
  item,
  isHighlight,
  timelineMedia,
  onPopupOpen,
}: {
  item: any;
  isHighlight: boolean;
  timelineMedia: { url: string; type: "image" | "video" }[];
  onPopupOpen: (state: Partial<PopupState>) => void;
}) {
  const [descriptionExpanded, setDescriptionExpanded] = React.useState(false)
  const [isTruncated, setIsTruncated] = React.useState(false)
  const textRef = React.useRef<HTMLParagraphElement>(null)
  const description = item.description ?? ''

  React.useEffect(() => {
    if (descriptionExpanded) return
    const checkTruncation = () => {
      if (textRef.current) {
        setIsTruncated(textRef.current.scrollHeight > textRef.current.clientHeight)
      }
    }
    const handle = requestAnimationFrame(checkTruncation)
    window.addEventListener('resize', checkTruncation)
    return () => {
      cancelAnimationFrame(handle)
      window.removeEventListener('resize', checkTruncation)
    }
  }, [description, descriptionExpanded])

  const showReadMore = isTruncated || descriptionExpanded

  return (
    <div
      className="flex-1 min-w-0 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg"
      style={{ backgroundColor: 'var(--color-bg-soft-white)', border: '1px solid var(--color-bg-mist)', boxShadow: 'var(--shadow-card)' }}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-center flex-wrap gap-2 mb-3">
          <span
            className="text-[11px] sm:text-xs font-bold px-2.5 py-[3px] rounded-full tracking-wide border"
            style={{ backgroundColor: 'rgba(66, 85, 134, 0.12)', color: '#425586', borderColor: '#425586' }}
          >
            {item.year}
          </span>
          {item.heading && (
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest" style={{ color: 'var(--color-text-light)' }}>
              {item.heading}
            </span>
          )}
          {isHighlight && (
            <span className="inline-flex items-center gap-1 ml-auto text-[10px] sm:text-[11px] font-bold px-2.5 py-[2px] rounded-full text-white" style={{ backgroundColor: '#425586' }}>
              <Star className="w-3 h-3 fill-current" />
              Highlight
            </span>
          )}
        </div>

        <h4 className="text-[15px] sm:text-lg font-bold font-custom-playfair leading-snug mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
          {item.title}
        </h4>

        {description && (
          <div className="mb-2">
            <p
              ref={textRef}
              className={`text-[13px] sm:text-sm leading-relaxed ${!descriptionExpanded ? 'line-clamp-2' : ''}`}
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {description}
            </p>
            {showReadMore && (
              <button
                type="button"
                onClick={() => setDescriptionExpanded((e) => !e)}
                className="text-[13px] sm:text-sm font-medium mt-0.5 focus:outline-none focus:ring-2 focus:ring-offset-1 rounded hover:underline"
                style={{ color: '#425586' }}
              >
                {descriptionExpanded ? 'Read less' : 'Read more'}
              </button>
            )}
          </div>
        )}

        {timelineMedia.length > 0 && (
          <TimelineSlideshow
            items={timelineMedia}
            onMediaClick={(index) => {
              onPopupOpen({
                isOpen: true,
                mediaType: timelineMedia[index].type,
                mediaItems: timelineMedia,
                initialIndex: index,
              });
            }}
          />
        )}
      </div>
    </div>
  );
}

export default TimelineSection
