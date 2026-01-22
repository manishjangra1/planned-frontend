"use client";

import { motion } from "framer-motion";
import { Shield, Users, Lock, Unlock, Settings } from "lucide-react";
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
      router.push("/vault/access-control");
    }
  };

  const isLocked = Object.values(lockedSections).some(locked => locked);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-4"
    >
      <div
        className="bg-gradient-to-br from-[#425586] via-[#5165a6] to-[#4A90E2] rounded-2xl p-4 sm:p-6 relative overflow-hidden"
      >
        {/* Background Shield Icon (Watermark) */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 opacity-20">
          <Shield className="w-32 h-32 sm:w-40 sm:h-40 text-blue-300" />
        </div>

        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          {/* Left Side - Text Content */}
          <div className="flex-1">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-3">
              Secure Vault
            </h1>
            <p className="text-sm sm:text-base text-white/90 max-w-md">
              Military-grade encryption for your most sensitive documents. Your data remains private, always.
            </p>
          </div>

          {/* Right Side - Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleControlAccessClick}
              className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-white/25 to-white/15 backdrop-blur-sm border border-white/30 rounded-full text-white hover:from-white/30 hover:to-white/20 transition-all font-medium text-sm shadow-md"
            >
              <Settings className="w-4 h-4" />
              <span>Control Access</span>
            </button>
            <button
              onClick={onUnlockClick}
              className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-white/25 to-white/15 backdrop-blur-sm border border-white/30 rounded-full text-white hover:from-white/30 hover:to-white/20 transition-all font-medium text-sm shadow-md"
            >
              {isLocked ? (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock All</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Lock All</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
