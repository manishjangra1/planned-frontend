import React from 'react';

interface MediaItem {
  _id: string;
  downloadUrl: string;
  title: string;
  fileType: 'image' | 'audio' | 'video' | 'text' | 'disclaimer';
  fileSize?: number;
  fileName?: string;
}

interface MediaRendererProps {
  slide: MediaItem;
  isPlaying: boolean;
}

const MediaRenderer: React.FC<MediaRendererProps> = ({ slide, isPlaying }) => {
  switch (slide.fileType) {
    case 'image':
      return (
        <img
          src={slide.downloadUrl}
          alt={slide.title || 'Slide'}
          className="w-full h-full object-cover"
        />
      );
    case 'video':
      return (
        <video
          src={slide.downloadUrl}
          controls
          autoPlay={isPlaying}
          className="w-full h-full object-contain"
        />
      );
    case 'text':
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-800 p-4">
          <p className="text-lg">{slide.title}</p>
        </div>
      );
    default:
      return null;
  }
};

export default MediaRenderer;
