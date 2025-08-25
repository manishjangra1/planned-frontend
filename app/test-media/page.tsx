// Test page to verify media URL handling
'use client';

import { useState } from 'react';
import SafeImage from '@/app/components/ui/SafeImage';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

export default function TestMediaPage() {
  const [testUrls] = useState([
    '/api/storage/uploads/user123/image.jpg',
    'https://via.placeholder.com/150',
    '/storage/uploads/test.png',
    'invalid-url',
    ''
  ]);

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Media URL Test Page</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testUrls.map((url, index) => (
          <div key={index} className="border rounded-lg p-4">
            <h3 className="font-medium mb-2">Test {index + 1}</h3>
            <p className="text-sm text-gray-600 mb-2">Original: {url || '(empty)'}</p>
            <p className="text-sm text-blue-600 mb-4">
              Transformed: {getAccessibleImageUrl(url) || '(empty)'}
            </p>
            
            <div className="bg-gray-100 rounded-lg overflow-hidden">
              <SafeImage
                src={url}
                alt={`Test image ${index + 1}`}
                className="w-full h-32 object-cover"
                fallbackType="generic"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h3 className="font-medium text-yellow-800 mb-2">Debug Information</h3>
        <p className="text-sm text-yellow-700">
          Check the browser console for URL transformation logs.
        </p>
        <p className="text-sm text-yellow-700 mt-2">
          The SafeImage component should handle failed URLs gracefully with fallback placeholders.
        </p>
      </div>
    </div>
  );
}