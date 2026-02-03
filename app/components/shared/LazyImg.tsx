'use client';

import React from 'react';

type LazyImgProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  /**
   * Force eager loading for above-the-fold or critical images.
   * Defaults to lazy for performance.
   */
  eager?: boolean;
};

const LazyImg = React.forwardRef<HTMLImageElement, LazyImgProps>(
  ({ eager = false, ...props }, ref) => {
    return (
      <img
        ref={ref}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        {...props}
      />
    );
  }
);

LazyImg.displayName = 'LazyImg';

export default LazyImg;

