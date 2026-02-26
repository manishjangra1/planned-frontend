import { CSSProperties } from 'react';

export interface SlideElementPosition {
  x: number;      // percentage (0-100)
  y: number;      // percentage (0-100)
  width: number;  // percentage (0-100)
  height: number; // percentage (0-100)
  rotation?: number;
  zIndex?: number;
}

export interface SlideElement {
  id: string;
  type: 'image' | 'text' | 'graphic' | 'decorative';
  position: SlideElementPosition;
  content?: string;
  fontSize?: number;
  fontFamily?: string;
  fontColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  frameShape?: string;
  graphicUrl?: string;
  /** Per-element image pan / zoom / rotation (used inside layout image slots) */
  imageSettings?: {
    zoom: number;
    rotation: number;
    pan: { x: number; y: number };
  };
}

export type SlideTemplateId =
  | 'full-bleed'
  | 'photo-caption'
  | 'split-layout'
  | 'text-only'
  | 'photo-collage'
  | 'framed-photo'
  | 'remembrance'
  | 'title-slide';

export interface SlideTemplateElement {
  id: string;
  type: 'image' | 'text' | 'graphic' | 'decorative';
  position: SlideElementPosition;
  defaultContent?: string;
  placeholder?: string;
  fontSize?: number;
  fontFamily?: string;
  fontColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  frameShape?: string;
  isRequired?: boolean;
}

export interface SlideTemplateConfig {
  id: SlideTemplateId;
  name: string;
  description: string;
  category: 'classic' | 'modern' | 'memorial' | 'celebration';
  elements: SlideTemplateElement[];
  backgroundStyle?: CSSProperties;
  backgroundGradient?: string;
  decorativeElements?: SlideTemplateElement[];
}
