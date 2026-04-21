/**
 * Centralized URL service for generating consistent QR codes and share links
 * This ensures all URLs follow the same pattern across the application
 */

import { safeAppendChild } from './domUtils';

export class URLService {
  private static instance: URLService;
  private baseUrl: string = '';

  private constructor() {
    if (typeof window !== 'undefined') {
      this.baseUrl = window.location.origin;
    }
  }

  public static getInstance(): URLService {
    if (!URLService.instance) {
      URLService.instance = new URLService();
    }
    return URLService.instance;
  }

  /**
   * Generate profile public URL
   * @param userSlug - The user's public profile slug
   * @returns Complete profile URL
   */
  public getProfileUrl(userSlug: string): string {
    if (!userSlug) {
      throw new Error('User slug is required for profile URL');
    }
    return `${this.baseUrl}/public/profiles/${userSlug}`;
  }

  /**
   * Generate obituary public URL
   * @param obituarySlug - The obituary's public slug
   * @param type - The type of obituary (voice, video, trifold, booklet)
   * @returns Complete obituary URL
   */
  public getObituaryUrl(obituarySlug: string, type: string): string {
    if (!obituarySlug) {
      throw new Error('Obituary slug is required for obituary URL');
    }
    if (!type) {
      throw new Error('Obituary type is required for obituary URL');
    }
    return `${this.baseUrl}/public/obituary/${obituarySlug}?type=${type}`;
  }

  /**
   * Generate QR code URL using external QR service
   * @param targetUrl - The URL to encode in the QR code
   * @param size - QR code size (default: 200x200)
   * @returns QR code image URL
   */
  public getQRCodeUrl(targetUrl: string, size: string = '200x200'): string {
    if (!targetUrl) {
      throw new Error('Target URL is required for QR code');
    }
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}&data=${encodeURIComponent(targetUrl)}`;
  }

  /**
   * Generate profile QR code URL
   * @param userSlug - The user's public profile slug
   * @param size - QR code size (default: 200x200)
   * @returns QR code image URL for profile
   */
  public getProfileQRCodeUrl(userSlug: string, size: string = '200x200'): string {
    const profileUrl = this.getProfileUrl(userSlug);
    return this.getQRCodeUrl(profileUrl, size);
  }

  /**
   * Generate obituary QR code URL
   * @param obituarySlug - The obituary's public slug
   * @param type - The type of obituary
   * @param size - QR code size (default: 200x200)
   * @returns QR code image URL for obituary
   */
  public getObituaryQRCodeUrl(obituarySlug: string, type: string, size: string = '200x200'): string {
    const obituaryUrl = this.getObituaryUrl(obituarySlug, type);
    return this.getQRCodeUrl(obituaryUrl, size);
  }

  /**
   * Generate slideshow public URL
   * @param userSlug - The user's public profile slug
   * @returns Complete slideshow URL pointing to /my-preview?option=slideshow
   */
  public getSlideshowUrl(userSlug: string): string {
    if (!userSlug) {
      throw new Error('User slug is required for slideshow URL');
    }
    return `${this.baseUrl}/public/slideshow/${userSlug}`;
  }

  /**
   * Copy URL to clipboard
   * @param url - The URL to copy
   * @returns Promise that resolves when copy is complete
   */
  public async copyToClipboard(url: string): Promise<void> {
    if (!url) {
      throw new Error('URL is required for clipboard copy');
    }
    
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
    } else {
      // Fallback for older browsers - using safe DOM manipulation
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      
      // Use safe DOM manipulation to prevent removeChild errors
      const cleanup = safeAppendChild(textArea, document.body);
      
      try {
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
      } finally {
        // Always cleanup, even if copy fails
        cleanup();
      }
    }
  }

  /**
   * Share URL using native share API if available
   * @param url - The URL to share
   * @param title - Optional title for the share
   * @param text - Optional text for the share
   * @returns Promise that resolves when share is complete
   */
  public async shareUrl(url: string, title?: string, text?: string): Promise<void> {
    if (!url) {
      throw new Error('URL is required for sharing');
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'Share',
          text: text || '',
          url: url
        });
      } catch (error) {
        // User cancelled or error occurred, fallback to clipboard
        await this.copyToClipboard(url);
      }
    } else {
      // Fallback to clipboard copy
      await this.copyToClipboard(url);
    }
  }
}

// Export singleton instance
export const urlService = URLService.getInstance();
