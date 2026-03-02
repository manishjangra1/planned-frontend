import type { CSSProperties } from 'react';
import type { ImageFrameType, SlideshowData, SlideshowMediaItem, SlideshowMetaData } from '@/app/types/slideshow.types';

/**
 * Returns CSS styles for the given frame shape.
 * Shared across SlideViewer, PreviewSlideshowModal, and CanvasElement.
 */
export function getFrameStyles(frameShape?: string): CSSProperties {
  switch (frameShape as ImageFrameType) {
    case 'square':
      return { borderRadius: '0', clipPath: 'none' };
    case 'rounded':
      return { borderRadius: '12px', clipPath: 'none' };
    case 'oval':
      return { borderRadius: '50%', clipPath: 'none' };
    case 'circle':
      return {
        borderRadius: '50%',
        clipPath: 'circle(50% at 50% 50%)',
        WebkitClipPath: 'circle(50% at 50% 50%)',
      } as CSSProperties;
    case 'roundedRectangle':
      return { borderRadius: '24px', clipPath: 'none' };
    case 'vignette':
      return {
        borderRadius: '8px',
        maskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
      } as CSSProperties;
    case 'featheredEdge':
      return {
        borderRadius: '16px',
        maskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
        boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)',
      } as CSSProperties;
    case 'cathedral':
      return {
        clipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
        WebkitClipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
      } as CSSProperties;
    case 'cross':
      return {
        clipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
        WebkitClipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
      } as CSSProperties;
    case 'halo':
      return {
        borderRadius: '50%',
        boxShadow: '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
        border: '2px solid rgba(255, 255, 255, 0.8)',
      };
    case 'arched':
      return { borderRadius: '50% 50% 8px 8px', clipPath: 'none' };
    case 'none':
    default:
      return { borderRadius: '0', clipPath: 'none' };
  }
}

import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

/**
 * Maps media items with metadata from slideshowMetaData.media array.
 * Used by PreviewSlideshowModal to merge per-slide properties.
 */
export function mapMediaWithText(
  mediaIds: SlideshowMediaItem[],
  slideshowMetaData?: SlideshowMetaData,
): SlideshowMediaItem[] {
  if (!slideshowMetaData?.media || !Array.isArray(slideshowMetaData.media)) {
    // Still transform URLs even if no metaData
    return mediaIds.map(media => ({
      ...media,
      downloadUrl: getAccessibleImageUrl(media.downloadUrl) || media.downloadUrl
    }));
  }

  return mediaIds.map((media) => {
    const mediaMeta = slideshowMetaData.media?.find((m: any) => {
      const mediaIdValue =
        typeof m.mediaId === 'object'
          ? (m.mediaId as any)?._id || (m.mediaId as any)?.$oid || m.mediaId
          : m.mediaId;
      const mediaId = typeof mediaIdValue === 'object' ? mediaIdValue?.toString() : mediaIdValue?.toString();
      return mediaId === media._id?.toString();
    });

    return {
      ...media,
      downloadUrl: getAccessibleImageUrl(media.downloadUrl) || media.downloadUrl,
      slideText: mediaMeta?.text || media.slideText || '',
      frameShape: mediaMeta?.frameShape || media.frameShape,
      frameSize: mediaMeta?.frameSize ?? media.frameSize ?? 'medium',
      graphics: mediaMeta?.graphics || media.graphics,
      imageSettings: mediaMeta?.imageSettings || media.imageSettings,
      crop: mediaMeta?.crop ?? media.crop,
      backgroundColor: mediaMeta?.backgroundColor || media.backgroundColor,
      templateId: mediaMeta?.templateId || media.templateId,
      elements: mediaMeta?.elements || media.elements,
    };
  });
}

/** Crop region in normalized 0-1 coordinates */
export type CropRegion = { x: number; y: number; width: number; height: number };

/**
 * Returns CSS styles to display only the cropped portion of an image.
 * Use wrapperStyle on the outer div (overflow hidden) and innerStyle on the div wrapping the img.
 */
export function getCroppedImageStyles(crop: CropRegion): { wrapperStyle: CSSProperties; innerStyle: CSSProperties } {
  const scaleX = 100 / crop.width;
  const scaleY = 100 / crop.height;
  return {
    wrapperStyle: { overflow: 'hidden', position: 'relative', width: '100%', height: '100%' },
    innerStyle: {
      position: 'absolute',
      left: `${-crop.x * scaleX}%`,
      top: `${-crop.y * scaleY}%`,
      width: `${scaleX}%`,
      height: `${scaleY}%`,
    },
  };
}

