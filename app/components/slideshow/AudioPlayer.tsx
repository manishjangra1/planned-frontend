'use client';
import React, { useState } from 'react';
import { FileMusic, Play, Pause, Volume2, VolumeX, Trash2 } from 'lucide-react'; // Assuming you're using lucide-react for icons
import PlatformBranding from '@/app/components/common/PlatformBranding';
import { formatDate } from '@/app/utils/helpers';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

// Utility function to format time
function formatTime(time: any) {
  // Handle NaN, Infinity, or undefined by returning '0'
  if (time == null || isNaN(time) || !isFinite(time)) {
    return '0:00';
  }
  // Convert time (in seconds) to mm:ss format
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

const formatFileSize = (bytes: any) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const AudioPlayer = ({ item, onEdit, onDelete, isPlaying = false, className, isDetail = true, showBranding = false, currentPlayingId, onPlay, onEnded }: any) => {
  const [localIsPlaying, setLocalIsPlaying] = useState(isPlaying || false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(item._id);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item);
  };

  // Reset state when item changes
  React.useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setLocalIsPlaying(false);
    setIsMuted(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.muted = false;
      // We also need to pause the audio element if it was playing, 
      // though setLocalIsPlaying(false) handles the UI state, 
      // the audio element might keep playing if we don't pause it here 
      // or if the src change behaves differently.
      // Usually src change stops playback, but better be safe.
      // Actually, if src changes, audio stops automatically. 
      // But if we reuse component, src prop updates.
    }
  }, [item._id]);

  // Stop playback if another audio starts playing
  React.useEffect(() => {
    if (currentPlayingId && currentPlayingId !== item._id) {
      if (audioRef.current) {
        audioRef.current.pause();
        setLocalIsPlaying(false);
      }
    }
  }, [currentPlayingId, item._id]);

  // Sync with isPlaying prop
  React.useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        if (audioRef.current.paused) {
          audioRef.current.play().catch(error => {
            console.error("Autoplay failed:", error);
            // Ensure we don't show playing state if play failed
            setLocalIsPlaying(false);
          });
        }
      } else {
        if (!audioRef.current.paused) {
          audioRef.current.pause();
        }
      }
    }
  }, [isPlaying]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
    } else {
      if (onPlay) {
        onPlay(item._id);
      }
      audio.play().catch(console.error);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    const newMuted = !isMuted;
    audio.muted = newMuted;
    setIsMuted(newMuted);
  };

  return (
    <div
      className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col overflow-hidden shadow-lg h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
      onClick={isDetail ? handleEditClick : undefined}
    >
      {showBranding && (
        <PlatformBranding variant="overlay" showDisclaimer={false} logoSize="small" />
      )}

      {/* Audio Player Preview Area - Matching Image/Video card height */}
      <div className="h-32 sm:h-40 lg:h-48 bg-gradient-to-br from-purple-200 to-indigo-200 flex items-end justify-center p-4 relative">
        {item?.downloadUrl && (
          <>
            {/* Center Music Icon */}
            <div className="absolute inset-0 flex items-center justify-center mb-10">
              <div className="p-3 bg-white/30 backdrop-blur-md rounded-full shadow-lg">
                <FileMusic className="w-9 h-9 text-white " />
              </div>
            </div>

            <div className="w-full z-10">
              <audio
                ref={audioRef}
                src={getAccessibleImageUrl(item.downloadUrl) || ''}
                className="hidden"
                autoPlay={isPlaying}
                onPlay={() => setLocalIsPlaying(true)}
                onPause={() => setLocalIsPlaying(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                onEnded={() => {
                  setLocalIsPlaying(false);
                  if (onEnded) onEnded();
                }}
              />

              <div className="flex items-center gap-2 sm:gap-3">
                {/* Play/Pause Button */}
                <button
                  onClick={togglePlay}
                  className={`w-8 h-8 sm:w-10 sm:h-10 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors flex-shrink-0 ${className}`}
                >
                  {localIsPlaying ? (
                    <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5" />
                  )}
                </button>

                {/* Progress Bar */}
                <div className="flex-1 min-w-0">
                  <div className="w-full bg-white/50 h-1.5 sm:h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-600 h-full transition-all"
                      style={{
                        width: `${duration ? (currentTime / duration) * 100 : 0}%`,
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] sm:text-xs text-purple-800 mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Mute Button */}
                <button
                  onClick={toggleMute}
                  className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center text-purple-800 hover:bg-white/30 rounded-full transition-colors flex-shrink-0"
                >
                  {isMuted ? (
                    <VolumeX className="w-3 h-3 sm:w-4 sm:h-4" />
                  ) : (
                    <Volume2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
        {!item?.downloadUrl && (
          <div className="flex-1 flex items-center justify-center p-4">
            <FileMusic className="w-12 h-12 sm:w-16 sm:h-16 text-white/80" />
          </div>
        )}
      </div>

      {/* Bottom Section - Matching Image/Video card structure */}
      <div className="p-3 sm:p-4 bg-white mt-auto">
        <h3 className="font-semibold text-sm sm:text-base lg:text-[18px] text-gray-800 mb-2 [overflow-wrap:anywhere] line-clamp-1">
          {item.title}
        </h3>

        <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
          <div className="flex flex-col">
            <span className="truncate mr-2">{formatFileSize(item.fileSize)}</span>
            <span className="text-[10px] text-gray-400">{formatDate(item.createdAt)}</span>
          </div>
          {/* <div className="flex items-center bg-red-100 p-1.5 sm:p-2 rounded-full flex-shrink-0">
            <Trash2
              color="red"
              onClick={handleDeleteClick}
              className="w-3 h-3 sm:w-4 sm:h-4 cursor-pointer"
            />
          </div> */}
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;