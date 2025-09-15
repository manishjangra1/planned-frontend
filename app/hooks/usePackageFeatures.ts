// hooks/usePackageFeatures.ts
// New hook to check features from actual package subscription instead of static config

"use client";
import { useEffect, useState } from 'react';
import packageServiceInstance from '../services/packageService';

interface FeatureMapping {
  [key: string]: string;
}

// Map UI feature names to package feature keys
const featureMapping: FeatureMapping = {
  'trifold_obituary': 'trifoldObituary',
  'booklet_obituary': 'bookletObituary',
  'voice_obituary': 'voiceRecording',
  'video_obituary': 'videoRecording',
  'photo_slideshow': 'photoSlideshow',
  'qr_code': 'qrCode',
  'memorial_page': 'memorialPageYears'
};

export function usePackageFeatures() {
  const [features, setFeatures] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [packageName, setPackageName] = useState<string>('');

  useEffect(() => {
    fetchSubscriptionFeatures();
  }, []);

  const fetchSubscriptionFeatures = async () => {
    try {
      const subscription = await packageServiceInstance.getCurrentSubscription();
      if (subscription?.subscription?.package?.features) {
        setFeatures(subscription.subscription.package.features);
        setPackageName(subscription.subscription.packageName || '');
      }
    } catch (error) {
      console.error('Error fetching subscription features:', error);
    } finally {
      setLoading(false);
    }
  };

  const canUse = (feature?: string): boolean => {
    if (!feature) return true;
    if (!features) return false;
    
    // Map the UI feature name to the package feature key
    const packageFeatureKey = featureMapping[feature] || feature;
    
    // Special handling for memorial page
    if (packageFeatureKey === 'memorialPageYears') {
      return features.memorialPageYears > 0;
    }
    
    // Check boolean features
    return features[packageFeatureKey] === true;
  };

  // Force refresh features (useful after package updates)
  const refreshFeatures = async () => {
    await fetchSubscriptionFeatures();
  };

  return { 
    canUse, 
    currentPlan: packageName, 
    loading,
    refreshFeatures,
    features 
  };
}