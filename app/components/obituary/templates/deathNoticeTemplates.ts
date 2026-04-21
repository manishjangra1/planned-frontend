import { DeathNoticeTemplate, CANVAS_WIDTH } from '@/app/types/deathNotice';

const centerX = CANVAS_WIDTH / 2;

export const CLASSIC_TEMPLATE: DeathNoticeTemplate = {
  id: 'classic',
  name: 'Classic Elegance',
  background: {
    type: 'solid',
    color: '#FFFFFF'
  },
  elements: [
    {
      id: 'heading-1',
      type: 'text',
      role: 'heading',
      text: 'In Loving Memory Of',
      x: centerX,
      y: 80,
      width: 440,
      fontSize: 24,
      fontFamily: "'Times New Roman', serif",
      fill: '#1a1a1a',
      align: 'center'
    },
    {
      id: 'name-1',
      type: 'text',
      role: 'name',
      text: 'John Q. Public',
      x: centerX,
      y: 160,
      width: 440,
      fontSize: 48,
      fontFamily: "'Times New Roman', serif",
      fontStyle: 'bold',
      fill: '#000000',
      align: 'center'
    },
    {
      id: 'dates-1',
      type: 'text',
      role: 'dates',
      text: 'January 1, 1940 – April 20, 2026',
      x: centerX,
      y: 230,
      width: 440,
      fontSize: 20,
      fontFamily: "'Times New Roman', serif",
      fill: '#333333',
      align: 'center'
    },
    {
      id: 'placeholder-image',
      type: 'image',
      src: 'https://via.placeholder.com/300x400?text=Profile+Photo',
      x: centerX,
      y: 400,
      width: 250,
      height: 300,
    },
    {
      id: 'location-1',
      type: 'text',
      role: 'location',
      text: 'St. Mary’s Cathedral, New York',
      x: centerX,
      y: 600,
      width: 440,
      fontSize: 18,
      fontFamily: "'Times New Roman', serif",
      fill: '#1a1a1a',
      align: 'center'
    },
    {
      id: 'body-1',
      type: 'text',
      role: 'body',
      text: 'A life so beautifully lived deserves to be beautifully remembered. Please join us in celebrating his journey.',
      x: centerX,
      y: 650,
      width: 400,
      fontSize: 14,
      fontFamily: "'Times New Roman', serif",
      fill: '#4a4a4a',
      align: 'center'
    }
  ]
};

export const MODERN_TEMPLATE: DeathNoticeTemplate = {
  id: 'modern',
  name: 'Modern Minimalist',
  background: {
    type: 'gradient',
    gradient: ['#f8f9fa', '#e9ecef']
  },
  elements: [
    {
      id: 'name-modern',
      type: 'text',
      role: 'name',
      text: 'JANE DOE',
      x: centerX,
      y: 100,
      width: 460,
      fontSize: 56,
      fontFamily: "'Calibri', sans-serif",
      fontStyle: 'bold',
      fill: '#2c3e50',
      align: 'center'
    },
    {
      id: 'dates-modern',
      type: 'text',
      role: 'dates',
      text: '1950 - 2026',
      x: centerX,
      y: 170,
      width: 440,
      fontSize: 24,
      fontFamily: "'Calibri', sans-serif",
      fill: '#7f8c8d',
      align: 'center'
    },
    {
      id: 'image-modern',
      type: 'image',
      src: 'https://via.placeholder.com/300x300?text=Jane+Doe',
      x: centerX,
      y: 380,
      width: 320,
      height: 320,
    }
  ]
};

export const DEATH_NOTICE_TEMPLATES: DeathNoticeTemplate[] = [
  CLASSIC_TEMPLATE,
  MODERN_TEMPLATE
];