/** Animation variants for Framer Motion slide transitions */
export const ANIMATION_VARIANTS: Record<string, any> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.6, ease: 'easeInOut' },
  },
  zoom: {
    initial: { scale: 0.7, opacity: 0, filter: 'blur(5px)' },
    animate: { scale: 1, opacity: 1, filter: 'blur(0px)' },
    exit: { scale: 1.2, opacity: 0, filter: 'blur(5px)' },
    transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
  },
  flip: {
    initial: { rotateY: -90, opacity: 0, scale: 0.8 },
    animate: { rotateY: 0, opacity: 1, scale: 1 },
    exit: { rotateY: 90, opacity: 0, scale: 0.8 },
    transition: { duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] },
  },
  slide: {
    initial: { x: '100%', opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '-100%', opacity: 0 },
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

/** Get the animation variant for a given transition name */
export function getTransitionVariant(transition: string) {
  return ANIMATION_VARIANTS[transition.toLowerCase()] ?? ANIMATION_VARIANTS.fade;
}

/** Frame size options: percentage of container used by the frame (when a frame shape is applied) */
export type FrameSizeKey = 'small' | 'medium' | 'large';

export const FRAME_SIZE_OPTIONS: { value: FrameSizeKey; label: string; description: string }[] = [
  { value: 'small', label: 'Small', description: 'Compact frame' },
  { value: 'medium', label: 'Medium', description: 'Default size' },
  { value: 'large', label: 'Large', description: 'Big frame' },
];

/** Returns the CSS width/height percentage for the frame container based on frame size. */
export function getFrameSizePercent(frameSize?: FrameSizeKey | string | null): string {
  switch (frameSize) {
    case 'small':
      return '70%';
    case 'large':
      return '95%';
    case 'medium':
    default:
      return '85%';
  }
}

/** Frame options used in the frame selector dropdown */
export const FRAME_OPTIONS = [
  { value: 'none', label: 'None', description: 'Default style', icon: '□' },
  { value: 'square', label: 'Square', description: 'Sharp corners', icon: '▪' },
  { value: 'rounded', label: 'Rounded', description: 'Soft edges', icon: '▢' },
  { value: 'roundedRectangle', label: 'Rounded Rectangle', description: 'Gentle, modern', icon: '▭' },
  { value: 'oval', label: 'Oval', description: 'Elliptical', icon: '⬭' },
  { value: 'circle', label: 'Circle', description: 'Perfect round', icon: '●' },
  { value: 'vignette', label: 'Vignette', description: 'Soft fade edges', icon: '◉' },
  { value: 'featheredEdge', label: 'Feathered Edge', description: 'Peaceful', icon: '◎' },
  { value: 'arched', label: 'Arched', description: 'Traditional', icon: '⌒' },
  { value: 'cathedral', label: 'Cathedral', description: 'Sacred', icon: '⛪' },
  { value: 'cross', label: 'Cross', description: 'Christian symbol', icon: '✝' },
  { value: 'halo', label: 'Halo', description: 'Heavenly', icon: '◯' },
] as const;

/** Transition options for slideshow settings */
export const TRANSITION_OPTIONS = [
  { value: 'fade', label: 'Fade' },
  { value: 'slide', label: 'Slide' },
  { value: 'zoom', label: 'Zoom' },
  { value: 'flip', label: 'Flip' },
] as const;


/** Font options for slideshow text */
export const FONT_OPTIONS = [
  { value: 'var(--font-inter), sans-serif', label: 'Modern (Inter)' },
  { value: 'var(--font-playfair-display), serif', label: 'Classic (Playfair)' },
  { value: 'var(--font-cormorant-garamond), serif', label: 'Elegant (Cormorant)' },
  { value: 'var(--font-roboto), sans-serif', label: 'Clean (Roboto)' },
  { value: 'var(--font-lato), sans-serif', label: 'Simple (Lato)' },
  { value: 'var(--font-montserrat), sans-serif', label: 'Bold (Montserrat)' },
  { value: 'var(--font-open-sans), sans-serif', label: 'Neutral (Open Sans)' },
  { value: 'var(--font-dancing-script), cursive', label: 'Handwritten (Dancing Script)' },
  { value: 'var(--font-great-vibes), cursive', label: 'Calligraphy (Great Vibes)' },
] as const;

/** Text style options for slideshow text (weight + style) */
export const TEXT_STYLE_OPTIONS = [
  { value: 'normal', label: 'Normal', fontWeight: 'normal' as const, fontStyle: 'normal' as const },
  { value: 'bold', label: 'Bold', fontWeight: 'bold' as const, fontStyle: 'normal' as const },
  { value: 'italic', label: 'Italic', fontWeight: 'normal' as const, fontStyle: 'italic' as const },
  { value: 'boldItalic', label: 'Bold Italic', fontWeight: 'bold' as const, fontStyle: 'italic' as const },
] as const;

/** Default slideshow data state */
export const DEFAULT_SLIDESHOW_DATA: SlideshowData = {
  title: '',
  description: '',
  mediaIds: [],
  slideShowMetaData: {
    duration: '3',
    transition: 'fade',
    backgroundMusic: [],
    textBackgroundColor: '#0d1324',
    fontFamily: 'var(--font-playfair-display), serif',
    textColor: '#ffffff',
    fontWeight: 'normal',
    fontStyle: 'normal',
  },
};
