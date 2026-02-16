'use client';

import React from 'react';

interface UnifiedToolbarProps {
  position: 'left' | 'top' | 'none';
  children: React.ReactNode;
}

export const UnifiedToolbar: React.FC<UnifiedToolbarProps> = ({ position, children }) => {
  if (position === 'none') return null;

  if (position === 'left') {
    return (
      <div data-tour="toolbar" role="toolbar" aria-label="Editor toolbar" className="shrink-0 z-40 h-full">
        {children}
      </div>
    );
  }

  // position === 'top'
  return (
    <div role="toolbar" aria-label="Editor toolbar" className="bg-white border-b border-gray-200 px-6 py-2">
      {children}
    </div>
  );
};

export default UnifiedToolbar;
