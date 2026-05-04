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
  'memorial_page': 'memorialPageYears',
  'death_notice': 'deathNotice',
  'timeline': 'timeline'
};

// Cache keyed by userId to prevent cross-contamination between different users' data
interface CacheEntry {
  features: any | null;
  packageName: string;
  status: string;
  promise: Promise<void> | null;
}

const cacheMap = new Map<string, CacheEntry>();

function getCacheKey(userId?: string): string {
  return userId || '__self__';
}

function getCache(userId?: string): CacheEntry {
  const key = getCacheKey(userId);
  if (!cacheMap.has(key)) {
    cacheMap.set(key, { features: null, packageName: '', status: '', promise: null });
  }
  return cacheMap.get(key)!;
}

export function usePackageFeatures(userId?: string) {
  const entry = getCache(userId);
  const [features, setFeatures] = useState<any>(entry.features);
  const [loading, setLoading] = useState(!entry.features);
  const [packageName, setPackageName] = useState<string>(entry.packageName);
  const [status, setStatus] = useState<string>(entry.status);

  useEffect(() => {
    const load = async () => {
      const current = getCache(userId);

      // If another component already started the request for this userId, reuse it
      if (current.promise) {
        await current.promise;
        const updated = getCache(userId);
        setFeatures(updated.features);
        setPackageName(updated.packageName);
        setStatus(updated.status);
        setLoading(false);
        return;
      }

      // If we already have cached data for this userId, just hydrate state
      if (current.features) {
        setFeatures(current.features);
        setPackageName(current.packageName);
        setStatus(current.status);
        setLoading(false);
        return;
      }

      current.promise = fetchSubscriptionFeatures(userId);
      await current.promise;
      current.promise = null;
      const updated = getCache(userId);
      setFeatures(updated.features);
      setPackageName(updated.packageName);
      setStatus(updated.status);
      setLoading(false);
    };

    load();
  }, [userId]);

  const fetchSubscriptionFeatures = async (id?: string) => {
    const current = getCache(id);
    try {
      const subscription = await packageServiceInstance.getCurrentSubscription(id);
      if (subscription?.subscription) {
        current.features = subscription.subscription.package?.features || {};
        current.packageName = subscription.subscription.packageName || '';
        current.status = subscription.subscription.status || '';
        setFeatures(current.features);
        setPackageName(current.packageName);
        setStatus(current.status);
      }
    } catch (error) {
      console.error('Error fetching subscription features:', error);
    } finally {
      setLoading(false);
    }
  };

  const canUse = (feature?: string): boolean => {
    // Global bypass for deceased status - unlock everything
    if (status === 'deceased') return true;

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
    const current = getCache(userId);
    current.features = null;
    current.packageName = '';
    current.status = '';
    current.promise = null;
    setLoading(true);
    await fetchSubscriptionFeatures(userId);
  };

  return {
    canUse,
    currentPlan: packageName,
    status,
    loading,
    refreshFeatures,
    features
  };
}
