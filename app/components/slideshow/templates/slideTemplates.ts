import {
  SlideTemplateConfig,
  SlideTemplateId,
} from '../types/slideshow.types';

export const SLIDE_TEMPLATES: SlideTemplateConfig[] = [
  // ─── 1. Full Bleed ────────────────────────────────────────────────────
  {
    id: 'full-bleed',
    name: 'Full Bleed',
    description: 'Photo fills the entire slide for maximum visual impact',
    category: 'classic',
    elements: [
      {
        id: 'full-bleed-image',
        type: 'image',
        position: { x: 0, y: 0, width: 100, height: 100 },
        placeholder: 'Select a photo',
        isRequired: true,
      },
    ],
  },

  // ─── 2. Photo & Caption ───────────────────────────────────────────────
  {
    id: 'photo-caption',
    name: 'Photo & Caption',
    description: 'Large photo with a caption area below',
    category: 'classic',
    elements: [
      {
        id: 'photo-caption-image',
        type: 'image',
        position: { x: 5, y: 2, width: 90, height: 65 },
        placeholder: 'Select a photo',
        isRequired: true,
      },
      {
        id: 'photo-caption-text',
        type: 'text',
        position: { x: 10, y: 72, width: 80, height: 22 },
        defaultContent: '',
        placeholder: 'Write a caption or memory...',
        fontSize: 18,
        fontFamily: "'Cormorant Garamond', serif",
        fontColor: '#3D3B40',
        textAlign: 'center',
        isRequired: false,
      },
    ],
  },

  // ─── 3. Split Layout ──────────────────────────────────────────────────
  {
    id: 'split-layout',
    name: 'Split Layout',
    description: 'Photo on the left, text on the right',
    category: 'modern',
    elements: [
      {
        id: 'split-layout-image',
        type: 'image',
        position: { x: 2, y: 5, width: 48, height: 90 },
        placeholder: 'Select a photo',
        isRequired: true,
      },
      {
        id: 'split-layout-text',
        type: 'text',
        position: { x: 53, y: 5, width: 45, height: 90 },
        defaultContent: '',
        placeholder: 'Share a story or memory...',
        fontSize: 18,
        fontFamily: "'Cormorant Garamond', serif",
        fontColor: '#3D3B40',
        textAlign: 'left',
        isRequired: false,
      },
    ],
  },

  // ─── 4. Text Only ─────────────────────────────────────────────────────
  {
    id: 'text-only',
    name: 'Text Only',
    description: 'Elegant text on a deep gradient background',
    category: 'memorial',
    backgroundGradient:
      'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    elements: [
      {
        id: 'text-only-content',
        type: 'text',
        position: { x: 10, y: 15, width: 80, height: 70 },
        defaultContent: '',
        placeholder: 'Enter a quote, poem, or tribute...',
        fontSize: 24,
        fontFamily: "'Playfair Display', serif",
        fontColor: '#F5EFE6',
        textAlign: 'center',
        isRequired: true,
      },
    ],
  },

  // ─── 5. Photo Collage ─────────────────────────────────────────────────
  {
    id: 'photo-collage',
    name: 'Photo Collage',
    description: 'Three photos arranged in a collage layout',
    category: 'celebration',
    elements: [
      {
        id: 'collage-image-top-left',
        type: 'image',
        position: { x: 2, y: 2, width: 47, height: 45 },
        placeholder: 'Photo 1',
        isRequired: true,
      },
      {
        id: 'collage-image-top-right',
        type: 'image',
        position: { x: 51, y: 2, width: 47, height: 45 },
        placeholder: 'Photo 2',
        isRequired: false,
      },
      {
        id: 'collage-image-bottom',
        type: 'image',
        position: { x: 2, y: 50, width: 96, height: 45 },
        placeholder: 'Photo 3',
        isRequired: false,
      },
    ],
  },

  // ─── 6. Framed Photo ──────────────────────────────────────────────────
  {
    id: 'framed-photo',
    name: 'Framed Photo',
    description: 'Centered photo with an ornamental frame and name',
    category: 'memorial',
    backgroundGradient:
      'linear-gradient(135deg, #faf7f2 0%, #f5efe6 100%)',
    elements: [
      {
        id: 'framed-photo-image',
        type: 'image',
        position: { x: 15, y: 10, width: 70, height: 70 },
        placeholder: 'Select a photo',
        frameShape: 'rounded',
        isRequired: true,
      },
      {
        id: 'framed-photo-name',
        type: 'text',
        position: { x: 20, y: 83, width: 60, height: 12 },
        defaultContent: '',
        placeholder: 'Full name',
        fontSize: 22,
        fontFamily: "'Playfair Display', serif",
        fontColor: '#3D3B40',
        textAlign: 'center',
        isRequired: false,
      },
    ],
    decorativeElements: [
      {
        id: 'framed-photo-border',
        type: 'decorative',
        position: { x: 13, y: 8, width: 74, height: 74, zIndex: 0 },
        isRequired: false,
      },
    ],
  },

  // ─── 7. Remembrance ───────────────────────────────────────────────────
  {
    id: 'remembrance',
    name: 'Remembrance',
    description: 'Portrait photo with name, dates, and a heartfelt quote',
    category: 'memorial',
    backgroundGradient:
      'linear-gradient(180deg, #0d1324 0%, #1a1a2e 50%, #2d1b3d 100%)',
    elements: [
      {
        id: 'remembrance-photo',
        type: 'image',
        position: { x: 25, y: 5, width: 50, height: 50 },
        placeholder: 'Select a portrait photo',
        frameShape: 'circle',
        isRequired: true,
      },
      {
        id: 'remembrance-name',
        type: 'text',
        position: { x: 10, y: 58, width: 80, height: 12 },
        defaultContent: '',
        placeholder: 'Full name',
        fontSize: 28,
        fontFamily: "'Playfair Display', serif",
        fontColor: '#F5EFE6',
        textAlign: 'center',
        isRequired: false,
      },
      {
        id: 'remembrance-dates',
        type: 'text',
        position: { x: 15, y: 70, width: 70, height: 8 },
        defaultContent: '',
        placeholder: 'Birth year - Passing year',
        fontSize: 16,
        fontFamily: "'Cormorant Garamond', serif",
        fontColor: '#B8A9D9',
        textAlign: 'center',
        isRequired: false,
      },
      {
        id: 'remembrance-quote',
        type: 'text',
        position: { x: 10, y: 80, width: 80, height: 15 },
        defaultContent: '',
        placeholder: 'A favorite quote or loving tribute...',
        fontSize: 16,
        fontFamily: "'Cormorant Garamond', serif",
        fontColor: '#D4C5A9',
        textAlign: 'center',
        isRequired: false,
      },
    ],
  },

  // ─── 8. Title Slide ───────────────────────────────────────────────────
  {
    id: 'title-slide',
    name: 'Title Slide',
    description: 'Background image with a prominent title and subtitle overlay',
    category: 'modern',
    elements: [
      {
        id: 'title-slide-bg',
        type: 'image',
        position: { x: 0, y: 0, width: 100, height: 100, zIndex: 0 },
        placeholder: 'Select a background image',
        isRequired: true,
      },
      {
        id: 'title-slide-title',
        type: 'text',
        position: { x: 10, y: 30, width: 80, height: 25, zIndex: 2 },
        defaultContent: '',
        placeholder: 'Title text',
        fontSize: 36,
        fontFamily: "'Playfair Display', serif",
        fontColor: '#FFFFFF',
        textAlign: 'center',
        isRequired: false,
      },
      {
        id: 'title-slide-subtitle',
        type: 'text',
        position: { x: 15, y: 58, width: 70, height: 15, zIndex: 2 },
        defaultContent: '',
        placeholder: 'Subtitle or date',
        fontSize: 20,
        fontFamily: "'Cormorant Garamond', serif",
        fontColor: '#F5EFE6',
        textAlign: 'center',
        isRequired: false,
      },
    ],
  },
];

/**
 * Retrieve a template configuration by its identifier.
 */
export function getTemplateById(
  id: SlideTemplateId,
): SlideTemplateConfig | undefined {
  return SLIDE_TEMPLATES.find((t) => t.id === id);
}
