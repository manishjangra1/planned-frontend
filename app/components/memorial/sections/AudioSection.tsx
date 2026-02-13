"use client"
import AudioCard from "../ui/AudioCard"
import type { MemorialGalleryItem } from "../types"

interface AudioSectionProps {
  galleryData: MemorialGalleryItem[];
}

const AudioSection = ({ galleryData }: AudioSectionProps) => {
  const audios = galleryData?.filter((item: any) => item?.fileType === "audio");

  if (!audios || audios.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-400 text-sm">No audio available yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
      {audios.map((audio: any) => (
        <AudioCard key={audio._id} audio={audio} />
      ))}
    </div>
  )
}

export default AudioSection
