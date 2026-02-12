"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, ChevronUp, LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface VaultSectionProps {
  title: string;
  icon: LucideIcon;
  iconColor: string;
  subtitle?: string;
  isLocked: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onAdd: () => void;
  onUnlock: () => void;
  addButtonText: string;
  children: ReactNode;
}

export default function VaultSection({
  title,
  icon: Icon,
  iconColor,
  subtitle,
  isLocked,
  isExpanded,
  onToggleExpand,
  onAdd,
  onUnlock,
  addButtonText,
  children,
}: VaultSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-3 sm:p-4 md:p-5 shadow-sm border border-gray-200 relative"
    >
      {isLocked && (
        <div
          className="absolute inset-0 bg-white rounded-xl z-10 flex flex-col items-center justify-center p-3 sm:p-4"
          role="alert"
          aria-label={`${title} section is locked`}
        >
          <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400 mb-2" />
          <h3 className="text-sm sm:text-base font-semibold text-gray-700 mb-1">Section Locked</h3>
          <p className="text-xs text-gray-500 text-center px-4 mb-3">Unlock the vault to access this section</p>
          <button
            onClick={onUnlock}
            className="flex items-center gap-1 px-2.5 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded-md font-medium text-xs transition-colors"
          >
            <Unlock className="w-3 h-3" />
            <span>Unlock</span>
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between mb-3 gap-2 sm:gap-3" aria-hidden={isLocked || undefined}>
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br ${iconColor} flex items-center justify-center shrink-0`}>
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base sm:text-lg font-bold text-gray-800 truncate">{title}</h2>
            {subtitle && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onToggleExpand}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            <ChevronUp className={`w-4 h-4 sm:w-5 sm:h-5 text-gray-600 transition-transform ${isExpanded ? "" : "rotate-180"}`} />
          </button>
          <button
            onClick={onAdd}
            disabled={isLocked}
            className="px-2 py-1 sm:px-2.5 sm:py-1.5 md:px-3 md:py-1.5 bg-gray-800 hover:bg-gray-900 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-md font-medium text-xs transition-colors uppercase"
          >
            {addButtonText}
          </button>
        </div>
      </div>

      {/* Content */}
      <div aria-hidden={isLocked || undefined}>
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
