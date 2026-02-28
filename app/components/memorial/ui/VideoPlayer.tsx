"use client"
import { useState, useRef, useEffect, useCallback } from "react"

interface VideoPlayerProps {
  src: string;
  isMain?: boolean;
  onPlay?: () => void;
  activeVideoId?: string | null;
  videoId?: string;
}

const VideoPlayer = ({ src, isMain = false, onPlay, activeVideoId, videoId }: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (activeVideoId !== undefined && videoId && activeVideoId !== videoId && !video.paused) {
      video.pause();
      setIsPlaying(false);
    }
  }, [activeVideoId, videoId]);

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

  return (
    <div
      className={`relative rounded-[8px] sm:rounded-[10px] overflow-hidden transform transition duration-300 hover:shadow-xl ${isMain ? "w-full mb-3 sm:mb-4" : "border border-gray-300 min-h-[160px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px] h-[160px] sm:h-[180px] md:h-[200px] lg:h-[230px]"}`}
    >
      <div onClick={handleTogglePlay} className="w-full h-full group z-10 absolute cursor-pointer">
        {isPlaying ? (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] md:w-[70px] md:h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "opacity-0 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100 w-[40px] h-[40px] sm:w-[50px] sm:h-[50px]"}`}
          >
            <span className={`text-white text-[16px] sm:text-[18px] md:text-[22px] leading-[15px] sm:leading-[17px] md:leading-[21px] ${isPlaying && isMain ? "" : "text-[12px] sm:text-[14px] leading-[11px] sm:leading-[14px]"}`}>| |</span>
          </div>
        ) : (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] md:w-[70px] md:h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "group-hover:opacity-100" : "group-hover:opacity-100 w-[40px] h-[40px] sm:w-[50px] sm:h-[50px]"}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white ${isPlaying && isMain ? "" : "w-4 h-4 sm:w-5 sm:h-5"} `} viewBox="0 0 25 40" fill="none">
              <path
                d="M28.5 20L3 3V37L28.5 20Z"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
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
