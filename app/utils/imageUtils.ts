// Utility functions for handling image URLs and media display

// Session-level cache buster - changes on page load to force image refresh
let SESSION_CACHE_BUSTER = Date.now();

// Reset cache buster when page/navigation changes
if (typeof window !== 'undefined') {
  window.addEventListener('pageshow', () => {
    SESSION_CACHE_BUSTER = Date.now();
    console.log('[imageUtils] Session cache buster reset:', SESSION_CACHE_BUSTER);
  });
}

export const resetImageCache = () => {
  SESSION_CACHE_BUSTER = Date.now();
  console.log('[imageUtils] Manual cache buster reset:', SESSION_CACHE_BUSTER);
};

/**
 * Transforms media URLs to ensure they are accessible
 * Handles the case where backend returns /api/storage URLs that aren't publicly accessible
 * Adds cache-busting timestamp to ensure fresh image loads
 */
export const getAccessibleImageUrl = (downloadUrl: string | null): string | null => {
  if (!downloadUrl) {
    console.warn('[imageUtils] downloadUrl is null or empty');
    return null;
  }

  let processedUrl: string | null = null;

  // Handle the backend's API proxy URL format
  if (downloadUrl.includes('/api/v1/media/file/')) {
    const segments = downloadUrl.split('/api/v1/media/file/');
    if (segments.length > 1) {
      const mediaId = segments[1].split('?')[0]; // Remove any query params
      processedUrl = `/api/media/file/${mediaId}`;
      console.log('[imageUtils] Processing /api/v1/media/file/ URL:', processedUrl);
    }
  }
  // If the URL is already a full URL (http/https), use it as is
  // This supports direct external URLs
  else if (downloadUrl.startsWith('http://') || downloadUrl.startsWith('https://')) {
    processedUrl = downloadUrl;
    console.log('[imageUtils] Using full external URL:', processedUrl);
  }
  // If it's already a relative proxy URL, return as-is
  else if (downloadUrl.startsWith('/api/media/')) {
    processedUrl = downloadUrl;
    console.log('[imageUtils] Using existing /api/media/ URL:', processedUrl);
  }
  // Handle relative paths starting with /api/storage
  else if (downloadUrl.startsWith('/api/storage/')) {
    const mediaPath = downloadUrl.replace('/api/storage/', '');
    processedUrl = `/api/media/${mediaPath}`;
    console.log('[imageUtils] Converting /api/storage/ to /api/media/:', processedUrl);
  }
  // Handle other relative storage paths
  else if (downloadUrl.includes('/storage/')) {
    const segments = downloadUrl.split('/storage/');
    processedUrl = `/api/media/${segments[segments.length - 1]}`;
    console.log('[imageUtils] Converting storage path to /api/media/:', processedUrl);
  }
  // Handle other relative paths
  else if (downloadUrl.startsWith('/')) {
    processedUrl = downloadUrl;
    console.log('[imageUtils] Using relative path:', processedUrl);
  }
  // Fallback: append base URL if it's a relative path without leading slash
  else {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || '';
    processedUrl = `${baseUrl}/${downloadUrl}`;
    console.log('[imageUtils] Using fallback with base URL:', processedUrl);
  }

  // Add cache-busting parameters: session timestamp + request timestamp
  if (processedUrl) {
    const separator = processedUrl.includes('?') ? '&' : '?';
    const timestamp = Date.now();
    const finalUrl = `${processedUrl}${separator}s=${SESSION_CACHE_BUSTER}&t=${timestamp}`;
    console.log('[imageUtils] Added cache-busting timestamps:', finalUrl);
    return finalUrl;
  }

  console.warn('[imageUtils] Failed to process URL:', downloadUrl);
  return null;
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