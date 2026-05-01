'use client';

import React, { useEffect, useState } from 'react';
import packageServiceInstance, { SubscriptionAccess } from '@/app/services/packageService';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Crown, AlertCircle, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

interface FeatureGateProps {
  feature: 'voiceRecording' | 'videoRecording' | 'trifoldObituary' | 'bookletObituary' |
  'photoSlideshow' | 'qrCode' | 'memorialPage' | 'download' | 'edit' | 'deathNotice';
  children: React.ReactNode;
  showUpgradePrompt?: boolean;
  fallback?: React.ReactNode;
  requiredPackage?: string;
  bypass?: boolean; // Bypass feature check (e.g., for trustee editing)
  userId?: string;
}

export default function FeatureGate({
  feature,
  children,
  showUpgradePrompt = true,
  fallback,
  requiredPackage,
  bypass = false,
  userId
}: FeatureGateProps) {
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionAccess | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If bypass is true, grant access immediately
    if (bypass) {
      setHasAccess(true);
      setLoading(false);
      return;
    }
    checkFeatureAccess();
  }, [feature, bypass, userId]);

  const checkFeatureAccess = async () => {
    try {
      const sub = await packageServiceInstance.getCurrentSubscription(userId);
      setSubscription(sub);

      if (!sub) {
        setHasAccess(false);
        setLoading(false);
        return;
      }

      let access = false;

      // If the account is in deceased status, grant full access to Trusted Contacts
      if (sub.subscription.status === 'deceased') {
        access = true;
      } else {
        switch (feature) {
          case 'voiceRecording':
            access = sub.subscription.package.features.voiceRecording;
            break;
          case 'videoRecording':
            access = sub.subscription.package.features.videoRecording;
            break;
          case 'trifoldObituary':
            access = sub.subscription.package.features.trifoldObituary;
            break;
          case 'bookletObituary':
            access = sub.subscription.package.features.bookletObituary;
            break;
          case 'photoSlideshow':
            access = sub.subscription.package.features.photoSlideshow;
            break;
          case 'qrCode':
            access = sub.subscription.package.features.qrCode;
            break;
          case 'memorialPage':
            access = sub.subscription.package.features.memorialPageYears > 0;
            break;
          case 'download':
            access = sub.canDownload && sub.downloadsRemaining > 0;
            break;
          case 'edit':
            access = sub.canEdit;
            break;
          case 'deathNotice':
            access = (sub.subscription.package.features as any).deathNotice;
            break;
        }
      }

      setHasAccess(access);
    } catch (error) {
      console.error('Error checking feature access:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = () => {
    router.push('/packages');
  };

  const getFeatureInfo = () => {
    const featureNames = {
      voiceRecording: 'Voice Recording',
      videoRecording: 'Video Recording',
      trifoldObituary: 'Trifold Obituary',
      bookletObituary: 'Booklet Obituary',
      photoSlideshow: 'Photo Slideshow',
      qrCode: 'QR Code Generation',
      memorialPage: 'Memorial Page',
      download: 'Downloads',
      edit: 'Editing',
      deathNotice: 'Death Notice'
    };

    const requiredPackages = {
      voiceRecording: 'Packages with Voice Recording enabled',
      videoRecording: 'Packages with Video Recording enabled',
      trifoldObituary: 'Packages with Trifold Obituary enabled',
      bookletObituary: 'Packages with Booklet Obituary enabled',
      photoSlideshow: 'Packages with Photo Slideshow enabled',
      qrCode: 'Packages with QR Code enabled',
      memorialPage: 'Packages with Memorial Page enabled',
      download: 'Active subscription with downloads remaining',
      edit: 'Active subscription within edit period',
      deathNotice: 'Packages with Death Notice enabled'
    };

    return {
      name: featureNames[feature],
      required: requiredPackage || requiredPackages[feature]
    };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#425586]"></div>
      </div>
    );
  }

  if (!hasAccess) {
    if (fallback) {
      return <>{fallback}</>;
    }

    if (!showUpgradePrompt) {
      return null;
    }

    const featureInfo = getFeatureInfo();

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-8 text-center"
      >
        <div className="w-20 h-20 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-white" />
        </div>

        <h3 className="text-2xl font-bold text-gray-800 mb-3">
          {featureInfo.name} Locked
        </h3>

        <p className="text-gray-600 mb-2">
          This feature requires a higher package tier
        </p>

        <div className="bg-white rounded-lg p-4 mb-6 inline-block">
          <p className="text-sm text-gray-500 mb-1">Available in:</p>
          <p className="font-semibold text-[#425586]">{featureInfo.required}</p>
        </div>

        {subscription && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 inline-block">
            <p className="text-sm text-yellow-800">
              <AlertCircle className="inline w-4 h-4 mr-1" />
              Your current package: <strong>{subscription.subscription.packageName}</strong>
            </p>
          </div>
        )}

        <button
          onClick={handleUpgrade}
          className="px-6 py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition inline-flex items-center gap-2"
        >
          <Crown className="w-5 h-5" />
          Upgrade Package
          <ChevronRight className="w-4 h-4" />
        </button>
      </motion.div>
    );
  }

  // Check for download limits
  if (feature === 'download' && subscription) {
    if (subscription.downloadsRemaining === 0) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center"
        >
          <AlertCircle className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Download Limit Reached</h3>
          <p className="text-gray-600 mb-4">
            You've used all {subscription.subscription.package.features.downloadLimit} downloads
            available in your {subscription.subscription.packageName} package.
          </p>
          <button
            onClick={handleUpgrade}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg font-medium hover:bg-yellow-700 transition-colors"
          >
            Upgrade for More Downloads
          </button>
        </motion.div>
      );
    }
  }

  return <>{children}</>;
}

// Hook for programmatic feature checking
export function useFeatureAccess(feature: string, userId?: string): {
  hasAccess: boolean;
  loading: boolean;
  subscription: SubscriptionAccess | null
} {
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<SubscriptionAccess | null>(null);

  useEffect(() => {
    const checkAccess = async () => {
      try {
        const access = await packageServiceInstance.checkFeatureAccess(feature, userId);
        const sub = await packageServiceInstance.getCurrentSubscription(userId);

        // Final bypass for deceased status in hook
        if (sub?.subscription?.status === 'deceased') {
          setHasAccess(true);
        } else {
          setHasAccess(access.hasAccess);
        }
        setSubscription(sub);
      } catch (error) {
        console.error('Error checking feature access:', error);
        setHasAccess(false);
      } finally {
        setLoading(false);
      }
    };

    checkAccess();
  }, [feature, userId]);

  return { hasAccess, loading, subscription };
}