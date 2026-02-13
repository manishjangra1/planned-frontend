import React, { useState, useRef, useEffect } from "react";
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
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(event.target as Node)) {
        setShowFilterMenu(false);
      }
    };
    if (showFilterMenu) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showFilterMenu]);

  const triggerFilterChange = (updated?: Partial<{ searchTerm: string; startDate: string; endDate: string }>) => {
    onFilterChange({
      searchTerm: updated?.searchTerm ?? searchTerm,
      startDate: updated?.startDate ?? startDate,
      endDate: updated?.endDate ?? endDate,
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      triggerFilterChange({ searchTerm: term });
    }, 300);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStartDate("");
    setEndDate("");
    onFilterChange({ searchTerm: "", startDate: "", endDate: "" });
    setShowFilterMenu(false);
  };

  const hasActiveFilters = searchTerm || startDate || endDate;
  const activeFilterCount = [searchTerm, startDate, endDate].filter(Boolean).length;

  return (
    <div className="flex items-center gap-1.5">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={handleSearchChange}
          aria-label="Search media"
          className="w-40 sm:w-48 pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[var(--custom-primary-light)]/30 focus:border-[var(--custom-primary-light)] transition-all placeholder:text-gray-400"
        />
      </div>

      <div className="relative" ref={filterMenuRef}>
        <button
          onClick={() => setShowFilterMenu(!showFilterMenu)}
          className={`relative p-1.5 rounded-lg transition-all ${
            hasActiveFilters
              ? "text-[var(--custom-primary)] bg-[var(--custom-primary-light)]/10"
              : "text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          }`}
          title="Filter options"
          aria-label="Filter options"
        >
          <Filter className="w-3.5 h-3.5" />
          {activeFilterCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-[var(--custom-primary)] text-white text-[8px] font-bold rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>

        {showFilterMenu && (
          <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
            <div className="px-3 py-2.5 border-b border-gray-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-800">Filters</span>
              {hasActiveFilters && (
                <button onClick={handleClearFilters} className="text-[10px] text-red-500 hover:underline">
                  Clear all
                </button>
              )}
            </div>
            <div className="p-3 space-y-3">
              <div>
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider mb-1 block">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); triggerFilterChange({ startDate: e.target.value }); }}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[var(--custom-primary-light)]/30"
                  aria-label="Filter by start date"
                />
              </div>
              <div>
                <label className="text-[10px] font-medium text-gray-500 uppercase tracking-wider mb-1 block">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); triggerFilterChange({ endDate: e.target.value }); }}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-[var(--custom-primary-light)]/30"
                  aria-label="Filter by end date"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchAndFilter;
