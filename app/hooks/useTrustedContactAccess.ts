"use client";
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAppSelector } from '../store/hooks';
import { getUserInfoData } from '../store/reducers/life.selector';
import appServiceInstance from '../services/AppServices';
import { toast } from 'sonner';

export function useTrustedContactAccess() {
  const router = useRouter();
  const params = useParams();
  const userInfo = useAppSelector(getUserInfoData);
  const [isValidating, setIsValidating] = useState(false);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  // Temporary debug flag - set to true to bypass client-side validation
  const BYPASS_CLIENT_VALIDATION = true;

  useEffect(() => {
    const validateAccess = async () => {
      console.log('🔍 useTrustedContactAccess: Starting validation');
      console.log('User role:', userInfo?.role);
      console.log('Params ID:', params.id);
      
      // Only run for trusted contacts and legacy creators accessing legacy creator profiles
      if (userInfo?.role !== 'trusted_contact' && userInfo?.role !== 'legacy_creator') {
        console.log('✅ Not a trusted contact or legacy creator, allowing access');
        setHasAccess(true);
        return;
      }

      // Check if we're on a legacy creator detail page
      const pathname = window.location.pathname;
      console.log('Current pathname:', pathname);
      
      if (!pathname.startsWith('/legacy-creators/') || pathname === '/legacy-creators') {
        console.log('✅ Not on a legacy creator detail page, allowing access');
        setHasAccess(true);
        return;
      }

      const creatorId = params.id as string;
      if (!creatorId) {
        console.log('❌ No creator ID found');
        setHasAccess(true);
        return;
      }

      console.log('🔍 Validating access for creator ID:', creatorId);
      
      // Temporary bypass for debugging
      if (BYPASS_CLIENT_VALIDATION) {
        console.log('🚨 BYPASSING CLIENT VALIDATION FOR DEBUGGING');
        setHasAccess(true);
        return;
      }
      
      setIsValidating(true);
      
      try {
        // Try to fetch the creator details
        console.log('📡 Making API call to getCreatorDetail...');
        const response = await appServiceInstance.getCreatorDetail(creatorId);
        console.log('📡 API Response:', response);
        console.log('📡 Response status:', response?.status);
        console.log('📡 Response data:', response?.data);
        
        if (response?.status === 200) {
          console.log('✅ Access granted - API returned 200');
          setHasAccess(true);
        } else if (response?.status === 403 || response?.status === 401) {
          console.log('❌ Access denied - API returned', response?.status);
          setHasAccess(false);
          toast.error('You do not have access to this profile.');
          router.push('/legacy-creators');
        } else {
          console.log('❌ Unexpected API response:', response?.status);
          console.log('❌ Response message:', response?.data?.message);
          setHasAccess(false);
          toast.error('Unable to verify access to this profile.');
          router.push('/legacy-creators');
        }
      } catch (error: any) {
        console.error('❌ Error validating trusted contact access:', error);
        console.error('❌ Error details:', {
          message: error?.message,
          status: error?.response?.status,
          data: error?.response?.data
        });
        setHasAccess(false);
        toast.error('Unable to verify access to this profile.');
        router.push('/legacy-creators');
      } finally {
        setIsValidating(false);
      }
    };

    validateAccess();
  }, [userInfo?.role, params.id, router]);

  return {
    hasAccess,
    isValidating,
    isTrustedContact: userInfo?.role === 'trusted_contact' || userInfo?.role === 'legacy_creator'
  };
}
