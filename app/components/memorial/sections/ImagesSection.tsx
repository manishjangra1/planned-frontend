"use client"
import { motion } from "framer-motion"
import { Image as ImageIcon } from "lucide-react"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import type { MemorialGalleryItem } from "../types"

interface ImagesSectionProps {
  galleryData: MemorialGalleryItem[];
  onOpenPopup: (mediaType: "video" | "image", index: number) => void;
}

const ImagesSection = ({ galleryData, onOpenPopup }: ImagesSectionProps) => {
  const images = galleryData.filter((item: any) => item?.fileType === "image");

  if (images.length === 0) {
    return (
      <div className="text-center py-10">
        <p className="text-gray-400 text-sm">No images available yet.</p>
      </div>
    );
  }

  return (
    <div className="columns-2 sm:columns-3 lg:columns-4 gap-2.5 space-y-2.5">
      {images.map((item: any, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.03 }}
          className="break-inside-avoid rounded-lg overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer group"
          onClick={() => onOpenPopup("image", idx)}
        >
          <div className="relative overflow-hidden">
            <LazyImg
              src={getAccessibleImageUrl(item.downloadUrl) || "/placeholder.svg"}
              alt="Gallery"
              className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <ImageIcon className="text-white w-5 h-5" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export default ImagesSection
