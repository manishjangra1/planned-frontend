// Utility functions for handling image URLs and media display

/**
 * Transforms media URLs to ensure they are accessible
 * Handles the case where backend returns /api/storage URLs that aren't publicly accessible
 */
export const getAccessibleImageUrl = (downloadUrl: string): string => {
  if (!downloadUrl) return '';

  console.log('Original downloadUrl:', downloadUrl);

  // If the URL is already a full URL (http/https), use it as is
  if (downloadUrl.startsWith('http://') || downloadUrl.startsWith('https://')) {
    console.log('Using full URL as-is:', downloadUrl);
    return downloadUrl;
  }

  // If it's a relative path starting with /api/storage, transform to use our proxy
  if (downloadUrl.startsWith('/api/storage/')) {
    // Extract the path after /api/storage/
    const mediaPath = downloadUrl.replace('/api/storage/', '');
    // Use our Next.js API proxy route
    const proxiedUrl = `/api/media/${mediaPath}`;
    console.log('Transforming /api/storage URL to proxy:', proxiedUrl);
    return proxiedUrl;
  }

  // If it's a backend media URL pattern, also proxy it
  if (downloadUrl.includes('/storage/') || downloadUrl.includes('/media/')) {
    // Try to extract the filename/path
    const pathSegments = downloadUrl.split('/');
    const filename = pathSegments[pathSegments.length - 1];
    const proxiedUrl = `/api/media/${filename}`;
    console.log('Transforming storage URL to proxy:', proxiedUrl);
    return proxiedUrl;
  }

  // Handle other relative paths
  if (downloadUrl.startsWith('/')) {
    console.log('Using relative path as-is:', downloadUrl);
    return downloadUrl;
  }

  // If it's a relative path without leading slash, add the base URL
  const fullUrl = `${process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL || ''}/${downloadUrl}`;
  console.log('Adding base URL:', fullUrl);
  return fullUrl;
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