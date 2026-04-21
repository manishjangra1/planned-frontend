'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface WatermarkProps {
  packageName?: string;
  showOnPrint?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  opacity?: number;
  children?: React.ReactNode;
}

export default function Watermark({ 
  packageName = 'Basic',
  showOnPrint = true,
  position = 'bottom-right',
  opacity = 0.5,
  children
}: WatermarkProps) {
  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'center': 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2'
  };

  return (
    <div className={`absolute ${positionClasses[position]} z-50 ${showOnPrint ? 'print:block' : 'print:hidden'}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity }}
        className="text-xs text-gray-500 bg-white/80 backdrop-blur-sm px-2 py-1 rounded shadow-sm"
      >
        <p className="font-medium">My Life, My Story</p>
        <p className="text-[10px]">{packageName} Package</p>
        {children}
      </motion.div>
    </div>
  );
}

export function ContentDisclaimer({ 
  type = 'default',
  className = ''
}: { 
  type?: 'default' | 'slideshow' | 'memorial' | 'obituary';
  className?: string;
}) {
  const disclaimers = {
    default: 'Created with My Life, My Story digital memorial platform',
    slideshow: 'This slideshow was created using My Life, My Story. Content may be subject to copyright.',
    memorial: 'Digital memorial created and preserved by My Life, My Story',
    obituary: 'This obituary was digitally created using My Life, My Story memorial services'
  };

  return (
    <div className={`text-center text-xs text-gray-400 mt-8 print:block ${className}`}>
      <p>{disclaimers[type]}</p>
      <p className="mt-1">© {new Date().getFullYear()} My Life, My Story. All rights reserved.</p>
    </div>
  );
}

export function PDFWatermark({ 
  packageName = 'Basic',
  pageNumber,
  totalPages
}: { 
  packageName?: string;
  pageNumber?: number;
  totalPages?: number;
}) {
  return (
    <div className="absolute bottom-0 left-0 right-0 px-8 py-4 text-xs text-gray-400 flex justify-between items-center print:flex">
      <div>
        <p>My Life, My Story • {packageName} Package</p>
      </div>
      {pageNumber && totalPages && (
        <div>
          <p>Page {pageNumber} of {totalPages}</p>
        </div>
      )}
      <div className="text-right">
        <p>© {new Date().getFullYear()} All rights reserved</p>
      </div>
    </div>
  );
}

export function VideoWatermark({ 
  packageName = 'Basic',
  duration
}: { 
  packageName?: string;
  duration?: string;
}) {
  return (
    <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs">
      <p className="font-medium">My Life, My Story</p>
      <p className="text-[10px] opacity-80">{packageName} • {duration}</p>
    </div>
  );
}

export function QRCodeWatermark({ 
  url
}: { 
  url: string;
}) {
  return (
    <div className="text-center mt-4">
      <p className="text-xs text-gray-500 mb-1">Scan to view online memorial</p>
      <p className="text-[10px] text-gray-400">{url}</p>
    </div>
  );
}

export function BrandingWatermark({ 
  className = '', 
  showMusicBlurb = false,
  style = {}
}: { 
  className?: string;
  showMusicBlurb?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div 
      className={`pointer-events-none select-none z-[9999] ${className}`}
      style={style}
    >
      <div className="flex flex-col items-end gap-1.5">
        {/* <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-md px-3 py-2 rounded-xl shadow-lg border border-white/50"> */}
          <img src="/favicon.ico" alt="Logo" className="w-8 h-8 object-contain" aria-hidden="true" />
          {/* <div className="flex flex-col items-start leading-none">
            <span className="text-[10px] font-black tracking-[0.2em] text-[#425586] uppercase whitespace-nowrap">My Life My Story</span>
            <span className="text-[8px] font-medium text-[#425586] opacity-60 uppercase mt-0.5">Legacy Preserved</span>
          </div> */}
        {/* </div> */}
        {showMusicBlurb && (
          <div className="bg-black/30 backdrop-blur-[2px] px-2.5 py-1 rounded-md max-w-[180px] text-right">
            <p className="text-[7px] leading-[1.2] text-white/80 font-medium italic">
              "We do not own the rights to the music used in the video display. All rights belong to the creating artist."
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
