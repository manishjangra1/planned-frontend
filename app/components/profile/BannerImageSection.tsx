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
    <div className="mt-10">
      <div className="space-y-2">
        <div className='flex flex-wrap justify-between items-center gap-4'>
          <div className='space-y-2'>
            <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
              <ImagesIcon className="w-4 h-4 text-blue-500" />
              <span className='text-base'>Banner Image</span>
            </label>
            <p className="text-sm text-gray-500">
              {bannerImages.length > 0 
                ? `${bannerImages.length} banner image${bannerImages.length > 1 ? 's' : ''} selected`
                : 'Add wide horizontal banners (e.g. 1920×1080 px, up to 10MB each) for the best display'}
            </p>
          </div>
          {bannerImages.length === 0 && (
            <div>
              <Button className='px-10 text-lg' onClick={() => onOpenGallery(true)}>
                + Add Banner
              </Button>
            </div>
          )}
        </div>
        <div className="">
          {bannerImages.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {bannerImages.map((imageId) => {
                const image = allImages.find((img) => img._id === imageId);
                return image ? (
                  <div key={image._id} className="relative">
                    <img
                      src={image.downloadUrl}
                      alt={image.title}
                      className="h-40 w-72 rounded-lg object-cover"
                    />
                    <button
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white"
                      onClick={() => onRemoveBannerImage(image._id)}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default BannerImageSection;