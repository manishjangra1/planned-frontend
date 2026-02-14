/**
 * Color validation and conversion utilities.
 *
 * Extracted from identical implementations in:
 * - FloatingToolbar.tsx (lines 156-202)
 * - EditToolsSidebar.tsx (same functions)
 */

/**
 * Validate if a color string is a valid CSS color.
 */
export function isValidColor(color: string): boolean {
  if (!color || color.trim() === '' || typeof document === 'undefined') return false;

  try {
    const tempElement = document.createElement('div');
    tempElement.style.color = '';
    tempElement.style.color = color;
    return tempElement.style.color !== '';
  } catch {
    return false;
  }
}

/**
 * Convert any valid CSS color to hex format.
 * Returns '#FAFAF7' as fallback for invalid/empty colors.
 */
export function colorToHex(color: string): string {
  if (
    !color ||
    color.trim() === '' ||
    typeof document === 'undefined' ||
    typeof window === 'undefined'
  ) {
    return '#FAFAF7';
  }

  // Already hex
  if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color)) {
    if (color.length === 4) {
      return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`.toUpperCase();
    }
    return color.toUpperCase();
  }

  try {
    const tempElement = document.createElement('div');
    tempElement.style.color = color;
    document.body.appendChild(tempElement);
    const computedColor = window.getComputedStyle(tempElement).color;
    document.body.removeChild(tempElement);

    const rgbMatch = computedColor.match(
      /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/
    );
    if (rgbMatch) {
      const r = parseInt(rgbMatch[1], 10);
      const g = parseInt(rgbMatch[2], 10);
      const b = parseInt(rgbMatch[3], 10);
      return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    }
  } catch {
    // Conversion failed, return default
  }

  return '#FAFAF7';
}
