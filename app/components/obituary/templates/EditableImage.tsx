'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Pencil, ImageIcon } from 'lucide-react';

interface EditableImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
  placeholder?: string;
  readOnly?: boolean;
}

const EditableImage: React.FC<EditableImageProps> = ({
  src,
  alt,
  width = 250,
  height = 250,
  style = {},
  className = '',
  onClick,
  placeholder = 'Click to upload image',
  readOnly = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Inject keyframes on mount for professional animation
  useEffect(() => {
    const styleId = 'editable-image-keyframes';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        @keyframes editableFieldFadeIn {
          from {
            opacity: 0;
            transform: scale(0.88);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  if (!src || src.trim() === '') {
    return (
      <div
        onClick={readOnly ? undefined : onClick}
        onMouseEnter={() => !readOnly && setIsHovered(true)}
        onMouseLeave={() => !readOnly && setIsHovered(false)}
        style={{
          width: style.width || `${width}px`,
          height: style.height || `${height}px`,
          border: '2px dashed #cbd5e1',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f8fafc',
          cursor: readOnly ? 'default' : 'pointer',
          transition: 'all 0.2s ease',
          position: 'relative',
          ...style,
        }}
        className={className}
      >
        <ImageIcon 
          size={32} 
          color="#94a3b8" 
          style={{ 
            opacity: isHovered ? 1 : 0.6,
            transition: 'opacity 0.2s ease',
            marginBottom: '8px'
          }} 
        />
        <span style={{ 
          fontSize: '12px', 
          color: '#94a3b8',
          textAlign: 'center',
          padding: '0 12px'
        }}>
          {placeholder}
        </span>
        {isHovered && !readOnly && (
          <div
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#6366f1',
              borderRadius: '6px',
              padding: '6px',
              pointerEvents: 'none',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3), 0 1px 3px rgba(0, 0, 0, 0.12)',
              animation: 'editableFieldFadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards',
            }}
          >
            <Pencil size={12} color="white" strokeWidth={2.5} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={readOnly ? undefined : onClick}
      onMouseEnter={() => !readOnly && setIsHovered(true)}
      onMouseLeave={() => !readOnly && setIsHovered(false)}
      style={{
        position: 'relative',
        width: style.width || `${width}px`,
        height: style.height || `${height}px`,
        borderRadius: style.borderRadius || '8px',
        overflow: 'hidden',
        cursor: readOnly ? 'default' : 'pointer',
        transition: 'all 0.2s ease',
        ...style,
      }}
      className={className}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          filter: isHovered ? 'brightness(0.7) grayscale(0.3)' : 'none',
          transition: 'filter 0.2s ease',
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          style={{ objectFit: 'cover' }}
        />
      </div>
      
      {/* Overlay on hover */}
      {isHovered && !readOnly && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 5,
              animation: 'editableFieldFadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#6366f1',
              borderRadius: '6px',
              padding: '6px',
              pointerEvents: 'none',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3), 0 1px 3px rgba(0, 0, 0, 0.12)',
              animation: 'editableFieldFadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1) forwards',
            }}
          >
            <Pencil size={12} color="white" strokeWidth={2.5} />
          </div>
        </>
      )}
    </div>
  );
};

export default EditableImage;

