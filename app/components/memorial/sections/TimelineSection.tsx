"use client"
import { motion } from "framer-motion"
import { Star } from "lucide-react"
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
      <div className="text-center py-10">
        <p className="text-gray-400 text-sm">No timeline events yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-4 px-2 sm:px-4">
      <div className="relative border-l-2 border-[#425586]/15 ml-3 sm:ml-6 space-y-6 pb-4">
        {timelineData.sort((a: any, b: any) => (a.year || 0) - (b.year || 0)).map((item: any, idx) => {
          const isHighlight = item.isHighlight;
          const isRight = idx % 2 !== 0;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              className="relative pl-5 sm:pl-8 group"
            >
              {/* Dot */}
              <div className={`absolute -left-[7px] top-5 w-[14px] h-[14px] rounded-full border-3 z-10 transition ${isHighlight
                ? "bg-amber-400 border-amber-200 shadow-sm"
                : "bg-white border-[#425586]/30 group-hover:border-[#425586]/60"
                }`} />

              {/* Card */}
              <div className={`rounded-xl p-4 transition overflow-hidden ${isHighlight
                ? "bg-amber-50/60 border border-amber-200/60"
                : "bg-white border border-gray-100 hover:border-gray-200"
                }`}>
                {isHighlight && (
                  <div className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded mb-2">
                    <Star className="w-2.5 h-2.5 fill-current" />
                    Highlight
                  </div>
                )}

                <div className="flex flex-col gap-0.5 mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${isHighlight ? 'text-amber-600' : 'text-gray-400'}`}>
                    {item.year} {item.heading ? `· ${item.heading}` : ''}
                  </span>
                  <h4 className={`text-base sm:text-lg font-bold font-custom-playfair leading-snug ${isHighlight ? 'text-amber-900' : 'text-gray-900'}`}>
                    {item.title}
                  </h4>
                </div>

                <p className="text-[13px] leading-relaxed text-gray-600 mb-3">
                  {item.description}
                </p>

                {/* Timeline media */}
                {(() => {
                  const timelineMedia = getMediaFromTimeline(item);
                  return timelineMedia.length > 0 && (
                    <TimelineSlideshow
                      items={timelineMedia}
                      isRight={isRight}
                      onMediaClick={(index) => {
                        onPopupOpen({
                          isOpen: true,
                          mediaType: timelineMedia[index].type,
                          mediaItems: timelineMedia,
                          initialIndex: index
                        });
                      }}
                    />
                  );
                })()}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Posts */}
      {galleryData?.some((item: any) => item?.fileType === "text" || item?.textContent) && (
        <div className="mt-10">
          <h3 className="text-xl font-custom-playfair font-bold text-[#425586] mb-4">Shared Memories</h3>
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
  )
}

export default TimelineSection
