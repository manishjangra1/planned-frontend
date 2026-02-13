import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  setPage: (page: number) => void;
  hasMore: boolean;
  totalItems?: number;
  itemsPerPage?: number;
}

const Pagination: React.FC<PaginationProps> = ({ page, setPage, hasMore, totalItems = 0, itemsPerPage = 20 }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const showingFrom = Math.min((page - 1) * itemsPerPage + 1, totalItems);
  const showingTo = Math.min(page * itemsPerPage, totalItems);

  if (totalItems <= itemsPerPage) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
      <p className="text-[11px] text-gray-400">
        {showingFrom}–{showingTo} of {totalItems}
      </p>
      <div className="flex items-center gap-1">
        <button
          disabled={page === 1}
          onClick={() => setPage(Math.max(page - 1, 1))}
          aria-label="Previous page"
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          let pageNum: number;
          if (totalPages <= 5) {
            pageNum = i + 1;
          } else if (page <= 3) {
            pageNum = i + 1;
          } else if (page >= totalPages - 2) {
            pageNum = totalPages - 4 + i;
          } else {
            pageNum = page - 2 + i;
          }
          return (
            <button
              key={pageNum}
              onClick={() => setPage(pageNum)}
              aria-label={`Page ${pageNum}`}
              className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                pageNum === page
                  ? "bg-[var(--custom-primary)] text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          disabled={!hasMore}
          onClick={() => setPage(page + 1)}
          aria-label="Next page"
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
