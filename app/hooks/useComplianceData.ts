'use client';

import { useState, useCallback, useEffect } from 'react';
import appServiceInstance from '@/app/services/AppServices';

export interface ComplianceFilters {
  startDate: string;
  endDate: string;
  roleId: string;
  roleName: string;
  executorId: string;
  planId: string;
}

export interface ComplianceOverview {
  totalUsers: number;
  activeUsers: number;
  totalTransactionsInRange: number;
  totalRevenueInRange: number;
  openTickets: number;
  staticPagesCount: number;
}

export interface ComplianceUserActivity {
  usersByRole: { role: string; count: number }[];
  registrationsOverTime: { date: string; count: number }[];
}

export interface ExecutorActivityItem {
  id: string;
  actionType: string;
  documentSlug: string;
  documentTitle: string;
  executorId?: string;
  executorName?: string;
  executorEmail?: string;
  timestamp: string;
}

export interface SubscriptionAndTransactions {
  byPlan: { planName: string; count: number; totalAmount: number }[];
  transactionSummary: { type: string; count: number; totalAmount: number }[];
  recentTransactions: {
    _id: string;
    userId?: string;
    userName?: string;
    userEmail?: string;
    planName?: string;
    type: string;
    status: string;
    amount: number;
    currency: string;
    transactionDate: string;
    createdAt: string;
  }[];
}

export interface DocumentAccessLogItem {
  _id: string;
  logType: string;
  actionType: string;
  userIdentifier: string;
  userName?: string;
  userId?: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface StaticCompliancePage {
  _id: string;
  title: string;
  slug: string;
  isActive: boolean;
  lastUpdatedAt: string;
  lastUpdatedBy: { name: string; email: string } | null;
}

export interface ComplianceData {
  filters: Partial<ComplianceFilters>;
  overview: ComplianceOverview;
  userActivity: ComplianceUserActivity;
  executorActivity: ExecutorActivityItem[];
  subscriptionAndTransactions: SubscriptionAndTransactions;
  documentAccessLogs: DocumentAccessLogItem[];
  systemLogs: DocumentAccessLogItem[];
  staticCompliancePages: StaticCompliancePage[];
}

const defaultFilters: ComplianceFilters = {
  startDate: '',
  endDate: '',
  roleId: '',
  roleName: '',
  executorId: '',
  planId: '',
};

export function useComplianceData(initialFilters?: Partial<ComplianceFilters>) {
  const [filters, setFilters] = useState<ComplianceFilters>({
    ...defaultFilters,
    ...initialFilters,
  });
  const [data, setData] = useState<ComplianceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCompliance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.roleId) params.roleId = filters.roleId;
      if (filters.roleName) params.roleName = filters.roleName;
      if (filters.executorId) params.executorId = filters.executorId;
      if (filters.planId) params.planId = filters.planId;

      const response = await appServiceInstance.getComplianceData(params);
      if (response?.status === 200 && response?.data?.success) {
        setData(response.data.data as ComplianceData);
      } else {
        throw new Error(response?.data?.message || 'Failed to load compliance data');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load compliance data';
      setError(message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [
    filters.startDate,
    filters.endDate,
    filters.roleId,
    filters.roleName,
    filters.executorId,
    filters.planId,
  ]);

  useEffect(() => {
    fetchCompliance();
  }, [fetchCompliance]);

  const updateFilters = useCallback((next: Partial<ComplianceFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
  }, []);

  return {
    filters,
    setFilters: updateFilters,
    data,
    loading,
    error,
    refetch: fetchCompliance,
  };
}
