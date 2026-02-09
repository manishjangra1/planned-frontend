// app/components/profile/GalleryDialog.tsx
import React, { useRef } from 'react';
import { Image, Camera, Check, RefreshCw } from 'lucide-react';
import { formatFileSize } from '@/app/utils/helpers';
import { ALLOWED_FILE_TYPES } from '@/app/services/constant';
import { toast } from 'sonner';
import SafeImage from '@/app/components/ui/SafeImage';
interface MediaItem {
  _id: string;
  title: string;
  downloadUrl: string;
  fileType: string;
  fileSize: number;
}
interface GalleryDialogProps {
  isOpen: boolean;
  onClose: () => void;
  allImages: MediaItem[];
  isBannerSelection: boolean;
  selectedProfileImage: string | null;
  selectedBannerImages: string[];
  onSelectProfileImage: (imageId: string, imageUrl: string) => void;
  onSelectBannerImage: (imageId: string) => void;
  onUploadNewImage: (e: React.ChangeEvent<HTMLInputElement>, isBannerUpload?: boolean) => void;
  onRefreshImages?: () => void;
}
const GalleryDialog: React.FC<GalleryDialogProps> = ({
  isOpen,
  onClose,
  allImages,
  isBannerSelection,
  selectedProfileImage,
  selectedBannerImages,
  onSelectProfileImage,
  onSelectBannerImage,
  onUploadNewImage,
  onRefreshImages,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Debug logging
  React.useEffect(() => {
    if (isOpen) {
      console.log('GalleryDialog - allImages:', allImages);
      console.log('GalleryDialog - allImages length:', allImages?.length);
      console.log('GalleryDialog - isBannerSelection:', isBannerSelection);
    }
  }, [isOpen, allImages, isBannerSelection]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (25MB limit for comprehensive format support)
    const MAX_FILE_SIZE_MB = 25;
    const fileSizeMB = file.size / (1024 * 1024);

    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast.error(
        `File size (${fileSizeMB.toFixed(1)}MB) exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please choose a smaller image.`
      );
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Validate file type using comprehensive format support
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'image/bmp', 'image/tiff', 'image/tif', 'image/svg+xml', 'image/ico',
      'image/x-icon', 'image/vnd.microsoft.icon', 'image/heic', 'image/heif',
      'image/avif', 'image/jp2', 'image/jpx', 'image/jpm', 'image/mj2',
      'image/psd', 'image/raw', 'image/cr2', 'image/nef', 'image/arw',
      'image/dng', 'image/x-canon-cr2', 'image/x-nikon-nef', 'image/x-sony-arw'
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a valid image file. Supported formats: JPEG, PNG, GIF, WebP, BMP, TIFF, SVG, ICO, HEIC, HEIF, AVIF, RAW formats, and more.');
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Call the original handler if validation passes
    onUploadNewImage(e, isBannerSelection);

    // Reset file input after upload
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50">
      <div className="bg-white px-4 py-6 rounded-lg shadow-lg xl:max-w-[820px] max-w-[90%]">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-700 flex items-center">
              <Image className="w-5 h-5 mr-2 text-blue-600" />
              {isBannerSelection ? 'Select Banner Images' : 'Select Profile Image'}
            </h4>
            {onRefreshImages && (
              <button
                onClick={onRefreshImages}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>
            )}
          </div>
          {isBannerSelection && (
            <p className="text-sm text-gray-500 mb-2">
              Please select a wide horizontal banner (e.g. 1280×720 px or 1920×1080 px, only 1 image, up to 10MB) for the best display.
            </p>
          )}
          <div className="rounded-xl p-3 mb-4 text-center transition-colors bg-blue-50/30  md:max-h-[calc(100vh-200px)] max-h-[calc(100vh-300px)] overflow-y-auto overflow-x-hidden">
            {allImages?.length > 0 ? (
              <div className="grid md:grid-cols-3 grid-cols-2 gap-4">
                {allImages.map((item) => (
                  <div key={item._id} className="group relative z-10">
                    <div
                      className={`bg-gray-100 border-2 cursor-pointer ${(isBannerSelection && selectedBannerImages.includes(item._id)) || (!isBannerSelection && selectedProfileImage === item.downloadUrl)
                        ? 'border-blue-500'
                        : 'border-gray-300'
                        } rounded-2xl z-10 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                      onClick={() => {
                        if (isBannerSelection) {
                          onSelectBannerImage(item._id);
                        } else {
                          onSelectProfileImage(item._id, item.downloadUrl);
                        }
                      }}
                    >
                      <div className="h-26 bg-gradient-to-br from-blue-200 to-indigo-200 flex items-center justify-center overflow-hidden">
                        <SafeImage
                          src={item.downloadUrl}
                          alt={item.title}
                          className="w-full z-20 h-full object-cover"
                          fallbackType="generic"
                          onError={() => console.error('Failed to load image:', item.downloadUrl)}
                        />
                      </div>
                      <div className="text-center p-2">
                        <div className="flex justify-between">
                          <span>{item?.title?.length > 10 ? item?.title?.slice(0, 10) + '...' : item?.title}</span>
                          <span className="pl-2 text-sm text-amber-600">{formatFileSize(item?.fileSize)}</span>
                        </div>
                        {/* Debug info - show the actual URL */}
                        <div className="text-xs text-gray-400 mt-1 truncate" title={item.downloadUrl}>
                          URL: {item.downloadUrl}
                        </div>
                      </div>
                      {((isBannerSelection && selectedBannerImages.includes(item._id)) || (!isBannerSelection && selectedProfileImage === item.downloadUrl)) && (
                        <div className="bg-blue-400 w-[22px] h-[22px] flex justify-center items-center absolute top-2 z-50 right-2 group-hover:opacity-100 transition-opacity rounded-4xl">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Image className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium mb-2">No images found</p>
                <p className="text-sm">Upload your first image using the "Add New" button below</p>
              </div>
            )}
            <div className='grid md:grid-cols-3 grid-cols-2 pt-2'>
              <div className="group relative z-10">
                <div
                  className="bg-gray-100 border-none cursor-pointer rounded-2xl z-10 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="h-26 bg-gradient-to-br from-blue-200 to-indigo-200 flex items-center justify-center overflow-hidden">
                    <Camera className="w-14 h-14 text-blue-400" />
                  </div>
                  <div className="text-center px-4 py-2.5 w-full">
                    Add New
                  </div>
                </div>
              </div>
            </div>
          </div>
          <input ref={fileInputRef} type="file" className="hidden" accept={ALLOWED_FILE_TYPES.image.join(',')} onChange={handleFileSelect} />
        </div>
        <div className="flex justify-end w-full space-x-4">
          <button className="px-6 py-2.5 text-gray-600 bg-white border border-gray-300 rounded-xl font-medium hover:bg-blue-50/40 transition-all duration-200" onClick={onClose}>
            Cancel
          </button>
          <button
            className="px-8 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 hover:scale-105"
            onClick={onClose}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
export default GalleryDialog;