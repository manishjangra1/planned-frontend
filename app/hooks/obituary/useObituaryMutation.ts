'use client';

import { useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import type { ObituaryType, ObituaryRecord, ObituaryMutationResult } from '@/app/types/obituary.types';
import { getObituaryIdFromResponse } from '@/app/types/obituary.types';

interface UseObituaryMutationOptions {
  type: ObituaryType;
  initialObituaryId?: string | null;
  onSuccess?: (result: ObituaryMutationResult) => void;
  onError?: (error: unknown) => void;
  silentToasts?: boolean;
}

/**
 * Unified hook for saving and fetching obituary data.
 *
 * Handles the 4-branch pattern (create/update x own/trustee) that was
 * duplicated across all 5 editor pages.
 */
export function useObituaryMutation({
  type,
  initialObituaryId = null,
  onSuccess,
  onError,
  silentToasts = false,
}: UseObituaryMutationOptions) {
  const searchParams = useSearchParams();
  const editingUserId = searchParams.get('userId');

  const [obituaryId, setObituaryId] = useState<string | null>(initialObituaryId);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Save (create or update) an obituary.
   * Automatically determines the correct API call based on context.
   */
  const save = useCallback(
    async (content: unknown): Promise<ObituaryMutationResult | null> => {
      // Auth check
      const token = document.cookie
        .split('; ')
        .find((row) => row.startsWith('token='));
      if (!token) {
        toast.error('You are not logged in. Please login and try again.');
        return null;
      }

      setIsSaving(true);
      const payload = { type, content };

      try {
        let response;

        if (editingUserId) {
          // Trustee editing another user's obituary
          if (obituaryId) {
            response = await appServiceInstance.updateObituaryByTrustee(
              editingUserId,
              obituaryId,
              payload
            );
          } else {
            response = await appServiceInstance.createObituaryByTrustee(
              editingUserId,
              payload
            );
          }
        } else {
          // User editing their own obituary
          if (obituaryId) {
            response = await appServiceInstance.updateObituary(obituaryId, payload);
          } else {
            response = await appServiceInstance.createObituary(payload);
          }
        }

        if (response?.status === 200 || response?.status === 201) {
          const isNew = !obituaryId;
          const newId = isNew ? getObituaryIdFromResponse(response) : obituaryId;
          const publicSlug =
            response?.data?.data?.obituary?.publicSlug || undefined;

          if (isNew && newId) {
            setObituaryId(newId);
          }

          if (!silentToasts) {
            toast.success(
              obituaryId
                ? 'Obituary updated successfully!'
                : 'Obituary created successfully!'
            );
          }

          const result: ObituaryMutationResult = {
            obituaryId: newId || obituaryId || '',
            publicSlug,
            isNew,
            response,
          };
          onSuccess?.(result);
          return result;
        } else {
          const msg =
            response?.data?.message ||
            `Failed to ${obituaryId ? 'update' : 'create'} obituary`;
          if (!silentToasts) toast.error(msg);
          onError?.(new Error(msg));
          return null;
        }
      } catch (err: any) {
        if (err?.response?.status === 401) {
          toast.error('Session expired. Please login again.');
        } else if (err?.response?.status === 403) {
          toast.error('You do not have permission to perform this action.');
        } else if (!silentToasts) {
          toast.error(
            err?.response?.data?.message ||
              err?.message ||
              `Failed to ${obituaryId ? 'update' : 'create'} obituary`
          );
        }
        onError?.(err);
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    [type, obituaryId, editingUserId, silentToasts, onSuccess, onError]
  );

  /**
   * Fetch existing obituary data for the current type.
   * Handles trustee context automatically.
   */
  const fetch = useCallback(async (): Promise<ObituaryRecord | null> => {
    setIsLoading(true);
    try {
      let response;

      if (editingUserId) {
        response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
      } else {
        response = await appServiceInstance.getObituaryContent(type);
      }

      if (response?.status === 200) {
        const obituaries = response?.data?.data?.obituaries;
        // Trustee API returns all types, so filter
        const filtered = editingUserId
          ? obituaries?.filter((obit: any) => obit.type === type)
          : obituaries;

        if (filtered && filtered.length > 0) {
          const record = filtered[0] as ObituaryRecord;
          setObituaryId(record._id);
          return record;
        }
      }
      return null;
    } catch (err: any) {
      if (err?.response?.status !== 404) {
        console.error(`Error fetching ${type} obituary:`, err);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [type, editingUserId]);

  /**
   * Fetch obituary data for a specific type (useful when trustee API returns all types).
   */
  const fetchByType = useCallback(
    async (fetchType: ObituaryType): Promise<ObituaryRecord | null> => {
      setIsLoading(true);
      try {
        let response;

        if (editingUserId) {
          response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
        } else {
          response = await appServiceInstance.getObituaryContent(fetchType);
        }

        if (response?.status === 200) {
          const obituaries = response?.data?.data?.obituaries;
          const filtered = editingUserId
            ? obituaries?.filter((obit: any) => obit.type === fetchType)
            : obituaries;

          if (filtered && filtered.length > 0) {
            return filtered[0] as ObituaryRecord;
          }
        }
        return null;
      } catch (err: any) {
        if (err?.response?.status !== 404) {
          console.error(`Error fetching ${fetchType} obituary:`, err);
        }
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [editingUserId]
  );

  return {
    obituaryId,
    setObituaryId,
    editingUserId,
    isSaving,
    isLoading,
    setIsLoading,
    save,
    fetch,
    fetchByType,
  };
}

export default useObituaryMutation;
