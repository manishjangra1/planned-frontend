"use client"
import { Skeleton } from "@mui/material"
import { Camera, Film, Clock, Quote } from "lucide-react"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import type { MemorialProfileData, MemorialGalleryItem, MemorialTimelineItem } from "./types"

interface MemorialHeroProps {
  profileData: MemorialProfileData;
  galleryData: MemorialGalleryItem[];
  timelineData: MemorialTimelineItem[];
  loading: boolean;
}

const MemorialHero = ({ profileData, galleryData, timelineData, loading }: MemorialHeroProps) => {
  const hasBackgroundImages = profileData?.backgroundImages && profileData.backgroundImages.length > 0;
  const photoCount = galleryData.filter((i: any) => i.fileType === 'image').length;
  const videoCount = galleryData.filter((i: any) => i.fileType === 'video').length;
  const memoryCount = timelineData.length;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  return (
    <div className="relative overflow-hidden">
      {/* Banner — compact height */}
      <div className="relative h-[220px] sm:h-[260px] md:h-[280px] w-full overflow-hidden">
        {hasBackgroundImages ? (
          <>
            <img
              src={profileData.backgroundImages![0]?.downloadUrl}
              alt="Cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/5" />
          </>
        ) : (
          <>
            <div className="w-full h-full bg-gradient-to-br from-[#2a3654] via-[#354468] to-[#425586]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          </>
        )}

        {/* Profile overlay — positioned at bottom */}
        <div className="absolute bottom-8 left-4 right-0 px-4 sm:px-6 lg:px-8 pb-4 sm:pb-5">
          <div className="max-w-[1400px] mx-auto flex items-end gap-4 sm:gap-5">
            {/* Profile Image — compact */}
            <div className="relative flex-shrink-0 mb-[-32px] sm:mb-[-40px] z-10">
              <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full border-[3px] border-white shadow-lg overflow-hidden bg-white">
                {loading ? (
                  <Skeleton variant="circular" width="100%" height="100%" />
                ) : (profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar) ? (
                  <LazyImg
                    src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl) || profileData?.profile?.avatar}
                    alt={profileData?.name || 'Profile'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#425586] to-[#2a3654] flex items-center justify-center">
                    <span className="text-white text-2xl sm:text-3xl font-bold">
                      {profileData?.name?.charAt(0) || 'M'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Name + dates — beside profile pic */}
            <div className="flex-1 min-w-0 pb-1">
              {loading ? (
                <div className="space-y-2">
                  <Skeleton height={36} width="60%" sx={{ bgcolor: 'rgba(255,255,255,0.15)' }} />
                  <Skeleton height={18} width="35%" sx={{ bgcolor: 'rgba(255,255,255,0.1)' }} />
                </div>
              ) : (
                <>
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-custom-playfair font-black text-white leading-tight capitalize truncate drop-shadow-md">
                    {profileData?.name || 'Memorial'}
                  </h1>
                  {profileData?.dateOfBirth && (
                    <p className="text-white/80 text-xs sm:text-sm mt-0.5">
                      {formatDate(profileData.dateOfBirth)}
                      {profileData?.dateOfDeath ? ` — ${formatDate(profileData.dateOfDeath)}` : ''}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Stats — right-aligned, inline */}
            <div className="hidden sm:flex items-center gap-2 pb-1 flex-shrink-0">
              {photoCount > 0 && (
                <div className="flex items-center gap-1 bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  <Camera className="w-3 h-3 text-white" />
                  <span className="text-white text-[11px] font-semibold">{photoCount}</span>
                </div>
              )}
              {videoCount > 0 && (
                <div className="flex items-center gap-1 bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  <Film className="w-3 h-3 text-white" />
                  <span className="text-white text-[11px] font-semibold">{videoCount}</span>
                </div>
              )}
              {memoryCount > 0 && (
                <div className="flex items-center gap-1 bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  <Clock className="w-3 h-3 text-white" />
                  <span className="text-white text-[11px] font-semibold">{memoryCount}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Below-banner strip: quote + mobile stats */}
      {(profileData?.quote || (photoCount > 0 || videoCount > 0 || memoryCount > 0)) && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 pl-[calc(1rem+5.5rem)] sm:pl-[calc(1.5rem+7rem)] md:pl-[calc(1.5rem+8rem)] lg:pl-[calc(2rem+8rem)]">
            {profileData?.quote && (
              <div className="flex items-start gap-1.5">
                <Quote className="w-3.5 h-3.5 text-[#425586]/30 flex-shrink-0 mt-0.5" />
                <p className="text-gray-500 italic text-xs sm:text-sm line-clamp-1">
                  {profileData.quote}
                </p>
              </div>
            )}
            {/* Mobile stats */}
            <div className="flex sm:hidden items-center gap-2 mt-1.5">
              {photoCount > 0 && (
                <span className="text-[10px] text-gray-400 font-medium">{photoCount} Photos</span>
              )}
              {videoCount > 0 && (
                <span className="text-[10px] text-gray-400 font-medium">{videoCount} Videos</span>
              )}
              {memoryCount > 0 && (
                <span className="text-[10px] text-gray-400 font-medium">{memoryCount} Memories</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MemorialHero
