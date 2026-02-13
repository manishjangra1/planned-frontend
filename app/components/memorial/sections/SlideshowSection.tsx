"use client"
import SlideShowPreview from "@/app/(previews)/(private)/my-preview/SlideShowPreview"
import type { MemorialSlideshowData } from "../types"

interface SlideshowSectionProps {
  slideshowData: MemorialSlideshowData | null;
}

const SlideshowSection = ({ slideshowData }: SlideshowSectionProps) => {
  if (!slideshowData || !slideshowData.mediaIds || slideshowData.mediaIds.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-400 text-sm">No slideshow data available.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <SlideShowPreview
        slideshowData={slideshowData as any}
        currentSlides={slideshowData.mediaIds || []}
        backgroundMusic={slideshowData.slideshowMetaData?.backgroundMusic || []}
      />
    </div>
  )
}

export default SlideshowSection
