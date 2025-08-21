'use client';

import { useEffect } from 'react';

export default function PreviewError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Preview error:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Preview Error</h2>
        <div className="mb-4">
          <p className="text-gray-600 mb-2">An error occurred while loading the preview:</p>
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <p className="text-sm text-red-800 font-mono break-all">
              {error?.message || 'Unknown error occurred'}
            </p>
          </div>
        </div>
        {process.env.NODE_ENV === 'development' && error?.stack && (
          <details className="mb-4">
            <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
              View error details
            </summary>
            <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
              {error.stack}
            </pre>
          </details>
        )}
        <button 
          onClick={() => reset()}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}