import React, { useState, useCallback } from "react";
import { FileText, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { formatDate } from "@/app/utils/helpers";
import { MediaItem } from "@/app/types/media.types";

interface TextCardProps {
  item: MediaItem;
  onClick: () => void;
  onDelete: () => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  index?: number;
}

const TextCard: React.FC<TextCardProps> = ({ item, onClick, onDelete, selectionMode, isSelected, index = 0 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleDeleteClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  }, [onDelete]);

  const handleToggleExpand = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded((v) => !v);
  }, []);

  const shouldShowReadMore = item.textContent && item.textContent.length > 120;

  return (
    <div
      className={`group bg-white rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer h-full flex flex-col relative ${
        isSelected
          ? "ring-2 ring-[var(--custom-primary-light)] border-[var(--custom-primary-light)]/30 scale-[0.98]"
          : "border-gray-100 hover:border-gray-200 hover:shadow-lg"
      }`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } }}
      role="button"
      tabIndex={0}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {selectionMode && isSelected && (
        <div className="absolute inset-0 bg-[var(--custom-primary-light)]/10 z-10 flex items-start justify-end p-2 pointer-events-none rounded-xl">
          <div className="bg-[var(--custom-primary)] text-white rounded-full p-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>
      )}

      {/* Colored accent bar */}
      <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-400" />

      {/* Delete button on hover */}
      {!selectionMode && (
        <button
          onClick={handleDeleteClick}
          aria-label={`Delete ${item.title || "text"}`}
          className="absolute top-3 right-2 p-1.5 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all duration-200 backdrop-blur-sm z-10"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}

      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-2">
          <div className="p-1.5 rounded-lg bg-amber-50">
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <span className="text-[10px] text-gray-400">{formatDate(item.createdAt)}</span>
        </div>

        <h3 className="font-medium text-[13px] text-gray-800 mb-1.5 line-clamp-1">
          {item.title}
        </h3>

        <div className="flex-1">
          <p className={`text-gray-500 text-xs leading-relaxed ${!isExpanded ? "line-clamp-3" : ""}`}>
            {item.textContent}
          </p>
          {shouldShowReadMore && (
            <button
              onClick={handleToggleExpand}
              className="flex items-center gap-0.5 text-[var(--custom-primary-light)] text-[11px] font-medium mt-1 hover:underline"
            >
              {isExpanded ? (
                <>Less <ChevronUp className="w-3 h-3" /></>
              ) : (
                <>More <ChevronDown className="w-3 h-3" /></>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(TextCard);
