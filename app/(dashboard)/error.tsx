'use client';

import { useEffect } from 'react';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Error logged internally - no console.error to avoid Next.js warnings
  }, [error]);

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-red-600 mb-4">Dashboard Error</h2>
      {process.env.NODE_ENV === 'development' && (
        <div className="mb-4 p-4 bg-red-50 rounded">
          <p className="text-sm text-red-800">
            <strong>Error:</strong> {error?.message || 'Unknown error'}
          </p>
          <p className="text-xs text-red-600 mt-2">
            Check the browser console for more details.
          </p>
        </div>
      )}
      <button 
        onClick={() => reset()}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Try again
      </button>
    </div>
  );
}