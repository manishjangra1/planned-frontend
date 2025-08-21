import React from "react";
import { Video as VideoIcon, Trash2 } from "lucide-react";
import { formatFileSize } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface VideoCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
}

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')} min`;
};

const VideoCard: React.FC<VideoCardProps> = ({ item, onClick, onDelete }) => {
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div
      className="md:rounded-2xl rounded-[12px] overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer h-full"
      onClick={onClick}
    >
      <div className="md:h-64 bg-gradient-to-br from-red-200 to-pink-200 flex items-center justify-center relative">
        {item?.downloadUrl ? (
          <video 
            src={item.downloadUrl} 
            loop 
            autoPlay 
            muted 
            className="w-full h-full object-cover" 
          />
        ) : (
          <VideoIcon className="w-16 h-16 text-white/80" />
        )}

        {item.metadata?.duration && (
          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
            {formatDuration(item.metadata.duration)}
          </span>
        )}
      </div>
      
      <div className="p-4 bg-white">
        <h3 className="font-semibold text-gray-800 mb-2 line-clamp-1 [overflow-wrap:anywhere]">
          {item.title}
        </h3>
        
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>{formatFileSize(item.fileSize)}</span>
          <div className="flex items-center space-x-3 bg-red-100 p-2 rounded-full">
            <Trash2
              color="red"
              onClick={handleDeleteClick}
              className="w-4 h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
