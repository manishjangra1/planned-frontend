import { useState, useEffect, useCallback } from "react";
import vaultServiceInstance from "@/app/services/vaultService";
import { toast } from "sonner";

interface UseVaultDataOptions {
  autoFetch?: boolean;
  page?: number;
  limit?: number;
}

interface UseVaultDataReturn<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  create: (payload: any) => Promise<boolean>;
  update: (id: string, payload: any) => Promise<boolean>;
  deleteItem: (id: string) => Promise<boolean>;
}

export function useBankDetails(options: UseVaultDataOptions = { autoFetch: true }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await vaultServiceInstance.getBankDetails({
        page: options.page,
        limit: options.limit,
      });
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data.bankDetails || []);
      } else {
        setError(response?.data?.message || "Failed to fetch bank details");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit]);

  const create = useCallback(async (payload: any) => {
    try {
      // Optimistic update
      const tempId = `temp-${Date.now()}`;
      const tempItem = {
        _id: tempId,
        ...payload,
        accountNumber: `****${payload.accountNumber.slice(-4)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setData((prev) => [tempItem, ...prev]);

      const response = await vaultServiceInstance.createBankDetail(payload);
      if (response?.status === 201 && response?.data?.success) {
        setData((prev) => prev.map((item) => item._id === tempId ? response.data.data : item));
        toast.success("Bank detail added successfully");
        return true;
      } else {
        // Rollback on error
        setData((prev) => prev.filter((item) => item._id !== tempId));
        toast.error(response?.data?.message || "Failed to add bank detail");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      setData((prev) => prev.filter((item) => !item._id?.startsWith("temp-")));
      return false;
    }
  }, []);

  const update = useCallback(async (id: string, payload: any) => {
    // Store original data for rollback
    const originalData = [...data];
    try {
      // Optimistic update
      setData((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, ...payload, updatedAt: new Date().toISOString() }
            : item
        )
      );

      const response = await vaultServiceInstance.updateBankDetail(id, payload);
      if (response?.status === 200 && response?.data?.success) {
        setData((prev) =>
          prev.map((item) => (item._id === id ? response.data.data : item))
        );
        toast.success("Bank detail updated successfully");
        return true;
      } else {
        // Rollback on error
        setData(originalData);
        toast.error(response?.data?.message || "Failed to update bank detail");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      setData(originalData);
      return false;
    }
  }, [data]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      // Optimistic update
      const originalData = [...data];
      setData((prev) => prev.filter((item) => item._id !== id));

      const response = await vaultServiceInstance.deleteBankDetail(id);
      if (response?.status === 200 && response?.data?.success) {
        toast.success("Bank detail deleted successfully");
        return true;
      } else {
        // Rollback on error
        setData(originalData);
        toast.error(response?.data?.message || "Failed to delete bank detail");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      // Refetch data on error
      fetchData();
      return false;
    }
  }, [data, fetchData]);

  useEffect(() => {
    if (options.autoFetch) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    create,
    update,
    deleteItem,
  };
}

export function usePropertyDocuments(options: UseVaultDataOptions = { autoFetch: true }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await vaultServiceInstance.getPropertyDocuments({
        page: options.page,
        limit: options.limit,
      });
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data.propertyDocuments || []);
      } else {
        setError(response?.data?.message || "Failed to fetch property documents");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit]);

  const create = useCallback(async (formData: FormData) => {
    try {
      const response = await vaultServiceInstance.uploadPropertyDocument(formData);
      if (response?.status === 201 && response?.data?.success) {
        setData((prev) => [response.data.data, ...prev]);
        toast.success("Property document uploaded successfully");
        return true;
      } else {
        toast.error(response?.data?.message || "Failed to upload document");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, []);

  const update = useCallback(async (id: string, formData: FormData) => {
    try {
      const originalData = [...data];
      setData((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, updatedAt: new Date().toISOString() }
            : item
        )
      );

      const response = await vaultServiceInstance.updatePropertyDocument(id, formData);
      if (response?.status === 200 && response?.data?.success) {
        setData((prev) =>
          prev.map((item) => (item._id === id ? response.data.data : item))
        );
        toast.success("Property document updated successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to update document");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      const originalData = [...data];
      setData((prev) => prev.filter((item) => item._id !== id));

      const response = await vaultServiceInstance.deletePropertyDocument(id);
      if (response?.status === 200 && response?.data?.success) {
        toast.success("Property document deleted successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to delete document");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  useEffect(() => {
    if (options.autoFetch) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    create,
    update,
    deleteItem,
  };
}

export function useInsurancePolicies(options: UseVaultDataOptions = { autoFetch: true }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await vaultServiceInstance.getInsurancePolicies({
        page: options.page,
        limit: options.limit,
      });
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data.insurancePolicies || []);
      } else {
        setError(response?.data?.message || "Failed to fetch insurance policies");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit]);

  const create = useCallback(async (payload: any) => {
    try {
      const tempId = `temp-${Date.now()}`;
      const tempItem = {
        _id: tempId,
        ...payload,
        policyNumber: `****${payload.policyNumber.slice(-4)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setData((prev) => [tempItem, ...prev]);

      const response = await vaultServiceInstance.createInsurancePolicy(payload);
      if (response?.status === 201 && response?.data?.success) {
        setData((prev) => prev.map((item) => item._id === tempId ? response.data.data : item));
        toast.success("Insurance policy added successfully");
        return true;
      } else {
        setData((prev) => prev.filter((item) => item._id !== tempId));
        toast.error(response?.data?.message || "Failed to add insurance policy");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      setData((prev) => prev.filter((item) => !item._id?.startsWith("temp-")));
      return false;
    }
  }, []);

  const update = useCallback(async (id: string, payload: any) => {
    try {
      const originalData = [...data];
      setData((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, ...payload, updatedAt: new Date().toISOString() }
            : item
        )
      );

      const response = await vaultServiceInstance.updateInsurancePolicy(id, payload);
      if (response?.status === 200 && response?.data?.success) {
        setData((prev) =>
          prev.map((item) => (item._id === id ? response.data.data : item))
        );
        toast.success("Insurance policy updated successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to update insurance policy");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      const originalData = [...data];
      setData((prev) => prev.filter((item) => item._id !== id));

      const response = await vaultServiceInstance.deleteInsurancePolicy(id);
      if (response?.status === 200 && response?.data?.success) {
        toast.success("Insurance policy deleted successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to delete insurance policy");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      fetchData();
      return false;
    }
  }, [data, fetchData]);

  useEffect(() => {
    if (options.autoFetch) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    create,
    update,
    deleteItem,
  };
}

export function useHealthcareDirectives(options: UseVaultDataOptions = { autoFetch: true }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await vaultServiceInstance.getHealthcareDirectives({
        page: options.page,
        limit: options.limit,
      });
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data.healthcareDirectives || []);
      } else {
        setError(response?.data?.message || "Failed to fetch healthcare directives");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit]);

  const create = useCallback(async (formData: FormData) => {
    try {
      const response = await vaultServiceInstance.uploadHealthcareDirective(formData);
      if (response?.status === 201 && response?.data?.success) {
        setData((prev) => [response.data.data, ...prev]);
        toast.success("Healthcare directive uploaded successfully");
        return true;
      } else {
        toast.error(response?.data?.message || "Failed to upload directive");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, []);

  const update = useCallback(async (id: string, formData: FormData) => {
    try {
      const originalData = [...data];
      setData((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, updatedAt: new Date().toISOString() }
            : item
        )
      );

      const response = await vaultServiceInstance.updateHealthcareDirective(id, formData);
      if (response?.status === 200 && response?.data?.success) {
        setData((prev) =>
          prev.map((item) => (item._id === id ? response.data.data : item))
        );
        toast.success("Healthcare directive updated successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to update directive");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      const originalData = [...data];
      setData((prev) => prev.filter((item) => item._id !== id));

      const response = await vaultServiceInstance.deleteHealthcareDirective(id);
      if (response?.status === 200 && response?.data?.success) {
        toast.success("Healthcare directive deleted successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to delete directive");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  useEffect(() => {
    if (options.autoFetch) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    create,
    update,
    deleteItem,
  };
}

export function useLegalFinancialInfo(options: UseVaultDataOptions = { autoFetch: true }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await vaultServiceInstance.getLegalFinancialInfo({
        page: options.page,
        limit: options.limit,
      });
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data.legalFinancialInfo || []);
      } else {
        setError(response?.data?.message || "Failed to fetch legal/financial information");
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [options.page, options.limit]);

  const create = useCallback(async (formData: FormData) => {
    try {
      const response = await vaultServiceInstance.uploadLegalFinancialInfo(formData);
      if (response?.status === 201 && response?.data?.success) {
        setData((prev) => [response.data.data, ...prev]);
        toast.success("Document uploaded successfully");
        return true;
      } else {
        toast.error(response?.data?.message || "Failed to upload document");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, []);

  const update = useCallback(async (id: string, formData: FormData) => {
    try {
      const originalData = [...data];
      setData((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, updatedAt: new Date().toISOString() }
            : item
        )
      );

      const response = await vaultServiceInstance.updateLegalFinancialInfo(id, formData);
      if (response?.status === 200 && response?.data?.success) {
        setData((prev) =>
          prev.map((item) => (item._id === id ? response.data.data : item))
        );
        toast.success("Document updated successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to update document");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  const deleteItem = useCallback(async (id: string) => {
    try {
      const originalData = [...data];
      setData((prev) => prev.filter((item) => item._id !== id));

      const response = await vaultServiceInstance.deleteLegalFinancialInfo(id);
      if (response?.status === 200 && response?.data?.success) {
        toast.success("Document deleted successfully");
        return true;
      } else {
        setData(originalData);
        toast.error(response?.data?.message || "Failed to delete document");
        return false;
      }
    } catch (err: any) {
      toast.error(err?.message || "An error occurred");
      return false;
    }
  }, [data]);

  useEffect(() => {
    if (options.autoFetch) {
      fetchData();
    }
  }, [fetchData, options.autoFetch]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
    create,
    update,
    deleteItem,
  };
}
