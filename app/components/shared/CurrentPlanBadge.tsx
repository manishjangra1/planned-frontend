'use client';

import React from 'react';
import { Gem } from 'lucide-react'; // Icon for premium feel

interface CurrentPlanBadgeProps {
  planName?: 'Basic' | 'Tier One' | 'Tier Two' | 'Tier Three' | 'Tier Four';
}

const planStyles: Record<string, string> = {
  'Free': 'bg-slate-100 text-slate-600',
  'Basic': 'bg-gray-100 text-gray-700',
  'Tier One': 'bg-blue-100 text-blue-700',
  'Tier Two': 'bg-green-100 text-green-700',
  'Tier Three': 'bg-yellow-100 text-yellow-700',
  'Tier Four': 'bg-purple-100 text-purple-700',
};

const CurrentPlanBadge: React.FC<CurrentPlanBadgeProps> = ({ planName }) => {
  const nameToDisplay = planName || 'Free';
  const style = planStyles[nameToDisplay] || planStyles['Free'];

  return (
    <div
      className={`flex w-fit items-center gap-2 md:px-3 py-1 rounded-full md:text-xs text-[12px] px-2 font-medium ${style}`}
      title="Your current subscription plan"
    >
      <Gem className="w-4 h-4" />
      <span>Current Plan: {nameToDisplay}</span>
    </div>
  );
};

export default CurrentPlanBadge;
