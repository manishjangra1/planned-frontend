// app/components/profile/ProfileFormFields.tsx
import React from 'react';
import { User, Tag, Info, Calendar, Phone, Mail } from 'lucide-react';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
interface ProfileData {
  name: string;
  email: string;
  quote: string;
  aboutMe: string;
  dateOfBirth: string;
  phone: string;
  youtubeConsent?: boolean;
}
interface ProfileFormFieldsProps {
  profileData: ProfileData;
  onInputChange: (field: keyof ProfileData, value: string) => void;
  MAX_QUOTE_LENGTH: number;
  MAX_ABOUT_ME_LENGTH: number;
  getCounterColor: (count: number, maxWords: number) => string;
  phoneError: string | undefined;
  onPhoneBlur: () => void;
}
const ProfileFormFields: React.FC<ProfileFormFieldsProps> = ({
  profileData,
  onInputChange,
  MAX_QUOTE_LENGTH,
  MAX_ABOUT_ME_LENGTH,
  getCounterColor,
  phoneError,
  onPhoneBlur,
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <User className="w-4 h-4 text-blue-500" />
            <span className='text-base'>Name</span>
          </label>
          <InputWithLabel
            type="text"
            value={profileData.name}
            onChange={(e) => onInputChange('name', e.target.value)}
            placeholder="Enter your Name"
            className="w-full px-4 py-3 bg-blue-50/40/50 border border-blue-200 rounded-xl focus:outline-none transition duration-200 placeholder-gray-400"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <Mail className="w-4 h-4 text-blue-500" />
            <span className='text-base'>Email</span>
          </label>
          <InputWithLabel
            type="email"
            value={profileData.email}
            readOnly
            placeholder="Enter your Email"
            className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-xl focus:outline-none transition duration-200 placeholder-gray-400 cursor-not-allowed"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <Tag className="w-4 h-4 text-blue-500" />
            <span className='text-base'>Tag quote</span>
          </label>
          <div className="relative w-full">
            <InputWithLabel
              type="text"
              value={profileData.quote}
              onChange={(e) => onInputChange('quote', e.target.value)}
              placeholder="Enter your Tag quote"
              className="w-full px-4 py-3 bg-blue-50/40/50 border border-blue-200 rounded-xl focus:outline-none transition duration-200 placeholder-gray-400"
            />
            <div
              className={`absolute -bottom-5 right-4 text-sm font-medium ${getCounterColor(profileData.quote.length, MAX_QUOTE_LENGTH)}`}
            >
              {profileData.quote.length}/{MAX_QUOTE_LENGTH} characters
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
          <Info className="w-4 h-4 text-blue-500" />
          <span className='text-base'>About Me</span>
        </label>
        <div className="relative w-full">
          <textarea
            value={profileData.aboutMe}
            onChange={(e) => onInputChange('aboutMe', e.target.value)}
            placeholder="Tell us about yourself..."
            rows={4}
            className="w-full px-4 py-3 bg-blue-50/40/50 border border-blue-200 rounded-xl focus:outline-none transition duration-200 resize-none placeholder-gray-400"
            maxLength={MAX_ABOUT_ME_LENGTH}
          />
          <div
            className={`absolute -bottom-4 right-4 text-sm font-medium ${getCounterColor(profileData.aboutMe.length, MAX_ABOUT_ME_LENGTH)}`}
          >
            {profileData.aboutMe.length}/{MAX_ABOUT_ME_LENGTH} characters
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-500" />
            <span className='text-base'>Date of Birth</span>
          </label>
          <InputWithLabel
            type="date"
            value={profileData.dateOfBirth}
            onChange={(e) => onInputChange('dateOfBirth', e.target.value)}
            className="w-full px-4 py-3 bg-blue-50/40/50 border border-blue-200 rounded-xl focus:outline-none transition duration-200 text-gray-600"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
            <Phone className="w-4 h-4 text-blue-500" />
            <span className='text-base'>Phone Number</span>
          </label>
          <InputWithLabel
            type="tel"
            value={profileData.phone}
            onChange={(e) => onInputChange('phone', e.target.value)}
            onBlur={onPhoneBlur}
            placeholder="Enter your Phone Number"
            className="w-full px-4 py-3 bg-blue-50/40/50 border border-blue-200 rounded-xl focus:outline-none transition duration-200 placeholder-gray-400"
          />
          {phoneError && <p className="text-red-500 mt-1">{phoneError}</p>}
        </div>
      </div>
      
      {/* YouTube Consent Section */}
      <div className="mt-6 p-4 bg-blue-50/50 border border-blue-200 rounded-xl">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            id="youtubeConsent"
            aria-label="YouTube Memorial Sharing consent"
            checked={profileData.youtubeConsent || false}
            onChange={(e) => onInputChange('youtubeConsent', e.target.checked ? 'true' : 'false')}
            className="mt-1 w-5 h-5 text-[#425586] bg-white border-blue-300 rounded focus:ring-blue-500 focus:ring-2"
          />
          <label htmlFor="youtubeConsent" className="text-sm text-gray-700 leading-relaxed cursor-pointer">
            <span className="font-semibold text-base">YouTube Memorial Sharing</span>
            <p className="mt-1 text-gray-600">
              I wish to have my memories continue to live on, and give consent to My Life, My Story Obituary Services 
              sharing my video on the My Life, My Story YouTube channel at the end of my two year memorial membership plan.
            </p>
          </label>
        </div>
      </div>
    </div>
  );
};
export default ProfileFormFields;