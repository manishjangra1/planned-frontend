// Utility functions for handling image URLs and media display

/**
 * Transforms media URLs to ensure they are accessible
 * Handles the case where backend returns /api/storage URLs that aren't publicly accessible
 */
export const getAccessibleImageUrl = (downloadUrl: string | null): string | null => {
  if (!downloadUrl) return null;

  // Handle the backend's API proxy URL format
  if (downloadUrl.includes('/api/v1/media/file/')) {
    const segments = downloadUrl.split('/api/v1/media/file/');
    if (segments.length > 1) {
      const mediaId = segments[1].split('?')[0]; // Remove any query params
      return `/api/media/file/${mediaId}`;
    }
  }

  // If the URL is already a full URL (http/https), use it as is
  // This supports direct external URLs
  if (downloadUrl.startsWith('http://') || downloadUrl.startsWith('https://')) {
    return downloadUrl;
  }

  // If it's already a relative proxy URL, return as-is
  if (downloadUrl.startsWith('/api/media/')) {
    return downloadUrl;
  }

  // Handle relative paths starting with /api/storage
  if (downloadUrl.startsWith('/api/storage/')) {
    const mediaPath = downloadUrl.replace('/api/storage/', '');
    return `/api/media/${mediaPath}`;
  }

  // Handle other relative storage paths
  if (downloadUrl.includes('/storage/')) {
    const segments = downloadUrl.split('/storage/');
    return `/api/media/${segments[segments.length - 1]}`;
  }

  // Handle other relative paths
  if (downloadUrl.startsWith('/')) {
    return downloadUrl;
  }

  // Fallback: append base URL if it's a relative path without leading slash
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
  return `${baseUrl}/${downloadUrl}`;
};

/**
 * Validates if an image URL is accessible
 * @param url - The image URL to validate
 * @returns Promise<boolean> - True if the image is accessible
 */
export const validateImageUrl = async (url: string): Promise<boolean> => {
  if (!url) return false;

  try {
    const response = await fetch(url, { method: 'HEAD' });
    return response.ok;
  } catch (error) {
    return false;
  }
};

/**
 * Gets a fallback image URL for when the main image fails to load
 */
export const getFallbackImageUrl = (): string => {
  // Return a data URL for a simple placeholder
  return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbGw9IiNGM0Y0RjYiLz48cGF0aCBkPSJNNzUgNzVIMTI1VjEyNUg3NVY3NVoiIGZpbGw9IiM5Q0EzQUYiLz48L3N2Zz4=';
};

/**
 * Default placeholder for profile images
 */
export const getProfilePlaceholder = (): string => {
  return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSIxMDAiIGZpbGw9IiNGM0Y0RjYiLz48Y2lyY2xlIGN4PSIxMDAiIGN5PSI4MCIgcj0iMzAiIGZpbGw9IiM5Q0EzQUYiLz48cGF0aCBkPSJNNTAgMTYwQzUwIDEzNS4xIDcxLjEgMTE1IDk2IDExNUgxMDRDMTI4LjkgMTE1IDE1MCAxMzUuMSAxNTAgMTYwVjE4MEg1MFYxNjBaIiBmaWxsPSIjOUNBM0FGIi8+PC9zdmc+';
};