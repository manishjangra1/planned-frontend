"use client";
import { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { usePackageFeatures } from './usePackageFeatures';
import { useAppSelector } from '../store/hooks';
import { getUserRole, hasActivePlanSelector } from '../store/reducers/life.selector';
import { toast } from 'sonner';
import appServiceInstance from '../services/AppServices';



const pageFeatureMap: any = {
  '/obituary/trifold': 'trifold_obituary',
  '/obituary/booklet': 'booklet_obituary',
  '/obituary/voice': 'voice_obituary',
  '/obituary/video': 'video_obituary',
  '/slideshow': 'photo_slideshow',
  // '/profile-settings': 'memorial_page',
  '/my-preview': 'memorial_page'
};

// Routes that require a plan to be purchased (locked when no active plan)
const planRequiredRoutes = [
  '/gallery',
  '/slideshow',
  '/timeline',
  '/obituary/trifold',
  '/obituary/booklet',
  '/obituary/voice',
  '/obituary/video',
  '/my-preview'
];

// Routes that are always accessible even without a plan
const alwaysAccessibleRoutes = [
  '/dashboard',
  '/profile-settings',
  '/plans',
  '/trusted-contacts',
  '/update-password',
  '/user-transactions',
  '/support-tickets',
  '/legacy-creators',
  '/request',
  '/vault'
];

export function usePageAccess() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Check if editing as trustee (userId query parameter present)
  const editingUserIdRaw = searchParams?.get('userId');
  const isEditingAsTrustee = Boolean(editingUserIdRaw);

  const { canUse, loading, status } = usePackageFeatures(editingUserIdRaw || undefined);

  const userRoleRaw = useAppSelector(getUserRole);
  const hasActivePlanFromStore = useAppSelector(hasActivePlanSelector);

  const hasShownToast = useRef(false);
  const lastCheckedPath = useRef('');
  const [trusteeVerified, setTrusteeVerified] = useState<boolean | null>(null);
  const trusteeVerifyAttempted = useRef<string | null>(null);

  // Check if user has an active subscription or plan (Unlocked for deceased creators or trustees)
  const hasActivePlan = hasActivePlanFromStore || status === 'deceased' || isEditingAsTrustee;

  // Backend validation: verify the user actually has trusted contact access to this legacy creator
  // This works for both trusted_contact role AND legacy_creator users who are trustees of each other
  useEffect(() => {
    if (!isEditingAsTrustee || !editingUserIdRaw) {
      setTrusteeVerified(null);
      trusteeVerifyAttempted.current = null;
      return;
    }

    // Avoid re-verifying the same userId
    if (trusteeVerifyAttempted.current === editingUserIdRaw) {
      return;
    }
    trusteeVerifyAttempted.current = editingUserIdRaw;

    const verifyAccess = async () => {
      try {
        const response = await appServiceInstance.getCreatorDetail(editingUserIdRaw, true);
        if (response?.status === 200) {
          setTrusteeVerified(true);
        } else {
          setTrusteeVerified(false);
          toast.error('You do not have access to this legacy creator\'s content.');
          router.push('/legacy-creators');
        }
      } catch {
        setTrusteeVerified(false);
        toast.error('Unable to verify access. Please try again.');
        router.push('/legacy-creators');
      }
    };

    verifyAccess();
  }, [editingUserIdRaw, isEditingAsTrustee, router]);

  useEffect(() => {
    // Skip all checks if editing as a verified trustee
    if (isEditingAsTrustee) {
      return;
    }

    // Don't check access while features are still loading
    if (loading) {
      return;
    }

    // Get the actual role string
    const userRole = typeof userRoleRaw === 'object' ? (userRoleRaw as any).name : userRoleRaw;

    // Only run for authenticated users with legacy_creator role
    // Skip for admin and trusted_contact roles
    if (!userRoleRaw || !userRole || userRole !== 'legacy_creator') {
      return;
    }

    // Only run for dashboard pages (protected routes)
    if (!pathname.startsWith('/dashboard') && !pathname.startsWith('/obituary') &&
      !pathname.startsWith('/slideshow') && !pathname.startsWith('/qr-code') &&
      !pathname.startsWith('/profile-settings') && !pathname.startsWith('/support-tickets') &&
      !pathname.startsWith('/gallery') && !pathname.startsWith('/timeline') &&
      !pathname.startsWith('/user-transactions') && !pathname.startsWith('/my-preview')) {
      return;
    }

    // Reset toast flag if we're on a different path
    if (lastCheckedPath.current !== pathname) {
      hasShownToast.current = false;
      lastCheckedPath.current = pathname;
    }

    // Check if route requires a plan and user doesn't have one
    const isPlanRequiredRoute = planRequiredRoutes.some(route =>
      pathname === route || pathname.startsWith(`${route}/`)
    );

    const isAlwaysAccessibleRoute = alwaysAccessibleRoutes.some(route =>
      pathname === route || pathname.startsWith(`${route}/`)
    );

    // If it's a plan-required route and user has no active plan, redirect
    if (isPlanRequiredRoute && !hasActivePlan && !hasShownToast.current) {
      hasShownToast.current = true;
      toast.error('This feature requires a plan. Please upgrade your plan to access it.');
      router.push('/plans');
      return;
    }

    // Check for specific feature requirements (existing logic)
    const requiredFeature = pageFeatureMap[pathname];

    if (requiredFeature && !canUse(requiredFeature) && !hasShownToast.current) {
      hasShownToast.current = true;
      toast.error('This feature is not available in your current plan. Please upgrade to access it.');
      router.push('/plans');
    }
  }, [pathname, canUse, router, userRoleRaw, loading, hasActivePlan, isEditingAsTrustee]);

  return {
    hasAccess: (feature?: string) => {
      if (!feature) return true;
      return canUse(feature);
    },
    trusteeVerified
  };
}
