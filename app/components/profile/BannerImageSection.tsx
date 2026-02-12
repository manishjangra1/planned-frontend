// app/components/profile/BannerImageSection.tsx
import React from 'react';
import { ImagesIcon, X } from 'lucide-react';
import Button from '@/app/components/ui/Button';
interface MediaItem {
  _id: string;
  title: string;
  downloadUrl: string;
  fileType: string;
  fileSize: number;
}
interface BannerImageSectionProps {
  bannerImages: string[];
  allImages: MediaItem[];
  onOpenGallery: (isBanner: boolean) => void;
  onRemoveBannerImage: (imageId: string) => void;
}
const BannerImageSection: React.FC<BannerImageSectionProps> = ({
  bannerImages,
  allImages,
  onOpenGallery,
  onRemoveBannerImage,
}) => {
  return (
    <div className="mt-4">
      <div className="space-y-2">
        <div className='flex flex-wrap justify-between items-center gap-3'>
          <div className='space-y-1'>
            <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
              <ImagesIcon className="w-4 h-4 text-blue-500" />
              <span className='text-base'>Banner Image</span>
            </label>
            {bannerImages.length > 0 && (
              <p className="text-xs text-gray-500">
                {bannerImages.length} banner image{bannerImages.length > 1 ? 's' : ''} selected
              </p>
            )}
          </div>
          {bannerImages.length === 0 && (
            <div className="relative group">
              <Button className='px-6 text-base' onClick={() => onOpenGallery(true)}>
                + Add Banner
              </Button>
              <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block z-50 pointer-events-none w-64">
                <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 shadow-xl">
                  <p className="font-medium mb-1">Recommended specifications:</p>
                  <p>• Dimensions: 1920×1080 px (or similar wide format)</p>
                  <p>• File size: Up to 10MB each</p>
                  <p>• Format: JPEG, PNG, GIF, or WebP</p>
                  <div className="absolute right-4 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
          )}
        </div>
        {bannerImages.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {bannerImages.map((imageId) => {
              const image = allImages.find((img) => img._id === imageId);
              return image ? (
                <div key={image._id} className="relative">
                  <img
                    src={image.downloadUrl}
                    alt={image.title}
                    className="h-32 w-56 rounded-lg object-cover"
                  />
                  <button
                    aria-label="Remove banner image"
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                    onClick={() => onRemoveBannerImage(image._id)}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : null;
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default BannerImageSection;