'use client';

import React from 'react';
import { usePackageFeatures } from '@/app/hooks/usePackageFeatures';

export default function FeatureDebug() {
  const { canUse, currentPlan, loading, features } = usePackageFeatures();

  if (loading) {
    return <div>Loading features...</div>;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-blue-500 rounded-lg p-4 shadow-xl z-50 max-w-md">
      <h3 className="font-bold text-lg mb-2">Feature Debug Panel</h3>
      
      <div className="mb-3">
        <strong>Current Plan:</strong> {currentPlan || 'None'}
      </div>

      <div className="mb-3">
        <strong>Raw Features from Backend:</strong>
        <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto max-h-40">
          {JSON.stringify(features, null, 2)}
        </pre>
      </div>

      <div className="mb-3">
        <strong>Feature Access Check:</strong>
        <ul className="text-sm mt-1">
          <li>voice_obituary: {canUse('voice_obituary') ? '✅' : '❌'}</li>
          <li>video_obituary: {canUse('video_obituary') ? '✅' : '❌'}</li>
          <li>trifold_obituary: {canUse('trifold_obituary') ? '✅' : '❌'}</li>
          <li>booklet_obituary: {canUse('booklet_obituary') ? '✅' : '❌'}</li>
          <li>photo_slideshow: {canUse('photo_slideshow') ? '✅' : '❌'}</li>
          <li>qr_code: {canUse('qr_code') ? '✅' : '❌'}</li>
          <li>memorial_page: {canUse('memorial_page') ? '✅' : '❌'}</li>
        </ul>
      </div>

      <button 
        className="text-xs text-blue-600 underline"
        onClick={() => window.location.reload()}
      >
        Refresh Page
      </button>
    </div>
  );
}