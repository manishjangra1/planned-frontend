import React, { useState } from "react";
import { Search, Filter } from "lucide-react";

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
          <button
            onClick={() => triggerFilterChange()}
            className="p-2 text-gray-600 hover:bg-blue-50/40 rounded-lg flex-shrink-0"
            title="Apply filters"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchAndFilter;
