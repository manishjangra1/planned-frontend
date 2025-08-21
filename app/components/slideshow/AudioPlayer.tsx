'use client';
import React, { useState } from 'react';
import { Music, Play, Pause, Volume2, VolumeX, Trash2 } from 'lucide-react'; // Assuming you're using lucide-react for icons
import PlatformBranding from '@/app/components/common/PlatformBranding';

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

const AudioPlayer = ({ item, onEdit, onDelete, isPlaying = false, className, isDetail = true, showBranding = false }: any) => {
  const [audioStates, setAudioStates] = useState({
    [item._id]: {
      isPlaying: isPlaying || false,
      isMuted: false,
      currentTime: 0,
      duration: 0,
    },
  });

  return (
    <div className="relative bg-white w-full md:rounded-2xl rounded-[12px] shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 lg:max-w-[800px] md:max-w-[90%] max-w-[85%] audioDataIn">
      {showBranding && (
        <PlatformBranding variant="overlay" showDisclaimer={false} logoSize="small" />
      )}
      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center">
            <Music className="w-8 h-8 text-purple-600 mr-3" />
            <h3 className="font-semibold text-gray-800">{item.title}</h3>
          </div>
          <span className="text-xs text-gray-500 min-w-fit">{formatFileSize(item.fileSize)}</span>
        </div>

        {/* Audio Player */}
        {item?.downloadUrl && (
          <div className="mt-4">
            <div className="flex items-center bg-gray-100 rounded-xl p-3">
              <audio
                src={item.downloadUrl}
                className="hidden"
                autoPlay={isPlaying}
                id={`audio-${item._id}`}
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
                }}
              />

              {/* Play/Pause Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const audio:any = document.getElementById(`audio-${item._id}`) ;
                  if (!audio) return;

                  const isPlaying = audioStates[item._id]?.isPlaying;
                  if (isPlaying) {
                    audio.pause();
                  } else {
                    audio.play();
                  }

                  setAudioStates((prev) => ({
                    ...prev,
                    [item._id]: {
                      ...prev[item._id] || { isMuted: false, currentTime: 0, duration: 0 },
                      isPlaying: !isPlaying,
                    },
                  }));
                }}
                className={`w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white mr-3 hover:bg-blue-600 transition-colors ${className} `}
              >
                {audioStates[item._id]?.isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>

              {/* Progress Bar */}
              <div className="flex-1 mx-2">
                <div className="w-full bg-gray-300 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-500 h-full"
                    style={{
                      width: `${audioStates[item._id]?.duration
                        ? (audioStates[item._id]?.currentTime / audioStates[item._id]?.duration) * 100
                        : 0
                        }%`,
                    }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>{formatTime(audioStates[item._id]?.currentTime)}</span>
                  <span>{formatTime(audioStates[item._id]?.duration || 0)}</span>
                </div>
              </div>

              {/* Mute Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  const audio:any = document.getElementById(`audio-${item._id}`);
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
                className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
              >
                {audioStates[item._id]?.isMuted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        )}

        {isDetail &&
          (
            <div className="flex items-center justify-between mt-4">
              <button
                className="text-blue-600 font-medium text-sm hover:text-blue-700 flex items-center"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(item);
                }}
              >
                Edit Details
              </button>
              <div className="flex items-center w-fit space-x-3 bg-red-100 p-2 rounded-full">
                <Trash2
                  color="red"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item._id);
                  }}
                  className="w-4 h-4 cursor-pointer"
                />
              </div>
            </div>
          )}

      </div>
    </div>
  );
};

export default AudioPlayer;