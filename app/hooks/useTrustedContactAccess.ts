"use client";
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAppSelector } from '../store/hooks';
import { getUserRole } from '../store/reducers/life.selector';
import appServiceInstance from '../services/AppServices';
import { toast } from 'sonner';

export function useTrustedContactAccess() {
  const router = useRouter();
  const params = useParams();
  const userInfoRole = useAppSelector(getUserRole);
  const [isValidating, setIsValidating] = useState(false);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    const validateAccess = async () => {
      // Only run for trusted contacts and legacy creators accessing legacy creator profiles
      if (userInfoRole !== 'trusted_contact' && userInfoRole !== 'legacy_creator') {
        setHasAccess(true);
        return;
      }

      // Check if we're on a legacy creator detail page
      const pathname = window.location.pathname;


      if (!pathname.startsWith('/legacy-creators/') || pathname === '/legacy-creators') {
        setHasAccess(true);
        return;
      }

      const creatorId = params.id as string;
      if (!creatorId) {
        setHasAccess(true);
        return;
      }


      setIsValidating(true);


      try {
        // Try to fetch the creator details
        const response = await appServiceInstance.getCreatorDetail(creatorId);


        if (response?.status === 200) {
          setHasAccess(true);
        } else if (response?.status === 403 || response?.status === 401) {
          setHasAccess(false);
          toast.error('You do not have access to this profile.');
          router.push('/legacy-creators');
        } else {
          setHasAccess(false);
          toast.error('Unable to verify access to this profile.');
          router.push('/legacy-creators');
        }
      } catch (error: any) {
        console.error('Error validating trusted contact access:', error);
        console.error('Error validating trusted contact access:', error);
        setHasAccess(false);
        toast.error('Unable to verify access to this profile.');
        router.push('/legacy-creators');
      } finally {
        setIsValidating(false);
      }
    };

    validateAccess();
  }, [userInfoRole, params.id, router]);

  return {
    hasAccess,
    isValidating,
    isTrustedContact: userInfoRole === 'trusted_contact' || userInfoRole === 'legacy_creator'
  };
}
