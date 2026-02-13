import React, { useState, useRef, useEffect, useCallback } from "react";
import { Trash2, Play, Pause } from "lucide-react";
import { formatFileSize, formatDate, formatTime } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface AudioCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
  currentPlayingId: string | null;
  onPlay: (id: string) => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  index?: number;
}

const AudioCard: React.FC<AudioCardProps> = ({ item, onClick, onDelete, currentPlayingId, onPlay, selectionMode, isSelected, index = 0 }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (currentPlayingId && currentPlayingId !== item._id) {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        setIsPlaying(false);
      }
    }
  }, [currentPlayingId, item._id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const togglePlay = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      onPlay(item._id);
      audio.play().catch(console.error);
      setIsPlaying(true);
    }
  }, [isPlaying, item._id, onPlay]);

  const handleDeleteClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  }, [onDelete]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={`group relative bg-white rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer h-full flex flex-col ${
        isSelected
          ? "ring-2 ring-[var(--custom-primary-light)] border-[var(--custom-primary-light)]/30 scale-[0.98]"
          : "border-gray-100 hover:border-gray-200 hover:shadow-lg"
      }`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
      role="button"
      tabIndex={0}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {selectionMode && isSelected && (
        <div className="absolute inset-0 bg-[var(--custom-primary-light)]/10 z-10 flex items-start justify-end p-2 pointer-events-none rounded-xl">
          <div className="bg-[var(--custom-primary)] text-white rounded-full p-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      )}

      <audio ref={audioRef} src={item.downloadUrl} preload="metadata" />

      {/* Audio visual area */}
      <div className="relative h-36 sm:h-44 bg-gradient-to-br from-violet-50 to-indigo-50 overflow-hidden flex items-center justify-center">
        {/* Waveform bars */}
        <div className="flex items-end gap-[2px] h-16 px-6 w-full">
          {Array.from({ length: 24 }).map((_, i) => {
            const baseH = Math.sin(i * 0.4) * 30 + 50 + Math.sin(i * 1.7) * 15;
            const isActive = (i / 24) * 100 <= progress;
            return (
              <div
                key={i}
                className={`flex-1 rounded-full transition-all duration-200 ${
                  isActive ? "bg-violet-500" : "bg-violet-200"
                }`}
                style={{ height: `${isPlaying ? baseH + Math.sin(i * 0.8) * 8 : baseH * 0.6}%` }}
              />
            );
          })}
        </div>

        {/* Play button overlay */}
        <button
          onClick={togglePlay}
          className="absolute bottom-2.5 left-2.5 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-md hover:scale-110 transition-all z-10"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 text-violet-600 fill-violet-600" />
          ) : (
            <Play className="w-4 h-4 text-violet-600 fill-violet-600 ml-0.5" />
          )}
        </button>

        {/* Duration badge */}
        {duration > 0 && (
          <span className="absolute bottom-2.5 right-2.5 bg-black/70 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md backdrop-blur-sm">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        )}

        {/* Delete button on hover */}
        {!selectionMode && (
          <button
            onClick={handleDeleteClick}
            aria-label={`Delete ${item.title || "audio"}`}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all duration-200 backdrop-blur-sm z-10"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>

      <div className="p-2.5 sm:p-3 mt-auto">
        <h3 className="font-medium text-[13px] text-gray-800 line-clamp-1 mb-0.5 [overflow-wrap:anywhere]">
          {item.title}
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-gray-400">
          <span>{formatFileSize(item.fileSize)}</span>
          <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
          <span>{formatDate(item.createdAt)}</span>
        </div>
      </div>
    </div>
  );
};

export default React.memo(AudioCard);
