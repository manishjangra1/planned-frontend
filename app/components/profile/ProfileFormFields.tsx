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
  const inputClasses = "w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition duration-200 placeholder-gray-400 text-sm";
  const readOnlyClasses = "w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-500 cursor-not-allowed";
  const labelClasses = "text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center gap-1.5";

  return (
    <div className="space-y-4">
      {/* Name + Email */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelClasses}>
            <User className="w-3.5 h-3.5" />
            Name
          </label>
          <InputWithLabel
            type="text"
            value={profileData.name}
            onChange={(e) => onInputChange('name', e.target.value)}
            placeholder="Enter your name"
            className={inputClasses}
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelClasses}>
            <Mail className="w-3.5 h-3.5" />
            Email
          </label>
          <InputWithLabel
            type="email"
            value={profileData.email}
            readOnly
            placeholder="Enter your email"
            className={readOnlyClasses}
          />
        </div>
      </div>

      {/* Tag quote */}
      <div className="space-y-1.5">
        <label className={labelClasses}>
          <Tag className="w-3.5 h-3.5" />
          Tag quote
        </label>
        <div className="relative">
          <InputWithLabel
            type="text"
            value={profileData.quote}
            onChange={(e) => onInputChange('quote', e.target.value)}
            placeholder="A short quote that represents you"
            className={inputClasses}
          />
          <span className={`absolute right-2 top-1/2 -translate-y-1/2 text-[11px] ${getCounterColor(profileData.quote.length, MAX_QUOTE_LENGTH)}`}>
            {profileData.quote.length}/{MAX_QUOTE_LENGTH}
          </span>
        </div>
      </div>

      {/* About Me */}
      <div className="space-y-1.5">
        <label className={labelClasses}>
          <Info className="w-3.5 h-3.5" />
          About Me
        </label>
        <div className="relative">
          <textarea
            value={profileData.aboutMe}
            onChange={(e) => onInputChange('aboutMe', e.target.value)}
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

      {/* Date of Birth + Phone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelClasses}>
            <Calendar className="w-3.5 h-3.5" />
            Date of Birth
          </label>
          <InputWithLabel
            type="date"
            value={profileData.dateOfBirth}
            onChange={(e) => onInputChange('dateOfBirth', e.target.value)}
            className={inputClasses}
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelClasses}>
            <Phone className="w-3.5 h-3.5" />
            Phone Number
          </label>
          <InputWithLabel
            type="tel"
            value={profileData.phone}
            onChange={(e) => onInputChange('phone', e.target.value)}
            onBlur={onPhoneBlur}
            placeholder="Enter your phone number"
            className={inputClasses}
          />
          {phoneError && <p className="text-red-500 text-xs mt-1">{phoneError}</p>}
        </div>
      </div>

      {/* YouTube Consent */}
      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
        <label htmlFor="youtubeConsent" className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            id="youtubeConsent"
            aria-label="YouTube Memorial Sharing consent"
            checked={profileData.youtubeConsent || false}
            onChange={(e) => onInputChange('youtubeConsent', e.target.checked ? 'true' : 'false')}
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
  );
};
export default ProfileFormFields;