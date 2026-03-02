'use client';

import React, { useState, useCallback, useRef } from 'react';
import Cropper from 'react-easy-crop';
import type { Area } from 'react-easy-crop';
import { X, Check, Loader2 } from 'lucide-react';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

export interface CropRegion {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Pixel crop area (from react-easy-crop, in natural image coordinates) */
export interface PixelCropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Result passed to onApply: the cropped image as a blob (mobile-gallery style: only cropped area remains). */
export interface CroppedImageResult {
  croppedImageBlob: Blob;
}

interface ImageCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  /** Current crop (0-1). If set, used as initial crop in the cropper. */
  initialCrop?: CropRegion | null;
  /** Called with the cropped image blob. Parent should upload and replace the slide image (crop is then full). */
  onApply: (result: CroppedImageResult) => void;
}

/** Load image and return a Promise of the HTMLImageElement. */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.addEventListener('load', () => resolve(img));
    img.addEventListener('error', (e) => reject(e));
    img.src = src;
  });
}

/**
 * Create a blob containing only the cropped portion of the image (mobile-gallery style).
 * croppedAreaPixels is in natural image coordinates (from react-easy-crop).
 */
async function createCroppedImageBlob(
  imageSrc: string,
  pixelCrop: PixelCropArea,
  mimeType: string = 'image/jpeg',
  quality: number = 0.92
): Promise<Blob> {
  const image = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2d context not available');
  ctx.drawImage(
    image,
    pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, // source rect
    0, 0, pixelCrop.width, pixelCrop.height // dest rect
  );
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to create blob'))),
      mimeType,
      quality
    );
  });
}

const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  initialCrop,
  onApply,
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(() =>
    initialCrop
      ? {
          x: initialCrop.x * 100,
          y: initialCrop.y * 100,
          width: initialCrop.width * 100,
          height: initialCrop.height * 100,
        }
      : { x: 0, y: 0, width: 100, height: 100 }
  );
  const croppedAreaPixelsRef = useRef<PixelCropArea | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  // react-easy-crop passes (croppedAreaPercentages, croppedAreaPixels); pixels are in natural image coords
  const onCropComplete = useCallback((croppedAreaPercentages: Area, croppedAreaPixels: Area) => {
    setCroppedArea(croppedAreaPercentages);
    croppedAreaPixelsRef.current = {
      x: croppedAreaPixels.x,
      y: croppedAreaPixels.y,
      width: croppedAreaPixels.width,
      height: croppedAreaPixels.height,
    };
  }, []);

  const handleApply = useCallback(async () => {
    if (!croppedArea || croppedArea.width <= 0 || croppedArea.height <= 0) return;
    const url = getAccessibleImageUrl(imageUrl) || imageUrl || '';
    if (!url) return;
    let pixelCrop = croppedAreaPixelsRef.current;
    if (!pixelCrop || pixelCrop.width <= 0 || pixelCrop.height <= 0) {
      // Fallback: compute from percentages (e.g. user applied without moving crop)
      const img = await loadImage(url);
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      pixelCrop = {
        x: Math.round((croppedArea.x / 100) * nw),
        y: Math.round((croppedArea.y / 100) * nh),
        width: Math.round((croppedArea.width / 100) * nw),
        height: Math.round((croppedArea.height / 100) * nh),
      };
      if (pixelCrop.width <= 0 || pixelCrop.height <= 0) return;
    }
    setIsApplying(true);
    try {
      const blob = await createCroppedImageBlob(url, pixelCrop);
      onApply({ croppedImageBlob: blob });
      onClose();
    } catch (err) {
      console.error('Crop failed:', err);
      throw err;
    } finally {
      setIsApplying(false);
    }
  }, [croppedArea, imageUrl, onApply, onClose]);

  if (!isOpen) return null;

  const url = getAccessibleImageUrl(imageUrl) || '';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Crop image</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApply}
              disabled={!croppedArea || isApplying}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#425586] text-white hover:bg-[#354670] disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isApplying ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-4 h-4" />}
              {isApplying ? 'Applying…' : 'Apply'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="relative flex-1 min-h-[400px] bg-gray-900">
          <Cropper
            image={url}
            crop={crop}
            zoom={zoom}
            aspect={undefined}
            onCropChange={setCrop}
            onCropComplete={onCropComplete}
            onZoomChange={setZoom}
            cropShape="rect"
            showGrid={true}
            initialCroppedAreaPercentages={initialCrop ? { x: initialCrop.x * 100, y: initialCrop.y * 100, width: initialCrop.width * 100, height: initialCrop.height * 100 } : undefined}
          />
        </div>
        <div className="px-4 py-3 border-t border-gray-200 flex items-center gap-4">
          <label className="text-sm font-medium text-gray-700">Zoom</label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="flex-1 max-w-xs h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-[#425586]"
          />
          <span className="text-sm text-gray-500 tabular-nums">{Math.round(zoom * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;
