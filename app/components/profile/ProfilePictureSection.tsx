// app/components/profile/ProfilePictureSection.tsx
import React, { useRef } from 'react';
import { User, Camera, X } from 'lucide-react';
import { ALLOWED_FILE_TYPES } from '@/app/services/constant';
interface ProfilePictureSectionProps {
  profileImage: string | null;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>, isBannerUpload?: boolean) => void;
  onRemoveProfilePicture: () => void;
  onOpenGallery: (isBanner: boolean) => void;
}
const ProfilePictureSection: React.FC<ProfilePictureSectionProps> = ({
  profileImage,
  onImageUpload,
  onRemoveProfilePicture,
  onOpenGallery,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="mb-6 pb-6 border-b border-blue-100">
      <div className="md:flex grid grid-cols-1 items-center md:gap-4 gap-3">
        <div className="relative group">
          <div className="md:w-24 md:h-24 w-full h-48 bg-gradient-to-br from-blue-100 to-indigo-100 md:rounded-2xl rounded-lg flex items-center justify-center border-2 border-blue-200 group-hover:border-blue-400 transition duration-300">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover md:rounded-2xl rounded-lg" />
            ) : (
              <User className="w-12 h-12 text-blue-400" />
            )}
            <div className="absolute inset-0 bg-black/50 md:rounded-2xl rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" onClick={() => fileInputRef.current?.click()}>
              <Camera className="w-6 h-6 text-white" />
            </div>
          </div>
          <button aria-label="Upload profile picture" className="absolute -bottom-1 -right-1 w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-lg flex items-center justify-center hover:shadow-xl transition duration-300 hover:scale-110" onClick={() => fileInputRef.current?.click()}>
            <Camera className="w-4 h-4 text-white" />
          </button>
          {profileImage && (
            <button
              aria-label="Remove profile picture"
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
              onClick={onRemoveProfilePicture}
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-0.5">Profile Picture</h3>
          <div className="flex flex-wrap gap-2">
            <input ref={fileInputRef} type='file' aria-label="Upload profile image" accept={ALLOWED_FILE_TYPES.image.join(',')} className="hidden" onChange={(e) => {onImageUpload(e, false); e.target.value = "";}} />
            <div className="relative group">
              <a 
                onClick={() => onOpenGallery(false)}
                className="text-blue-600 font-medium cursor-pointer hover:text-blue-700 hover:underline transition duration-200 flex items-center gap-1"
              >
                <span>Choose from Gallery</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
              <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-50 pointer-events-none w-64">
                <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 shadow-xl">
                  <p className="font-medium mb-1">Recommended specifications:</p>
                  <p>• Dimensions: Square format (1:1 ratio)</p>
                  <p>• File size: Up to 10MB</p>
                  <p>• Format: JPEG, PNG, GIF, or WebP</p>
                  <div className="absolute left-4 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePictureSection;