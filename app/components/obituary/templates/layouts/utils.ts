/**
 * Shared Utilities for Layout Components
 * Color manipulation and theme utilities
 */

const sanitizeHex = (hex: string): string => {
  if (!hex) return '000000';
  let cleaned = hex.trim().replace('#', '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map((char) => `${char}${char}`).join('');
  }
  if (cleaned.length !== 6) {
    return '000000';
  }
  return cleaned.toUpperCase();
};

const toHex = (value: number): string => value.toString(16).padStart(2, '0');

const adjustColorChannel = (channel: number, amount: number, lighten: boolean): number => {
  const ratio = Math.max(0, Math.min(1, amount));
  if (lighten) {
    return Math.min(255, Math.round(channel + (255 - channel) * ratio));
  }
  return Math.max(0, Math.round(channel * (1 - ratio)));
};

const adjustHexColor = (hex: string, amount: number, lighten: boolean): string => {
  const sanitized = sanitizeHex(hex);
  const r = parseInt(sanitized.slice(0, 2), 16);
  const g = parseInt(sanitized.slice(2, 4), 16);
  const b = parseInt(sanitized.slice(4, 6), 16);

  const newR = adjustColorChannel(Number.isNaN(r) ? 0 : r, amount, lighten);
  const newG = adjustColorChannel(Number.isNaN(g) ? 0 : g, amount, lighten);
  const newB = adjustColorChannel(Number.isNaN(b) ? 0 : b, amount, lighten);

  return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
};

export const lightenColor = (hex: string, amount = 0.1): string => adjustHexColor(hex, amount, true);
export const darkenColor = (hex: string, amount = 0.1): string => adjustHexColor(hex, amount, false);

/**
 * Typography Scale Utilities
 * Based on research standards for obituary templates
 */
export interface TypographyScale {
  primary: string;    // Name: 28-36pt
  secondary: string;   // Dates: 14-18pt
  body: string;        // Body text: 10-12pt
  caption: string;     // Captions: 8-10pt
  lineHeight: {
    primary: string;
    secondary: string;
    body: string;
    caption: string;
  };
}

export const getTypographyScale = (templateType?: string): TypographyScale => {
  // Default typography scale based on research standards
  const defaultScale: TypographyScale = {
    primary: '32pt',      // Name - prominent
    secondary: '16pt',    // Dates - secondary
    body: '11pt',         // Body text - readable
    caption: '9pt',       // Captions - subtle
    lineHeight: {
      primary: '1.2',
      secondary: '1.4',
      body: '1.7',        // 1.6-1.8 range for readability
      caption: '1.5',
    },
  };

  // Template-specific adjustments
  switch (templateType) {
    case 'minimalist':
      return {
        ...defaultScale,
        primary: '36pt',    // Larger for minimalist emphasis
        body: '12pt',       // Slightly larger for readability
      };
    case 'modern':
      return {
        ...defaultScale,
        primary: '30pt',
        body: '11pt',
      };
    case 'traditional':
    case 'classic':
      return {
        ...defaultScale,
        primary: '34pt',    // Traditional emphasis
        secondary: '18pt',  // More prominent dates
      };
    case 'floral':
    case 'elegant':
      return {
        ...defaultScale,
        primary: '32pt',
        secondary: '16pt',
        body: '11pt',
      };
    default:
      return defaultScale;
  }
};

/**
 * Photo Sizing Utilities
 * Based on research standards for obituary templates
 */
export interface PhotoSizes {
  frontCover: {
    width: string;   // 3-4 inches
    height: string;
    maxWidth: string;
  };
  insidePage: {
    width: string;   // 2-3 inches for single photos
    height: string;
    maxWidth: string;
  };
  insidePageSmall: {
    width: string;   // 1.5-2 inches for multiple photos
    height: string;
    maxWidth: string;
  };
}

export const getPhotoSizes = (): PhotoSizes => ({
  frontCover: {
    width: '3.5in',      // 3-4 inches as per research
    height: '4in',
    maxWidth: '100%',
  },
  insidePage: {
    width: '2.5in',      // 2-3 inches for single photos
    height: '3in',
    maxWidth: '100%',
  },
  insidePageSmall: {
    width: '2in',        // 1.5-2 inches for multiple photos
    height: '2.5in',
    maxWidth: '100%',
  },
});

/**
 * Photo border styles for consistent framing
 */
export const getPhotoBorderStyle = (color: string, style: 'solid' | 'dashed' | 'dotted' = 'solid') => ({
  border: `2px ${style} ${color}`,
  borderRadius: '8px',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
});

/**
 * Decorative Elements Utilities
 * Based on research - borders, corners, dividers, symbols
 */

