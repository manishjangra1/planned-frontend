// app/components/pages/ProfileSettings.tsx
'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Save, Camera, User, X, Pencil, Mail, Tag, Info, Calendar, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import GalleryDialog from '@/app/components/profile/GalleryDialog';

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

const inputClasses = "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition duration-200 placeholder-gray-400 text-sm";
const readOnlyClasses = "w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-500 cursor-not-allowed";
const labelClasses = "text-xs font-medium text-gray-500 mb-1.5 block";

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
  const profileFileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);

  const fixImageUrl = (url: string | undefined | null): string | null => {
    if (!url) return null;
    return url.startsWith('http')
      ? url
      : `${process.env.NEXT_PUBLIC_API_URL || ''}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const bannerImageUrl = useMemo(() => {
    if (bannerImages.length === 0) return null;
    const img = allImages.find(i => i._id === bannerImages[0]);
    return img ? fixImageUrl(img.downloadUrl) : null;
  }, [bannerImages, allImages]);

  // Define maximum character limits
  const MAX_QUOTE_LENGTH = 120;
  const MAX_ABOUT_ME_LENGTH = 240;
  // Determine counter color
  const getCounterColor = (count: number, maxWords: number) => {
    if (count < maxWords * 0.5) return 'text-green-600';
    if (count < maxWords * 0.8) return 'text-amber-600';
    if (count < maxWords) return 'text-orange-600';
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
    const phoneDigits = profileData.phone.replace(/[\s\-\(\)\+]/g, '');

    if (!profileData.phone.trim()) {
      setPhoneError('Phone number is required.');
      return false;
    }

    if (!/^\d{7,15}$/.test(phoneDigits)) {
      setPhoneError('Please enter a valid phone number (7-15 digits).');
      return false;
    }

    setPhoneError(undefined);
    return true;
  };

  const handleUploadImage = async (image: File, isBannerUpload: boolean = false) => {
    // For banner uploads, enforce a single-banner rule
    if (isBannerUpload && bannerImages.length >= 1) {
      toast.error('Only one banner image is allowed. Please remove the existing banner before uploading a new one.');
      return;
    }

    const MAX_FILE_SIZE_MB = 50;
    const fileSizeMB = image.size / (1024 * 1024);

    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      toast.error(
        `File size (${fileSizeMB.toFixed(1)}MB) exceeds the ${MAX_FILE_SIZE_MB}MB limit. Please choose a smaller image.`
      );
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(image.type)) {
      toast.error('Please upload a valid image file (JPEG, PNG, GIF, or WebP).');
      return;
    }

    const formData = new FormData();
    formData.append('title', `${isBannerUpload ? 'Banner' : 'PFP'}${Math.floor(Math.random() * 1000)}`);
    formData.append('file', image);

    let loadingToast: string | number | undefined;
    if (fileSizeMB > 2) {
      loadingToast = toast.loading(`Uploading ${isBannerUpload ? 'banner image' : 'profile image'}... (${fileSizeMB.toFixed(1)}MB)`);
    }

    try {
      const response = await appServiceInstance.addMedia(formData);

      if (loadingToast) toast.dismiss(loadingToast);

      if (response?.status === 201 && response?.data?.data) {
        const uploaded = response.data.data;

        toast.success(`${isBannerUpload ? 'Banner image' : 'Profile image'} uploaded successfully!`);
        await getAllImages();

        if (isBannerUpload) {
          // Always keep only one banner image (the most recently uploaded)
          setBannerImages([uploaded._id]);
        } else {
          setProfileData((prev) => ({ ...prev, profileImageId: uploaded._id }));
          setProfileImage(fixImageUrl(uploaded.downloadUrl));
        }
      } else {
        toast.error(response?.data?.message || `Failed to upload ${isBannerUpload ? 'banner image' : 'profile image'}`);
      }
    } catch (err: any) {
      if (loadingToast) toast.dismiss(loadingToast);
      toast.error(err?.message || 'Failed to upload image');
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
      const response = await appServiceInstance.getAllMedia({
        fileType: 'image',
        page: 1,
        limit: 100
      });

      if (response?.status === 200) {
        const allFiles = response?.data?.data?.files || [];
        const images = allFiles.filter((e: any) => e.fileType === 'image');
        setAllImages(images);
      } else {
        console.error('Failed to fetch images. Status:', response?.status);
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
        setProfileImage(fixImageUrl(data?.profileImage?.downloadUrl));
        setBannerImages(data?.backgroundImages?.map((img: any) => img._id) || []);
      }
    } catch (error: any) {
      toast.error('Failed to load profile. Please refresh the page.');
      console.error(error.message || 'Error fetching profile.');
    } finally {
      setLoading(false);
    }
  };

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
      profileImageMediaId: profileData.profileImageId === "" ? null : profileData.profileImageId,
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
      setBannerImages([]);
    } else {
      setBannerImages([imageId]);
    }
  };
  const handleRemoveProfilePicture = () => {
    setProfileImage(null);
    setProfileData((prev) => ({ ...prev, profileImageId: '' }));
    if (profileFileInputRef.current) profileFileInputRef.current.value = '';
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
    <div className="pb-6">
      {/* Hidden file inputs */}
      <input
        ref={profileFileInputRef}
        type="file"
        className="hidden"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={(e) => { handleImageUpload(e, false); e.target.value = ""; }}
      />
      <input
        ref={bannerFileInputRef}
        type="file"
        className="hidden"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={(e) => { handleImageUpload(e, true); e.target.value = ""; }}
      />

      <AnimatePresence>
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex justify-center items-center py-32"
          >
            <div className="text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-10 h-10 border-2 border-[#425586] border-t-transparent rounded-full mx-auto mb-3"
              />
              <p className="text-gray-500 text-sm">Loading profile...</p>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* ── Banner Hero ── */}
            <div className="relative rounded-xl overflow-hidden h-40 sm:h-48 mb-5">
              {/* Background */}
              {bannerImageUrl ? (
                <img src={bannerImageUrl} alt="Banner" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#2d3a5c] via-[#425586] to-[#4A90E2]" />
              )}
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-black/10" />

              {/* Top-right: Edit Banner */}
              <div className="absolute top-3 right-3 flex items-center gap-2">
                {bannerImageUrl && (
                  <button
                    onClick={() => setBannerImages([])}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-black/30 backdrop-blur-sm text-white/80 text-xs rounded-lg border border-white/10 hover:bg-red-500/40 hover:text-white transition"
                    aria-label="Remove banner"
                  >
                    <X className="w-3 h-3" />
                    Remove
                  </button>
                )}
                <button
                  onClick={() => handleOpenGalleryDialog(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-black/30 backdrop-blur-sm text-white text-xs font-medium rounded-lg border border-white/15 hover:bg-black/50 transition"
                >
                  <Pencil className="w-3 h-3" />
                  Edit Banner
                </button>
              </div>

              {/* Bottom content */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 flex items-end justify-between gap-4">
                {/* Profile pic + info */}
                <div className="flex items-end gap-3 sm:gap-4 min-w-0">
                  <div className="relative group shrink-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 border-white/20 overflow-hidden bg-white/10 shadow-lg">
                      {profileImage ? (
                        <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-7 h-7 text-white/50" />
                        </div>
                      )}
                      <div
                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center cursor-pointer rounded-xl"
                        onClick={() => handleOpenGalleryDialog(false)}
                      >
                        <Camera className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    {profileImage && (
                      <button
                        onClick={handleRemoveProfilePicture}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 shadow-md transition"
                        aria-label="Remove profile picture"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="min-w-0 pb-0.5">
                    <h2 className="text-lg sm:text-xl font-bold text-white truncate">
                      {profileData.name || 'Your Name'}
                    </h2>
                    {profileData.quote && (
                      <p className="text-xs sm:text-sm text-white/60 truncate mt-0.5">&ldquo;{profileData.quote}&rdquo;</p>
                    )}
                    <button
                      onClick={() => handleOpenGalleryDialog(false)}
                      className="text-[11px] text-white/40 hover:text-white/70 transition mt-1 hidden sm:block"
                    >
                      Choose profile from gallery &rarr;
                    </button>
                  </div>
                </div>

                {/* Save button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!validatePhone()) return;
                    handleUpdateProfile();
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white text-[#425586] text-sm font-semibold rounded-lg shadow-md hover:shadow-lg transition duration-200 shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>
            </div>

            {/* Mobile gallery link */}
            <button
              onClick={() => handleOpenGalleryDialog(false)}
              className="text-xs text-blue-600 hover:text-blue-700 mb-4 sm:hidden block"
            >
              Choose profile picture from gallery &rarr;
            </button>

            {/* ── Form Cards ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

              {/* Personal Details */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                  <h3 className="text-sm font-semibold text-gray-800">Personal Details</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelClasses}><User className="w-3 h-3 inline mr-1" />Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter your name"
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className={labelClasses}><Mail className="w-3 h-3 inline mr-1" />Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      readOnly
                      className={readOnlyClasses}
                    />
                  </div>
                </div>
              </div>

              {/* Contact Details */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                  <h3 className="text-sm font-semibold text-gray-800">Contact Details</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelClasses}><Phone className="w-3 h-3 inline mr-1" />Phone Number</label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      onBlur={validatePhone}
                      placeholder="Enter your phone number"
                      className={inputClasses}
                    />
                    {phoneError && <p className="text-red-500 text-xs mt-1">{phoneError}</p>}
                  </div>
                  <div>
                    <label className={labelClasses}><Calendar className="w-3 h-3 inline mr-1" />Date of Birth</label>
                    <input
                      type="date"
                      value={profileData.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                </div>
              </div>

              {/* Bio — full width */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 lg:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                  <h3 className="text-sm font-semibold text-gray-800">Bio</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={labelClasses}><Tag className="w-3 h-3 inline mr-1" />Tag Quote</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={profileData.quote}
                        onChange={(e) => handleInputChange('quote', e.target.value)}
                        placeholder="A short quote that represents you"
                        className={inputClasses}
                      />
                      <span className={`absolute right-2 top-1/2 -translate-y-1/2 text-[11px] ${getCounterColor(profileData.quote.length, MAX_QUOTE_LENGTH)}`}>
                        {profileData.quote.length}/{MAX_QUOTE_LENGTH}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className={labelClasses}><Info className="w-3 h-3 inline mr-1" />About Me</label>
                    <div className="relative">
                      <textarea
                        value={profileData.aboutMe}
                        onChange={(e) => handleInputChange('aboutMe', e.target.value)}
                        placeholder="Tell us about yourself..."
                        rows={3}
                        className={`${inputClasses} resize-none`}
                        maxLength={MAX_ABOUT_ME_LENGTH}
                      />
                      <span className={`absolute right-2 bottom-2 text-[11px] ${getCounterColor(profileData.aboutMe.length, MAX_ABOUT_ME_LENGTH)}`}>
                        {profileData.aboutMe.length}/{MAX_ABOUT_ME_LENGTH}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Preferences — full width */}
              <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-5 lg:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                  <h3 className="text-sm font-semibold text-gray-800">Preferences</h3>
                </div>
                <label htmlFor="youtubeConsent" className="flex items-start gap-2.5 cursor-pointer p-3 bg-gray-50 rounded-lg border border-gray-100 hover:border-gray-200 transition">
                  <input
                    type="checkbox"
                    id="youtubeConsent"
                    aria-label="YouTube Memorial Sharing consent"
                    checked={profileData.youtubeConsent || false}
                    onChange={(e) => handleInputChange('youtubeConsent', e.target.checked ? 'true' : 'false')}
                    className="mt-0.5 w-4 h-4 text-[#425586] bg-white border-gray-300 rounded focus:ring-blue-500 focus:ring-1"
                  />
                  <div className="text-sm text-gray-600 leading-relaxed">
                    <span className="font-medium text-gray-700">YouTube Memorial Sharing</span>
                    <span className="mx-1">&mdash;</span>
                    I wish to have my memories continue to live on, and give consent to My Life, My Story Obituary Services
                    sharing my video on the My Life, My Story YouTube channel at the end of my two year memorial membership plan.
                  </div>
                </label>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
