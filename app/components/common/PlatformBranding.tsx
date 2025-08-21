'use client';

import React from 'react';
import Image from 'next/image';

interface PlatformBrandingProps {
  variant?: 'overlay' | 'footer' | 'page';
  showDisclaimer?: boolean;
  className?: string;
  logoSize?: 'small' | 'medium' | 'large';
}

const PlatformBranding: React.FC<PlatformBrandingProps> = ({
  variant = 'footer',
  showDisclaimer = true,
  className = '',
  logoSize = 'medium'
}) => {
  const logoSizes = {
    small: { width: 80, height: 40 },
    medium: { width: 120, height: 60 },
    large: { width: 180, height: 90 }
  };

  const disclaimerText = `All clients are encouraged to focus on themselves and provide positive information about their own lives and life journeys. Any unfavorable information shared was done so solely by the client and My Life, My Story Obituary Services LLC. won't and can't be held responsible for anything shared or spoken by the client in any of the written, spoken, or videoed materials. My Life, My Story Obituary services do not own the rights to any music or image utilized in any of the created materials.`;

  if (variant === 'overlay') {
    // Overlay variant for photos/videos
    return (
      <div className={`absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-2 shadow-lg ${className}`}>
        <Image
          src="/img/logo-new.png"
          alt="My Life, My Story"
          width={logoSizes[logoSize].width}
          height={logoSizes[logoSize].height}
          className="object-contain"
        />
      </div>
    );
  }

  if (variant === 'page') {
    // Full page variant for end of slideshows/videos
    return (
      <div className={`w-full h-full bg-gradient-to-br from-[#425586] to-[#2a3654] flex flex-col items-center justify-center p-8 ${className}`}>
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-4xl mx-auto">
          <div className="flex flex-col items-center space-y-6">
            <Image
              src="/img/logo-new.png"
              alt="My Life, My Story"
              width={logoSizes.large.width}
              height={logoSizes.large.height}
              className="object-contain mb-4"
            />
            
            {showDisclaimer && (
              <div className="text-center space-y-4">
                <h3 className="text-xl font-semibold text-[#425586] mb-4">Important Notice</h3>
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <p className="text-sm text-gray-700 leading-relaxed text-justify">
                    {disclaimerText}
                  </p>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    © {new Date().getFullYear()} My Life, My Story Obituary Services LLC. All rights reserved.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Footer variant (default)
  return (
    <div className={`bg-white border-t border-gray-200 p-6 ${className}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center space-y-4">
          <Image
            src="/img/logo-new.png"
            alt="My Life, My Story"
            width={logoSizes[logoSize].width}
            height={logoSizes[logoSize].height}
            className="object-contain"
          />
          
          {showDisclaimer && (
            <div className="w-full">
              <div className="border-t border-gray-200 pt-4 mt-4">
                <p className="text-xs text-gray-600 text-center leading-relaxed max-w-4xl mx-auto">
                  {disclaimerText}
                </p>
              </div>
            </div>
          )}
          
          <p className="text-xs text-gray-500 text-center">
            © {new Date().getFullYear()} My Life, My Story Obituary Services LLC
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlatformBranding;