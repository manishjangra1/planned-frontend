'use client';

import React from 'react';
import { SlideTemplateConfig } from '../types/slideshow.types';

interface TemplatePreviewThumbnailProps {
  template: SlideTemplateConfig;
  isSelected?: boolean;
  size?: 'sm' | 'md';
}

const ELEMENT_COLORS: Record<string, string> = {
  image: 'rgba(66, 85, 134, 0.4)',
  text: 'rgba(123, 104, 238, 0.4)',
  graphic: 'rgba(74, 144, 226, 0.35)',
  decorative: 'rgba(74, 144, 226, 0.3)',
};

const TemplatePreviewThumbnail: React.FC<TemplatePreviewThumbnailProps> = ({
  template,
  isSelected = false,
  size = 'md',
}) => {
  const allElements = [
    ...(template.decorativeElements ?? []),
    ...template.elements,
  ];

  return (
    <div
      className={`
        relative overflow-hidden rounded-lg transition-all duration-200
        ${size === 'sm' ? 'w-16' : 'w-full'}
        ${isSelected ? 'ring-2 ring-[#425586] shadow-md' : 'shadow-sm'}
      `}
      style={{
        aspectRatio: '16 / 9',
        background: template.backgroundGradient || '#F9FAFB',
      }}
    >
      {allElements.map((element) => {
        const { x, y, width, height, zIndex } = element.position;
        const bgColor = ELEMENT_COLORS[element.type] || 'rgba(200,200,200,0.3)';

        return (
          <div
            key={element.id}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: `${width}%`,
              height: `${height}%`,
              zIndex: zIndex ?? 1,
              backgroundColor: bgColor,
              borderRadius:
                element.frameShape === 'circle' ? '50%' : '3px',
              border:
                element.type === 'decorative'
                  ? '1.5px dashed rgba(74, 144, 226, 0.5)'
                  : 'none',
            }}
          />
        );
      })}
    </div>
  );
};

export default TemplatePreviewThumbnail;
