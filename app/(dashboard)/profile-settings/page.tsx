// app/components/pages/ProfileSettings.tsx
'use client';
import React, { useEffect, useState } from 'react';
import { Sparkles, Save, X, User, Camera, Image, Calendar, Phone, Quote, Info, Upload, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import OnboardingSkeleton from '@/app/components/ui/OnboardingSkeleton';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import GalleryDialog from '@/app/components/profile/GalleryDialog';
import ProfileFormFields from '@/app/components/profile/ProfileFormFields';
import ProfilePictureSection from '@/app/components/profile/ProfilePictureSection';
import BannerImageSection from '@/app/components/profile/BannerImageSection';
interface ProfileData {
  name: string;
  email: string;
  quote: string;
  aboutMe: string;
  dateOfBirth: string;
  phone: string;
  profileImage: string;
  profileImageId: string;
  youtubeConsent?: boolean;
  youtubeConsentDate?: string;
}
interface MediaItem {
  _id: string;
  title: string;
  downloadUrl: string;
  fileType: string;
  fileSize: number;
}
const ProfileSettings: React.FC = () => {
  usePageAccess();
  const [bannerImages, setBannerImages] = useState<string[]>([]);
  const [isBanner, setIsBanner] = useState(false);
  const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
  const [allImages, setAllImages] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [phoneError, setPhoneError] = useState<string | undefined>(undefined);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    email: '',
    quote: '',
    aboutMe: '',
    dateOfBirth: '',
    phone: '',
    profileImage: '',
    profileImageId: '',
    youtubeConsent: false,
  });
  const [profileImage, setProfileImage] = useState<string | null>(null);
  // Define maximum character limits
  const MAX_QUOTE_LENGTH = 120;
  const MAX_ABOUT_ME_LENGTH = 240;
  // Determine counter color
  const getCounterColor = (count: number, maxWords: number) => {
    if (count < maxWords * 0.5) return 'text-green-500';
    if (count < maxWords * 0.8) return 'text-yellow-500';
    if (count < maxWords) return 'text-orange-500';
    return 'text-red-600 font-bold animate-pulse';
  };
  


  const handleInputChange = (field: keyof ProfileData, value: string) => {
    // Handle YouTube consent as boolean
    if (field === 'youtubeConsent') {
      setProfileData((prev) => ({ ...prev, [field]: value === 'true' }));
      return;
    }
    
    // Prevent input if max length is exceeded
    if (field === 'quote' && value.length > MAX_QUOTE_LENGTH) {
      return;
    }
    if (field === 'aboutMe' && value.length > MAX_ABOUT_ME_LENGTH) {
      return;
    }
    if (field === 'phone') {
      setPhoneError(undefined); // clear error on change
    }
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const validatePhone = () => {
    const onlyNumbersRegex = /^[0-9]{10}$/; // matches exactly 10 digits

    if (!profileData.phone.trim()) {
      setPhoneError('Phone number is required.');
      return false;
    }

    if (!onlyNumbersRegex.test(profileData.phone)) {
      setPhoneError('Phone number must be exactly 10 digits.');
      return false;
    }

    setPhoneError(''); // clear error if valid
    return true;
  };

  const handleUploadImage = async (image: File, isBannerUpload: boolean = false) => {
    // Validate file size (10MB limit as requested by user)
    const MAX_FILE_SIZE_MB = 10;
    const fileSizeMB = image.size / (1024 * 1024);
    
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast.error(
        `File size (${fileSizeMB.toFixed(1)}MB) exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please choose a smaller image.`
      );
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(image.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, GIF, or WebP).');
      return;
    }

    const formData = new FormData();
    formData.append('title', `${isBannerUpload ? 'Banner' : 'PFP'}${Math.floor(Math.random() * 1000)}`);
    formData.append('file', image);
    
    // Show loading toast for large files
    let loadingToast: string | number | undefined;
    if (fileSizeMB > 2) {
      loadingToast = toast.loading(`Uploading ${isBannerUpload ? 'banner image' : 'profile image'}... (${fileSizeMB.toFixed(1)}MB)`);
    }

    try {
      const response = await appServiceInstance.addMedia(formData);
      
      // Dismiss loading toast
      if (loadingToast) {
        toast.dismiss(loadingToast);
      }

      if (response?.status === 201) {
        toast.success(`${isBannerUpload ? 'Banner image' : 'Profile image'} uploaded successfully!`);
        await getAllImages();
        if (isBannerUpload && response?.data?.data?._id) {
          setBannerImages((prev) => {
            if (prev.length >= 5) {
              toast.error('Maximum 5 banner images allowed');
              return prev;
            }
            return [...prev, response.data.data._id];
          });
        }
      } else {
        const errorMessage = response?.data?.message || `Failed to upload ${isBannerUpload ? 'banner image' : 'profile image'}`;
        
        // Check for specific file size errors from backend
        if (errorMessage.toLowerCase().includes('file size') || errorMessage.toLowerCase().includes('too large')) {
          toast.error(`File is too large. Maximum size allowed is ${MAX_FILE_SIZE_MB}MB.`);
        } else {
          toast.error(errorMessage);
        }
      }
    } catch (err: any) {
      // Dismiss loading toast on error
      if (loadingToast) {
        toast.dismiss(loadingToast);
      }

      const errorMessage = err?.message || `Failed to upload ${isBannerUpload ? 'banner image' : 'profile image'}`;
      
      // Handle network/timeout errors for large files
      if (err?.code === 'NETWORK_ERROR' || err?.name === 'TimeoutError') {
        toast.error('Upload failed due to network issue. Please check your connection and try a smaller image.');
      } else if (errorMessage.toLowerCase().includes('payload') || errorMessage.toLowerCase().includes('entity too large')) {
        toast.error(`Image is too large. Maximum size allowed is ${MAX_FILE_SIZE_MB}MB.`);
      } else {
        toast.error(errorMessage);
      }
    }
  };
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, isBannerUpload: boolean = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        handleUploadImage(file, isBannerUpload);
        if (!isBannerUpload) {
          setProfileImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };
  const getAllImages = async () => {
    try {
      console.log('Fetching all images...');
      const response = await appServiceInstance.getAllMedia({
        fileType: 'image',
        page: 1,
        limit: 100 // Get more images for gallery
      });
      
      console.log('getAllImages response:', response);
      console.log('Response status:', response?.status);
      console.log('Response data:', response?.data);
      
      if (response?.status === 200) {
        const allFiles = response?.data?.data?.files || [];
        console.log('All files from API:', allFiles);
        console.log('Sample file object:', allFiles[0]);
        
        const images = allFiles.filter((e: any) => {
          console.log('File:', e.title, 'Type:', e.fileType, 'URL:', e.downloadUrl);
          return e.fileType === 'image';
        });
        
        console.log('Filtered images:', images);
        console.log('Total files:', allFiles.length, 'Images:', images.length);
        setAllImages(images);
      } else {
        console.error('Failed to fetch images. Status:', response?.status);
        console.error('Response data:', response?.data);
        setAllImages([]);
      }
    } catch (err: any) {
      console.error('Error fetching images:', err.message || 'Something went wrong!!');
      setAllImages([]);
    }
  };
  const getUserDetails = async () => {
    setLoading(true);
    try {
      const response = await appServiceInstance.getUserInfo();
      if (response?.status === 200) {
        const data = response.data?.data;
        setProfileData((prev) => ({
          ...prev,
          name: data?.name || '',
          email: data?.email || '',
          quote: data?.quote || '',
          aboutMe: data?.profile?.bio || '',
          dateOfBirth: data?.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : '',
          phone: data?.phone || '',
          profileImage: data?.profileImage?.downloadUrl || '',
          profileImageId: data?.profileImage?._id || '',
          youtubeConsent: data?.youtubeConsent || false,
          youtubeConsentDate: data?.youtubeConsentDate || null,
        }));
        setProfileImage(data?.profileImage?.downloadUrl || null);
        setBannerImages(data?.backgroundImages?.map((img: any) => img._id) || []);
      }
    } catch (error: any) {
      console.error(error.message || 'Error fetching profile.');
    } finally {
      setLoading(false);
    }
  };

  console.log('profileData', profileData.profileImageId);
  const handleUpdateProfile = async () => {
    const payload = {
      name: profileData.name,
      email: profileData.email,
      quote: profileData.quote,
      profile: {
        bio: profileData.aboutMe,
      },
      dateOfBirth: profileData.dateOfBirth,
      phone: profileData.phone,
      profileImageMediaId: profileData.profileImageId === "" ? null : profileData.profileImageId ,
      backgroundDisplayImageMediaIds: bannerImages,
      youtubeConsent: profileData.youtubeConsent,
    };
    try {
      const response = await appServiceInstance.updateUserProfile(payload);
      if (response?.status === 200) {
        toast.success('Profile updated successfully!');
        await getUserDetails();
      } else {
        toast.error(response?.data?.message || 'Failed to update profile');
      }
    } catch (err: any) {
      console.error(err.message || 'Something went wrong!!');
    }
  };
  const handleBannerSelection = (imageId: string) => {
    if (bannerImages.includes(imageId)) {
      setBannerImages((prev) => prev.filter((id) => id !== imageId));
    } else if (bannerImages.length < 5) {
      setBannerImages((prev) => [...prev, imageId]);
    } else {
      toast.error('Maximum 5 banner images allowed');
    }
  };
  const handleRemoveProfilePicture = () => {
    setProfileImage(null);
    setProfileData((prev) => ({ ...prev, profileImageId: '' }));
  };
  const handleOpenGalleryDialog = (isBannerSelection: boolean) => {
    setIsBanner(isBannerSelection);
    setOpenGalleryDialog(true);
  };
  const handleSelectProfileImageFromGallery = (imageId: string, imageUrl: string) => {
    setProfileData((prev) => ({ ...prev, profileImageId: imageId }));
    setProfileImage(imageUrl);
  };
  useEffect(() => {
    getUserDetails();
    getAllImages();
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <AnimatePresence>
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex justify-center items-center min-h-screen"
          >
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-[#425586] border-t-transparent rounded-full mx-auto mb-4"
              />
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-gray-600 font-medium"
              >
                Loading your profile settings...
              </motion.p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto"
          >
            {/* Clean Professional Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-1">
                      Profile Settings
                    </h1>
                    <p className="text-sm text-gray-600">
                      Manage your personal information and profile appearance
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4 mt-4 lg:mt-0">
                    <button 
                      onClick={() => window.open('/my-preview', '_blank')}
                      className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:shadow-md transition-all duration-300">
                      <Eye size={16} />
                      Preview
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Profile Picture & Banner Section */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="lg:col-span-1"
              >
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 h-fit sticky top-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <Camera className="w-5 h-5 text-[#425586]" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">Profile Media</h3>
                  </div>

                  {/* Enhanced Profile Picture Section */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                  >
                    <ProfilePictureSection
                      profileImage={profileImage}
                      onImageUpload={handleImageUpload}
                      onRemoveProfilePicture={handleRemoveProfilePicture}
                      onOpenGallery={handleOpenGalleryDialog}
                    />
                  </motion.div>

                  {/* Enhanced Banner Images Section */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <BannerImageSection
                      bannerImages={bannerImages}
                      allImages={allImages}
                      onOpenGallery={handleOpenGalleryDialog}
                      onRemoveBannerImage={(id) => setBannerImages((prev) => prev.filter((imageId) => imageId !== id))}
                    />
                  </motion.div>
                </div>
              </motion.div>

              {/* Form Fields Section */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:col-span-2"
              >
                <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <Info className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800">Personal Information</h3>
                  </div>

                  {/* Enhanced Form Fields */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <ProfileFormFields
                      profileData={profileData}
                      onInputChange={handleInputChange}
                      MAX_QUOTE_LENGTH={MAX_QUOTE_LENGTH}
                      MAX_ABOUT_ME_LENGTH={MAX_ABOUT_ME_LENGTH}
                      getCounterColor={getCounterColor}
                      phoneError={phoneError}
                      onPhoneBlur={validatePhone}
                    />
                  </motion.div>

                  {/* Action Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-col sm:flex-row justify-end gap-4 mt-10 pt-8 border-t border-gray-200"
                  >
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center justify-center gap-2 px-6 py-3 text-gray-600 bg-white/60 border border-white/30 rounded-xl font-medium hover:bg-white/80 transition-all duration-300"
                    >
                      <X size={18} />
                      Cancel
                    </motion.button>
                    <motion.button
                      whileHover={{ 
                        scale: 1.05, 
                        boxShadow: "0 20px 40px rgba(66, 85, 134, 0.3)" 
                      }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        if (!validatePhone()) return;
                        handleUpdateProfile();
                      }}
                      className="flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-xl font-bold shadow-lg hover:shadow-xl hover:scale-105 hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] transition-all duration-300"
                    >
                      <Save size={18} />
                      Save Changes
                    </motion.button>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Gallery Dialog */}
      <GalleryDialog
        isOpen={openGalleryDialog}
        onClose={() => setOpenGalleryDialog(false)}
        allImages={allImages}
        isBannerSelection={isBanner}
        selectedProfileImage={profileImage}
        selectedBannerImages={bannerImages}
        onSelectProfileImage={handleSelectProfileImageFromGallery}
        onSelectBannerImage={handleBannerSelection}
        onUploadNewImage={handleImageUpload}
        onRefreshImages={getAllImages}
      />
    </div>
  );
};
export default ProfileSettings;