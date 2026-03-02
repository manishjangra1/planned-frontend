"use client"
import { useState } from "react"
import VideoPlayer from "../ui/VideoPlayer"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import type { MemorialGalleryItem } from "../types"

interface VideosSectionProps {
  galleryData: MemorialGalleryItem[];
  onOpenPopup: (mediaType: "video" | "image", index: number) => void;
}

const VideosSection = ({ galleryData, onOpenPopup }: VideosSectionProps) => {
  const videos = galleryData.filter((item: any) => item?.fileType === "video");
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  if (videos.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-400 text-sm">No videos available yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      <div>
        <VideoPlayer
          src={getAccessibleImageUrl(videos[0]?.downloadUrl) || ''}
          isMain
          videoId="video-0"
          activeVideoId={activeVideoId}
          onPlay={() => setActiveVideoId("video-0")}
          onOpenModal={() => onOpenPopup("video", 0)}
        />
      </div>
      {videos.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {videos.slice(1).map((src: any, index) => (
            <div key={index}>
              <VideoPlayer
                src={getAccessibleImageUrl(src.downloadUrl) || ''}
                videoId={`video-${index + 1}`}
                activeVideoId={activeVideoId}
                onPlay={() => setActiveVideoId(`video-${index + 1}`)}
                onOpenModal={() => onOpenPopup("video", index + 1)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default VideosSection
