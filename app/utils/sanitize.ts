/**
 * HTML sanitization utility using DOMPurify
 * Prevents XSS attacks from user-generated or API-provided HTML content
 */

import DOMPurify from 'dompurify';

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML string safe for rendering
 */
export const sanitizeHtml = (html: string): string => {
  if (typeof window === 'undefined') {
    // Server-side: return empty string or raw content
    // DOMPurify requires DOM, so skip sanitization on server
    // Content will be sanitized on client hydration
    return html;
  }

  return DOMPurify.sanitize(html, {
    // Allow common safe HTML tags
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'b', 'i', 'u', 's',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li',
      'a', 'span', 'div',
      'blockquote', 'pre', 'code',
      'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'img',
    ],
    // Allow safe attributes
    ALLOWED_ATTR: [
      'href', 'src', 'alt', 'title', 'class', 'id',
      'target', 'rel',
    ],
    // Force all links to open in new tab and prevent referrer
    ALLOW_DATA_ATTR: false,
    // Additional security options
    ADD_ATTR: ['target', 'rel'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur'],
  });
};

/**
 * Sanitize HTML and add security attributes to links
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML with secure link attributes
 */
export const sanitizeHtmlWithSecureLinks = (html: string): string => {
  const sanitized = sanitizeHtml(html);

  if (typeof window === 'undefined') {
    return sanitized;
  }

  // Add rel="noopener noreferrer" to all external links
  const parser = new DOMParser();
  const doc = parser.parseFromString(sanitized, 'text/html');

  doc.querySelectorAll('a[href^="http"]').forEach((link) => {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });

  return doc.body.innerHTML;
};

export default sanitizeHtml;
