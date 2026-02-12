"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";

interface VaultSearchProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  totalResults?: number;
}

export default function VaultSearch({ searchQuery, onSearchChange, totalResults }: VaultSearchProps) {
  const hasQuery = searchQuery.trim().length > 0;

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
              className="w-full pl-9 pr-9 py-2 bg-transparent border-none rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-0 transition text-sm"
            />
            <AnimatePresence>
              {hasQuery && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => onSearchChange("")}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
        <AnimatePresence>
          {hasQuery && totalResults !== undefined && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <p className="text-xs text-gray-500 mt-2 pl-1">
                Showing {totalResults} {totalResults === 1 ? "result" : "results"} for &ldquo;{searchQuery.trim()}&rdquo;
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
