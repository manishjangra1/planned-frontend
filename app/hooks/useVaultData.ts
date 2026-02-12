import { useState, useEffect, useCallback, useRef } from "react";
import vaultServiceInstance from "@/app/services/vaultService";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Vault entity interfaces
// ---------------------------------------------------------------------------

export interface BankDetail {
  _id: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  accountType: string;
  routingNumber?: string;
  branchName?: string;
  branchAddress?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyDocument {
  _id: string;
  propertyType: string;
  propertyAddress: string;
  documentType: string;
  description: string;
  purchaseDate: string;
  purchasePrice: number;
  currentValue: number;
  parcelNumber?: string;
  fileName?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InsurancePolicy {
  _id: string;
  policyType: string;
  insuranceCompany: string;
  policyNumber: string;
  policyHolderName: string;
  startDate: string;
  endDate?: string;
  premiumAmount: number;
  premiumFrequency: string;
  coverageAmount?: number;
  groupNumber?: string;
  memberId?: string;
  beneficiaries?: string;
  agentName?: string;
  agentContact?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HealthcareDirective {
  _id: string;
  directiveType: string;
  title?: string;
  provider?: string;
  description?: string;
  effectiveDate?: string;
  fileName?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LegalFinancialInfo {
  _id: string;
  documentType?: string;
  title?: string;
  description?: string;
  category?: string;
  relatedTo?: string;
  expiryDate?: string;
  fileName?: string;
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Shared option / config types
// ---------------------------------------------------------------------------

interface UseVaultDataOptions {
  autoFetch?: boolean;
  page?: number;
  limit?: number;
}

interface VaultCRUDConfig<T> {
  fetchFn: (params?: any) => Promise<any>;
  createFn: (payload: any) => Promise<any>;
  updateFn: (id: string, payload: any) => Promise<any>;
  deleteFn: (id: string) => Promise<any>;
  dataKey: string;
  entityName: string;
  entityNamePlural?: string;
  optimisticCreate?: (payload: any) => Partial<T>;
  refetchOnDeleteError?: boolean;
}

// ---------------------------------------------------------------------------
// Generic CRUD hook
// ---------------------------------------------------------------------------

function useVaultCRUD<T extends { _id: string }>(
  config: VaultCRUDConfig<T>,
  options: UseVaultDataOptions = { autoFetch: true },
) {
  // Store config in a ref so callback dependencies stay stable across renders.
  // Without this, every render creates new inline arrow functions for fetchFn,
  // createFn, etc., which would cause useCallback to recreate fetchData on every
  // render, triggering the autoFetch useEffect in an infinite loop.
  const configRef = useRef(config);
  configRef.current = config;

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const { fetchFn, dataKey, entityNamePlural = `${configRef.current.entityName.toLowerCase()}s` } = configRef.current;
    setLoading(true);
    setError(null);
    try {
      const response = await fetchFn({ page: options.page, limit: options.limit });
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data[dataKey] || []);
      } else {
        setError(response?.data?.message || `Failed to fetch ${entityNamePlural}`);
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit]);

  // --- Create ---
  const create = useCallback(
    async (payload: any) => {
      const { createFn, entityName, optimisticCreate } = configRef.current;
      try {
        if (optimisticCreate) {
          // Optimistic: insert temp item immediately
          const tempId = `temp-${Date.now()}`;
          const tempItem = {
            _id: tempId,
            ...payload,
            ...optimisticCreate(payload),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          } as T;
          setData((prev) => [tempItem, ...prev]);

          const response = await createFn(payload);
          if (response?.status === 201 && response?.data?.success) {
            setData((prev) =>
              prev.map((item) => (item._id === tempId ? response.data.data : item)),
            );
            toast.success(`${entityName} added successfully`);
            return true;
          } else {
            setData((prev) => prev.filter((item) => item._id !== tempId));
            toast.error(response?.data?.message || `Failed to add ${entityName.toLowerCase()}`);
            return false;
          }
        } else {
          // Non-optimistic: wait for server response, then prepend
          const response = await createFn(payload);
          if (response?.status === 201 && response?.data?.success) {
            setData((prev) => [response.data.data, ...prev]);
            toast.success(`${entityName} added successfully`);
            return true;
          } else {
            toast.error(response?.data?.message || `Failed to add ${entityName.toLowerCase()}`);
            return false;
          }
        }
      } catch (err: any) {
        toast.error(err?.message || "An error occurred");
        if (configRef.current.optimisticCreate) {
          setData((prev) => prev.filter((item) => !item._id?.startsWith("temp-")));
        }
        return false;
      }
    },
    [],
  );

  // --- Update ---
  const update = useCallback(
    async (id: string, payload: any) => {
      const { updateFn, entityName } = configRef.current;
      // Capture snapshot via functional setter to avoid stale closure
      let snapshot: T[] = [];
      setData((prev) => {
        snapshot = prev;
        return prev.map((item) =>
          item._id === id
            ? { ...item, ...payload, updatedAt: new Date().toISOString() }
            : item,
        );
      });

      try {
        const response = await updateFn(id, payload);
        if (response?.status === 200 && response?.data?.success) {
          setData((prev) =>
            prev.map((item) => (item._id === id ? response.data.data : item)),
          );
          toast.success(`${entityName} updated successfully`);
          return true;
        } else {
          setData(snapshot);
          toast.error(response?.data?.message || `Failed to update ${entityName.toLowerCase()}`);
          return false;
        }
      } catch (err: any) {
        toast.error(err?.message || "An error occurred");
        setData(snapshot);
        return false;
      }
    },
    [],
  );

  // --- Delete ---
  const deleteItem = useCallback(
    async (id: string) => {
      const { deleteFn, entityName, refetchOnDeleteError = false } = configRef.current;
      // Capture snapshot via functional setter to avoid stale closure
      let snapshot: T[] = [];
      setData((prev) => {
        snapshot = prev;
        return prev.filter((item) => item._id !== id);
      });

      try {
        const response = await deleteFn(id);
        if (response?.status === 200 && response?.data?.success) {
          toast.success(`${entityName} deleted successfully`);
          return true;
        } else {
          setData(snapshot);
          toast.error(response?.data?.message || `Failed to delete ${entityName.toLowerCase()}`);
          return false;
        }
      } catch (err: any) {
        toast.error(err?.message || "An error occurred");
        if (refetchOnDeleteError) {
          fetchData();
        } else {
          setData(snapshot);
        }
        return false;
      }
    },
    [fetchData],
  );

  useEffect(() => {
    if (options.autoFetch) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return { data, loading, error, refetch: fetchData, create, update, deleteItem };
}

// ---------------------------------------------------------------------------
// Exported named hooks (backward-compatible wrappers)
// ---------------------------------------------------------------------------

export function useBankDetails(options: UseVaultDataOptions = { autoFetch: true }) {
  return useVaultCRUD<BankDetail>(
    {
      fetchFn: (params) => vaultServiceInstance.getBankDetails(params),
      createFn: (payload) => vaultServiceInstance.createBankDetail(payload),
      updateFn: (id, payload) => vaultServiceInstance.updateBankDetail(id, payload),
      deleteFn: (id) => vaultServiceInstance.deleteBankDetail(id),
      dataKey: "bankDetails",
      entityName: "Bank detail",
      optimisticCreate: (payload) => ({
        accountNumber: `****${payload.accountNumber?.slice(-4) || ""}`,
      }),
      refetchOnDeleteError: true,
    },
    options,
  );
}

export function usePropertyDocuments(options: UseVaultDataOptions = { autoFetch: true }) {
  return useVaultCRUD<PropertyDocument>(
    {
      fetchFn: (params) => vaultServiceInstance.getPropertyDocuments(params),
      createFn: (formData) => vaultServiceInstance.uploadPropertyDocument(formData),
      updateFn: (id, formData) => vaultServiceInstance.updatePropertyDocument(id, formData),
      deleteFn: (id) => vaultServiceInstance.deletePropertyDocument(id),
      dataKey: "propertyDocuments",
      entityName: "Property document",
    },
    options,
  );
}

export function useInsurancePolicies(options: UseVaultDataOptions = { autoFetch: true }) {
  return useVaultCRUD<InsurancePolicy>(
    {
      fetchFn: (params) => vaultServiceInstance.getInsurancePolicies(params),
      createFn: (payload) => vaultServiceInstance.createInsurancePolicy(payload),
      updateFn: (id, payload) => vaultServiceInstance.updateInsurancePolicy(id, payload),
      deleteFn: (id) => vaultServiceInstance.deleteInsurancePolicy(id),
      dataKey: "insurancePolicies",
      entityName: "Insurance policy",
      entityNamePlural: "insurance policies",
      optimisticCreate: (payload) => ({
        policyNumber: `****${payload.policyNumber?.slice(-4) || ""}`,
      }),
      refetchOnDeleteError: true,
    },
    options,
  );
}

export function useHealthcareDirectives(options: UseVaultDataOptions = { autoFetch: true }) {
  return useVaultCRUD<HealthcareDirective>(
    {
      fetchFn: (params) => vaultServiceInstance.getHealthcareDirectives(params),
      createFn: (formData) => vaultServiceInstance.uploadHealthcareDirective(formData),
      updateFn: (id, formData) => vaultServiceInstance.updateHealthcareDirective(id, formData),
      deleteFn: (id) => vaultServiceInstance.deleteHealthcareDirective(id),
      dataKey: "healthcareDirectives",
      entityName: "Healthcare directive",
    },
    options,
  );
}

export function useLegalFinancialInfo(options: UseVaultDataOptions = { autoFetch: true }) {
  return useVaultCRUD<LegalFinancialInfo>(
    {
      fetchFn: (params) => vaultServiceInstance.getLegalFinancialInfo(params),
      createFn: (formData) => vaultServiceInstance.uploadLegalFinancialInfo(formData),
      updateFn: (id, formData) => vaultServiceInstance.updateLegalFinancialInfo(id, formData),
      deleteFn: (id) => vaultServiceInstance.deleteLegalFinancialInfo(id),
      dataKey: "legalFinancialInfo",
      entityName: "Document",
      entityNamePlural: "legal/financial information",
    },
    options,
  );
}
