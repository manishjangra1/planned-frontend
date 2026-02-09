import React, { useState, useEffect, useRef } from "react";
import { Image, Trash2 } from "lucide-react";
import { formatFileSize, formatDate } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface ImageCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
  selectionMode?: boolean;
  isSelected?: boolean;
}

const ImageCard: React.FC<ImageCardProps> = ({ item, onClick, onDelete, selectionMode, isSelected }) => {
  const [imageError, setImageError] = useState(false);
  const errorHandledRef = useRef(false);
  const currentUrlRef = useRef<string | undefined>(item?.downloadUrl);

  // Reset error state when downloadUrl changes
  useEffect(() => {
    if (currentUrlRef.current !== item?.downloadUrl) {
      currentUrlRef.current = item?.downloadUrl;
      setImageError(false);
      errorHandledRef.current = false;
    }
  }, [item?.downloadUrl]);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    // Prevent infinite retry loop - only handle error once per URL
    if (!errorHandledRef.current) {
      errorHandledRef.current = true;
      setImageError(true);
      // Remove the onerror handler immediately to prevent further attempts
      const img = e.currentTarget;
      img.onerror = null;
      // Stop the image from loading
      img.src = '';
    }
  };

  // Don't render image if we've already had an error or if downloadUrl is invalid
  const hasValidUrl = item?.downloadUrl && typeof item.downloadUrl === 'string' && item.downloadUrl.trim() !== '';
  const shouldRenderImage = hasValidUrl && !imageError;

  return (
    <div
      className={`bg-white rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col overflow-hidden shadow-lg h-full transition duration-300 hover:scale-[1.02] cursor-pointer relative ${isSelected ? "ring-4 ring-blue-500 transform scale-[1.02]" : "hover:shadow-xl"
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

      <div className="h-32 sm:h-40 lg:h-48 bg-gradient-to-br from-blue-200 to-indigo-200 flex justify-center items-center overflow-hidden">
        {shouldRenderImage ? (
          <img
            src={item.downloadUrl}
            alt={item.title || 'Image'}
            className="w-full h-full object-cover"
            onError={handleImageError}
            onLoad={() => {
              // Reset error state on successful load
              if (imageError) {
                setImageError(false);
                errorHandledRef.current = false;
              }
            }}
            key={`img-${item.downloadUrl}`} // Key ensures React treats it as new when URL changes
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

export default React.memo(ImageCard);