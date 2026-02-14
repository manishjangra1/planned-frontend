'use client';

import { useState, useEffect } from 'react';

interface ResponsiveState {
  isMobile: boolean;   // < 768px
  isTablet: boolean;   // 768-1024px
  isDesktop: boolean;  // >= 1024px
  viewportWidth: number;
  viewportHeight: number;
}

/**
 * Shared responsive detection hook.
 *
 * Eliminates duplicated useState + resize listener patterns across
 * video/page.tsx, BookletView.tsx, BookletFloatingToolbar.tsx, and EnhancedTrifold.tsx.
 */
export function useResponsive(debounceMs = 100): ResponsiveState {
  const [state, setState] = useState<ResponsiveState>({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1024,
    viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 768,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setState({
        isMobile: w < 768,
        isTablet: w >= 768 && w < 1024,
        isDesktop: w >= 1024,
        viewportWidth: w,
        viewportHeight: h,
      });
    };

    // Initial measurement
    update();

    const handleResize = () => {
      if (debounceMs <= 0) {
        update();
        return;
      }
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(update, debounceMs);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [debounceMs]);

  return state;
}

export default useResponsive;
