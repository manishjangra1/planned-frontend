'use client';

import React from 'react';
import { SlideTemplateConfig } from '../types/slideshow.types';

interface TemplatePreviewThumbnailProps {
  template: SlideTemplateConfig;
  isSelected?: boolean;
  size?: 'sm' | 'md';
}

const ELEMENT_COLORS: Record<string, string> = {
  image: 'rgba(255, 155, 133, 0.4)',
  text: 'rgba(184, 169, 217, 0.4)',
  graphic: 'rgba(158, 186, 168, 0.35)',
  decorative: 'rgba(158, 186, 168, 0.3)',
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
        ${isSelected ? 'ring-2 ring-[#FF9B85] shadow-md' : 'shadow-sm'}
      `}
      style={{
        aspectRatio: '16 / 9',
        background: template.backgroundGradient || '#faf7f2',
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
                  ? '1.5px dashed rgba(158, 186, 168, 0.5)'
                  : 'none',
            }}
          />
        );
      })}
    </div>
  );
};

export default TemplatePreviewThumbnail;
