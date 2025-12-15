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



