/**
 * Photo Grid Component
 * Displays multiple photos in a grid layout
 */

'use client';

import React from 'react';
import Image from 'next/image';
import { getPhotoSizes, getPhotoBorderStyle } from './utils';

interface PhotoGridProps {
  photos: string[];
  maxPhotos?: number;
  columns?: 2 | 3 | 4;
  size?: 'large' | 'medium' | 'small';
  borderColor?: string;
  gap?: string;
}

const PhotoGrid: React.FC<PhotoGridProps> = ({
  photos,
  maxPhotos = 4,
  columns = 2,
  size = 'medium',
  borderColor = '#000000',
  gap = '0.15in',
}) => {
  const photoSizes = getPhotoSizes();
  const displayPhotos = photos.filter(Boolean).slice(0, maxPhotos);

  if (displayPhotos.length === 0) return null;

  const getSizeConfig = () => {
    switch (size) {
      case 'large':
        return photoSizes.insidePage;
      case 'small':
        return photoSizes.insidePageSmall;
      default:
        return {
          width: '2.25in',
          height: '2.75in',
          maxWidth: '100%',
        };
    }
  };

  const sizeConfig = getSizeConfig();

  // Single photo - full width
  if (displayPhotos.length === 1) {
    return (
      <div style={{ marginBottom: gap }}>
        <div style={{
          width: sizeConfig.width,
          height: sizeConfig.height,
          maxWidth: sizeConfig.maxWidth,
          margin: '0 auto',
          ...getPhotoBorderStyle(borderColor, 'solid')
        }}>
          <Image
            src={displayPhotos[0]}
            alt="Memorial"
            width={216}  // 2.25in at 96 DPI
            height={264} // 2.75in at 96 DPI
            style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }}
          />
        </div>
      </div>
    );
  }

  // Grid layout for multiple photos
  const gridTemplateColumns = `repeat(${columns}, 1fr)`;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns,
      gap,
      marginBottom: gap,
    }}>
      {displayPhotos.map((photo, idx) => (
        <div
          key={idx}
          style={{
            width: '100%',
            aspectRatio: '3/4',
            ...getPhotoBorderStyle(borderColor, 'solid')
          }}
        >
          <Image
            src={photo}
            alt={`Memorial ${idx + 1}`}
            width={192}
            height={256}
            style={{ objectFit: 'cover', width: '100%', height: '100%', borderRadius: '6px' }}
          />
        </div>
      ))}
    </div>
  );
};

export default PhotoGrid;

