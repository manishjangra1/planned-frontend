"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Home, Shield, Bandage, Gavel, Eye, Lock } from "lucide-react";
import {
  useBankDetails,
  usePropertyDocuments,
  useInsurancePolicies,
  useHealthcareDirectives,
  useLegalFinancialInfo,
} from "@/app/hooks/useVaultData";
import VaultSection from "@/app/components/vault/sections/VaultSection";
import SectionContent from "@/app/components/vault/sections/SectionContent";

const DemoVaultPage = () => {
  const router = useRouter();
  
  // Fetch all vault data for demo (read-only)
  const bankDetailsHook = useBankDetails({ autoFetch: true });
  const propertyDocumentsHook = usePropertyDocuments({ autoFetch: true });
  const insurancePoliciesHook = useInsurancePolicies({ autoFetch: true });
  const healthcareDirectivesHook = useHealthcareDirectives({ autoFetch: true });
  const legalFinancialInfoHook = useLegalFinancialInfo({ autoFetch: true });

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    bank: true,
    property: true,
    insurance: true,
    healthcare: true,
    legal: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const stats = [
    { label: "Bank Details", value: bankDetailsHook.data.length, icon: Building2, color: "from-blue-500 to-blue-600" },
    { label: "Properties", value: propertyDocumentsHook.data.length, icon: Home, color: "from-green-500 to-green-600" },
    { label: "Insurance", value: insurancePoliciesHook.data.length, icon: Shield, color: "from-purple-500 to-purple-600" },
    { label: "Healthcare", value: healthcareDirectivesHook.data.length, icon: Bandage, color: "from-red-500 to-red-600" },
    { label: "Legal Docs", value: legalFinancialInfoHook.data.length, icon: Gavel, color: "from-orange-500 to-orange-600" },
  ];

  // Read-only handlers (no actions allowed in demo)
  const handleNoAction = () => {
    // No action - this is a demo/read-only view
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Requests</span>
        </button>
        
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl">
              <Eye className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Demo Vault Documents</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Read-only view of vault documents (Demo Mode)
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Demo Mode Active</p>
                <p className="text-xs text-blue-700 mt-1">
                  This is a read-only demonstration of the vault documents. No modifications can be made in this view.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white/80 backdrop-blur-xl rounded-xl p-4 shadow-md border border-white/20"
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 bg-gradient-to-br ${stat.color} rounded-lg`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-600">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="space-y-3 sm:space-y-4">
        {/* Bank Details Section */}
        <VaultSection
          title="Bank Details"
          subtitle="Manage bank accounts and financial institutions"
          icon={Building2}
          iconColor="from-blue-500 to-blue-600"
          isLocked={false}
          isExpanded={expandedSections.bank}
          onToggleExpand={() => toggleSection("bank")}
          onAdd={handleNoAction}
          onUnlock={handleNoAction}
          addButtonText="Add Details"
        >
          <SectionContent
            type="bank"
            data={bankDetailsHook.data}
            loading={bankDetailsHook.loading}
            isLocked={true}
            onEdit={handleNoAction}
            onDelete={handleNoAction}
            onAdd={handleNoAction}
            emptyIcon={Building2}
            emptyTitle="No bank accounts linked yet"
            emptyDescription="Bank account information will appear here."
            addButtonText="Link Bank Account"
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
          onAdd={handleNoAction}
          onUnlock={handleNoAction}
          addButtonText="Upload File"
        >
          <SectionContent
            type="property"
            data={propertyDocumentsHook.data}
            loading={propertyDocumentsHook.loading}
            isLocked={true}
            onEdit={handleNoAction}
            onDelete={handleNoAction}
            onAdd={handleNoAction}
            emptyIcon={Home}
            emptyTitle="No property records found"
            emptyDescription="Property documents will appear here."
            addButtonText="Upload Property Deed"
          />
        </VaultSection>

        {/* Insurance Policies Section */}
        <VaultSection
          title="Insurance Policies"
          subtitle="Life, Health, Vehicle and Asset insurance"
          icon={Shield}
          iconColor="from-purple-500 to-purple-600"
          isLocked={false}
          isExpanded={expandedSections.insurance}
          onToggleExpand={() => toggleSection("insurance")}
          onAdd={handleNoAction}
          onUnlock={handleNoAction}
          addButtonText="Add Policy"
        >
          <SectionContent
            type="insurance"
            data={insurancePoliciesHook.data}
            loading={insurancePoliciesHook.loading}
            isLocked={true}
            onEdit={handleNoAction}
            onDelete={handleNoAction}
            onAdd={handleNoAction}
            emptyIcon={Shield}
            emptyTitle="No insurance policies added"
            emptyDescription="Insurance policy information will appear here."
            addButtonText="Add Insurance Policy"
          />
        </VaultSection>

        {/* Healthcare Directives Section */}
        <VaultSection
          title="Healthcare Directives"
          subtitle="Living wills, healthcare proxies and medical directives"
          icon={Bandage}
          iconColor="from-red-500 to-red-600"
          isLocked={false}
          isExpanded={expandedSections.healthcare}
          onToggleExpand={() => toggleSection("healthcare")}
          onAdd={handleNoAction}
          onUnlock={handleNoAction}
          addButtonText="Add Directive"
        >
          <SectionContent
            type="healthcare"
            data={healthcareDirectivesHook.data}
            loading={healthcareDirectivesHook.loading}
            isLocked={true}
            onEdit={handleNoAction}
            onDelete={handleNoAction}
            onAdd={handleNoAction}
            emptyIcon={Bandage}
            emptyTitle="No healthcare directives found"
            emptyDescription="Healthcare directive documents will appear here."
            addButtonText="Add Healthcare Directive"
          />
        </VaultSection>

        {/* Legal Documents Section */}
        <VaultSection
          title="Legal Documents"
          subtitle="Wills, trusts, powers of attorney and legal documents"
          icon={Gavel}
          iconColor="from-orange-500 to-orange-600"
          isLocked={false}
          isExpanded={expandedSections.legal}
          onToggleExpand={() => toggleSection("legal")}
          onAdd={handleNoAction}
          onUnlock={handleNoAction}
          addButtonText="Add Document"
        >
          <SectionContent
            type="legal"
            data={legalFinancialInfoHook.data}
            loading={legalFinancialInfoHook.loading}
            isLocked={true}
            onEdit={handleNoAction}
            onDelete={handleNoAction}
            onAdd={handleNoAction}
            emptyIcon={Gavel}
            emptyTitle="No legal documents found"
            emptyDescription="Legal and financial documents will appear here."
            addButtonText="Add Legal Document"
          />
        </VaultSection>
      </div>
    </div>
  );
};

export default DemoVaultPage;
