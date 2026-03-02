"use client"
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
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-50 flex items-center justify-center">
          <Calendar className="w-7 h-7 text-gray-300" />
        </div>
        <p className="text-gray-400 text-sm font-medium">No timeline events yet.</p>
      </div>
    );
  }

  const sorted = [...timelineData].sort((a: any, b: any) => (a.year || 0) - (b.year || 0));

  return (
    <div className="max-w-4xl mx-auto py-6 px-2 sm:px-4">
      <div className="relative">
        {/* Timeline vertical line */}
        <div className="absolute left-[18px] sm:left-[21px] top-6 bottom-6 w-[2px] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-b from-[#425586]/30 via-[#425586]/15 to-[#425586]/5" />
        </div>

        <div className="space-y-5 sm:space-y-7">
          {sorted.map((item: any, idx) => {
            const isHighlight = item.isHighlight;
            const timelineMedia = getMediaFromTimeline(item);
            const isRight = idx % 2 !== 0;

            return (
              <motion.div
                key={item._id || idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: Math.min(idx * 0.06, 0.3), duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="relative flex gap-4 sm:gap-5 group"
              >
                {/* Timeline node */}
                <div className="relative z-10 flex-shrink-0 pt-5">
                  {isHighlight ? (
                    <div className="w-[38px] h-[38px] sm:w-[42px] sm:h-[42px] rounded-full bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-300/40 ring-[3px] ring-amber-100/70">
                      <Star className="w-[16px] h-[16px] sm:w-[18px] sm:h-[18px] text-white fill-white drop-shadow-sm" />
                    </div>
                  ) : (
                    <div className="w-[38px] h-[38px] sm:w-[42px] sm:h-[42px] rounded-full bg-white border-[2px] border-[#425586]/20 flex items-center justify-center shadow-sm ring-[3px] ring-white group-hover:border-[#425586]/40 transition-colors duration-300">
                      <div className="w-[10px] h-[10px] sm:w-[11px] sm:h-[11px] rounded-full bg-[#425586]/30 group-hover:bg-[#425586]/50 transition-colors duration-300" />
                    </div>
                  )}
                </div>

                {/* Event card */}
                <div className={`flex-1 min-w-0 rounded-2xl overflow-hidden transition-all duration-300 ${
                  isHighlight
                    ? "bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-yellow-50/30 border border-amber-200/50 shadow-md shadow-amber-100/30 hover:shadow-lg hover:shadow-amber-200/40"
                    : "bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200"
                }`}>
                  {/* Accent gradient bar for highlights */}
                  {isHighlight && (
                    <div className="h-[3px] bg-gradient-to-r from-amber-400 via-orange-400 to-amber-300" />
                  )}

                  <div className="p-4 sm:p-5">
                    {/* Header: year badge + heading + highlight label */}
                    <div className="flex items-center flex-wrap gap-2 mb-3">
                      <span className={`text-[11px] sm:text-xs font-bold px-2.5 py-[3px] rounded-full tracking-wide ${
                        isHighlight
                          ? "bg-amber-100/80 text-amber-700 border border-amber-200/50"
                          : "bg-[#425586]/[0.07] text-[#425586] border border-[#425586]/10"
                      }`}>
                        {item.year}
                      </span>
                      {item.heading && (
                        <span className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-widest ${
                          isHighlight ? "text-amber-600/70" : "text-gray-400"
                        }`}>
                          {item.heading}
                        </span>
                      )}
                      {isHighlight && (
                        <span className="inline-flex items-center gap-1 ml-auto bg-gradient-to-r from-amber-100/70 to-orange-100/50 text-amber-700 text-[10px] sm:text-[11px] font-bold px-2.5 py-[2px] rounded-full border border-amber-200/40">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          Highlight
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h4 className={`text-[15px] sm:text-lg font-bold font-custom-playfair leading-snug mb-1.5 ${
                      isHighlight ? "text-amber-900" : "text-gray-900"
                    }`}>
                      {item.title}
                    </h4>

                    {/* Description */}
                    {item.description && (
                      <p className={`text-[13px] sm:text-sm leading-relaxed ${
                        isHighlight ? "text-amber-800/65" : "text-gray-500"
                      }`}>
                        {item.description}
                      </p>
                    )}

                    {/* Media grid */}
                    {timelineMedia.length > 0 && (
                      <TimelineSlideshow
                        items={timelineMedia}
                        isRight={isRight}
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
              </motion.div>
            );
          })}
        </div>

        {/* End cap */}
        <div className="flex justify-start pl-[11px] sm:pl-[14px] pt-3">
          <div className="w-[16px] h-[16px] rounded-full bg-[#425586]/[0.07] border-[2px] border-[#425586]/10 flex items-center justify-center">
            <div className="w-[4px] h-[4px] rounded-full bg-[#425586]/20" />
          </div>
        </div>
      </div>

      {/* Text posts (shared memories) */}
      {galleryData?.some((item: any) => item?.fileType === "text" || item?.textContent) && (
        <div className="mt-12">
          <h3 className="text-xl font-custom-playfair font-bold text-[#425586] mb-5">Shared Memories</h3>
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
}

export default TimelineSection
