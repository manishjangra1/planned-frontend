import React, { useState, useRef, useEffect } from "react";
import ImageCard from "./ImageCard";
import VideoCard from "./VideoCard";
import TextCard from "./TextCard";
import AudioPlayer from "@/app/components/slideshow/AudioPlayer";
import { MediaItem } from "@/app/types/media.types";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import { X, Play, Pause, Volume2, VolumeX, SkipBack, SkipForward } from "lucide-react";

// Utility to format time
const formatTime = (seconds: number): string => {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Audio Preview Player Component with luxury vinyl aesthetic
const AudioPreviewPlayer: React.FC<{ item: MediaItem; onClose: () => void }> = ({
  item,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoaded(true);
    };
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const time = parseFloat(e.target.value);
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const vol = parseFloat(e.target.value);
    audio.volume = vol;
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.volume = volume || 0.7;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full max-w-lg mx-4 relative">
      {/* Hidden audio element */}
      <audio ref={audioRef} src={item.downloadUrl} preload="metadata" />

      {/* Main container with glassmorphism */}
      <div className="relative overflow-hidden rounded-3xl">
        {/* Gradient background with animated grain */}
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }} />

        {/* Subtle radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 p-8 sm:p-10">
          {/* Waveform visualization */}
          <div className="flex items-end justify-center gap-[3px] h-24 mb-8">
            {Array.from({ length: 40 }).map((_, i) => {
              const baseHeight = Math.sin(i * 0.3) * 30 + 40 + Math.random() * 20;
              const activeHeight = isPlaying ? baseHeight + Math.sin(Date.now() * 0.01 + i) * 10 : baseHeight * 0.6;
              const isActive = (i / 40) * 100 <= progress;
              return (
                <div
                  key={i}
                  className={`w-1.5 rounded-full transition-all duration-150 ${isActive
                      ? "bg-gradient-to-t from-violet-400 to-fuchsia-400"
                      : "bg-white/20"
                    }`}
                  style={{
                    height: `${activeHeight}%`,
                    opacity: isActive ? 1 : 0.5,
                  }}
                />
              );
            })}
          </div>

          {/* Title and metadata */}
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-light text-white mb-2 tracking-wide truncate px-4">
              {item.title || "Audio Recording"}
            </h2>
            {item.description && (
              <p className="text-sm text-violet-300/70 font-light max-w-sm mx-auto line-clamp-2">
                {item.description}
              </p>
            )}
          </div>

          {/* Progress bar */}
          <div className="mb-6">
            <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden group cursor-pointer">
              <div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-violet-400 to-fuchsia-400 rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {/* Hover indicator */}
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg shadow-violet-500/50 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-violet-300/60 font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mb-6">
            {/* Skip back */}
            <button
              onClick={() => skip(-10)}
              className="p-2 text-white/60 hover:text-white transition-colors"
              aria-label="Skip back 10 seconds"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            {/* Play/Pause button */}
            <button
              onClick={togglePlay}
              disabled={!isLoaded && !item.downloadUrl}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-7 h-7 fill-white" />
              ) : (
                <Play className="w-7 h-7 fill-white ml-1" />
              )}
            </button>

            {/* Skip forward */}
            <button
              onClick={() => skip(10)}
              className="p-2 text-white/60 hover:text-white transition-colors"
              aria-label="Skip forward 10 seconds"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          {/* Volume control */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={toggleMute}
              className="p-1.5 text-white/60 hover:text-white transition-colors"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <div className="relative w-24 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-white/40 rounded-full"
                style={{ width: `${isMuted ? 0 : volume * 100}%` }}
              />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Decorative vinyl record element */}
      <div className="absolute -bottom-20 -right-20 w-40 h-40 opacity-10 pointer-events-none">
        <div className="w-full h-full rounded-full border-8 border-white/20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10" />
      </div>
    </div>
  );
};

interface MediaGalleryProps {
  allMedia: MediaItem[];
  activeTab: string;
  setSelectedMediaId: (id: string) => void;
  setOpenDeleteDialog: any;
  page: number;
  itemsPerPage?: number;
  selectionMode?: boolean;
  selectedIds?: string[];
  onToggleSelection?: (item: MediaItem) => void;
}

