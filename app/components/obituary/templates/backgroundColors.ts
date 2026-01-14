/**
 * Background/Paper Color Options for Obituaries
 * Provides predefined background colors that can be applied to any template
 */

export type BackgroundColorType = 
  | 'white' 
  | 'black' 
  | 'gray' 
  | 'blue' 
  | 'light-blue' 
  | 'emerald-green' 
  | 'lavender' 
  | 'purple' 
  | 'pink' 
  | 'red' 
  | 'golden-yellow';

export interface BackgroundColorOption {
  id: BackgroundColorType;
  name: string;
  color: string;
  textColor: string; // Recommended text color for readability
  description: string;
}

export const BACKGROUND_COLORS: Record<BackgroundColorType, BackgroundColorOption> = {
  white: {
    id: 'white',
    name: 'White',
    color: '#FAFAF7',
    textColor: '#1F2937',
    description: 'Classic white paper - timeless and elegant'
  },
  black: {
    id: 'black',
    name: 'Black',
    color: '#000000',
    textColor: '#FFFFFF',
    description: 'Sophisticated black - modern and dignified'
  },
  gray: {
    id: 'gray',
    name: 'Gray',
    color: '#9CA3AF',
    textColor: '#FFFFFF',
    description: 'Neutral gray - professional and balanced'
  },
  blue: {
    id: 'blue',
    name: 'Blue',
    color: '#93C5FD',
    textColor: '#FFFFFF',
    description: 'Calming blue - peaceful and serene'
  },
  'light-blue': {
    id: 'light-blue',
    name: 'Light Blue',
    color: '#EAF2FF',
    textColor: '#1E3A8A',
    description: 'Soft light blue - gentle and comforting'
  },
  'emerald-green': {
    id: 'emerald-green',
    name: 'Emerald Green',
    color: '#D1FAE5',
    textColor: '#FFFFFF',
    description: 'Vibrant emerald green - natural and peaceful'
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender',
    color: '#EDE9FE',
    textColor: '#4C1D95',
    description: 'Soft lavender - gentle and spiritual'
  },
  purple: {
    id: 'purple',
    name: 'Purple',
    color: '#C7B8EA',
    textColor: '#FFFFFF',
    description: 'Rich purple - regal and meaningful'
  },
  pink: {
    id: 'pink',
    name: 'Pink',
    color: '#FBCFE8',
    textColor: '#FFFFFF',
    description: 'Soft pink - tender and loving'
  },
  red: {
    id: 'red',
    name: 'Red',
    color: '#F4C2C2',
    textColor: '#FFFFFF',
    description: 'Bold red - passionate and heartfelt'
  },
  'golden-yellow': {
    id: 'golden-yellow',
    name: 'Golden Yellow',
    color: '#F6E7B7',
    textColor: '#78350F',
    description: 'Warm golden yellow - bright and celebratory'
  }
};

export const BACKGROUND_COLOR_LIST: BackgroundColorOption[] = Object.values(BACKGROUND_COLORS);

/**
 * Get background color by ID
 */
export const getBackgroundColor = (id: BackgroundColorType): BackgroundColorOption => {
  return BACKGROUND_COLORS[id] || BACKGROUND_COLORS.white;
};

/**
 * Check if a background color is dark (needs light text)
 */
export const isDarkBackground = (color: string): boolean => {
  // Remove # if present
  const hex = color.replace('#', '');
  
  // Convert to RGB
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  
  return luminance < 0.5;
};

