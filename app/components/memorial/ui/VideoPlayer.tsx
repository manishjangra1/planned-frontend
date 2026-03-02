"use client"
import { useState, useRef, useEffect } from "react"

interface VideoPlayerProps {
  src: string;
  isMain?: boolean;
  onPlay?: () => void;
  onOpenModal?: () => void;
  activeVideoId?: string | null;
  videoId?: string;
}

const OPEN_MODAL_DELAY_MS = 250

const VideoPlayer = ({ src, isMain = false, onPlay, onOpenModal, activeVideoId, videoId }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const openModalTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (activeVideoId !== undefined && videoId && activeVideoId !== videoId && !video.paused) {
      video.pause();
      setIsPlaying(false);
    }
  }, [activeVideoId, videoId]);

  useEffect(() => {
    return () => {
      if (openModalTimeoutRef.current) clearTimeout(openModalTimeoutRef.current)
    }
  }, [])

  const handleTogglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Play error:", err))
    } else {
      video.pause()
      setIsPlaying(false)
    }
    onPlay?.()
  }

  const handleOuterClick = () => {
    if (!onOpenModal) return
    if (openModalTimeoutRef.current) clearTimeout(openModalTimeoutRef.current)
    openModalTimeoutRef.current = setTimeout(() => {
      openModalTimeoutRef.current = null
      onOpenModal()
    }, OPEN_MODAL_DELAY_MS)
  }

  const playPauseButtonClass = `absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 rounded-full border border-white flex items-center justify-center bg-black/40 transition pointer-events-auto ${isMain ? "w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] md:w-[70px] md:h-[70px]" : "w-[40px] h-[40px] sm:w-[50px] sm:h-[50px]"} ${isPlaying ? "opacity-0 group-hover:opacity-100" : "group-hover:opacity-100"}`

  return (
    <div
      className={`relative rounded-[8px] sm:rounded-[10px] overflow-hidden transform transition duration-300 hover:shadow-xl ${isMain ? "w-full mb-3 sm:mb-4" : "border border-gray-300 min-h-[160px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px] h-[160px] sm:h-[180px] md:h-[200px] lg:h-[230px]"}`}
    >
      <div
        onClick={handleOuterClick}
        className={`w-full h-full group z-10 absolute ${onOpenModal ? "cursor-pointer" : ""}`}
        role={onOpenModal ? undefined : "presentation"}
      >
        <button
          type="button"
          aria-label={isPlaying ? "Pause" : "Play"}
          className={playPauseButtonClass}
          onClick={(e) => {
            e.stopPropagation()
            handleTogglePlay()
          }}
          onDoubleClick={(e) => e.preventDefault()}
        >
          {isPlaying ? (
            <span className={`text-white text-[16px] sm:text-[18px] md:text-[22px] leading-[15px] sm:leading-[17px] md:leading-[21px] ${isPlaying && isMain ? "" : "text-[12px] sm:text-[14px] leading-[11px] sm:leading-[14px]"}`}>| |</span>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white ${isPlaying && isMain ? "" : "w-4 h-4 sm:w-5 sm:h-5"} `} viewBox="0 0 25 40" fill="none">
              <path
                d="M28.5 20L3 3V37L28.5 20Z"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </div>
      <video
        ref={videoRef}
        src={src}
        loop
        playsInline
        className={`w-full object-cover ${isMain ? "max-h-[400px] sm:max-h-[500px] md:max-h-[600px] lg:max-h-[680px] min-h-[200px] sm:min-h-[220px] md:min-h-[250px]" : "min-h-[160px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px] h-full"} rounded-[8px] sm:rounded-[10px]`}
      />
    </div>
  )
}

export default VideoPlayer
