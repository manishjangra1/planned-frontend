import React, { useState } from "react";
import { FileText, Trash2 } from "lucide-react";
import { formatDate } from "@/app/utils/helpers";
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
    <div className="bg-white rounded-lg sm:rounded-xl lg:rounded-2xl shadow-lg hover:shadow-xl h-full transition duration-300 hover:scale-[1.02] cursor-pointer border border-gray-100">
      <div className="p-4 sm:p-6 h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
          <span className="text-xs text-gray-500">
            {formatDate(item.createdAt)}
          </span>
        </div>

        <h3 className="font-bold text-gray-800 text-base sm:text-lg mb-2">
          {item.title}
        </h3>

        <div className="mb-4 flex-1">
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

        <div className="flex items-center justify-between mt-auto">
          <button
            className="text-blue-600 font-medium text-xs sm:text-sm hover:text-blue-700"
            onClick={handleEditClick}
          >
            Edit Details
          </button>

          <div className="flex items-center bg-red-100 p-1.5 sm:p-2 rounded-full">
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

export default React.memo(TextCard);