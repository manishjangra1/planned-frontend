'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  AlertCircle,
  Shield,
  Calendar,
  CheckCircle,
  Info,
  Heart
} from 'lucide-react';
import { toast } from 'sonner';
import packageServiceInstance from '@/app/services/packageService';
import appServiceInstance from '@/app/services/AppServices';
import { BrandingWatermark } from '../shared/Watermark';

interface DeathNotificationProps {
  userId: string;
  userName: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function DeathNotification({
  userId,
  userName,
  onSuccess,
  onCancel
}: DeathNotificationProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [deathCertificate, setDeathCertificate] = useState<File | null>(null);
  const [deathDate, setDeathDate] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [acknowledgements, setAcknowledgements] = useState({
    understand: false,
    authorized: false,
    accurate: false
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error('File size must be less than 10MB');
        return;
      }
      setDeathCertificate(file);
    }
  };

  const uploadDeathCertificate = async (): Promise<string> => {
    if (!deathCertificate) {
      throw new Error('No death certificate selected');
    }

    const formData = new FormData();
    formData.append('file', deathCertificate);
    formData.append('type', 'death_certificate');

    try {
      const response = await appServiceInstance.addMedia(formData);
      if (response && response.data) {
        return response.data.url;
      }
      throw new Error('Failed to upload death certificate');
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const handleSubmit = async () => {
    if (!allAcknowledgementsChecked()) {
      toast.error('Please acknowledge all statements');
      return;
    }

    if (!deathCertificate) {
      toast.error('Please upload a death certificate');
      return;
    }

    setLoading(true);
    try {
      // Upload death certificate first
      const certificateUrl = await uploadDeathCertificate();

      // Submit death notification
      await packageServiceInstance.submitDeathNotification(userId, certificateUrl);

      toast.success('Death notification submitted successfully');

      // The memorial page will now be active for 2 years
      setStep(4); // Success step

      if (onSuccess) {
        setTimeout(onSuccess, 3000);
      }
    } catch (error: any) {
      console.error('Error submitting death notification:', error);
      toast.error(error.message || 'Failed to submit death notification');
    } finally {
      setLoading(false);
    }
  };

  const allAcknowledgementsChecked = () => {
    return Object.values(acknowledgements).every(val => val === true);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-r from-gray-600 to-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Submit Death Notification</h2>
              <p className="text-gray-600 max-w-md mx-auto">
                As a trusted contact for {userName}, you can activate their memorial page
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold mb-1">What happens next?</p>
                  <ul className="space-y-1 ml-4 list-disc">
                    <li>The memorial page will be activated for 2 years</li>
                    <li>All content will become publicly accessible via the memorial URL</li>
                    <li>Monthly maintenance fees will stop</li>
                    <li>Downloads will remain available for family members</li>
                  </ul>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-3 bg-gradient-to-r from-gray-600 to-gray-800 text-white rounded-lg font-semibold hover:from-gray-700 hover:to-gray-900 transition"
            >
              Continue
            </button>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">Upload Documentation</h3>

            {/* Death Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Death
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="date"
                  value={deathDate}
                  onChange={(e) => setDeathDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-[#425586]"
                  required
                />
              </div>
            </div>

            {/* Death Certificate Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Death Certificate
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#425586] transition-colors">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  id="death-certificate"
                />
                <label
                  htmlFor="death-certificate"
                  className="cursor-pointer"
                >
                  {deathCertificate ? (
                    <div className="space-y-2">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                      <p className="text-sm font-medium text-gray-700">{deathCertificate.name}</p>
                      <p className="text-xs text-gray-500">
                        {(deathCertificate.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                      <p className="text-sm font-medium text-gray-700">Click to upload</p>
                      <p className="text-xs text-gray-500">PDF, JPG, or PNG (max 10MB)</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Additional Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Information (Optional)
              </label>
              <textarea
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-[#425586]"
                placeholder="Any additional information about the circumstances or funeral arrangements..."
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!deathCertificate || !deathDate}
                className="flex-1 py-3 bg-gradient-to-r from-gray-600 to-gray-800 text-white rounded-lg font-semibold hover:from-gray-700 hover:to-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-4">Acknowledgements</h3>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  Please carefully read and acknowledge the following statements before proceeding.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acknowledgements.understand}
                  onChange={(e) => setAcknowledgements({
                    ...acknowledgements,
                    understand: e.target.checked
                  })}
                  className="mt-1 w-4 h-4 text-[#425586] border-gray-300 rounded focus:ring-[#425586]"
                />
                <span className="text-sm text-gray-700">
                  I understand that submitting this notification will permanently activate the memorial page
                  and make all content publicly accessible.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acknowledgements.authorized}
                  onChange={(e) => setAcknowledgements({
                    ...acknowledgements,
                    authorized: e.target.checked
                  })}
                  className="mt-1 w-4 h-4 text-[#425586] border-gray-300 rounded focus:ring-[#425586]"
                />
                <span className="text-sm text-gray-700">
                  I confirm that I am authorized to submit this notification as a designated trusted contact
                  or immediate family member.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acknowledgements.accurate}
                  onChange={(e) => setAcknowledgements({
                    ...acknowledgements,
                    accurate: e.target.checked
                  })}
                  className="mt-1 w-4 h-4 text-[#425586] border-gray-300 rounded focus:ring-[#425586]"
                />
                <span className="text-sm text-gray-700">
                  I certify that the information provided is accurate and that the uploaded death certificate
                  is authentic and unaltered.
                </span>
              </label>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!allAcknowledgementsChecked() || loading}
                className="flex-1 py-3 bg-gradient-to-r from-gray-600 to-gray-800 text-white rounded-lg font-semibold hover:from-gray-700 hover:to-gray-900 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    Submit Notification
                  </>
                )}
              </button>
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Notification Submitted</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              The memorial page for {userName} has been activated and will remain available for the next 2 years.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6 max-w-sm mx-auto">
              <p className="text-sm text-gray-600 mb-2">Memorial Page Status:</p>
              <p className="text-lg font-semibold text-green-600">Active</p>
            </div>
            <button
              onClick={onSuccess || onCancel}
              className="px-6 py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-semibold hover:shadow-lg transition"
            >
              Done
            </button>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Indicator */}
      {step < 4 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded-full mx-1 transition-colors ${s <= step ? 'bg-gradient-to-r from-gray-600 to-gray-800' : 'bg-gray-200'
                  }`}
              />
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-500">
            <span>Information</span>
            <span>Documentation</span>
            <span>Confirmation</span>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>
      <BrandingWatermark className="mt-8 opacity-60" />
    </div>
  );
}