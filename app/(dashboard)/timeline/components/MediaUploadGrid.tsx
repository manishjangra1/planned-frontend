'use client';

import { X, Image as ImageIcon, Video } from 'lucide-react';
import { motion } from 'framer-motion';

interface MediaUploadGridProps {
  // Gallery
  confirmedGalleryItems: any[];
  onRemoveGalleryItem: (index: number) => void;
  onOpenGallery: () => void;

  // Existing media (edit mode only)
  existingImages?: Array<string | { downloadUrl?: string; url?: string }>;
  deletedImages?: string[];
  onRemoveExistingImage?: (index: number) => void;
  existingVideo?: string | { downloadUrl?: string; url?: string } | null;
  deleteVideoFlag?: boolean;
  onRemoveExistingVideo?: () => void;

  loading?: boolean;
}

export default function MediaUploadGrid({
  confirmedGalleryItems,
  onRemoveGalleryItem,
  onOpenGallery,
  existingImages,
  deletedImages = [],
  onRemoveExistingImage,
  existingVideo,
  deleteVideoFlag = false,
  onRemoveExistingVideo,
  loading = false,
}: MediaUploadGridProps) {
  // Get existing video URL for preview
  const getExistingVideoUrl = (): string | null => {
    if (!existingVideo || deleteVideoFlag) return null;
    if (typeof existingVideo === 'string') return existingVideo;
    return existingVideo?.downloadUrl || existingVideo?.url || null;
  };

  const existingVideoUrl = getExistingVideoUrl();

  return (
    <div className="pt-4 border-t border-gray-200">
      <label className="block text-sm font-semibold text-gray-700 mb-4">
        Media & Memories
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {/* Select from Gallery */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onOpenGallery}
          className="aspect-square rounded-xl bg-gradient-to-br from-[#425586]/5 to-[#7B68EE]/5 border-2 border-dashed border-[#425586]/20 hover:border-[#425586]/50 flex flex-col items-center justify-center gap-3 transition group"
        >
          <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
            <ImageIcon className="w-6 h-6 text-[#425586]" />
          </div>
          <span className="text-sm font-semibold text-[#425586]">From Gallery</span>
        </motion.button>

        {/* Confirmed Gallery Items */}
        {confirmedGalleryItems.map((item, index) => (
          <motion.div
            key={`gallery-${item._id}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`relative group aspect-square rounded-xl overflow-hidden border border-gray-200 ${item.fileType === 'video' ? 'bg-gray-900' : 'bg-gray-50'}`}
          >
            {item.fileType === 'video' ? (
              <>
                <video
                  src={item.downloadUrl || item.url}
                  className="w-full h-full object-cover opacity-80"
                  muted
                  preload="metadata"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <Video className="w-8 h-8 text-white opacity-80" />
                </div>
              </>
            ) : (
              <img
                src={item.downloadUrl || item.url}
                alt={item.title || 'Gallery Image'}
                className="w-full h-full object-cover"
              />
            )}
            <div className={`absolute top-2 left-2 px-2 py-0.5 text-white text-[10px] rounded-full backdrop-blur-sm ${item.fileType === 'video' ? 'bg-blue-500/80' : 'bg-[#425586]/80'}`}>
              {item.fileType === 'video' ? 'Video' : 'Gallery'}
            </div>
            <button
              type="button"
              onClick={() => onRemoveGalleryItem(index)}
              className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.div>
        ))}

        {/* Existing Images (edit mode) */}
        {existingImages?.map((img, index) => {
          let imageUrl: string | null = null;
          if (typeof img === 'string') imageUrl = img;
          else if (img?.downloadUrl) imageUrl = img.downloadUrl;
          else if (img?.url) imageUrl = img.url;

          if (!imageUrl || deletedImages.includes(imageUrl)) return null;

          return (
            <motion.div
              key={`existing-${index}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
            >
              <img
                src={imageUrl}
                alt={`Existing ${index}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
                }}
              />
              {onRemoveExistingImage && (
                <button
                  type="button"
                  onClick={() => onRemoveExistingImage(index)}
                  className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </motion.div>
          );
        })}

        {/* Existing Video Preview */}
        {existingVideoUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-900"
          >
            <video src={existingVideoUrl} className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Video className="w-8 h-8 text-white opacity-80" />
            </div>
            <div className="absolute top-2 left-2 px-2 py-0.5 bg-blue-500/80 text-white text-[10px] rounded-full backdrop-blur-sm">
              Video
            </div>
            {onRemoveExistingVideo && (
              <button
                type="button"
                onClick={() => onRemoveExistingVideo()}
                className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
