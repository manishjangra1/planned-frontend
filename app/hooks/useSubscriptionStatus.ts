import { useMemo } from 'react';
import { useAppSelector } from '../store/hooks';
import { getUserInfoData, getUserPlan } from '../store/reducers/life.selector';
import { usePackageFeatures } from './usePackageFeatures';

interface SubscriptionStatus {
  hasActivePlan: boolean;
  hasActiveSubscription: boolean;
  hasLegacyPlan: boolean;
  isSubscribed: boolean;
  currentPlan: any;
  canUpgrade: boolean;
  subscriptionStatus: string | null;
  loading: boolean;
  refreshSubscription: () => Promise<void>;
}

/**
 * Centralized hook for subscription status detection
 * This ensures consistent subscription detection across all components
 */
export function useSubscriptionStatus(userId?: string): SubscriptionStatus {
  const userInfo = useAppSelector(getUserInfoData);
  const userPlan = useAppSelector(getUserPlan);
  const { features, loading, status, refreshFeatures } = usePackageFeatures(userId);

  const statusRet = useMemo(() => {
    // Safe check for active subscription (new system)
    const hasActiveSubscription = Boolean(
      features &&
      typeof features === 'object' &&
      Object.keys(features).length > 0
    );

    // Safe check for legacy plan (old system)  
    const hasLegacyPlan = Boolean(
      userPlan &&
      (userPlan._id || userPlan.activePlan?._id)
    );

    // Combined check for any active plan/subscription (unlocked for deceased creators)
    const hasActivePlan = hasActiveSubscription || hasLegacyPlan || status === 'deceased';

    // Determine current plan details
    const currentPlan = (status === 'deceased') ?
      { type: 'deceased', data: features } :
      hasActiveSubscription ?
        { type: 'subscription', data: features } :
        hasLegacyPlan ?
          { type: 'legacy', data: userPlan } :
          null;

    // Subscription status from features if available
    const subscriptionStatus = (status === 'deceased') ? 'deceased' : (hasActiveSubscription ? 'active' : (hasLegacyPlan ? 'legacy' : null));

    return {
      hasActivePlan,
      hasActiveSubscription,
      hasLegacyPlan,
      isSubscribed: hasActivePlan,
      currentPlan,
      canUpgrade: hasActivePlan && status !== 'deceased', // No need to upgrade if deceased (everything is unlocked)
      subscriptionStatus,
      loading
    };
  }, [features, userPlan, loading, status]);

  return { ...statusRet, refreshSubscription: refreshFeatures };
}