const MediaGallery: React.FC<MediaGalleryProps> = ({
  allMedia,
  activeTab,
  setSelectedMediaId,
  setOpenDeleteDialog,
  page,
  itemsPerPage = 4,
  selectionMode = false,
  selectedIds = [],
  onToggleSelection,
}) => {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [playingMediaId, setPlayingMediaId] = useState<string | null>(null);

  const handleItemClick = (item: MediaItem) => {
    if (selectionMode && onToggleSelection) {
      onToggleSelection(item);
      return;
    }
    setPlayingMediaId("preview");
    setSelectedItem(item);
    setOpenDialog(true);
  };

  const handleDeleteClick = (id: string) => {
    setSelectedMediaId(id);
    setOpenDeleteDialog(true);
  };

  const filteredMedia = activeTab === ""
    ? allMedia
    : allMedia.filter((item) => item?.fileType === activeTab);

  // Paginate: show only 4 items per page (1 row of 4 cards)
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMedia = filteredMedia.slice(startIndex, endIndex);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {paginatedMedia.map((item) => (
          <div key={item._id} className="group relative">
            {(activeTab === "image" || (activeTab === "" && item.fileType === "image")) && (
              <ImageCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(item._id)}
              />
            )}

            {(activeTab === "video" || (activeTab === "" && item.fileType === "video")) && (
              <VideoCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                selectionMode={selectionMode}
                isSelected={selectedIds.includes(item._id)}
              />
            )}

            {(activeTab === "text" || (activeTab === "" && item.fileType === "text")) && (
              <TextCard
                item={item}
                onClick={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
              />
            )}

            {(activeTab === "audio" || (activeTab === "" && item.fileType === "audio")) && (
              <AudioPlayer
                item={item}
                onEdit={() => handleItemClick(item)}
                onDelete={() => handleDeleteClick(item._id)}
                currentPlayingId={playingMediaId}
                onPlay={(id: string) => setPlayingMediaId(id)}
              />
            )}
          </div>
        ))}
      </div>

      {/* Dialog for Media Preview */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="lg"
        fullWidth
        fullScreen={false}
        PaperProps={{
          style: {
            backgroundColor: "#111827",
            borderRadius: "1rem",
            overflow: "hidden",
            padding: 0,
            margin: "1rem",
            maxHeight: "calc(100vh - 2rem)",
          },
        }}
      >
        <DialogContent className="relative !p-0 min-h-[50vh] sm:min-h-[60vh] h-[80vh] sm:h-[90vh] flex items-center justify-center">
          <IconButton
            aria-label="close"
            onClick={() => setOpenDialog(false)}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: "white",
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(4px)",
              zIndex: 1,
              '&:hover': {
                backgroundColor: "rgba(255, 255, 255, 0.2)",
              },
            }}
          >
            <X />
          </IconButton>

          {selectedItem && (
            <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
              {selectedItem.fileType === "image" && selectedItem.downloadUrl && (
                <img
                  src={selectedItem.downloadUrl}
                  alt={selectedItem.title || "Selected Image"}
                  className="max-w-full max-h-[75vh] sm:max-h-[85vh] object-contain rounded-lg sm:rounded-xl shadow-2xl border border-white/10"
                  onError={(e) => {
                    // Prevent infinite retry loop
                    const img = e.currentTarget;
                    img.onerror = null;
                    img.style.display = 'none';
                  }}
                />
              )}

              {selectedItem.fileType === "video" && (
                <video
                  controls
                  autoPlay
                  src={selectedItem.downloadUrl}
                  className="max-w-full max-h-[75vh] sm:max-h-[85vh] object-contain rounded-lg sm:rounded-xl shadow-2xl border border-white/10"
                >
                  Your browser does not support the video tag.
                </video>
              )}

              {selectedItem.fileType === "audio" && (
                <AudioPreviewPlayer
                  item={selectedItem}
                  onClose={() => setOpenDialog(false)}
                />
              )}

              {selectedItem.fileType === "text" && (
                <div className="bg-white p-4 sm:p-6 rounded-lg sm:rounded-xl shadow-xl max-w-3xl w-full max-h-[75vh] sm:max-h-[85vh] overflow-y-auto mx-4">
                  <h3 className="text-xl sm:text-2xl font-bold mb-4">{selectedItem.title || "Text Content"}</h3>
                  <p className="text-gray-800 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                    {selectedItem.textContent || "No content available."}
                  </p>
                  {selectedItem.description && (
                    <p className="mt-4 text-sm text-gray-600">{selectedItem.description}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MediaGallery;
