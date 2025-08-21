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
    <div className="flex justify-between items-center mt-6">
      <Button
        variant="outline"
        disabled={page === 1}
        onClick={handlePrevious}
      >
        Previous
      </Button>
      
      <p className="text-sm text-gray-500">Page {page}</p>
      
      <Button
        variant="outline"
        disabled={!hasMore}
        onClick={handleNext}
      >
        Next
      </Button>
    </div>
  );
};

export default Pagination;