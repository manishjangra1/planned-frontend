"use client"
import { useState, useEffect } from "react"
import { MoveLeft, MoveRight, X } from "lucide-react"
import LazyImg from "@/app/components/shared/LazyImg"

interface MediaPopupProps {
  isOpen: boolean;
  onClose: () => void;
  mediaType: "video" | "image" | null;
  mediaItems: { url: string; type: "video" | "image" }[];
  initialIndex: number;
}

const MediaPopup = ({ isOpen, onClose, mediaItems, initialIndex }: MediaPopupProps) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isPlaying, setIsPlaying] = useState(true)

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsPlaying(true);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen || !isPlaying || mediaItems.length <= 1) return;
    if (mediaItems[currentIndex]?.type !== "image") return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, mediaItems.length, currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % mediaItems.length)
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50 p-2 sm:p-4">
      <div className="relative bg-white rounded-xl sm:rounded-2xl shadow-2xl p-2 sm:p-4 w-full max-w-[95%] sm:max-w-[90%] md:max-w-[85%] h-[95%] sm:h-[90%] overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-2 sm:top-3 md:top-5 right-2 sm:right-3 md:right-5 text-xl sm:text-2xl md:text-3xl z-50 font-bold text-red-600 rounded-full bg-gray-200 p-1 sm:p-1.5 md:p-2 hover:bg-gray-300 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
        </button>

        <div className="relative w-full flex items-center justify-center h-full bg-black rounded-lg overflow-hidden">
          {mediaItems[currentIndex]?.type === "video" ? (
            <video
              key={mediaItems[currentIndex].url}
              src={mediaItems[currentIndex].url}
              autoPlay
              playsInline
              controls
              className="w-full h-full object-contain"
              onEnded={() => {
                if (isPlaying) {
                  setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
                }
              }}
            />
          ) : (
            <LazyImg
              src={mediaItems[currentIndex]?.url}
              alt={`Media ${currentIndex + 1}`}
              className="w-full h-full object-contain"
            />
          )}

          {mediaItems.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-3 rounded-full transition"
              >
                <MoveLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-3 rounded-full transition"
              >
                <MoveRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>

        <div className="text-center mt-2 sm:mt-3 md:mt-4 text-gray-600 text-xs sm:text-sm font-medium">
          {currentIndex + 1} / {mediaItems.length}
        </div>
      </div>
    </div>
  )
}

export default MediaPopup
