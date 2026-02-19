'use client';

import React, { useState, useEffect } from 'react';
import { BadgeDollarSign, Users, UserCheck, Calendar, X, UserPlus, Mail, Settings, Shield, CreditCard, Home, FileText, Heart, Scale, ChevronDown, ChevronUp, Send, AlertCircle, Trash2, Clock, Search, Check, Eye, Edit, ExternalLink } from 'lucide-react';
import { Dialog } from '@mui/material';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { useRouter } from 'next/navigation';
import Button from '@/app/components/ui/Button';
import AlertDialog from '@/app/components/popups/AlertDialog';
import { z } from 'zod';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import { useAppSelector } from '@/app/store/hooks';
import { getUserEmail } from '@/app/store/reducers/life.selector';
import {
  useBankDetails,
  usePropertyDocuments,
  useInsurancePolicies,
  useHealthcareDirectives,
  useLegalFinancialInfo,
} from '@/app/hooks/useVaultData';
import { getVaultField } from '@/app/utils/vaultDisplayHelper';
import FinancialAdvisorGuidance from '@/app/components/trusted/FinancialAdvisorGuidance';
import type { FinancialAdvisor, FAPermission as Permission, VaultDocument } from '@/app/types/financial-advisor.types';

// Schema for legacy advisor invitation form
const legacyAdvisorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
});

type LegacyAdvisorType = z.infer<typeof legacyAdvisorSchema>;

