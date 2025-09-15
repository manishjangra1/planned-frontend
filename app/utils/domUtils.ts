/**
 * DOM utility functions to prevent common DOM manipulation errors
 */

/**
 * Safely removes a DOM element from its parent
 * @param element - The element to remove
 * @param parent - The parent element (defaults to document.body)
 */
export const safeRemoveChild = (element: Element, parent: Element = document.body): void => {
  if (parent.contains(element)) {
    parent.removeChild(element);
  }
};

/**
 * Safely appends an element to a parent and returns a cleanup function
 * @param element - The element to append
 * @param parent - The parent element (defaults to document.body)
 * @returns A cleanup function that safely removes the element
 */
export const safeAppendChild = (element: Element, parent: Element = document.body): (() => void) => {
  parent.appendChild(element);
  return () => safeRemoveChild(element, parent);
};

/**
 * Creates a download link, triggers download, and safely cleans up
 * @param url - The URL to download
 * @param filename - The filename for the download
 */
export const triggerDownload = (url: string, filename: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  
  const cleanup = safeAppendChild(link);
  link.click();
  cleanup();
};

/**
 * Safely removes an element by ID
 * @param elementId - The ID of the element to remove
 * @param parent - The parent element (defaults to document.body)
 */
export const safeRemoveElementById = (elementId: string, parent: Element = document.body): void => {
  const element = document.getElementById(elementId);
  if (element) {
    safeRemoveChild(element, parent);
  }
};
