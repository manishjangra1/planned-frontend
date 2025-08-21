import React, { useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { MediaItem } from "@/app/types/media.types";

interface TextCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
}

const TextCard: React.FC<TextCardProps> = ({ item, onClick, onDelete }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick();
  };

  const shouldShowReadMore = item.textContent && item.textContent.length > 150;

  return (
    <div className="bg-white md:rounded-2xl rounded-[12px] shadow-lg hover:shadow-xl h-full transition-all duration-300 hover:scale-[1.02] cursor-pointer border border-gray-100">
      <div className="p-6 h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <FileText className="w-8 h-8 text-blue-500" />
          <span className="text-xs text-gray-500">
            {new Date(item.createdAt).toLocaleDateString()}
          </span>
        </div>
        
        <h3 className="font-bold text-gray-800 text-lg mb-2">
          {item.title}
        </h3>

        <div className="mb-4">
          <p className={`text-gray-600 text-sm ${!isExpanded ? 'line-clamp-3' : ''}`}>
            {item.textContent}
          </p>
          
          {shouldShowReadMore && (
            <button
              onClick={handleToggleExpand}
              className="text-blue-600 font-medium text-sm hover:text-blue-700 mt-2"
            >
              {isExpanded ? 'Read Less' : 'Read More →'}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <button
            className="text-blue-600 font-medium text-sm hover:text-blue-700"
            onClick={handleEditClick}
          >
            Edit Details
          </button>
          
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

export default TextCard;