const FinancialAdvisorsPage = () => {
  const router = useRouter();
  const userEmail = useAppSelector(getUserEmail);
  const [loading, setLoading] = useState(true);
  const [advisors, setAdvisors] = useState<FinancialAdvisor[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedAdvisor, setSelectedAdvisor] = useState<FinancialAdvisor | null>(null);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [savingPermissions, setSavingPermissions] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    bank: true,
    property: true,
    insurance: true,
    healthcare: true,
    legal: true,
  });

  // Legacy advisor invitation modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [guidanceOpen, setGuidanceOpen] = useState(false);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [legacyAdvisor, setLegacyAdvisor] = useState<LegacyAdvisorType>({
    name: '',
    email: '',
  });
  const [inviteErrors, setInviteErrors] = useState({
    name: '',
    email: '',
    api: '',
  });
  const [inviteSelectedDocumentIds, setInviteSelectedDocumentIds] = useState<string[]>([]);
  const [inviteExpandedCategories, setInviteExpandedCategories] = useState<Record<string, boolean>>({
    bank: true,
    property: true,
    insurance: true,
    healthcare: true,
    legal: true,
  });

  // View advisor modal state
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingAdvisor, setViewingAdvisor] = useState<FinancialAdvisor | null>(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Delete advisor state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAdvisorId, setSelectedAdvisorId] = useState('');
  const [selectedAdvisorName, setSelectedAdvisorName] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Filter and search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [resentLoading, setResentLoading] = useState(false);

  // Vault data hooks - only fetch when modal is open
  const bankDetailsHook = useBankDetails({ autoFetch: false });
  const propertyDocumentsHook = usePropertyDocuments({ autoFetch: false });
  const insurancePoliciesHook = useInsurancePolicies({ autoFetch: false });
  const healthcareDirectivesHook = useHealthcareDirectives({ autoFetch: false });
  const legalFinancialInfoHook = useLegalFinancialInfo({ autoFetch: false });

  // Filter advisors by status
  const acceptedAdvisors = advisors.filter(advisor => advisor.status === 'accepted');
  const pendingAdvisors = advisors.filter(advisor => advisor.status === 'pending');
  const rejectedAdvisors = advisors.filter(advisor => advisor.status === 'rejected');

  // Calculate statistics
  const stats = {
    total: advisors.length,
    accepted: acceptedAdvisors.length,
    pending: pendingAdvisors.length,
    rejected: rejectedAdvisors.length,
  };

  // Filter advisors based on search and status filter
  const filteredAdvisors = advisors.filter((advisor) => {
    const matchesSearch = advisor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      advisor.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || advisor.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  // Get status style
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
      case 'accepted':
        return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border border-green-200';
      case 'pending':
        return 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-700 border border-yellow-200';
      case 'inactive':
        return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border border-gray-200';
      case 'rejected':
        return 'bg-gradient-to-r from-red-100 to-rose-100 text-red-700 border border-red-200';
      default:
        return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-700 border border-gray-200';
    }
  };

  useEffect(() => {
    fetchAdvisors();
    fetchPermissions();
  }, []);

  const fetchAdvisors = async () => {
    setLoading(true);
    try {
      const response = await appServiceInstance.getFinancialAdvisors();
      if (response?.status === 200) {
        const financialAdvisors = response.data?.data?.financialAdvisors || [];
        setAdvisors(financialAdvisors);
      } else {
        toast.error(response?.data?.message || 'Failed to fetch financial advisors.');
      }
    } catch (err: any) {
      console.error('Error fetching financial advisors:', err);
      toast.error(err.message || 'An unexpected error occurred while fetching financial advisors.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await appServiceInstance.getFinancialAdvisorPermissions();
      if (response?.status === 200) {
        const perms = response.data?.data?.permissions || [];
        setPermissions(perms);
      }
    } catch (err: any) {
      console.error('Error fetching permissions:', err);
      // Don't show error toast for permissions, just log it
    }
  };

  const handleManagePermissions = async (advisor: FinancialAdvisor) => {
    setSelectedAdvisor(advisor);
    // Initialize with advisor's existing shared documents
    setSelectedDocumentIds(advisor.sharedDocuments || []);
    setShowPermissionsModal(true);

    // Fetch all vault documents when modal opens
    try {
      await Promise.all([
        bankDetailsHook.refetch(),
        propertyDocumentsHook.refetch(),
        insurancePoliciesHook.refetch(),
        healthcareDirectivesHook.refetch(),
        legalFinancialInfoHook.refetch(),
      ]);
    } catch (err) {
      console.error('Error fetching vault documents:', err);
      toast.error('Failed to load vault documents. Please try again.');
    }
  };

  const handleClosePermissionsModal = () => {
    setShowPermissionsModal(false);
    setSelectedAdvisor(null);
    setSelectedDocumentIds([]);
  };

  const handleDocumentToggle = (documentId: string) => {
    setSelectedDocumentIds(prev => {
      if (prev.includes(documentId)) {
        return prev.filter(id => id !== documentId);
      } else {
        return [...prev, documentId];
      }
    });
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const getDocumentTitle = (doc: any, category: string): string => {
    switch (category) {
      case 'bank':
        return getVaultField(doc, 'bankName') || 'Bank Account';
      case 'property':
        return `${getVaultField(doc, 'propertyType') || 'Property'} - ${getVaultField(doc, 'documentType') || 'Document'}`;
      case 'insurance':
        return `${getVaultField(doc, 'policyType') || 'Insurance'} - ${getVaultField(doc, 'policyNumber') ? `****${String(getVaultField(doc, 'policyNumber')).slice(-4)}` : 'Policy'}`;
      case 'healthcare':
        return getVaultField(doc, 'title') || `${getVaultField(doc, 'directiveType') || 'Healthcare'} Directive`;
      case 'legal':
        return getVaultField(doc, 'title') || `${getVaultField(doc, 'category') || 'Legal'} Document`;
      default:
        return doc.fileName || 'Document';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'bank':
        return CreditCard;
      case 'property':
        return Home;
      case 'insurance':
        return Shield;
      case 'healthcare':
        return Heart;
      case 'legal':
        return Scale;
      default:
        return FileText;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'bank':
        return 'Bank Details';
      case 'property':
        return 'Property Documents';
      case 'insurance':
        return 'Insurance Policies';
      case 'healthcare':
        return 'Healthcare Directives';
      case 'legal':
        return 'Legal/Financial Information';
      default:
        return category;
    }
  };

  const handleSavePermissions = async () => {
    if (!selectedAdvisor) return;

    setSavingPermissions(true);
    try {
      // For now, we'll still use permissions API but store document IDs
      // In the future, this could be updated to use a document-sharing API
      const response = await appServiceInstance.updateFinancialAdvisor(selectedAdvisor.id, {
        permissions: permissions.map(p => p.id), // Keep all permissions for now
        sharedDocuments: selectedDocumentIds, // Store selected document IDs
      });

      if (response?.status === 200) {
        toast.success('Shared documents updated successfully!');
        handleClosePermissionsModal();
        fetchAdvisors(); // Refresh the list
      } else {
        toast.error(response?.data?.message || 'Failed to update shared documents.');
      }
    } catch (err: any) {
      console.error('Error updating permissions:', err);
      toast.error(err.message || 'An unexpected error occurred while updating permissions.');
    } finally {
      setSavingPermissions(false);
    }
  };

  // Group documents by category
  const allDocuments: { category: string; documents: any[] }[] = [
    {
      category: 'bank',
      documents: bankDetailsHook.data || []
    },
    {
      category: 'property',
      documents: propertyDocumentsHook.data || []
    },
    {
      category: 'insurance',
      documents: insurancePoliciesHook.data || []
    },
    {
      category: 'healthcare',
      documents: healthcareDirectivesHook.data || []
    },
    {
      category: 'legal',
      documents: legalFinancialInfoHook.data || []
    }
  ].filter(group => group.documents.length > 0);

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  // Legacy Advisor Invitation Handlers
  const handleOpenInviteModal = async () => {
    setShowInviteModal(true);
    // Fetch all vault documents when modal opens
    try {
      await Promise.all([
        bankDetailsHook.refetch(),
        propertyDocumentsHook.refetch(),
        insurancePoliciesHook.refetch(),
        healthcareDirectivesHook.refetch(),
        legalFinancialInfoHook.refetch(),
      ]);
    } catch (err) {
      console.error('Error fetching vault documents:', err);
    }
  };

  const handleCloseInviteModal = () => {
    setShowInviteModal(false);
    setLegacyAdvisor({
      name: '',
      email: '',
    });
    setInviteErrors({
      name: '',
      email: '',
      api: '',
    });
    setInviteSelectedDocumentIds([]);
    setInviteExpandedCategories({
      bank: true,
      property: true,
      insurance: true,
      healthcare: true,
      legal: true,
    });
  };

  const handleInviteDocumentToggle = (documentId: string) => {
    setInviteSelectedDocumentIds(prev => {
      if (prev.includes(documentId)) {
        return prev.filter(id => id !== documentId);
      } else {
        return [...prev, documentId];
      }
    });
  };

  const toggleInviteCategory = (category: string) => {
    setInviteExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const handleGuidanceClose = () => {
    setGuidanceOpen(false);
  }

  const handleGuidanceContinue = () => {
    setGuidanceOpen(false);
    handleOpenInviteModal();
  }

  const handleInviteInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setLegacyAdvisor((prev) => ({
      ...prev,
      [id]: value,
    }));
    if (inviteErrors[id as keyof typeof inviteErrors]) {
      setInviteErrors((prev) => ({
        ...prev,
        [id]: '',
      }));
    }
  };

  const handleInviteBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    try {
      (legacyAdvisorSchema.shape as any)[id as keyof LegacyAdvisorType].parse(value);
      setInviteErrors((prev) => ({
        ...prev,
        [id]: '',
      }));
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        setInviteErrors((prev) => ({
          ...prev,
          [id]: error.errors[0].message,
        }));
      }
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (userEmail && legacyAdvisor.email.toLowerCase() === userEmail.toLowerCase()) {
      setInviteErrors((prev) => ({
        ...prev,
        email: 'You cannot send an invitation to yourself',
        api: 'You cannot send an invitation to yourself'
      }));
      toast.error('You cannot send an invitation to yourself');
      return;
    }

    const result = legacyAdvisorSchema.safeParse(legacyAdvisor);
    if (!result.success) {
      const errors = result.error.format();
      setInviteErrors((prev: any) => ({
        ...prev,
        name: errors.name?._errors?.[0] || '',
        email: errors.email?._errors?.[0] || '',
      }));
      return;
    } else {
      setInviteLoading(true);
      const payload = {
        name: legacyAdvisor.name,
        email: legacyAdvisor.email,
        sharedDocuments: inviteSelectedDocumentIds, // Include selected document IDs
      };

      try {
        const response = await appServiceInstance.inviteFinancialAdvisor(payload);
        if (response?.status === 201) {
          toast.success(
            `Invitation sent successfully to ${legacyAdvisor.name} (${legacyAdvisor.email})! They will receive an email invitation and must accept it to become an active legacy advisor.`,
            {
              duration: 6000,
              style: {
                background: '#10B981',
                color: 'white',
                fontSize: '14px',
                padding: '16px',
                borderRadius: '8px',
              },
            }
          );

          setTimeout(() => {
            toast.info(
              `You can track the status of ${legacyAdvisor.name}'s invitation in the advisors list.`,
              {
                duration: 4000,
                style: {
                  background: '#3B82F6',
                  color: 'white',
                  fontSize: '14px',
                  padding: '16px',
                  borderRadius: '8px',
                },
              }
            );
          }, 1000);

          handleCloseInviteModal();
          fetchAdvisors(); // Refresh the advisors list
        } else {
          toast.error(response?.data?.message || "Failed to add legacy advisor");
        }
      } catch (error: any) {
        toast.error(error?.message || "Failed to add legacy advisor");
      } finally {
        setInviteLoading(false);
      }
    }
  };

  // Delete Advisor Handlers
  const handleDeleteAdvisor = (id: string, name: string) => {
    setSelectedAdvisorId(id);
    setSelectedAdvisorName(name);
    setDeleteOpen(true);
  };

  const handleDeleteClose = () => {
    setDeleteOpen(false);
    setSelectedAdvisorId('');
    setSelectedAdvisorName('');
  };

  const handleDeleteConfirm = async () => {
    if (!selectedAdvisorId) {
      handleDeleteClose();
      return;
    }

    setDeleting(true);
    try {
      const response = await appServiceInstance.deleteFinancialAdvisor(selectedAdvisorId);
      if (response?.status === 200) {
        toast.success("Financial Advisor deleted successfully!");
        // Close all modals that might reference deleted advisor
        handleDeleteClose();
        handleClosePermissionsModal();
        setShowViewModal(false);
        setViewingAdvisor(null);
        fetchAdvisors(); // Refresh the advisors list
      } else {
        toast.error(response?.data?.message || "Failed to delete financial advisor");
      }
    } catch (error: any) {
      console.error("Error deleting financial advisor:", error);
      toast.error(error?.message || "An error occurred while deleting the financial advisor");
    } finally {
      setDeleting(false);
    }
  };

  // View advisor handler
  const handleViewAdvisor = async (advisor: FinancialAdvisor) => {
    setViewingAdvisor(advisor);
    setShowViewModal(true);
    setViewLoading(true);

    // Fetch all vault documents to match with shared documents
    try {
      await Promise.all([
        bankDetailsHook.refetch(),
        propertyDocumentsHook.refetch(),
        insurancePoliciesHook.refetch(),
        healthcareDirectivesHook.refetch(),
        legalFinancialInfoHook.refetch(),
      ]);
    } catch (err) {
      console.error('Error fetching vault documents:', err);
    } finally {
      setViewLoading(false);
    }
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setViewingAdvisor(null);
  };

  // Resend invitation handler
  const handleResendInvite = async (advisor: FinancialAdvisor) => {
    if (resentLoading) return;

    setResentLoading(true);
    try {
      const payload = {
        name: advisor.name,
        email: advisor.email,
      };

      const response = await appServiceInstance.inviteFinancialAdvisor(payload);
      if (response?.status === 201) {
        toast.success(
          `Invitation resent successfully to ${advisor.name} (${advisor.email})! They will receive a new email invitation.`,
          {
            duration: 5000,
            style: {
              background: '#10B981',
              color: 'white',
              fontSize: '14px',
              padding: '16px',
              borderRadius: '8px',
            },
          }
        );
        fetchAdvisors(); // Refresh the advisors list
      } else {
        toast.error(response?.data?.message || "Failed to resend invitation");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to resend invitation");
    } finally {
      setResentLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-4 sm:p-6 lg:p-8">
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-xl shadow-lg">
                <BadgeDollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              Financial Advisors
            </h1>
            <p className="text-gray-600 text-sm sm:text-base">
              Manage your financial advisors and their document access permissions
            </p>
          </div>
          <button
            onClick={() => setGuidanceOpen(true)}
            className="group flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] hover:from-[#4A90E2] hover:via-[#5BA3F5] hover:to-[#8B7DFF] text-white rounded-lg font-semibold text-sm transition duration-300 shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
          >
            <UserPlus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            <span>Invite Legacy Advisor</span>
          </button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[
            {
              label: 'PENDING REQUESTS',
              value: stats.pending,
              icon: Clock,
              iconBg: 'bg-blue-100',
              iconColor: 'text-blue-600',
              numberColor: 'text-gray-900'
            },
            {
              label: 'ACCEPTED',
              value: stats.accepted,
              icon: UserCheck,
              iconBg: 'bg-green-100',
              iconColor: 'text-green-600',
              numberColor: 'text-gray-900'
            },
            {
              label: 'REJECTED',
              value: stats.rejected,
              icon: X,
              iconBg: 'bg-red-100',
              iconColor: 'text-red-600',
              numberColor: 'text-gray-900'
            },
            {
              label: 'EXPIRED',
              value: 0,
              icon: FileText,
              iconBg: 'bg-purple-100',
              iconColor: 'text-purple-600',
              numberColor: 'text-gray-900'
            }
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl px-2 py-2 sm:px-3 sm:py-2.5 md:px-4 md:py-3 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition opacity-100 transform-none flex flex-col items-start justify-start text-left w-full relative"
            >
              <div className="flex items-start justify-between w-full mb-2">
                <div className={`p-2 ${stat.iconBg} rounded-lg`}>
                  <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
                </div>
                <div className={`text-2xl sm:text-3xl font-bold ${stat.numberColor}`}>
                  {stat.value}
                </div>
              </div>
              <div className="text-xs sm:text-sm font-medium text-gray-700 uppercase tracking-wide">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* All Advisors Section */}
        <div className="bg-white/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/50 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
                All Financial Advisors
              </h2>
              <p className="text-gray-600 text-xs sm:text-sm">
                View and manage all your invited financial advisors
              </p>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-[#425586] text-sm transition duration-200 placeholder:text-gray-400"
              />
            </div>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586] focus:border-[#425586] text-sm font-medium cursor-pointer transition duration-200"
            >
              <option value="all">All Status</option>
              <option value="accepted">Accepted</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#425586] border-t-transparent"></div>
                <p className="text-gray-600 font-medium">Loading advisors...</p>
              </div>
            </div>
          ) : filteredAdvisors.length === 0 ? (
            <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-2xl border-2 border-dashed border-gray-300 p-12 sm:p-16 text-center">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <BadgeDollarSign className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
                {searchQuery || selectedFilter !== 'all' ? 'No Advisors Found' : 'No Advisors Yet'}
              </h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                {searchQuery || selectedFilter !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'You don\'t have any financial advisors yet. Invite advisors to get started.'}
              </p>
              {!searchQuery && selectedFilter === 'all' && (
                <button
                  onClick={() => setGuidanceOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] hover:from-[#4A90E2] hover:to-[#5BA3F5] text-white rounded-xl font-semibold transition duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  <UserPlus className="w-5 h-5" />
                  Invite Your First Advisor
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700 text-sm">Accept Date</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700 text-sm">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAdvisors.map((advisor) => (
                    <tr
                      key={advisor.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`relative w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm ${advisor.status === 'accepted'
                            ? 'bg-gradient-to-br from-[#425586] to-[#4A90E2]'
                            : advisor.status === 'pending'
                              ? 'bg-gradient-to-br from-amber-400 to-yellow-500'
                              : 'bg-gradient-to-br from-gray-400 to-gray-500'
                            }`}>
                            {advisor.status === 'accepted' ? (
                              <UserCheck className="w-5 h-5 text-white" />
                            ) : advisor.status === 'pending' ? (
                              <Clock className="w-5 h-5 text-white" />
                            ) : (
                              <X className="w-5 h-5 text-white" />
                            )}
                            {advisor.status === 'accepted' && (
                              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                                <Check className="w-2 h-2 text-white" />
                              </div>
                            )}
                          </div>
                          <span className="font-medium text-gray-900">
                            {advisor.name || 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-gray-700 text-sm">
                            {advisor.email}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${getStatusStyle(advisor.status)}`}>
                          {advisor.status === 'accepted' && <UserCheck className="w-3 h-3" />}
                          {advisor.status === 'pending' && <Clock className="w-3 h-3" />}
                          {advisor.status === 'rejected' && <X className="w-3 h-3" />}
                          <span className="uppercase">{advisor.status === 'accepted' ? 'ACCEPTED' : advisor.status.toUpperCase()}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {advisor.status === 'accepted' && advisor.acceptedAt ? (
                          <div className="flex items-center gap-1.5 text-sm text-gray-700">
                            <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span>{formatDate(advisor.acceptedAt)}</span>
                          </div>
                        ) : advisor.status === 'pending' && advisor.scheduledDateTime ? (
                          <div className="flex items-center gap-1.5 text-sm text-gray-700">
                            <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                            <span>{formatDate(advisor.scheduledDateTime)}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {advisor.status === 'accepted' && (
                            <button
                              onClick={() => handleViewAdvisor(advisor)}
                              className="p-2 text-[#425586] hover:bg-[#425586]/10 rounded-lg transition duration-200"
                              title="View Advisor Details"
                            >
                              <Eye className="w-5 h-5" />
                            </button>
                          )}
                          {advisor.status === 'accepted' && (
                            <button
                              onClick={() => handleManagePermissions(advisor)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition duration-200"
                              title="Edit Permissions"
                            >
                              <Edit className="w-5 h-5" />
                            </button>
                          )}
                          {(advisor.status === 'pending' || advisor.status === 'rejected') && (
                            <button
                              onClick={() => handleResendInvite(advisor)}
                              disabled={resentLoading}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Resend Invitation"
                            >
                              <Send className="w-5 h-5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteAdvisor(advisor.id, advisor.name)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete Advisor"
                            disabled={deleting}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Permissions Management Modal */}
      <Dialog
        open={showPermissionsModal}
        onClose={handleClosePermissionsModal}
        maxWidth={false}
        fullWidth={false}
        PaperProps={{
          sx: {
            borderRadius: { xs: "0px", sm: "16px" },
            width: { xs: "90vw", sm: "600px" },
            height: { xs: "90vw", sm: "600px" },
            maxWidth: "600px",
            maxHeight: "600px",
            margin: { xs: "5vw", sm: "auto" },
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <div className="p-4 h-full overflow-y-auto flex flex-col">
          <div className="flex items-center justify-between mb-3 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                  Edit Document Permissions
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Manage document access for this advisor
                </p>
              </div>
            </div>
            <button
              onClick={handleClosePermissionsModal}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          <div className="space-y-2 flex-1 overflow-hidden flex flex-col">
            {/* Advisor Information - Non-editable */}
            <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-md p-3 border border-gray-200 flex-shrink-0">
              <h4 className="text-xs font-semibold text-gray-800 mb-2 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#425586]" />
                Advisor Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Name</label>
                  <div className="flex items-center gap-1.5">
                    <UserPlus className="w-3 h-3 text-gray-400" />
                    <p className="text-xs font-medium text-gray-900 truncate">{selectedAdvisor?.name || 'N/A'}</p>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Email</label>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-gray-400" />
                    <p className="text-xs font-medium text-gray-900 truncate">{selectedAdvisor?.email || 'N/A'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-2 flex-shrink-0">
              <p className="text-[10px] text-blue-800">
                Select the documents you want to share with this financial advisor.
                They will only be able to access the documents you select.
              </p>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-md p-2.5 flex-shrink-0">
              <p className="text-[10px] font-medium text-amber-800">Note</p>
              <p className="text-[10px] text-amber-700 mt-0.5">
                The document list is only available after you unlock your Vault in this session. Unlock your Vault from the Vault page to see and select documents here. You can still save now and add document access later.
              </p>
              <button
                type="button"
                onClick={() => { handleClosePermissionsModal(); router.push('/vault'); }}
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 hover:text-amber-900"
              >
                Go to Vault
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-1.5 flex-1 overflow-hidden flex flex-col">
              <h4 className="font-semibold text-gray-800 text-xs flex-shrink-0">Vault Documents</h4>
              {bankDetailsHook.loading || propertyDocumentsHook.loading || insurancePoliciesHook.loading || healthcareDirectivesHook.loading || legalFinancialInfoHook.loading ? (
                <div className="flex justify-center items-center py-4 flex-1">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#425586]"></div>
                </div>
              ) : allDocuments.length === 0 ? (
                <div className="text-center py-4 bg-gray-50 rounded-md flex-1 flex items-center justify-center flex-col">
                  <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">No documents found in your vault.</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Add documents to your vault to share them with advisors.</p>
                </div>
              ) : (
                <div className="space-y-1.5 flex-1 overflow-y-auto min-h-0">
                  {allDocuments.map(({ category, documents }) => {
                    const CategoryIcon = getCategoryIcon(category);
                    const isExpanded = expandedCategories[category];
                    const categorySelectedCount = documents.filter(doc => selectedDocumentIds.includes(doc._id)).length;
                    const allSelected = documents.length > 0 && categorySelectedCount === documents.length;
                    const someSelected = categorySelectedCount > 0 && categorySelectedCount < documents.length;

                    return (
                      <div key={category} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => toggleCategory(category)}
                          className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                              <CategoryIcon className="w-4 h-4 text-white" />
                            </div>
                            <div className="text-left">
                              <h5 className="font-semibold text-gray-800 text-sm">
                                {getCategoryName(category)}
                              </h5>
                              <p className="text-xs text-gray-500">
                                {documents.length} {documents.length === 1 ? 'document' : 'documents'}
                                {categorySelectedCount > 0 && ` • ${categorySelectedCount} selected`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {allSelected && (
                              <span className="text-xs text-green-600 font-medium">All selected</span>
                            )}
                            {someSelected && (
                              <span className="text-xs text-blue-600 font-medium">Partial</span>
                            )}
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="p-2.5 bg-white border-t border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {documents.map((doc) => {
                                const isSelected = selectedDocumentIds.includes(doc._id);
                                const docTitle = getDocumentTitle(doc, category);

                                return (
                                  <label
                                    key={doc._id}
                                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border-2 cursor-pointer transition ${isSelected
                                        ? 'bg-blue-50 border-blue-500'
                                        : 'bg-white border-gray-200 hover:border-gray-300'
                                      }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={() => handleDocumentToggle(doc._id)}
                                      className="w-4 h-4 text-[#425586] border-gray-300 rounded focus:ring-[#425586] focus:ring-2 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <span className={`text-sm font-medium block truncate ${isSelected ? 'text-blue-900' : 'text-gray-700'
                                        }`}>
                                        {docTitle}
                                      </span>
                                      {doc.fileName && (
                                        <span className="text-xs text-gray-500 block truncate">
                                          {doc.fileName}
                                        </span>
                                      )}
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2.5 border-t border-gray-200 flex-shrink-0">
              <Button
                type="button"
                onClick={handleClosePermissionsModal}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm py-2"
                disabled={savingPermissions}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSavePermissions}
                className="flex-1 bg-[#425586] hover:bg-[#4A90E2] text-white text-sm py-2"
                disabled={savingPermissions}
              >
                {savingPermissions ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Invite Legacy Advisor Modal */}
      <Dialog
        open={showInviteModal}
        onClose={handleCloseInviteModal}
        aria-labelledby="invite-legacy-advisor-dialog-title"
        aria-describedby="invite-legacy-advisor-dialog-description"
        maxWidth="lg"
        fullWidth
        fullScreen={false}
        PaperProps={{
          sx: {
            overflow: 'visible',
            p: 0,
            m: 0,
            borderRadius: { xs: '0px', sm: '28px' },
            maxHeight: { xs: '100vh', sm: '90vh' },
            margin: { xs: '0px', sm: '32px' },
            width: { xs: '100%', sm: 'auto' },
            height: { xs: '100%', sm: 'auto' },
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)',
          }
        }}
        sx={{
          '& .MuiDialog-container': {
            overflow: 'visible',
          },
          '& .MuiBackdrop-root': {
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(4px)',
          }
        }}
      >
        {/* Header with Icon */}
        <div className="relative bg-gradient-to-br from-[#425586] via-[#4A90E2] to-[#7B68EE] p-6 sm:p-8">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12"></div>

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <UserPlus className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2 leading-tight">
                  Add New Legacy Advisor
                </h3>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  Invite a trusted advisor to access your important documents and information
                </p>
              </div>
            </div>
            <button
              onClick={handleCloseInviteModal}
              className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition duration-200 backdrop-blur-sm hover:scale-110 flex-shrink-0"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <form onSubmit={handleInviteSubmit} className="p-6 sm:p-8 bg-white max-h-[calc(90vh-200px)] overflow-y-auto" style={{ position: 'relative' }}>
          <div className="space-y-4">
            {/* Form Fields in 2 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name Field */}
              <div className="space-y-2">
                <label htmlFor="name" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <UserPlus className="w-4 h-4 text-[#425586]" />
                  <span>Full Name</span>
                  <span className="text-red-500">*</span>
                </label>
                <InputWithLabel
                  id="name"
                  label=""
                  type="text"
                  value={legacyAdvisor.name}
                  onChange={handleInviteInputChange}
                  onBlur={handleInviteBlur}
                  error={inviteErrors.name}
                  placeholder="Enter advisor's full name"
                />
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label htmlFor="email" className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Mail className="w-4 h-4 text-[#425586]" />
                  <span>Email Address</span>
                  <span className="text-red-500">*</span>
                </label>
                <InputWithLabel
                  id="email"
                  label=""
                  type="email"
                  value={legacyAdvisor.email}
                  onChange={handleInviteInputChange}
                  onBlur={handleInviteBlur}
                  error={inviteErrors.email}
                  placeholder="advisor@example.com"
                />
              </div>
            </div>

            {/* Vault Documents Permissions Section */}
            <div className="space-y-3 pt-3 border-t border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-[#425586]" />
                <h4 className="font-semibold text-gray-800 text-base">Vault Document Permissions</h4>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs text-blue-800">
                  Select the documents you want to share with this financial advisor.
                  They will only be able to access the documents you select.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs font-medium text-amber-800">Note</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  The document list is only available after you unlock your Vault in this session. Unlock your Vault from the Vault page to see and select documents here. You can still send the invitation and add document access later.
                </p>
                <button
                  type="button"
                  onClick={() => { handleCloseInviteModal(); router.push('/vault'); }}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-900"
                >
                  Go to Vault
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {bankDetailsHook.loading || propertyDocumentsHook.loading || insurancePoliciesHook.loading || healthcareDirectivesHook.loading || legalFinancialInfoHook.loading ? (
                <div className="flex justify-center items-center py-6">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#425586]"></div>
                </div>
              ) : allDocuments.length === 0 ? (
                <div className="text-center py-6 bg-gray-50 rounded-lg">
                  <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No documents found in your vault.</p>
                  <p className="text-xs text-gray-400 mt-1">Add documents to your vault to share them with advisors.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[350px] overflow-y-auto">
                  {allDocuments.map(({ category, documents }) => {
                    const CategoryIcon = getCategoryIcon(category);
                    const isExpanded = inviteExpandedCategories[category];
                    const categorySelectedCount = documents.filter(doc => inviteSelectedDocumentIds.includes(doc._id)).length;
                    const allSelected = documents.length > 0 && categorySelectedCount === documents.length;
                    const someSelected = categorySelectedCount > 0 && categorySelectedCount < documents.length;

                    return (
                      <div key={category} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleInviteCategory(category)}
                          className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="p-1.5 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                              <CategoryIcon className="w-4 h-4 text-white" />
                            </div>
                            <div className="text-left">
                              <h5 className="font-semibold text-gray-800 text-sm">
                                {getCategoryName(category)}
                              </h5>
                              <p className="text-xs text-gray-500">
                                {documents.length} {documents.length === 1 ? 'document' : 'documents'}
                                {categorySelectedCount > 0 && ` • ${categorySelectedCount} selected`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {allSelected && (
                              <span className="text-xs text-green-600 font-medium">All selected</span>
                            )}
                            {someSelected && (
                              <span className="text-xs text-blue-600 font-medium">Partial</span>
                            )}
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="p-2.5 bg-white border-t border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {documents.map((doc) => {
                                const isSelected = inviteSelectedDocumentIds.includes(doc._id);
                                const docTitle = getDocumentTitle(doc, category);

                                return (
                                  <label
                                    key={doc._id}
                                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border-2 cursor-pointer transition ${isSelected
                                        ? 'bg-blue-50 border-blue-500'
                                        : 'bg-white border-gray-200 hover:border-gray-300'
                                      }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={isSelected}
                                      onChange={() => handleInviteDocumentToggle(doc._id)}
                                      className="w-4 h-4 text-[#425586] border-gray-300 rounded focus:ring-[#425586] focus:ring-2 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <span className={`text-sm font-medium block truncate ${isSelected ? 'text-blue-900' : 'text-gray-700'
                                        }`}>
                                        {docTitle}
                                      </span>
                                      {doc.fileName && (
                                        <span className="text-xs text-gray-500 block truncate">
                                          {doc.fileName}
                                        </span>
                                      )}
                                    </div>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* API Error */}
            {inviteErrors.api && (
              <div className="bg-gradient-to-r from-red-50 to-rose-50 border-l-4 border-red-500 text-red-700 px-4 py-3.5 rounded-lg shadow-sm">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-semibold text-sm">{inviteErrors.api}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2 border-t border-gray-200">
              <Button
                type="button"
                onClick={handleCloseInviteModal}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3.5 rounded-xl transition duration-200 border border-gray-200 hover:border-gray-300"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] hover:from-[#4A90E2] hover:via-[#5BA3F5] hover:to-[#8B7DFF] text-white font-semibold py-3.5 rounded-xl transition duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-[0.98]"
                disabled={inviteLoading}
              >
                {inviteLoading ? (
                  <span className="flex items-center justify-center gap-2.5">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Sending Invitation...</span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2.5">
                    <Send className="w-4 h-4" />
                    <span>Send Invitation</span>
                  </span>
                )}
              </Button>
            </div>
          </div>
        </form>
      </Dialog>

      {/* View Advisor Modal */}
      <Dialog
        open={showViewModal}
        onClose={handleCloseViewModal}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: "0px", sm: "20px" },
          },
        }}
      >
        <div className="p-4 sm:p-6 md:p-8 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                <Eye className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
                  Advisor Details
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  View advisor information and shared documents
                </p>
              </div>
            </div>
            <button
              onClick={handleCloseViewModal}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {viewLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]"></div>
            </div>
          ) : viewingAdvisor ? (
            <div className="space-y-6">
              {/* Advisor Information */}
              <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-xl p-6 border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#425586]" />
                  Advisor Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</label>
                    <p className="text-base font-medium text-gray-900">{viewingAdvisor.name || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</label>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <p className="text-base font-medium text-gray-900">{viewingAdvisor.email}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Join Date</label>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <p className="text-base font-medium text-gray-900">
                        {viewingAdvisor.acceptedAt ? formatDate(viewingAdvisor.acceptedAt) : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shared Documents */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#425586]" />
                  <h4 className="text-lg font-semibold text-gray-800">Shared Documents</h4>
                </div>

                {viewingAdvisor.sharedDocuments && viewingAdvisor.sharedDocuments.length > 0 ? (
                  <div className="space-y-3">
                    {allDocuments.map(({ category, documents }) => {
                      const CategoryIcon = getCategoryIcon(category);
                      const sharedDocsInCategory = documents.filter(doc =>
                        viewingAdvisor.sharedDocuments?.includes(doc._id)
                      );

                      if (sharedDocsInCategory.length === 0) return null;

                      return (
                        <div key={category} className="border border-gray-200 rounded-lg overflow-hidden">
                          <div className="p-4 bg-gray-50 border-b border-gray-200">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
                                <CategoryIcon className="w-4 h-4 text-white" />
                              </div>
                              <div>
                                <h5 className="font-semibold text-gray-800 text-sm">
                                  {getCategoryName(category)}
                                </h5>
                                <p className="text-xs text-gray-500">
                                  {sharedDocsInCategory.length} {sharedDocsInCategory.length === 1 ? 'document' : 'documents'} shared
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="p-3 bg-white space-y-2">
                            {sharedDocsInCategory.map((doc) => {
                              const docTitle = getDocumentTitle(doc, category);
                              return (
                                <div
                                  key={doc._id}
                                  className="flex items-center gap-3 p-3 rounded-lg border-2 border-blue-200 bg-blue-50/50"
                                >
                                  <div className="p-1.5 bg-blue-100 rounded">
                                    <Check className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <span className="text-sm font-medium block truncate text-blue-900">
                                      {docTitle}
                                    </span>
                                    {doc.fileName && (
                                      <span className="text-xs text-gray-500 block truncate">
                                        {doc.fileName}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No documents shared with this advisor.</p>
                    <p className="text-xs text-gray-400 mt-1">Use the Edit button to manage permissions.</p>
                  </div>
                )}
              </div>

              {/* Close Button */}
              <div className="flex justify-end pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  onClick={handleCloseViewModal}
                  className="px-6 bg-[#425586] hover:bg-[#4A90E2] text-white"
                >
                  Close
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteOpen}
        handleClose={handleDeleteClose}
        handleConfirm={handleDeleteConfirm}
        confirmText="Delete Advisor"
        cancelText="Cancel"
        title="Delete Financial Advisor"
        description={`Are you sure you want to delete ${selectedAdvisorName || 'this financial advisor'}? This action cannot be undone.`}
        isLoading={deleting}
        icon={<Trash2 className="w-8 h-8 text-red-600" />}
      />

      <FinancialAdvisorGuidance
        open={guidanceOpen}
        onClose={handleGuidanceClose}
        onContinue={handleGuidanceContinue}
      />
    </div>
  );
};

export default FinancialAdvisorsPage;
