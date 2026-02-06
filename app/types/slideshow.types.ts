/**
 * Shared type definitions for the Slideshow feature.
 *
 * These interfaces consolidate the duplicated MediaItem definitions that were
 * previously scattered across page.tsx, CreateSlideshowModal.tsx, SlideViewer.tsx,
 * EditSlideShowModal.tsx, PreviewSlideshowModal.tsx, GalleryDialog.tsx, and
 * MediaRenderer.tsx.
 */

export interface SlideGraphic {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

export interface SlideshowMediaItem {
  _id: string;
  downloadUrl: string;
  title: string;
  fileType: 'image' | 'audio' | 'video' | 'text';
  fileSize?: number;
  fileName?: string;
  textContent?: string;
  slideText?: string;
  frameShape?: string;
  graphics?: SlideGraphic[];
  imageSettings?: {
    zoom: number;
    rotation: number;
    pan: { x: number; y: number };
  };
  animation?: 'zoom' | 'rotate' | 'flip' | 'bounce';
}

export interface SlideshowMetaData {
  duration: string;
  transition: string;
  backgroundMusic: SlideshowMediaItem[];
  textBackgroundColor?: string;
}

export interface SlideshowData {
  title: string;
  description: string;
  mediaIds: SlideshowMediaItem[];
  slideShowMetaData: SlideshowMetaData;
}
