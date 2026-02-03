'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import packageServiceInstance, { SubscriptionAccess } from '@/app/services/packageService';
import { toast } from 'sonner';

export function usePackageRestriction(
  requiredFeature: string,
  redirectTo: string = '/packages',
  userId?: string
) {
  const router = useRouter();
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionAccess | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAccess = useCallback(async () => {
    try {
      const sub = await packageServiceInstance.getCurrentSubscription(userId);
      setSubscription(sub);

      if (!sub) {
        toast.error('No active subscription. Please purchase a package.');
        router.push(redirectTo);
        return;
      }

      const access = await packageServiceInstance.checkFeatureAccess(requiredFeature, userId);

      if (!access.hasAccess) {
        toast.error(access.reason || `This feature requires a different package tier`);
        router.push(redirectTo);
        setHasAccess(false);
      } else {
        setHasAccess(true);
      }
    } catch (error) {
      console.error('Error checking package access:', error);
      toast.error('Failed to verify package access');
      router.push(redirectTo);
    } finally {
      setLoading(false);
    }
  }, [requiredFeature, router, redirectTo, userId]);

  useEffect(() => {
    checkAccess();
  }, [checkAccess]);

  return { hasAccess, subscription, loading };
}