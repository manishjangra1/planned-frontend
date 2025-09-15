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
 * Creates a download link and safely handles the download process
 * @param url - The URL to download
 * @param filename - The filename for the download
 * @returns A cleanup function to remove the link
 */
export const createDownloadLink = (url: string, filename: string): (() => void) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  return safeAppendChild(link, document.body);
};

/**
 * Triggers a download and safely cleans up the link
 * @param url - The URL to download
 * @param filename - The filename for the download
 */
export const triggerDownload = (url: string, filename: string): void => {
  const cleanup = createDownloadLink(url, filename);
  const link = document.querySelector(`a[href="${url}"]`) as HTMLAnchorElement;
  
  if (link) {
    link.click();
    // Use setTimeout to ensure the click event is processed before cleanup
    setTimeout(() => {
      cleanup();
    }, 100);
  }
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

/**
 * Safely removes all elements matching a selector
 * @param selector - CSS selector for elements to remove
 * @param parent - The parent element (defaults to document.body)
 */
export const safeRemoveElementsBySelector = (selector: string, parent: Element = document.body): void => {
  const elements = parent.querySelectorAll(selector);
  elements.forEach(element => {
    safeRemoveChild(element, parent);
  });
};