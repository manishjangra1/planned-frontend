'use client';

import React from 'react';
import { Check, Loader2 } from 'lucide-react';

interface SaveIndicatorProps {
  status: 'saved' | 'saving' | 'unsaved';
}

export const SaveIndicator: React.FC<SaveIndicatorProps> = ({ status }) => {
  const label = status === 'saving' ? 'Saving...' : status === 'unsaved' ? 'Unsaved changes' : 'All changes saved';

  if (status === 'saving') {
    return (
      <span className="flex items-center gap-1 text-[10px] text-stone-400 font-medium" role="status" aria-label={label}>
        <Loader2 className="w-3 h-3 animate-spin" />
        <span className="hidden sm:inline">Saving...</span>
      </span>
    );
  }

  if (status === 'unsaved') {
    return (
      <span className="flex items-center gap-1 text-[10px] text-red-400 font-medium" role="status" aria-label={label}>
        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
        <span className="hidden sm:inline">Unsaved</span>
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-medium" role="status" aria-label={label}>
      <Check className="w-3 h-3" />
      <span className="hidden sm:inline">Saved</span>
    </span>
  );
};

export default SaveIndicator;
