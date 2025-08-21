import { useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { usePackageFeatures } from './usePackageFeatures';
import { useAppSelector } from '../store/hooks';
import { getUserInfoData } from '../store/reducers/life.selector';
import { toast } from 'sonner';



const pageFeatureMap: any = {
  '/obituary/trifold': 'trifold_obituary',
  '/obituary/booklet': 'booklet_obituary',
  '/obituary/voice': 'voice_obituary', 
  '/obituary/video': 'video_obituary',
  '/slideshow': 'photo_slideshow',
  // '/profile-settings': 'memorial_page',
  '/my-preview' : 'memorial_page'
};

export function usePageAccess() {
  const router = useRouter();
  const pathname = usePathname();
  const { canUse, loading } = usePackageFeatures();
  const userInfo = useAppSelector(getUserInfoData);
  const hasShownToast = useRef(false);
  const lastCheckedPath = useRef<string>('');

  useEffect(() => {
    // Don't check access while features are still loading
    if (loading) {
      return;
    }
    
    // Get the actual role string
    const userRole = typeof userInfo?.role === 'object' ? userInfo.role.name : userInfo?.role;
    
    // Only run for authenticated users with legacy_creator role
    // Skip for admin and trusted_contact roles
    if (!userInfo || !userRole || userRole !== 'legacy_creator') {
      return;
    }

    // Only run for dashboard pages (protected routes)
    if (!pathname.startsWith('/dashboard') && !pathname.startsWith('/obituary') && 
        !pathname.startsWith('/slideshow') && !pathname.startsWith('/qr-code') && 
        !pathname.startsWith('/profile-settings') && !pathname.startsWith('/support-tickets')) {
      return;
    }

    const requiredFeature = pageFeatureMap[pathname];
    
    // Reset toast flag if we're on a different path
    if (lastCheckedPath.current !== pathname) {
      hasShownToast.current = false;
      lastCheckedPath.current = pathname;
    }
    
    if (requiredFeature && !canUse(requiredFeature) && !hasShownToast.current) {
      hasShownToast.current = true;
      // Disable plans redirection for local development
      if (process.env.NODE_ENV === 'development') {
        toast.info('Feature access check disabled for local development');
        return;
      }
      toast.error('This feature is not available in your current plan. Please upgrade to access it.');
      router.push('/plans');
    }
  }, [pathname, canUse, router, userInfo, loading]);

  return {
    hasAccess: (feature?: string) => {
      if (!feature) return true;
      return canUse(feature);
    }
  };
}
