'use client';
import React, { useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Trash2 } from 'lucide-react';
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

interface AudioPlayerProps {
  item: {
    _id: string;
    downloadUrl?: string;
    title?: string;
    fileType?: string;
    fileSize?: number;
    createdAt?: string;
  };
  onEdit?: (item: any) => void;
  onDelete?: (id: string) => void;
  isPlaying?: boolean;
  className?: string;
  isDetail?: boolean;
  showBranding?: boolean;
  currentPlayingId?: string | null;
  onPlay?: (id: string) => void;
  onEnded?: () => void;
}

const AudioPlayer = ({ item, onEdit, onDelete, isPlaying = false, className, isDetail = true, showBranding = false, currentPlayingId, onPlay, onEnded }: AudioPlayerProps) => {
  const audioRef = React.useRef<HTMLAudioElement>(null);
  const [audioStates, setAudioStates] = useState({
    [item._id]: {
      isPlaying: isPlaying || false,
      isMuted: false,
      currentTime: 0,
      duration: 0,
    },
  });

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(item._id);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item);
  };

  // Stop playback if another audio starts playing
  React.useEffect(() => {
    if (currentPlayingId && currentPlayingId !== item._id) {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        setAudioStates((prev) => ({
          ...prev,
          [item._id]: {
            ...prev[item._id],
            isPlaying: false,
          },
        }));
      }
    }
  }, [currentPlayingId, item._id]);

  // Sync internal state when isPlaying prop changes
  React.useEffect(() => {
    setAudioStates((prev) => ({
      ...prev,
      [item._id]: {
        ...prev[item._id],
        isPlaying: isPlaying || false,
      },
    }));
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, item._id]);

  // Cleanup: pause audio on unmount
  React.useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  return (
    <div
      className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col overflow-hidden shadow-lg h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
      onClick={isDetail ? handleEditClick : undefined}
    >
      {showBranding && (
        <PlatformBranding variant="overlay" showDisclaimer={false} logoSize="small" />
      )}

      {/* Audio Player Preview Area - Matching Image/Video card height */}
      <div className="h-32 sm:h-40 lg:h-48 bg-gradient-to-br from-purple-200 to-indigo-200 flex flex-col items-center justify-between p-4 relative">
        {/* Audio Waveform Animation */}
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-end justify-center gap-1 h-16 sm:h-20">
            {[40, 70, 100, 60, 85, 45, 75].map((height, index) => (
              <span
                key={index}
                className={`w-2 sm:w-2.5 bg-purple-600 rounded-full transition-all duration-300 ${
                  audioStates[item._id]?.isPlaying ? 'animate-pulse' : ''
                }`}
                style={{
                  height: `${height}%`,
                  animationDelay: `${index * 100}ms`,
                }}
              />
            ))}
          </div>
        </div>

        {item?.downloadUrl && (
          <div className="w-full">
            <audio
              ref={audioRef}
              src={getAccessibleImageUrl(item.downloadUrl) || ''}
              className="hidden"
              autoPlay={isPlaying}
              onTimeUpdate={(e) => {
                const audio = e.currentTarget;
                setAudioStates((prev) => ({
                  ...prev,
                  [item._id]: {
                    ...prev[item._id],
                    currentTime: audio.currentTime,
                  },
                }));
              }}
              onLoadedMetadata={(e) => {
                const audio = e.currentTarget;
                setAudioStates((prev) => ({
                  ...prev,
                  [item._id]: {
                    ...prev[item._id],
                    duration: audio.duration,
                  },
                }));
              }}
              onEnded={() => {
                setAudioStates((prev) => ({
                  ...prev,
                  [item._id]: {
                    ...prev[item._id],
                    isPlaying: false,
                  },
                }));
                // Call parent onEnded callback (e.g., to advance to next slide)
                if (onEnded) onEnded();
              }}
            />

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Play/Pause Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const audio = audioRef.current;
                  if (!audio) return;

                  const isPlaying = audioStates[item._id]?.isPlaying;
                  if (isPlaying) {
                    audio.pause();
                    setAudioStates((prev) => ({
                      ...prev,
                      [item._id]: {
                        ...prev[item._id] || { isMuted: false, currentTime: 0, duration: 0 },
                        isPlaying: false,
                      },
                    }));
                  } else {
                    if (onPlay) {
                      onPlay(item._id);
                    }
                    audio.play()
                      .then(() => {
                        setAudioStates((prev) => ({
                          ...prev,
                          [item._id]: {
                            ...prev[item._id] || { isMuted: false, currentTime: 0, duration: 0 },
                            isPlaying: true,
                          },
                        }));
                      })
                      .catch((error: Error) => {
                        console.error('Audio playback failed:', error.message);
                        // Reset state on error
                        setAudioStates((prev) => ({
                          ...prev,
                          [item._id]: {
                            ...prev[item._id] || { isMuted: false, currentTime: 0, duration: 0 },
                            isPlaying: false,
                          },
                        }));
                      });
                  }
                }}
                className={`w-8 h-8 sm:w-10 sm:h-10 bg-purple-600 rounded-full flex items-center justify-center text-white hover:bg-purple-700 transition-colors flex-shrink-0 ${className}`}
                aria-label={audioStates[item._id]?.isPlaying ? "Pause audio" : "Play audio"}
              >
                {audioStates[item._id]?.isPlaying ? (
                  <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5" />
                )}
              </button>

              {/* Progress Bar */}
              <div className="flex-1 min-w-0">
                <input
                  type="range"
                  min={0}
                  max={audioStates[item._id]?.duration || 0}
                  value={audioStates[item._id]?.currentTime || 0}
                  onChange={(e) => {
                    const audio = audioRef.current;
                    if (audio) {
                      audio.currentTime = Number(e.target.value);
                      setAudioStates((prev) => ({
                        ...prev,
                        [item._id]: {
                          ...prev[item._id],
                          currentTime: Number(e.target.value),
                        },
                      }));
                    }
                  }}
                  className="w-full h-1.5 sm:h-2 rounded-full appearance-none cursor-pointer accent-purple-600 bg-white/50"
                  aria-label="Audio progress"
                  aria-valuetext={`${formatTime(audioStates[item._id]?.currentTime)} of ${formatTime(audioStates[item._id]?.duration || 0)}`}
                />
                <div className="flex justify-between text-[10px] sm:text-xs text-purple-800 mt-1">
                  <span>{formatTime(audioStates[item._id]?.currentTime)}</span>
                  <span>{formatTime(audioStates[item._id]?.duration || 0)}</span>
                </div>
              </div>

              {/* Mute Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const audio = audioRef.current;
                  if (!audio) return;

                  const isMuted = !audioStates[item._id]?.isMuted;
                  audio.muted = isMuted;

                  setAudioStates((prev) => ({
                    ...prev,
                    [item._id]: {
                      ...prev[item._id] || { isPlaying: false, currentTime: 0, duration: 0 },
                      isMuted,
                    },
                  }));
                }}
                className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center text-purple-800 hover:bg-white/30 rounded-full transition-colors flex-shrink-0"
                aria-label={audioStates[item._id]?.isMuted ? "Unmute audio" : "Mute audio"}
              >
                {audioStates[item._id]?.isMuted ? (
                  <VolumeX className="w-3 h-3 sm:w-4 sm:h-4" />
                ) : (
                  <Volume2 className="w-3 h-3 sm:w-4 sm:h-4" />
                )}
              </button>
            </div>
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
          <button
            className="flex items-center bg-red-100 p-1.5 sm:p-2 rounded-full flex-shrink-0"
            onClick={handleDeleteClick}
            aria-label="Delete audio"
          >
            <Trash2
              color="red"
              className="w-3 h-3 sm:w-4 sm:h-4 cursor-pointer"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;