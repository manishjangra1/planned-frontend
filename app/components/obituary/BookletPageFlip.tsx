'use client';

import React, { useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import dynamic from 'next/dynamic';

const HTMLFlipBook = dynamic(() => import('react-pageflip'), { ssr: false });

export const PAGE_SIZES_FLIP = {
  A4: { pixelWidth: 794, pixelHeight: 1123 },
  A5: { pixelWidth: 559, pixelHeight: 794 },
} as const;

export type PageSizeFlip = 'A4' | 'A5';

export interface BookletPageFlipRef {
  flipNext: () => void;
  flipPrev: () => void;
  getCurrentPageIndex: () => number;
}

export interface BookletPageFlipProps {
  /** Page content: array of React nodes, each one full page (same dimensions as book page) */
  children: React.ReactNode[];
  pageSize: PageSizeFlip;
  /** Display scale (0–1). Spread: typically 0.45–0.5, single: 0.6–0.7 */
  scale?: number;
  /** Show first/last as hard covers */
  showCover?: boolean;
  /** Called when page changes (e.g. after flip) */
  onFlip?: (e: { data: number }) => void;
  /** Optional class for the flip book container */
  className?: string;
  /** Optional style for the flip book container */
  style?: React.CSSProperties;
}

const BookletPageFlipInner = forwardRef<BookletPageFlipRef, BookletPageFlipProps>(
  (
    {
      children,
      pageSize,
      scale = 0.5,
      showCover = true,
      onFlip,
      className = '',
      style = {},
    },
    ref
  ) => {
    const flipBookRef = useRef<{ pageFlip: () => any } | null>(null);

    const dims = PAGE_SIZES_FLIP[pageSize];
    const pageWidth = Math.round(dims.pixelWidth * scale);
    const pageHeight = Math.round(dims.pixelHeight * scale);
    const bookWidth = pageWidth * 2;
    const bookHeight = pageHeight;

    useImperativeHandle(
      ref,
      () => ({
        flipNext: () => {
          const pf = flipBookRef.current?.pageFlip?.();
          if (pf && typeof pf.flipNext === 'function') pf.flipNext();
        },
        flipPrev: () => {
          const pf = flipBookRef.current?.pageFlip?.();
          if (pf && typeof pf.flipPrev === 'function') pf.flipPrev();
        },
        getCurrentPageIndex: () => {
          const pf = flipBookRef.current?.pageFlip?.();
          if (pf && typeof pf.getCurrentPageIndex === 'function') return pf.getCurrentPageIndex();
          return 0;
        },
      }),
      []
    );

    const handleFlip = useCallback(
      (e: any) => {
        onFlip?.(e);
      },
      [onFlip]
    );

    const pages = Array.isArray(children) ? children : React.Children.toArray(children);
    const pageList = pages.filter(Boolean);

    if (pageList.length === 0) {
      return (
        <div className={className} style={{ ...style, width: bookWidth, height: bookHeight, background: '#f3f4f6' }}>
          <div className="flex items-center justify-center h-full text-gray-500">No pages</div>
        </div>
      );
    }

    const flipProps = {
      width: pageWidth,
      height: pageHeight,
      size: 'fixed' as const,
      minWidth: 0,
      maxWidth: 9999,
      minHeight: 0,
      maxHeight: 9999,
      showCover,
      drawShadow: true,
      flippingTime: 700,
      usePortrait: false,
      startZIndex: 0,
      autoSize: false,
      maxShadowOpacity: 0.5,
      startPage: 0,
      mobileScrollSupport: true,
      clickEventForward: true,
      useMouseEvents: true,
      swipeDistance: 30,
      showPageCorners: true,
      disableFlipByClick: false,
      className,
      style: { ...style, width: pageWidth, height: bookHeight },
      onFlip: handleFlip,
    };

    return (
      <HTMLFlipBook ref={flipBookRef} {...flipProps}>
        {pageList.map((child, i) => (
          <div
            key={i}
            style={{
              width: pageWidth,
              height: pageHeight,
              overflow: 'hidden',
              backgroundColor: '#fff',
              boxSizing: 'border-box',
            }}
          >
            {child}
          </div>
        ))}
      </HTMLFlipBook>
    );
  }
);

BookletPageFlipInner.displayName = 'BookletPageFlip';

export const BookletPageFlip = BookletPageFlipInner;
