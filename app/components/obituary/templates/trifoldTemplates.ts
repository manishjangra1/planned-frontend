/**
 * Trifold Template Configuration
 * Following SOLID principles - Single Responsibility: Each template defines its own design
 */

export type TrifoldTemplateType = 'classic' | 'elegant' | 'modern' | 'traditional' | 'minimalist' | 'floral';

export interface TrifoldTemplateConfig {
  id: TrifoldTemplateType;
  name: string;
  description: string;
  previewImage?: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
}

export const TRIFOLD_TEMPLATES: Record<TrifoldTemplateType, TrifoldTemplateConfig> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    description: 'Timeless design with traditional colors and elegant typography',
    colorScheme: {
      primary: '#425586',
      secondary: '#2a3654',
      accent: '#7B68EE',
      background: '#f8f9fa',
      text: '#333333',
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Open Sans', sans-serif",
    },
  },
  elegant: {
    id: 'elegant',
    name: 'Elegant',
    description: 'Sophisticated design with refined colors and graceful layouts',
    colorScheme: {
      primary: '#2C3E50',
      secondary: '#34495E',
      accent: '#E8D5B7',
      background: '#FDFCFB',
      text: '#2C2C2C',
    },
    fonts: {
      heading: "'Cormorant Garamond', serif",
      body: "'Lato', sans-serif",
    },
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary design with clean lines and bold colors',
    colorScheme: {
      primary: '#1A1A2E',
      secondary: '#16213E',
      accent: '#0F3460',
      background: '#FFFFFF',
      text: '#1A1A2E',
    },
    fonts: {
      heading: "'Montserrat', sans-serif",
      body: "'Roboto', sans-serif",
    },
  },
  traditional: {
    id: 'traditional',
    name: 'Traditional',
    description: 'Classic memorial design with warm, comforting colors',
    colorScheme: {
      primary: '#8B4513',
      secondary: '#654321',
      accent: '#D2691E',
      background: '#FFF8DC',
      text: '#3E2723',
    },
    fonts: {
      heading: "'Merriweather', serif",
      body: "'Source Sans Pro', sans-serif",
    },
  },
  minimalist: {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean and simple design focusing on content',
    colorScheme: {
      primary: '#000000',
      secondary: '#333333',
      accent: '#666666',
      background: '#FFFFFF',
      text: '#1A1A1A',
    },
    fonts: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif",
    },
  },
  floral: {
    id: 'floral',
    name: 'Floral',
    description: 'Gentle design with soft colors and decorative elements',
    colorScheme: {
      primary: '#6B8E6B',
      secondary: '#8B7A6B',
      accent: '#D4A574',
      background: '#F5F5DC',
      text: '#4A4A4A',
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Lora', serif",
    },
  },
};

export const DEFAULT_TEMPLATE: TrifoldTemplateType = 'classic';

