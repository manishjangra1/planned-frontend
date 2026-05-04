/**
 * Shared type definitions for the Slideshow feature.
 *
 * Single source of truth — all slideshow components should import from here
 * instead of defining local interfaces.
 */

import type { SlideElement, SlideTemplateId } from '@/app/components/slideshow/types/slideshow.types';

export type { SlideElement, SlideTemplateId };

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
  fileType: 'image' | 'audio' | 'video' | 'text' | 'disclaimer';
  fileSize?: number;
  fileName?: string;
  textContent?: string;
  slideText?: string;
  frameShape?: string;
  /** Size of the frame: small, medium (default), or large */
  frameSize?: 'small' | 'medium' | 'large';
  graphics?: SlideGraphic[];
  imageSettings?: {
    zoom: number;
    rotation: number;
    pan: { x: number; y: number };
    /** When true, pan/drag is disabled so the image position stays fixed. */
    positionLocked?: boolean;
  };
  /** Normalized crop region (0-1). When set, only this region is shown on the slide. */
  crop?: { x: number; y: number; width: number; height: number };
  templateId?: SlideTemplateId;
  elements?: SlideElement[];
  animation?: string;
  backgroundColor?: string;
}

/** Font weight for slideshow text */
export type SlideshowFontWeight = 'normal' | 'bold';
/** Font style for slideshow text */
export type SlideshowFontStyle = 'normal' | 'italic';

export interface SlideshowMetaData {
  duration: string;
  transition: string;
  backgroundMusic: SlideshowMediaItem[];
  textBackgroundColor?: string;
  fontFamily?: string;
  /** Color of the text overlay (hex) */
  textColor?: string;
  fontWeight?: SlideshowFontWeight;
  fontStyle?: SlideshowFontStyle;
  media?: Array<{
    mediaId: string | { _id: string } | { $oid: string };
    order?: number;
    duration?: string;
    transition?: string;
    text?: string;
    frameShape?: string;
    frameSize?: 'small' | 'medium' | 'large';
    graphics?: SlideGraphic[];
    imageSettings?: {
      zoom: number;
      rotation: number;
      pan: { x: number; y: number };
      positionLocked?: boolean;
    };
    crop?: { x: number; y: number; width: number; height: number };
    templateId?: SlideTemplateId;
    elements?: SlideElement[];
    backgroundColor?: string;
  }>;
}

export interface SlideshowData {
  title: string;
  description: string;
  mediaIds: SlideshowMediaItem[];
  slideShowMetaData: SlideshowMetaData;
}

// Frame types matching booklet
export type ImageFrameType =
  | 'none'
  | 'square'
  | 'rounded'
  | 'oval'
  | 'circle'
  | 'roundedRectangle'
  | 'vignette'
  | 'featheredEdge'
  | 'cathedral'
  | 'cross'
  | 'halo'
  | 'arched';

export interface TransitionOption {
  value: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}
