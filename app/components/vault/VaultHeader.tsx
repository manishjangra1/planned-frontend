"use client";

import { motion } from "framer-motion";
import { Archive, Users, Lock, Unlock } from "lucide-react";
import { useRouter } from "next/navigation";

interface VaultHeaderProps {
  lockedSections: Record<string, boolean>;
  onUnlockClick: () => void;
  onControlAccessClick?: () => void;
}

export default function VaultHeader({ lockedSections, onUnlockClick, onControlAccessClick }: VaultHeaderProps) {
  const router = useRouter();

  const handleControlAccessClick = () => {
    if (onControlAccessClick) {
      onControlAccessClick();
    } else {
      // Fallback to direct navigation if handler not provided
      router.push("/vault/access-control");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-5 sm:mb-6"
    >
      <div
        className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 border border-white/30"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.92) 100%)",
          boxShadow: "0 12px 30px -12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-3 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-xl">
              <Archive className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
            <div>
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#425586] via-[#FFB5A0] to-[#FF9B85] bg-clip-text text-transparent mb-1.5 sm:mb-2"
              >
                Secure Vault
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="text-[#425586] text-sm sm:text-base md:text-lg leading-snug"
              >
                Store and manage your important documents securely
              </motion.p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleControlAccessClick}
              className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
            >
              <Users className="w-5 h-5 text-white" />
              <span className="text-sm font-medium text-white">Control Access</span>
            </button>
            <button
              onClick={onUnlockClick}
              className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
            >
              {Object.values(lockedSections).some(locked => locked) ? (
                <>
                  <Unlock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Unlock All</span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 text-white" />
                  <span className="text-sm font-medium text-white">Lock All</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
