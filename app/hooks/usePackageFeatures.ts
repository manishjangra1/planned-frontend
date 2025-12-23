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

// Simple in-memory cache to avoid duplicate API calls across multiple hook users
let cachedFeatures: any | null = null;
let cachedPackageName = '';
let cachedPromise: Promise<void> | null = null;

export function usePackageFeatures() {
  const [features, setFeatures] = useState<any>(cachedFeatures);
  const [loading, setLoading] = useState(!cachedFeatures);
  const [packageName, setPackageName] = useState<string>(cachedPackageName);

  useEffect(() => {
    const load = async () => {
      // If another component already started the request, reuse it
      if (cachedPromise) {
        await cachedPromise;
        setFeatures(cachedFeatures);
        setPackageName(cachedPackageName);
        setLoading(false);
        return;
      }

      // If we already have data, just hydrate state
      if (cachedFeatures) {
        setLoading(false);
        return;
      }

      cachedPromise = fetchSubscriptionFeatures();
      await cachedPromise;
      cachedPromise = null;
      setFeatures(cachedFeatures);
      setPackageName(cachedPackageName);
      setLoading(false);
    };

    load();
  }, []);

  const fetchSubscriptionFeatures = async () => {
    try {
      const subscription = await packageServiceInstance.getCurrentSubscription();
      if (subscription?.subscription?.package?.features) {
        cachedFeatures = subscription.subscription.package.features;
        cachedPackageName = subscription.subscription.packageName || '';
        setFeatures(cachedFeatures);
        setPackageName(cachedPackageName);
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
    cachedFeatures = null;
    cachedPackageName = '';
    cachedPromise = null;
    setLoading(true);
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