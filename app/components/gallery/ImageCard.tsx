import React from "react";
import { Image, Trash2 } from "lucide-react";
import { formatFileSize } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface ImageCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
}

const ImageCard: React.FC<ImageCardProps> = ({ item, onClick, onDelete }) => {
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div
      className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col overflow-hidden shadow-lg h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
      onClick={onClick}
    >
      <div className="h-32 sm:h-40 lg:h-48 bg-gradient-to-br from-blue-200 to-indigo-200 flex justify-center items-center overflow-hidden">
        {item?.downloadUrl ? (
          <img
            src={item.downloadUrl}
            alt={item.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/placeholder-image.png"; // or hide it
              (e.target as HTMLImageElement).onerror = null;
            }}
          />
        ) : (
          <Image className="w-12 h-12 sm:w-16 sm:h-16 text-white/80" />
        )}
      </div>

      <div className="p-3 sm:p-4 bg-white mt-auto">
        <h3 className="font-semibold text-sm sm:text-base lg:text-[18px] text-gray-800 mb-2 [overflow-wrap:anywhere] line-clamp-1">
          {item.title}
        </h3>

        <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500">
          <span className="truncate flex-1 mr-2">{formatFileSize(item.fileSize)}</span>
          <div className="flex items-center bg-red-100 p-1.5 sm:p-2 rounded-full flex-shrink-0">
            <Trash2
              color="red"
              onClick={handleDeleteClick}
              className="w-3 h-3 sm:w-4 sm:h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCard;