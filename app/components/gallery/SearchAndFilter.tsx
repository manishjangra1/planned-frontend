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
    <div className="flex flex-wrap gap-3 items-center">
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="pl-10 pr-4 py-2 bg-blue-50/40/50 border border-blue-200 rounded-lg"
        />
      </div>
      <input
        type="date"
        value={startDate}
        onChange={handleStartDateChange}
        className="px-2 py-3 border border-blue-200 rounded-md text-sm"
      />
      <input
        type="date"
        value={endDate}
        onChange={handleEndDateChange}
        className="px-2 py-3 border border-blue-200 rounded-md text-sm"
      />
      <button
        onClick={() => triggerFilterChange()}
        className="p-2 text-gray-600 hover:bg-blue-50/40 rounded-lg"
      >
        <Filter className="w-4 h-4" />
      </button>
    </div>
  );
};

export default SearchAndFilter;
