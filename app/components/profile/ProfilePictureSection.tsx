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
    <div className="mb-4 pb-4 border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div className="relative group shrink-0">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl flex items-center justify-center border border-gray-200 group-hover:border-blue-300 transition duration-200 overflow-hidden">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-7 h-7 text-gray-400" />
            )}
            <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <Camera className="w-4 h-4 text-white" />
            </div>
          </div>
          {profileImage && (
            <button
              aria-label="Remove profile picture"
              className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
              onClick={onRemoveProfilePicture}
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-700">Profile Picture</p>
          <input ref={fileInputRef} type='file' aria-label="Upload profile image" accept={ALLOWED_FILE_TYPES.image.join(',')} className="hidden" onChange={(e) => {onImageUpload(e, false); e.target.value = "";}} />
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Upload
            </button>
            <span className="text-gray-300 text-xs">|</span>
            <button
              onClick={() => onOpenGallery(false)}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
            >
              Choose from Gallery
            </button>
          </div>
          <p className="text-[11px] text-gray-400 mt-0.5">Square, up to 10MB</p>
        </div>
      </div>
    </div>
  );
};
export default ProfilePictureSection;