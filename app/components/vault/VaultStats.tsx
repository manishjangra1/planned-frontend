"use client";

import { motion } from "framer-motion";
import { Building2, Home, Shield, Bandage, Gavel, Users, LucideIcon } from "lucide-react";

interface Stat {
  label: string;
  value: number;
  icon: LucideIcon;
  color: string;
}

interface VaultStatsProps {
  stats: Stat[];
}

export default function VaultStats({ stats }: VaultStatsProps) {
  // Map icon colors (outline icons with solid colors)
  const getIconColor = (index: number) => {
    const colors = [
      "text-blue-600", // Bank Details - blue
      "text-green-600", // Properties - green
      "text-purple-600", // Insurance - purple
      "text-red-600", // Healthcare - red
      "text-orange-600", // Legal Docs - orange
      "text-indigo-600", // Authorized - indigo
    ];
    return colors[index] || "text-gray-600";
  };

  // Map background colors for icon containers (light pastel shades)
  const getIconBgColor = (index: number) => {
    const colors = [
      "bg-blue-50", // Bank Details - light blue
      "bg-green-50", // Properties - light green
      "bg-purple-50", // Insurance - light purple
      "bg-red-50", // Healthcare - light red
      "bg-orange-50", // Legal Docs - light orange
      "bg-indigo-50", // Authorized - light indigo
    ];
    return colors[index] || "bg-gray-50";
  };

  // Format number without leading zero
  const formatNumber = (num: number) => {
    return num.toString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mb-4"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-2.5 md:gap-3">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          const iconColor = getIconColor(index);
          const iconBgColor = getIconBgColor(index);
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="bg-white rounded-xl px-2 py-2 sm:px-3 sm:py-2.5 md:px-4 md:py-3 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col items-start justify-start text-left w-full">
                {/* Icon and count horizontal */}
                <div className="flex items-center justify-between w-full mb-1 sm:mb-1.5">
                  {/* Icon - rounded square container */}
                  <div className={`w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-lg ${iconBgColor} flex items-center justify-center shrink-0`}>
                    <IconComponent 
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 ${iconColor}`}
                      strokeWidth={2}
                    />
                  </div>
                  
                  {/* Value - moderate size, bold, dark - on the right */}
                  <div className="text-base sm:text-lg md:text-xl font-bold text-gray-900 leading-none">
                    {formatNumber(stat.value)}
                  </div>
                </div>
                
                {/* Label at the bottom - small, dark gray, uppercase */}
                <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 uppercase tracking-wider font-medium wrap-break-word">
                  {stat.label}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
