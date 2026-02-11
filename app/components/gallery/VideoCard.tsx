import React from "react";
import { Video as VideoIcon, Trash2 } from "lucide-react";
import { formatFileSize, formatDate } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface VideoCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
  selectionMode?: boolean;
  isSelected?: boolean;
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')} min`;
};

const VideoCard: React.FC<VideoCardProps> = ({ item, onClick, onDelete, selectionMode, isSelected }) => {
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div
      className={`bg-white rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col overflow-hidden shadow-lg h-full transition-all duration-300 hover:scale-[1.02] cursor-pointer relative ${isSelected ? "ring-4 ring-blue-500 transform scale-[1.02]" : "hover:shadow-xl"
        }`}
      onClick={onClick}
    >
      {/* Selection Overlay */}
      {selectionMode && isSelected && (
        <div className="absolute inset-0 bg-blue-500/20 z-10 flex items-start justify-end p-2 pointer-events-none">
          <div className="bg-blue-500 text-white rounded-full p-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
        </div>
      )}

      <div className="h-32 sm:h-40 lg:h-48 bg-gradient-to-br from-red-200 to-pink-200 flex justify-center items-center overflow-hidden relative">
        {item?.downloadUrl ? (
          <div className="relative w-full h-full">
            <video
              src={item.downloadUrl}
              preload="metadata"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
              <div className="p-3 bg-white/30 backdrop-blur-md rounded-full shadow-lg">
                <VideoIcon className="w-6 h-6 text-white fill-white" />
              </div>
            </div>
          </div>
        ) : (
          <VideoIcon className="w-12 h-12 sm:w-16 sm:h-16 text-white/80" />
        )}

        {item.metadata?.duration && (
          <span className="absolute bottom-1 right-1 sm:bottom-2 sm:right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 sm:px-2 sm:py-1 rounded">
            {formatDuration(item.metadata.duration)}
          </span>
        )}
      </div>

      <div className="p-3 sm:p-4 bg-white mt-auto">
        <h3 className="font-semibold text-sm sm:text-base lg:text-[18px] text-gray-800 mb-2 [overflow-wrap:anywhere] line-clamp-1">
          {item.title}
        </h3>

        <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
          <div className="flex flex-col">
            <span className="truncate mr-2">{formatFileSize(item.fileSize)}</span>
            <span className="text-[10px] text-gray-400">{formatDate(item.createdAt)}</span>
          </div>
          {!selectionMode && (
            <div className="flex items-center bg-red-100 p-1.5 sm:p-2 rounded-full flex-shrink-0">
              <Trash2
                color="red"
                onClick={handleDeleteClick}
                className="w-3 h-3 sm:w-4 sm:h-4 cursor-pointer"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
