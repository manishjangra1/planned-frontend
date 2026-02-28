"use client"
import React, { useState, useRef, useEffect, useCallback } from "react"
import { Play, Pause, Volume2, VolumeX, Music } from "lucide-react"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import { formatTime } from "@/app/utils/helpers"

interface AudioCardProps {
  audio: any
  currentPlayingId: string | null
  onPlay: (id: string) => void
}

const AudioCard = ({ audio, currentPlayingId, onPlay }: AudioCardProps) => {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (currentPlayingId && currentPlayingId !== audio._id && isPlaying) {
      audioRef.current?.pause()
      setIsPlaying(false)
    }
  }, [currentPlayingId, audio._id, isPlaying])

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      onPlay(audio._id)
      audioRef.current.play()
      setIsPlaying(true)
    }
  }, [isPlaying, audio._id, onPlay])

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return
    audioRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }, [isMuted])

  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    audioRef.current.currentTime = percent * duration
  }, [duration])

  const fileSize = audio.fileSize
    ? `${(audio.fileSize / 1024 / 1024).toFixed(2)} MB`
    : "Audio"

  const progress = duration ? (currentTime / duration) * 100 : 0

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-all duration-200">
      <audio
        ref={audioRef}
        src={audio.downloadUrl ? getAccessibleImageUrl(audio.downloadUrl) : ""}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => setIsPlaying(false)}
        className="hidden"
      />

      {/* Header with icon and title */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0 shadow-sm">
          <Music className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-800 truncate">
            {audio.name || audio.title || "Memory Audio"}
          </h4>
          <p className="text-[11px] text-slate-400 font-medium">{fileSize}</p>
        </div>
      </div>

      {/* Player controls */}
      <div className="px-4 pb-4 pt-2">
        <div className="flex items-center gap-2.5">
          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white hover:from-indigo-600 hover:to-purple-700 transition-all flex-shrink-0 shadow-sm active:scale-95"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4 ml-0.5" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div
              className="w-full h-1.5 bg-slate-100 rounded-full cursor-pointer group relative"
              onClick={handleSeek}
            >
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-[width] duration-150 ease-linear"
                style={{ width: `${progress}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-indigo-500 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-[10px] text-slate-400 tabular-nums font-medium">
                {formatTime(currentTime)}
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums font-medium">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          <button
            onClick={toggleMute}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all flex-shrink-0"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default React.memo(AudioCard)
