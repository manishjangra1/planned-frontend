import React, { useState, useRef, useEffect } from "react";
import { Search, Filter, X } from "lucide-react";

interface Props {
  onFilterChange: (params: {
    searchTerm: string;
    startDate: string;
    endDate: string;
  }) => void;
}

const SearchAndFilter: React.FC<Props> = ({ onFilterChange }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  // Close filter menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setShowFilterMenu(false);
      }
    };

    if (showFilterMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showFilterMenu]);

  const triggerFilterChange = (updated?: Partial<{
    searchTerm: string;
    startDate: string;
    endDate: string;
  }>) => {
    onFilterChange({
      searchTerm: updated?.searchTerm ?? searchTerm,
      startDate: updated?.startDate ?? startDate,
      endDate: updated?.endDate ?? endDate,
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    triggerFilterChange({ searchTerm: term });
  };

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    triggerFilterChange({ startDate: newStart });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newEnd = e.target.value;
    setEndDate(newEnd);
    triggerFilterChange({ endDate: newEnd });
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStartDate("");
    setEndDate("");
    onFilterChange({
      searchTerm: "",
      startDate: "",
      endDate: "",
    });
    setShowFilterMenu(false);
  };

  const hasActiveFilters = searchTerm || startDate || endDate;

  return (
    <div className="w-full sm:w-auto">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 sm:flex-none">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search media..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full sm:w-64 pl-10 pr-4 py-2 bg-blue-50/40/50 border border-blue-200 rounded-lg text-sm"
          />
        </div>
        <div className="flex gap-2 sm:gap-3">
          <input
            type="date"
            value={startDate}
            onChange={handleStartDateChange}
            className="flex-1 sm:flex-none px-2 py-2 border border-blue-200 rounded-md text-sm min-w-0"
            title="Start date"
          />
          <input
            type="date"
            value={endDate}
            onChange={handleEndDateChange}
            className="flex-1 sm:flex-none px-2 py-2 border border-blue-200 rounded-md text-sm min-w-0"
            title="End date"
          />
          <div className="relative" ref={filterMenuRef}>
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className={`p-2 rounded-lg flex-shrink-0 transition-all ${
                hasActiveFilters
                  ? "text-blue-600 bg-blue-50 hover:bg-blue-100"
                  : "text-gray-600 hover:bg-blue-50/40"
              }`}
              title="Filter options"
            >
              <Filter className="w-4 h-4" />
            </button>

            {/* Filter Dropdown Menu */}
            {showFilterMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-2">
                <div className="px-4 py-2 border-b border-gray-200">
                  <h3 className="text-sm font-semibold text-gray-800">Filter Options</h3>
                </div>
                <div className="px-4 py-2">
                  <button
                    onClick={handleClearFilters}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <span>Clear all filters</span>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {hasActiveFilters && (
                  <div className="px-4 py-2 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Active filters:</p>
                    <div className="space-y-1">
                      {searchTerm && (
                        <div className="text-xs text-gray-600">
                          <span className="font-medium">Search:</span> {searchTerm}
                        </div>
                      )}
                      {startDate && (
                        <div className="text-xs text-gray-600">
                          <span className="font-medium">From:</span> {new Date(startDate).toLocaleDateString()}
                        </div>
                      )}
                      {endDate && (
                        <div className="text-xs text-gray-600">
                          <span className="font-medium">To:</span> {new Date(endDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchAndFilter;
