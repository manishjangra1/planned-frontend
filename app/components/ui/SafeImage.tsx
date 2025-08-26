// SafeImage component that handles problematic image URLs gracefully
'use client';

import React, { useState, useEffect } from 'react';
import { getAccessibleImageUrl, getFallbackImageUrl, getProfilePlaceholder } from '@/app/utils/imageUtils';
import { Image as ImageIcon } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackType?: 'generic' | 'profile';
  onError?: (error: Event) => void;
  style?: React.CSSProperties;
  onClick?: () => void;
  crossOrigin?: "anonymous" | "use-credentials" | "";
  loading?: "eager" | "lazy";
}

const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackType = 'generic',
  onError,
  style,
  onClick,
  crossOrigin,
  loading = 'lazy',
}) => {
  const [imageState, setImageState] = useState<'loading' | 'success' | 'error'>('loading');
  const [currentSrc, setCurrentSrc] = useState<string>('');

  useEffect(() => {
    if (!src) {
      setImageState('error');
      return;
    }

    setImageState('loading');
    const accessibleUrl = getAccessibleImageUrl(src);
    setCurrentSrc(accessibleUrl);

    // Test if the image can be loaded
    const img = new Image();
    img.onload = () => setImageState('success');
    img.onerror = () => {
      console.warn('Failed to load image:', accessibleUrl);
      setImageState('error');
    };
    img.src = accessibleUrl;
  }, [src]);

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement, Event>) => {
    console.error('Image load error:', currentSrc);
    setImageState('error');
    if (onError) {
      onError(event.nativeEvent);
    }
  };

  // Render fallback when image fails or is loading
  if (imageState === 'error' || !src) {
    const fallbackSrc = fallbackType === 'profile' 
      ? getProfilePlaceholder() 
      : getFallbackImageUrl();

    return (
      <div 
        className={`bg-gray-100 flex items-center justify-center ${className}`}
        style={style}
        onClick={onClick}
      >
        <img
          src={fallbackSrc}
          alt={alt}
          className="w-full h-full object-cover"
          style={{ filter: 'opacity(0.7)' }}
        />
      </div>
    );
  }

  // Render loading state
  if (imageState === 'loading') {
    return (
      <div 
        className={`bg-gray-100 animate-pulse flex items-center justify-center ${className}`}
        style={style}
        onClick={onClick}
      >
        <ImageIcon className="w-8 h-8 text-gray-400" />
      </div>
    );
  }

  // Render successful image
  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      style={style}
      onClick={onClick}
      onError={handleImageError}
      crossOrigin={crossOrigin}
      loading={loading}
    />
  );
};

export default SafeImage;