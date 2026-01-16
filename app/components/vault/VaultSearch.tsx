"use client";

import { motion } from "framer-motion";
import { Search, Filter } from "lucide-react";

interface VaultSearchProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function VaultSearch({ searchQuery, onSearchChange }: VaultSearchProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="mb-6 sm:mb-8"
    >
      <div className="bg-white rounded-xl sm:rounded-2xl p-4 shadow-md border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center">
          <div className="flex-1 relative w-full">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search Documents..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-white border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-transparent transition-all text-sm sm:text-base"
            />
          </div>
          <button className="flex flex-col items-center justify-center gap-1 px-4 py-2.5 sm:px-2 sm:py-3 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors whitespace-nowrap">
            <Filter className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
            <span className="text-xs sm:text-sm font-medium text-gray-500">Filter</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
