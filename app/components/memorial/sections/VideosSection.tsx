"use client"
import VideoPlayer from "../ui/VideoPlayer"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import type { MemorialGalleryItem } from "../types"

interface VideosSectionProps {
  galleryData: MemorialGalleryItem[];
  onOpenPopup: (mediaType: "video" | "image", index: number) => void;
}

const VideosSection = ({ galleryData, onOpenPopup }: VideosSectionProps) => {
  const videos = galleryData.filter((item: any) => item?.fileType === "video");

  if (videos.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-400 text-sm">No videos available yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      <div onDoubleClick={() => onOpenPopup("video", 0)}>
        <VideoPlayer
          src={getAccessibleImageUrl(videos[0]?.downloadUrl) || ''}
          isMain
        />
      </div>
      {videos.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {videos.slice(1).map((src: any, index) => (
            <div key={index} onDoubleClick={() => onOpenPopup("video", index + 1)}>
              <VideoPlayer src={getAccessibleImageUrl(src.downloadUrl) || ''} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default VideosSection
