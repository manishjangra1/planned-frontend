/**
 * Color Adaptation Utilities
 * Dynamically adapts colors based on background to ensure accessibility and visual harmony
 */

/**
 * Convert hex color to RGB
 */
const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
    const sanitized = hex.replace('#', '');

    if (sanitized.length !== 6) {
        return null;
    }

    const r = parseInt(sanitized.substring(0, 2), 16);
    const g = parseInt(sanitized.substring(2, 4), 16);
    const b = parseInt(sanitized.substring(4, 6), 16);

    if (isNaN(r) || isNaN(g) || isNaN(b)) {
        return null;
    }

    return { r, g, b };
};

/**
 * Convert RGB to hex
 */
const rgbToHex = (r: number, g: number, b: number): string => {
    const toHex = (n: number) => {
        const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

/**
 * Calculate relative luminance (WCAG formula)
 */
const getLuminance = (hex: string): number => {
    const rgb = hexToRgb(hex);
    if (!rgb) return 0;

    const { r, g, b } = rgb;

    // Convert to sRGB
    const rsRGB = r / 255;
    const gsRGB = g / 255;
    const bsRGB = b / 255;

    // Apply gamma correction
    const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
    const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
    const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

    // Calculate luminance
    return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
};

/**
 * Check if background is dark
 */
export const isDark = (hex: string): boolean => {
    return getLuminance(hex) < 0.5;
};

/**
 * Calculate contrast ratio between two colors (WCAG formula)
 */
export const getContrastRatio = (foreground: string, background: string): number => {
    const l1 = getLuminance(foreground);
    const l2 = getLuminance(background);

    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);

    return (lighter + 0.05) / (darker + 0.05);
};

/**
 * Check if two colors have good contrast (WCAG AA compliance)
 */
export const hasGoodContrast = (foreground: string, background: string, largeText = false): boolean => {
    const ratio = getContrastRatio(foreground, background);
    return largeText ? ratio >= 3 : ratio >= 4.5;
};

/**
 * Lighten or darken a color
 */
const adjustColor = (hex: string, amount: number): string => {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;

    const { r, g, b } = rgb;

    if (amount > 0) {
        // Lighten
        const newR = r + (255 - r) * amount;
        const newG = g + (255 - g) * amount;
        const newB = b + (255 - b) * amount;
        return rgbToHex(newR, newG, newB);
    } else {
        // Darken
        const factor = 1 + amount;
        return rgbToHex(r * factor, g * factor, b * factor);
    }
};

/**
 * Get optimal text color based on background
 */
export const getAdaptiveTextColor = (backgroundColor: string): {
    heading: string;
    label: string;
    body: string;
} => {
    const dark = isDark(backgroundColor);

    if (dark) {
        // Dark background - use light text
        return {
            heading: '#FFFFFF',
            label: '#E5E7EB',
            body: '#F3F4F6',
        };
    } else {
        // Light background - use dark text with good contrast
        return {
            heading: '#4B5563',  // Darker gray for better readability
            label: '#6B7280',
            body: '#4B5563',     // Darker for body text too
        };
    }
};

/**
 * Get optimal border color based on background
 */
export const getAdaptiveBorderColor = (backgroundColor: string, opacity: number = 0.5): string => {
    const dark = isDark(backgroundColor);

    if (dark) {
        // Dark background - use lighter borders (30% lighter than background)
        const lightColor = adjustColor(backgroundColor, 0.3);
        const rgb = hexToRgb(lightColor);
        if (!rgb) return `rgba(255, 255, 255, ${opacity})`;
        return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
    } else {
        // Light background - use slightly darker shade of the background color for subtle borders
        const darkerColor = adjustColor(backgroundColor, -0.1);  // More subtle - only 10% darker
        const rgb = hexToRgb(darkerColor);
        if (!rgb) return `rgba(107, 114, 128, ${opacity})`;  // Fallback to gray
        return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
    }
};

/**
 * Get optimal shadow based on background
 */
export const getAdaptiveShadow = (
    backgroundColor: string,
    intensity: 'subtle' | 'medium' | 'strong' = 'subtle'
): string => {
    const dark = isDark(backgroundColor);

    const intensityMap = {
        subtle: { blur: 8, opacity: 0.06 },
        medium: { blur: 12, opacity: 0.1 },
        strong: { blur: 20, opacity: 0.15 },
    };

    const { blur, opacity } = intensityMap[intensity];

    if (dark) {
        // Dark background - use lighter shadows
        return `0 2px ${blur}px rgba(255, 255, 255, ${opacity})`;
    } else {
        // Light background - use dark shadows
        return `0 2px ${blur}px rgba(0, 0, 0, ${opacity})`;
    }
};

/**
 * Get main background color for the front cover panel
 * This returns a 65% tint of the selected color for a softer look
 */
export const getMainBackground = (pageBackground: string): string => {
    const rgb = hexToRgb(pageBackground);
    if (!rgb) return pageBackground;

    // Blend with white at 35% white, 65% color
    const blendedR = Math.round(255 * 0.35 + rgb.r * 0.65);
    const blendedG = Math.round(255 * 0.35 + rgb.g * 0.65);
    const blendedB = Math.round(255 * 0.35 + rgb.b * 0.65);

    return rgbToHex(blendedR, blendedG, blendedB);
};

/**
 * Get subtle background for other panels
 * Returns a very light tint/shade of the selected color (15% visibility)
 */
export const getAdaptiveCardBackground = (pageBackground: string): string => {
    const rgb = hexToRgb(pageBackground);
    if (!rgb) return '#FAFAF7';  // Fallback to off-white

    const dark = isDark(pageBackground);

    if (dark) {
        // Dark background - blend with white at 85% white, 15% color
        const blendedR = Math.round(255 * 0.85 + rgb.r * 0.15);
        const blendedG = Math.round(255 * 0.85 + rgb.g * 0.15);
        const blendedB = Math.round(255 * 0.85 + rgb.b * 0.15);
        return rgbToHex(blendedR, blendedG, blendedB);
    } else {
        // Light background - blend with white at 85% white, 15% color
        const blendedR = Math.round(255 * 0.85 + rgb.r * 0.15);
        const blendedG = Math.round(255 * 0.85 + rgb.g * 0.15);
        const blendedB = Math.round(255 * 0.85 + rgb.b * 0.15);
        return rgbToHex(blendedR, blendedG, blendedB);
    }
};

/**
 * Get complementary accent color
 */
export const getComplementaryAccent = (backgroundColor: string): string => {
    const rgb = hexToRgb(backgroundColor);
    if (!rgb) return '#059669'; // Default muted green

    const dark = isDark(backgroundColor);

    if (dark) {
        // For dark backgrounds, use a vibrant but not too bright accent
        return '#10B981'; // Emerald green
    } else {
        // For light backgrounds, use muted green
        return '#059669';
    }
};

/**
 * Get complete adaptive color scheme
 */
export interface AdaptiveColorScheme {
    text: {
        heading: string;
        label: string;
        body: string;
    };
    border: string;
    borderSubtle: string;
    shadow: string;
    shadowMedium: string;
    mainBg: string;      // For front cover - full selected color
    cardBg: string;      // For other panels - subtle variation
    accent: string;
}

export const getAdaptiveColorScheme = (backgroundColor: string): AdaptiveColorScheme => {
    return {
        text: getAdaptiveTextColor(backgroundColor),
        border: getAdaptiveBorderColor(backgroundColor, 0.5),
        borderSubtle: getAdaptiveBorderColor(backgroundColor, 0.4),
        shadow: getAdaptiveShadow(backgroundColor, 'subtle'),
        shadowMedium: getAdaptiveShadow(backgroundColor, 'medium'),
        mainBg: getMainBackground(backgroundColor),
        cardBg: getAdaptiveCardBackground(backgroundColor),
        accent: getComplementaryAccent(backgroundColor),
    };
};
