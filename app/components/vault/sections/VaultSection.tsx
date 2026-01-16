"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, ChevronUp, ChevronDown, LucideIcon } from "lucide-react";
import Button from "@/app/components/ui/Button";
import { ReactNode } from "react";

interface VaultSectionProps {
  title: string;
  icon: LucideIcon;
  iconColor: string;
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
      className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
    >
      {isLocked && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
          <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
          <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
          <button
            onClick={onUnlock}
            className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
          >
            <Unlock className="w-5 h-5 text-white" />
            <span className="text-sm font-medium text-white">Unlock</span>
          </button>
        </div>
      )}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className={`p-2 sm:p-3 bg-gradient-to-br ${iconColor} rounded-lg sm:rounded-xl`}>
            <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="small"
            onClick={onToggleExpand}
            className="p-2"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
          <Button
            size="small"
            onClick={onAdd}
            disabled={isLocked}
          >
            {addButtonText}
          </Button>
        </div>
      </div>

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
