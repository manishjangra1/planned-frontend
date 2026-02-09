/**
 * Image helper utilities for handling image sources and fallbacks
 */

/**
 * Get image source with fallback for S3/AWS images
 * @param src - The image source URL
 * @param fallback - Fallback image path (default: /img/default-avatar.jpg)
 * @returns Valid image source or fallback
 */
export const getImageSrc = (src: any, fallback: string = '/img/default-avatar.jpg'): string => {
  // If no source provided, use fallback
  if (!src) return fallback;

  // Handle object inputs (e.g. from API response)
  if (typeof src === 'object') {
    if (src.downloadUrl) return getImageSrc(src.downloadUrl, fallback);
    if (src.url) return getImageSrc(src.url, fallback);
    if (src.src) return getImageSrc(src.src, fallback);
    return fallback;
  }

  // Ensure src is a string
  if (typeof src !== 'string') return fallback;

  // If it's an S3/AWS URL and we're in development, use fallback
  // Note: This check uses strict string methods safe after the type check above
  if (process.env.NODE_ENV === 'development') {
    if (src.includes('amazonaws.com') || src.includes('s3.')) {
      console.warn(`S3 image not available in development: ${src}`);
      return fallback;
    }
  }

  // If it's an absolute URL starting with http, return as is
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }

  // If it's a relative path, ensure it starts with /
  if (!src.startsWith('/')) {
    return `/${src}`;
  }

  return src;
};

/**
 * Get base URL for API requests
 * @returns Base URL for the application
 */
export const getBaseUrl = (): string => {
  return process.env.NEXT_PUBLIC_API_URL || '';
};

/**
 * Get media source with appropriate fallback based on type
 * @param src - The media source URL
 * @param type - Type of media (image, video, audio)
 * @returns Valid media source or type-appropriate fallback
 */
export const getMediaSrc = (src: string | null | undefined, type: 'image' | 'video' | 'audio' = 'image'): string => {
  const fallbacks = {
    image: '/img/default-avatar.jpg',
    video: '/img/banner-vid.mp4',
    audio: '/img/audio.svg'
  };

  // If src is provided and it's from API, construct full URL
  if (src) {
    // If it's already a full URL, return as is
    if (src.startsWith('http://') || src.startsWith('https://')) {
      return src;
    }

    // If it starts with /api/, construct full URL using base URL
    if (src.startsWith('/api/') || src.startsWith('api/')) {
      const baseUrl = getBaseUrl();
      return `${baseUrl}${src.startsWith('/') ? src : '/' + src}`;
    }
  }

  return getImageSrc(src, fallbacks[type]);
};

/**
 * Handle image loading error by setting a fallback
 * @param event - The error event
 * @param fallback - Fallback image path
 */
export const handleImageError = (
  event: React.SyntheticEvent<HTMLImageElement, Event>,
  fallback: string = '/img/default-avatar.jpg'
): void => {
  const img = event.currentTarget;

  // Prevent infinite loop by checking if we're already showing the fallback
  if (img.src !== fallback && !img.src.endsWith(fallback)) {
    console.warn(`Image failed to load: ${img.src}, using fallback`);
    img.src = fallback;
  }
};

/**
 * Check if an image URL is from S3/AWS
 * @param url - The image URL to check
 * @returns Boolean indicating if it's an S3 URL
 */
export const isS3Url = (url: string): boolean => {
  return url.includes('amazonaws.com') || url.includes('s3.');
};

/**
 * Get appropriate fallback for different content types
 * @param contentType - Type of content
 * @returns Appropriate fallback image path
 */
export const getFallbackImage = (contentType: string = 'default'): string => {
  const fallbacks: Record<string, string> = {
    default: '/img/default-avatar.jpg',
    profile: '/img/profile.jpg',
    gallery: '/img/gallery-1.png',
    memorial: '/img/memorial.avif',
    obituary: '/img/memorial-park.jpg',
    timeline: '/img/sunrise-over-the-lake-and-water.jpg',
    video: '/img/video-obituary.png',
    voice: '/img/voice-obituary.png'
  };

  return fallbacks[contentType] || fallbacks.default;
};