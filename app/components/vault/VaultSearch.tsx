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
      className="mb-4"
    >
      <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-200">
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search your digital vault..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-transparent border-none rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-0 transition-all text-sm"
            />
          </div>
          <button className="flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-1.5 bg-white border border-gray-200 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">
            <Filter className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-xs font-medium text-gray-700">Filter</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
