'use client';

import dynamic from 'next/dynamic';

const LazyQRCode = dynamic(() => import('react-qr-code'), { ssr: false });

export default LazyQRCode;
