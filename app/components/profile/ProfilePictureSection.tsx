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
    <div className="mb-10 pb-10 border-b border-blue-100">
      <div className="md:flex grid grid-cols-1 items-center md:gap-6 gap-4">
        <div className="relative group">
          <div className="md:w-28 md:h-28 w-full h-[calc(100vh-650px)] bg-gradient-to-br from-blue-100 to-indigo-100 md:rounded-3xl rounded-[15px] flex items-center justify-center border-2 border-blue-200 group-hover:border-blue-400 transition-all duration-300">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover md:rounded-3xl rounded-[15px]" />
            ) : (
              <User className="w-14 h-14 text-blue-400" />
            )}
            <div className="absolute inset-0 bg-black/50 md:rounded-3xl rounded-[15px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" onClick={() => fileInputRef.current?.click()}>
              <Camera className="w-8 h-8 text-white" />
            </div>
          </div>
          <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg flex items-center justify-center hover:shadow-xl transition-all duration-300 hover:scale-110" onClick={() => fileInputRef.current?.click()}>
            <Camera className="w-5 h-5 text-white" />
          </button>
          {profileImage && (
            <button
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
              onClick={onRemoveProfilePicture}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">Profile Picture</h3>
          <p className="text-sm text-gray-600 mb-3">Upload a photo that represents you</p>
          <div className="flex flex-wrap gap-3">
            <input ref={fileInputRef} type='file' accept={ALLOWED_FILE_TYPES.image.join(',')} className="hidden" onChange={(e) => {onImageUpload(e, false); e.target.value = "";}} />
            <a 
              onClick={() => onOpenGallery(false)}
              className="text-blue-600 font-medium cursor-pointer hover:text-blue-700 hover:underline transition-all duration-200 flex items-center gap-1"
            >
              <span>Choose from Gallery</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePictureSection;