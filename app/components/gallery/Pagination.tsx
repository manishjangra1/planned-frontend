import React from "react";
import Button from "@/app/components/ui/Button";

interface PaginationProps {
  page: number;
  setPage: (page: number) => void;
  hasMore: boolean;
}

const Pagination: React.FC<PaginationProps> = ({ page, setPage, hasMore }) => {
  const handlePrevious = () => {
    setPage(Math.max(page - 1, 1));
  };

  const handleNext = () => {
    setPage(page + 1);
  };

  return (
    <div className="flex justify-between items-center mt-4 sm:mt-6 gap-4">
      <Button
        variant="outline"
        disabled={page === 1}
        onClick={handlePrevious}
        className="flex-1 sm:flex-none text-sm sm:text-base px-3 sm:px-4 py-2"
      >
        <span className="hidden sm:inline">Previous</span>
        <span className="sm:hidden">Prev</span>
      </Button>
      
      <p className="text-xs sm:text-sm text-gray-500 flex-shrink-0">Page {page}</p>
      
      <Button
        variant="outline"
        disabled={!hasMore}
        onClick={handleNext}
        className="flex-1 sm:flex-none text-sm sm:text-base px-3 sm:px-4 py-2"
      >
        <span className="hidden sm:inline">Next</span>
        <span className="sm:hidden">Next</span>
      </Button>
    </div>
  );
};

export default Pagination;