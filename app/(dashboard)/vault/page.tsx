"use client";

import React from "react";
import { motion } from "framer-motion";
import { Archive } from "lucide-react";

const VaultPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 sm:mb-6"
        >
          <div
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 border border-white/30"
            style={{
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.92) 100%)",
              boxShadow:
                "0 12px 30px -12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
            }}
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="p-3 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-xl">
                <Archive className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <div>
                <motion.h1
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold 
                     bg-gradient-to-r from-[#425586] via-[#FFB5A0] to-[#FF9B85] 
                     bg-clip-text text-transparent mb-1.5 sm:mb-2"
                >
                  Vault
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-[#425586] text-sm sm:text-base md:text-lg leading-snug"
                >
                  Secure storage for your important documents and files
                </motion.p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Content Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20"
        >
          <div className="text-center py-12 sm:py-16">
            <div className="p-4 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-2xl inline-block mb-4">
              <Archive className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-3 sm:mb-4">
              Your Vault
            </h2>
            <p className="text-[#425586] text-sm sm:text-base md:text-lg max-w-md mx-auto">
              This is your secure vault. Content will be added here soon.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default VaultPage;

