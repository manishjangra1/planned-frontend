"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Building2, Home, Shield, Bandage, Gavel, Loader2, AlertCircle, Eye } from "lucide-react";
import appServiceInstance from "@/app/services/AppServices";
import VaultSection from "@/app/components/vault/sections/VaultSection";
import SectionContent from "@/app/components/vault/sections/SectionContent";
import { getVaultField } from "@/app/utils/vaultDisplayHelper";

interface VaultData {
  bankDetails: any[];
  propertyDocuments: any[];
  insurancePolicies: any[];
  healthcareDirectives: any[];
  legalFinancialInfo: any[];
}

interface LegacyCreator {
  id: string;
  name: string;
  email: string;
}

const AdvisorVaultViewPage = () => {
  const params = useParams();
  const router = useRouter();
  const legacyCreatorId = params.legacyCreatorId as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [legacyCreator, setLegacyCreator] = useState<LegacyCreator | null>(null);
  const [vaultData, setVaultData] = useState<VaultData>({
    bankDetails: [],
    propertyDocuments: [],
    insurancePolicies: [],
    healthcareDirectives: [],
    legalFinancialInfo: [],
  });
  const [permissions, setPermissions] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    bank: true,
    property: true,
    insurance: true,
    healthcare: true,
    legal: true,
  });

  useEffect(() => {
    if (legacyCreatorId) {
      fetchVaultData();
    }
  }, [legacyCreatorId]);

  const fetchVaultData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await appServiceInstance.getLegacyCreatorVaultForAdvisor(legacyCreatorId);

      if (response?.status === 200 && response?.data?.success) {
        const data = response.data.data;
        setLegacyCreator(data.legacyCreator);
        setVaultData(data.vault);
        setPermissions(data.permissions || []);
      } else {
        const errorMessage = response?.data?.message || "Failed to load vault data";
        setError(errorMessage);
        toast.error(errorMessage);
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "An error occurred while loading vault data";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Filter data based on search query
  const filterData = (data: any[], searchTerm: string) => {
    if (!searchTerm) return data;
    const lowerSearch = searchTerm.toLowerCase();
    return data.filter((item) => {
      const searchableFields = Object.values(item).join(" ").toLowerCase();
      return searchableFields.includes(lowerSearch);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#425586] mx-auto mb-4" />
          <p className="text-gray-600">Loading vault data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Vault</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push("/financial-advisor-requests")}
            className="px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#5165a6] transition-colors font-medium"
          >
            Back to Requests
          </button>
        </div>
      </div>
    );
  }

  // Calculate stats (after loading and error checks)
  const stats = {
    total: (vaultData?.bankDetails?.length || 0) +
      (vaultData?.propertyDocuments?.length || 0) +
      (vaultData?.insurancePolicies?.length || 0) +
      (vaultData?.healthcareDirectives?.length || 0) +
      (vaultData?.legalFinancialInfo?.length || 0),
    bank: vaultData?.bankDetails?.length || 0,
    property: vaultData?.propertyDocuments?.length || 0,
    insurance: vaultData?.insurancePolicies?.length || 0,
    healthcare: vaultData?.healthcareDirectives?.length || 0,
    legal: vaultData?.legalFinancialInfo?.length || 0,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push("/financial-advisor-requests")}
            className="flex items-center gap-2 text-gray-600 hover:text-[#425586] transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Requests</span>
          </button>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Legacy Creator Vault
                </h1>
                {legacyCreator && (
                  <div className="flex items-center gap-4 text-gray-600">
                    <p className="font-medium">{legacyCreator.name}</p>
                    <span className="text-gray-400">•</span>
                    <p className="text-sm">{legacyCreator.email}</p>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg">
                <Eye className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-600">View Only</span>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-600">Total Items</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-2xl font-bold text-blue-600">{stats.bank}</p>
            <p className="text-sm text-gray-600">Bank Details</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-2xl font-bold text-green-600">{stats.property}</p>
            <p className="text-sm text-gray-600">Properties</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-2xl font-bold text-purple-600">{stats.insurance}</p>
            <p className="text-sm text-gray-600">Insurance</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-2xl font-bold text-red-600">{stats.healthcare}</p>
            <p className="text-sm text-gray-600">Healthcare</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <p className="text-2xl font-bold text-orange-600">{stats.legal}</p>
            <p className="text-sm text-gray-600">Legal</p>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search vault items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Vault Sections */}
        <div className="space-y-4 advisor-vault-view">
          <style jsx global>{`
            .advisor-vault-view button[class*="bg-gray-800"] {
              display: none !important;
            }
            .advisor-vault-view button:has(svg.lucide-edit),
            .advisor-vault-view button:has(svg.lucide-trash-2) {
              display: none !important;
            }
            .advisor-vault-view button:empty {
              display: none !important;
            }
          `}</style>
          {/* Bank Details Section */}
          <VaultSection
            title="Bank Details"
            subtitle="Bank accounts and financial institutions"
            icon={Building2}
            iconColor="from-blue-500 to-blue-600"
            isLocked={false}
            isExpanded={expandedSections.bank}
            onToggleExpand={() => toggleSection("bank")}
            onAdd={() => { }}
            onUnlock={() => { }}
            addButtonText=""
          >
            <SectionContent
              type="bank"
              data={filterData(vaultData?.bankDetails || [], searchQuery)}
              loading={false}
              isLocked={false}
              onEdit={() => { }}
              onDelete={() => { }}
              onAdd={() => { }}
              emptyIcon={Building2}
              emptyTitle="No bank accounts found"
              emptyDescription="This legacy creator has not added any bank details yet."
              addButtonText=""
            />
          </VaultSection>

          {/* Property Documents Section */}
          <VaultSection
            title="Property Documents"
            subtitle="Real estate deeds, titles and registrations"
            icon={Home}
            iconColor="from-green-500 to-green-600"
            isLocked={false}
            isExpanded={expandedSections.property}
            onToggleExpand={() => toggleSection("property")}
            onAdd={() => { }}
            onUnlock={() => { }}
            addButtonText=""
          >
            <SectionContent
              type="property"
              data={filterData(vaultData?.propertyDocuments || [], searchQuery)}
              loading={false}
              isLocked={false}
              onEdit={() => { }}
              onDelete={() => { }}
              onAdd={() => { }}
              emptyIcon={Home}
              emptyTitle="No property documents found"
              emptyDescription="This legacy creator has not added any property documents yet."
              addButtonText=""
            />
          </VaultSection>

          {/* Insurance Policies Section */}
          <VaultSection
            title="Insurance Policies"
            subtitle="Life, health, and other insurance policies"
            icon={Shield}
            iconColor="from-purple-500 to-purple-600"
            isLocked={false}
            isExpanded={expandedSections.insurance}
            onToggleExpand={() => toggleSection("insurance")}
            onAdd={() => { }}
            onUnlock={() => { }}
            addButtonText=""
          >
            <SectionContent
              type="insurance"
              data={filterData(vaultData?.insurancePolicies || [], searchQuery)}
              loading={false}
              isLocked={false}
              onEdit={() => { }}
              onDelete={() => { }}
              onAdd={() => { }}
              emptyIcon={Shield}
              emptyTitle="No insurance policies found"
              emptyDescription="This legacy creator has not added any insurance policies yet."
              addButtonText=""
            />
          </VaultSection>

          {/* Healthcare Directives Section */}
          <VaultSection
            title="Healthcare Directives"
            subtitle="Living wills, healthcare proxies, and directives"
            icon={Bandage}
            iconColor="from-red-500 to-red-600"
            isLocked={false}
            isExpanded={expandedSections.healthcare}
            onToggleExpand={() => toggleSection("healthcare")}
            onAdd={() => { }}
            onUnlock={() => { }}
            addButtonText=""
          >
            <SectionContent
              type="healthcare"
              data={filterData(vaultData?.healthcareDirectives || [], searchQuery)}
              loading={false}
              isLocked={false}
              onEdit={() => { }}
              onDelete={() => { }}
              onAdd={() => { }}
              emptyIcon={Bandage}
              emptyTitle="No healthcare directives found"
              emptyDescription="This legacy creator has not added any healthcare directives yet."
              addButtonText=""
            />
          </VaultSection>

          {/* Legal & Financial Info Section */}
          <VaultSection
            title="Legal & Financial Info"
            subtitle="Wills, trusts, powers of attorney, and legal documents"
            icon={Gavel}
            iconColor="from-orange-500 to-orange-600"
            isLocked={false}
            isExpanded={expandedSections.legal}
            onToggleExpand={() => toggleSection("legal")}
            onAdd={() => { }}
            onUnlock={() => { }}
            addButtonText=""
          >
            <SectionContent
              type="legal"
              data={filterData(vaultData?.legalFinancialInfo || [], searchQuery)}
              loading={false}
              isLocked={false}
              onEdit={() => { }}
              onDelete={() => { }}
              onAdd={() => { }}
              emptyIcon={Gavel}
              emptyTitle="No legal documents found"
              emptyDescription="This legacy creator has not added any legal documents yet."
              addButtonText=""
            />
          </VaultSection>
        </div>
      </div>
    </div>
  );
};

export default AdvisorVaultViewPage;
