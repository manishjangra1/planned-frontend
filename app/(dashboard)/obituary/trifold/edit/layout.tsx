'use client';

import { ReactNode } from 'react';

// Custom layout for edit page - no navigation sidebar
const EditPageLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="w-full min-h-screen bg-gray-50">
      {children}
    </div>
  );
};

export default EditPageLayout;

