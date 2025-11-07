/**
 * Trifold Template Configuration
 * Following SOLID principles - Single Responsibility: Each template defines its own design
 */

export type TrifoldTemplateType = 'classic' | 'elegant' | 'modern' | 'traditional' | 'minimalist' | 'floral' | 
  'floral-roses' | 'floral-vines' | 'geometric-circles' | 'geometric-diamonds' | 'ornamental-scrolls' | 'ornamental-leaves';

export type TrifoldTemplateCategory = 'design' | 'graphics';

export interface TrifoldTemplateConfig {
  id: TrifoldTemplateType;
  name: string;
  description: string;
  previewImage?: string;
  category: TrifoldTemplateCategory;
  pattern?: {
    type: 'floral' | 'geometric' | 'ornamental';
    style: string;
  };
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
    category: 'design',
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
    category: 'design',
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
    category: 'design',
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
    category: 'design',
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
    category: 'design',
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
    category: 'design',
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
  // Graphics Templates with Patterns
  'floral-roses': {
    id: 'floral-roses',
    name: 'Roses Pattern',
    description: 'Elegant rose pattern with soft pastel colors',
    category: 'graphics',
    pattern: {
      type: 'floral',
      style: 'roses',
    },
    colorScheme: {
      primary: '#C85C8E',
      secondary: '#B8860B',
      accent: '#FFB6C1',
      background: '#FFF8F0',
      text: '#4A4A4A',
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Lora', serif",
    },
  },
  'floral-vines': {
    id: 'floral-vines',
    name: 'Vine Pattern',
    description: 'Delicate vine pattern with natural green tones',
    category: 'graphics',
    pattern: {
      type: 'floral',
      style: 'vines',
    },
    colorScheme: {
      primary: '#6B8E6B',
      secondary: '#8B7A6B',
      accent: '#90EE90',
      background: '#F5F5DC',
      text: '#3E4A3E',
    },
    fonts: {
      heading: "'Dancing Script', cursive",
      body: "'Lora', serif",
    },
  },
  'geometric-circles': {
    id: 'geometric-circles',
    name: 'Circle Pattern',
    description: 'Modern geometric circles with contemporary styling',
    category: 'graphics',
    pattern: {
      type: 'geometric',
      style: 'circles',
    },
    colorScheme: {
      primary: '#2C3E50',
      secondary: '#34495E',
      accent: '#3498DB',
      background: '#FFFFFF',
      text: '#2C2C2C',
    },
    fonts: {
      heading: "'Montserrat', sans-serif",
      body: "'Roboto', sans-serif",
    },
  },
  'geometric-diamonds': {
    id: 'geometric-diamonds',
    name: 'Diamond Pattern',
    description: 'Sophisticated diamond pattern with elegant lines',
    category: 'graphics',
    pattern: {
      type: 'geometric',
      style: 'diamonds',
    },
    colorScheme: {
      primary: '#1A1A2E',
      secondary: '#16213E',
      accent: '#7B68EE',
      background: '#F8F9FA',
      text: '#1A1A2E',
    },
    fonts: {
      heading: "'Playfair Display', serif",
      body: "'Open Sans', sans-serif",
    },
  },
  'ornamental-scrolls': {
    id: 'ornamental-scrolls',
    name: 'Scroll Pattern',
    description: 'Classic ornamental scrolls with traditional elegance',
    category: 'graphics',
    pattern: {
      type: 'ornamental',
      style: 'scrolls',
    },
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
  'ornamental-leaves': {
    id: 'ornamental-leaves',
    name: 'Leaf Pattern',
    description: 'Decorative leaf pattern with natural beauty',
    category: 'graphics',
    pattern: {
      type: 'ornamental',
      style: 'leaves',
    },
    colorScheme: {
      primary: '#556B2F',
      secondary: '#6B8E23',
      accent: '#9ACD32',
      background: '#F5F5DC',
      text: '#3E4A3E',
    },
    fonts: {
      heading: "'Cormorant Garamond', serif",
      body: "'Lato', sans-serif",
    },
  },
};

export const DEFAULT_TEMPLATE: TrifoldTemplateType = 'classic';

