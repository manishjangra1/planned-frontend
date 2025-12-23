"use client";

import Image from "next/image";
import React from "react";

export default function FaviconPreview() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
          Favicon Preview & Configuration
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">
          {/* Favicon Display */}
          <section className="border-b pb-8">
            <h2 className="text-2xl font-semibold text-gray-700 mb-6">
              Favicon Display
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Browser Tab Size */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Browser Tab (16x16)
                </h3>
                <div className="flex justify-center items-center h-16 bg-white rounded border-2 border-gray-200">
                  <Image
                    src="/favicon.ico"
                    alt="Favicon 16x16"
                    width={16}
                    height={16}
                    className="w-4 h-4"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Standard browser tab size
                </p>
              </div>

              {/* App Icon Size */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  App Icon (32x32)
                </h3>
                <div className="flex justify-center items-center h-16 bg-white rounded border-2 border-gray-200">
                  <Image
                    src="/favicon.ico"
                    alt="Favicon 32x32"
                    width={32}
                    height={32}
                    className="w-8 h-8"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Standard app icon size
                </p>
              </div>

              {/* Large Display */}
              <div className="text-center p-6 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Large Display (128x128)
                </h3>
                <div className="flex justify-center items-center h-16 bg-white rounded border-2 border-gray-200">
                  <Image
                    src="/favicon.ico"
                    alt="Favicon 128x128"
                    width={128}
                    height={128}
                    className="w-16 h-16"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  High-resolution display
                </p>
              </div>
            </div>
          </section>

          {/* Different Backgrounds */}
          <section className="border-b pb-8">
            <h2 className="text-2xl font-semibold text-gray-700 mb-6">
              On Different Backgrounds
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-white rounded-lg border-2 border-gray-200">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  White Background
                </h3>
                <div className="flex justify-center items-center h-32 bg-white rounded border">
                  <Image
                    src="/favicon.ico"
                    alt="Favicon on white"
                    width={64}
                    height={64}
                    className="w-16 h-16"
                  />
                </div>
              </div>

              <div className="text-center p-6 bg-gray-800 rounded-lg">
                <h3 className="text-sm font-medium text-white mb-4">
                  Dark Background
                </h3>
                <div className="flex justify-center items-center h-32 bg-gray-800 rounded border border-gray-700">
                  <Image
                    src="/favicon.ico"
                    alt="Favicon on dark"
                    width={64}
                    height={64}
                    className="w-16 h-16"
                  />
                </div>
              </div>

              <div className="text-center p-6 bg-blue-50 rounded-lg border-2 border-blue-200">
                <h3 className="text-sm font-medium text-gray-600 mb-4">
                  Colored Background
                </h3>
                <div className="flex justify-center items-center h-32 bg-blue-50 rounded border border-blue-200">
                  <Image
                    src="/favicon.ico"
                    alt="Favicon on colored"
                    width={64}
                    height={64}
                    className="w-16 h-16"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Configuration Info */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-700 mb-6">
              Configuration Details
            </h2>
            
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Favicon Location:</h3>
                <code className="text-sm bg-white px-3 py-2 rounded border inline-block">
                  /public/favicon.ico
                </code>
              </div>
              
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Metadata Configuration:</h3>
                <pre className="text-xs bg-white p-4 rounded border overflow-x-auto">
{`icons: {
  icon: [
    { url: "/favicon.ico", sizes: "any" },
    { url: "/favicon.ico", type: "image/x-icon" },
  ],
  shortcut: "/favicon.ico",
  apple: "/favicon.ico",
}`}
                </pre>
              </div>

              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Expected Elements:</h3>
                <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                  <li>Circular logo with hand-drawn outline</li>
                  <li>Dove in flight with olive branch</li>
                  <li>"My Life. My Story" text (top arc)</li>
                  <li>"Chattany Seniors" text (bottom arc)</li>
                  <li>Stylized symbols/flourishes on sides</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Instructions */}
          <section className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-2">
              How to Verify:
            </h3>
            <ol className="list-decimal list-inside text-sm text-blue-800 space-y-1">
              <li>Check your browser tab - you should see the favicon there</li>
              <li>Look at the previews above to ensure it displays correctly</li>
              <li>Hard refresh (Ctrl+F5 or Cmd+Shift+R) if you don't see changes</li>
              <li>Clear browser cache if the old favicon persists</li>
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