export type BorderStyle = 'none' | 'solid' | 'dashed' | 'dotted' | 'ornate' | 'floral' | 'geometric';
export type DividerStyle = 'solid' | 'dashed' | 'dotted' | 'decorative';

/**
 * Get decorative border style based on template type
 */
export const getDecorativeBorder = (
  style: BorderStyle,
  color: string,
  thickness: string = '2px'
): React.CSSProperties => {
  switch (style) {
    case 'ornate':
      return {
        border: `${thickness} solid ${color}`,
        borderRadius: '12px',
        boxShadow: `0 2px 8px ${color}40, inset 0 1px 0 ${color}20`,
      };
    case 'floral':
      return {
        border: `${thickness} dashed ${color}`,
        borderRadius: '16px',
        boxShadow: `0 2px 4px ${color}30`,
      };
    case 'geometric':
      return {
        border: `${thickness} solid ${color}`,
        borderRadius: '4px',
        boxShadow: `0 2px 6px ${color}20`,
      };
    case 'dashed':
      return {
        border: `${thickness} dashed ${color}`,
        borderRadius: '8px',
      };
    case 'dotted':
      return {
        border: `${thickness} dotted ${color}`,
        borderRadius: '8px',
      };
    case 'solid':
      return {
        border: `${thickness} solid ${color}`,
        borderRadius: '8px',
      };
    default:
      return {};
  }
};

/**
 * Get decorative divider style
 */
export const getDividerStyle = (
  style: DividerStyle,
  color: string,
  thickness: string = '1px'
): React.CSSProperties => {
  switch (style) {
    case 'decorative':
      return {
        borderTop: `${thickness} solid ${color}`,
        borderBottom: `${thickness} solid ${color}`,
        padding: '0.1in 0',
        margin: '0.15in 0',
      };
    case 'dashed':
      return {
        borderTop: `${thickness} dashed ${color}`,
        margin: '0.15in 0',
      };
    case 'dotted':
      return {
        borderTop: `${thickness} dotted ${color}`,
        margin: '0.15in 0',
      };
    default:
      return {
        borderTop: `${thickness} solid ${color}`,
        margin: '0.15in 0',
      };
  }
};

/**
 * Corner decoration component props
 */
export interface CornerDecorationProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size?: number;
  color?: string;
  style?: 'circle' | 'square' | 'floral' | 'geometric';
  opacity?: number;
}

/**
 * Generate corner decoration styles
 */
export const getCornerDecorationStyle = ({
  position,
  size = 40,
  color = '#000000',
  style = 'circle',
  opacity = 0.4,
}: CornerDecorationProps): React.CSSProperties => {
  const positionStyles: Record<string, React.CSSProperties> = {
    'top-left': { top: '0.15in', left: '0.15in' },
    'top-right': { top: '0.15in', right: '0.15in' },
    'bottom-left': { bottom: '0.15in', left: '0.15in' },
    'bottom-right': { bottom: '0.15in', right: '0.15in' },
  };

  const shapeStyles: Record<string, string> = {
    circle: '50%',
    square: '0',
    floral: '50% 0 50% 0',
    geometric: '0 50% 0 50%',
  };

  return {
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    border: `2px solid ${color}`,
    borderRadius: shapeStyles[style] || '50%',
    opacity,
    ...positionStyles[position],
  };
};

/**
 * Symbol SVG path data for religious and decorative templates
 * These can be used to create SVG elements in components
 */
export const SymbolPaths = {
  cross: "M12 2L12 22M2 12L22 12",
  dove: "M12 2C8 2 5 5 5 9C5 13 8 16 12 16M12 2C16 2 19 5 19 9C19 13 16 16 12 16M12 16L12 22",
  heart: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  flower: {
    circle: "M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",
    lines: "M12 2L12 6M12 18L12 22M2 12L6 12M18 12L22 12",
    diagonals: "M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93"
  }
};

export const createThemedColors = (scheme?: {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}) => {
  const fallback = {
    primary: '#3E2723',
    secondary: '#654321',
    accent: '#D2691E',
    background: '#FAF0E6',
    text: '#3E2723',
  };

  const colors = {
    primary: scheme?.primary || fallback.primary,
    secondary: scheme?.secondary || fallback.secondary,
    accent: scheme?.accent || fallback.accent,
    background: scheme?.background || fallback.background,
    text: scheme?.text || fallback.text,
  };

  return {
    cream: lightenColor(colors.background, 0.05),
    creamLight: lightenColor(colors.background, 0.1),
    creamOffWhite: lightenColor(colors.background, 0.18),
    brownDark: colors.primary,
    brownMedium: colors.secondary,
    brownLight: lightenColor(colors.secondary, 0.18),
    brownAccent: colors.accent,
    textDark: colors.text,
    textMedium: lightenColor(colors.text, 0.35),
  };
};



