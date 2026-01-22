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

  // Format number with leading zero if needed
  const formatNumber = (num: number) => {
    return num < 10 ? `0${num}` : num.toString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mb-4"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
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
              className="bg-white rounded-xl p-3 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300"
            >
              <div className="flex flex-col items-center justify-center text-center">
                {/* Icon at the top - rounded square container */}
                <div className={`w-10 h-10 rounded-lg ${iconBgColor} flex items-center justify-center mb-2`}>
                  <IconComponent 
                    className={`w-5 h-5 ${iconColor}`}
                    strokeWidth={2}
                  />
                </div>
                
                {/* Value in the middle - moderate size, bold, dark */}
                <div className="text-xl font-bold text-gray-900 mb-1.5 leading-none">
                  {formatNumber(stat.value)}
                </div>
                
                {/* Label at the bottom - small, dark gray, uppercase */}
                <div className="text-xs text-gray-700 uppercase tracking-wider font-medium">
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
