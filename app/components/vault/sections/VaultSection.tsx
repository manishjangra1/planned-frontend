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
      className="bg-white rounded-xl p-4 sm:p-5 shadow-sm border border-gray-200 relative"
    >
      {isLocked && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-xl z-10 flex flex-col items-center justify-center">
          <Lock className="w-12 h-12 text-gray-400 mb-3" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
          <p className="text-sm text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
          <button
            onClick={onUnlock}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium text-sm transition-colors"
          >
            <Unlock className="w-4 h-4" />
            <span>Unlock</span>
          </button>
        </div>
      )}
      
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${iconColor} flex items-center justify-center`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">{title}</h2>
            {subtitle && (
              <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleExpand}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            <ChevronUp className={`w-5 h-5 text-gray-600 transition-transform ${isExpanded ? "" : "rotate-180"}`} />
          </button>
          <button
            onClick={onAdd}
            disabled={isLocked}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-900 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors uppercase"
          >
            {addButtonText}
          </button>
        </div>
      </div>

      {/* Content */}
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
    </motion.div>
  );
}
