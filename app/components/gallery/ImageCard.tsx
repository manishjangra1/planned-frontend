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
      className="bg-white md:rounded-2xl flex flex-col rounded-[12px] overflow-hidden shadow-lg h-full hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
      onClick={onClick}
    >
      <div className="h-48 bg-gradient-to-br from-blue-200 to-indigo-200 flex justify-center items-center overflow-hidden">
        {item?.downloadUrl ? (
          <img 
            src={item.downloadUrl} 
            alt={item.title} 
            className="w-full h-full object-cover" 
          />
        ) : (
          <Image className="w-16 h-16 text-white/80" />
        )}
      </div>
      
      <div className="p-4 bg-white mt-auto">
        <h3 className="font-semibold text-[18px] text-gray-800 mb-2 [overflow-wrap:anywhere] line-clamp-1">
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

export default ImageCard;