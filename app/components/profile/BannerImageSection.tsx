// app/components/profile/BannerImageSection.tsx
import React from 'react';
import { ImagesIcon, X } from 'lucide-react';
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
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <ImagesIcon className="w-3.5 h-3.5 text-gray-400" />
            Banner Image
          </p>
          {bannerImages.length > 0 && (
            <p className="text-[11px] text-gray-400 mt-0.5">{bannerImages.length} selected</p>
          )}
        </div>
        {bannerImages.length === 0 && (
          <button
            onClick={() => onOpenGallery(true)}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            + Add
          </button>
        )}
      </div>
      {bannerImages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {bannerImages.map((imageId) => {
            const image = allImages.find((img) => img._id === imageId);
            return image ? (
              <div key={image._id} className="relative">
                <img
                  src={image.downloadUrl}
                  alt={image.title}
                  className="h-24 w-full rounded-lg object-cover"
                />
                <button
                  aria-label="Remove banner image"
                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                  onClick={() => onRemoveBannerImage(image._id)}
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ) : null;
          })}
        </div>
      )}
      <p className="text-[11px] text-gray-400 mt-1.5">1920x1080, up to 50MB</p>
    </div>
  );
};
export default BannerImageSection;