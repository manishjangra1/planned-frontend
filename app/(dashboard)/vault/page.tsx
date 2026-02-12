"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useBankDetails,
  usePropertyDocuments,
  useInsurancePolicies,
  useHealthcareDirectives,
  useLegalFinancialInfo,
} from "@/app/hooks/useVaultData";
import { useVaultLock } from "@/app/hooks/useVaultLock";
import dynamic from "next/dynamic";

const BankDetailsModal = dynamic(() => import("@/app/components/vault/modals/BankDetailsModal"), { ssr: false });
const PropertyDocumentModal = dynamic(() => import("@/app/components/vault/modals/PropertyDocumentModal"), { ssr: false });
const InsurancePolicyModal = dynamic(() => import("@/app/components/vault/modals/InsurancePolicyModal"), { ssr: false });
const HealthcareDirectiveModal = dynamic(() => import("@/app/components/vault/modals/HealthcareDirectiveModal"), { ssr: false });
const LegalFinancialInfoModal = dynamic(() => import("@/app/components/vault/modals/LegalFinancialInfoModal"), { ssr: false });
import VaultDeleteConfirmationDialog from "@/app/components/vault/VaultDeleteConfirmationDialog";
import VaultHeader from "@/app/components/vault/VaultHeader";
import VaultStats from "@/app/components/vault/VaultStats";
import VaultSearch from "@/app/components/vault/VaultSearch";
import VaultSection from "@/app/components/vault/sections/VaultSection";
import SectionContent from "@/app/components/vault/sections/SectionContent";
import UnlockDialog from "@/app/components/vault/dialogs/UnlockDialog";
import SetPasswordDialog from "@/app/components/vault/dialogs/SetPasswordDialog";
import ResetVaultPasswordDialog from "@/app/components/vault/dialogs/ResetVaultPasswordDialog";
import VaultErrorBoundary from "@/app/components/vault/VaultErrorBoundary";
import { Building2, Home, Shield, Bandage, Gavel, Users } from "lucide-react";
import vaultServiceInstance from "@/app/services/vaultService";
import { getVaultField } from "@/app/utils/vaultDisplayHelper";

const VaultPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Vault lock/unlock logic
  const {
    lockedSections,
    hasVaultPassword,
    showUnlockDialog,
    setShowUnlockDialog,
    unlockingSection,
    setUnlockingSection,
    unlockCode,
    setUnlockCode,
    unlockError,
    setUnlockError,
    handleUnlock,
    handleLock,
  } = useVaultLock();

  // UI State
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    bank: true,
    property: true,
    insurance: true,
    healthcare: true,
    legal: true,
  });

  // Set Password dialog states
  const [showSetPasswordDialog, setShowSetPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [setPasswordError, setSetPasswordError] = useState("");

  // Pending navigation state - stores the path to navigate to after unlock
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  // Reset vault password dialog states
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetMode, setResetMode] = useState<"request" | "reset">("request");
  const [resetToken, setResetToken] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [resetError, setResetError] = useState("");

  // Detect reset token from URL query param
  useEffect(() => {
    const token = searchParams.get("resetVaultPassword");
    if (token) {
      setResetToken(token);
      setResetMode("reset");
      setShowResetDialog(true);
      setResetError("");
      setResetPassword("");
      setResetConfirmPassword("");
    }
  }, [searchParams]);

  // Data hooks with API integration - only fetch if respective section is unlocked
  const bankDetailsHook = useBankDetails({ autoFetch: !lockedSections.bank });
  const propertyDocumentsHook = usePropertyDocuments({ autoFetch: !lockedSections.property });
  const insurancePoliciesHook = useInsurancePolicies({ autoFetch: !lockedSections.insurance });
  const healthcareDirectivesHook = useHealthcareDirectives({ autoFetch: !lockedSections.healthcare });
  const legalFinancialInfoHook = useLegalFinancialInfo({ autoFetch: !lockedSections.legal });

  // Modal states
  const [editingItem, setEditingItem] = useState<Record<string, any> | null>(null);
  const [modalType, setModalType] = useState<string>("");
  const [showModal, setShowModal] = useState(false);

  // Delete confirmation dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [deleteItemType, setDeleteItemType] = useState<string>("");
  const [deleteItemName, setDeleteItemName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Handle add item
  const handleAddItem = (type: string) => {
    if (lockedSections[type as keyof typeof lockedSections]) {
      setUnlockingSection(type);
      setShowUnlockDialog(true);
      return;
    }
    setModalType(type);
    setEditingItem(null);
    setShowModal(true);
  };

  // Handle edit item
  const handleEditItem = (item: Record<string, any>, type: string) => {
    if (lockedSections[type as keyof typeof lockedSections]) {
      setUnlockingSection(type);
      setShowUnlockDialog(true);
      return;
    }
    setModalType(type);
    setEditingItem(item);
    setShowModal(true);
  };

  // Handle delete item click - opens confirmation dialog
  const handleDeleteItem = (id: string, type: string, itemName?: string) => {
    if (lockedSections[type as keyof typeof lockedSections]) {
      setUnlockingSection(type);
      setShowUnlockDialog(true);
      return;
    }

    setDeleteItemId(id);
    setDeleteItemType(type);
    setDeleteItemName(itemName || "");
    setShowDeleteDialog(true);
  };

  // Handle confirmed deletion
  const handleConfirmDelete = async () => {
    if (!deleteItemId || !deleteItemType) return;

    setIsDeleting(true);
    try {
      let success = false;
      switch (deleteItemType) {
        case "bank":
          success = await bankDetailsHook.deleteItem(deleteItemId);
          break;
        case "property":
          success = await propertyDocumentsHook.deleteItem(deleteItemId);
          break;
        case "insurance":
          success = await insurancePoliciesHook.deleteItem(deleteItemId);
          break;
        case "healthcare":
          success = await healthcareDirectivesHook.deleteItem(deleteItemId);
          break;
        case "legal":
          success = await legalFinancialInfoHook.deleteItem(deleteItemId);
          break;
      }

      if (success) {
        setShowDeleteDialog(false);
        setDeleteItemId(null);
        setDeleteItemType("");
        setDeleteItemName("");
      }
    } catch (error) {
      console.error("Delete error:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle modal submit
  const handleModalSubmit = async (data: Record<string, any> | FormData) => {
    let success = false;
    switch (modalType) {
      case "bank":
        if (editingItem) {
          success = await bankDetailsHook.update(editingItem._id, data);
        } else {
          success = await bankDetailsHook.create(data);
        }
        break;
      case "property":
        success = editingItem
          ? await propertyDocumentsHook.update(editingItem._id, data)
          : await propertyDocumentsHook.create(data);
        break;
      case "insurance":
        if (editingItem) {
          success = await insurancePoliciesHook.update(editingItem._id, data);
        } else {
          success = await insurancePoliciesHook.create(data);
        }
        break;
      case "healthcare":
        success = editingItem
          ? await healthcareDirectivesHook.update(editingItem._id, data)
          : await healthcareDirectivesHook.create(data);
        break;
      case "legal":
        success = editingItem
          ? await legalFinancialInfoHook.update(editingItem._id, data)
          : await legalFinancialInfoHook.create(data);
        break;
    }
    return success;
  };

  // Close modal handler
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setModalType("");
  };

  // Handle setting the password when locking for the first time
  const handleSetPassword = async () => {
    setSetPasswordError("");
    if (!newPassword.trim() || !confirmNewPassword.trim()) {
      setSetPasswordError("Please fill in both fields");
      return;
    }
    if (newPassword.length < 8) {
      setSetPasswordError("Password must be at least 8 characters long");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setSetPasswordError("Passwords do not match");
      return;
    }

    try {
      const response = await vaultServiceInstance.setVaultPassword({
        password: newPassword,
        confirmPassword: confirmNewPassword,
      });

      if (response?.status === 200 || response?.status === 201) {
        if (response?.data?.success) {
          setShowSetPasswordDialog(false);
          setNewPassword("");
          setConfirmNewPassword("");
          setUnlockingSection(null);
          setShowUnlockDialog(true);
          toast.success("Password set successfully. Vault locked.");
        } else {
          setSetPasswordError(response?.data?.message || "Could not set password. Please try again.");
        }
      } else {
        const errorMessage = response?.data?.message || "Could not set password. Please try again.";
        setSetPasswordError(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Could not save password. Please try again.";
      setSetPasswordError(errorMessage);
    }
  };

  // Handle unlock button click - for "Unlock All" / "Lock All" button
  const handleUnlockClick = () => {
    // Check if any section is locked
    const hasLockedSection = Object.values(lockedSections).some(locked => locked);

    if (hasLockedSection) {
      // Unlock all sections
      setUnlockingSection(null); // null means unlock all
      setShowUnlockDialog(true);
      setUnlockCode("");
      setUnlockError("");
    } else {
      // If no password exists yet, prompt to create one before locking
      if (!hasVaultPassword) {
        setShowSetPasswordDialog(true);
        setNewPassword("");
        setConfirmNewPassword("");
        setSetPasswordError("");
      } else {
        handleLock();
        toast.info("Vault has been locked");
      }
    }
  };

  // Handle unlock with toast
  const handleUnlockWithToast = async () => {
    const success = await handleUnlock();
    if (success) {
      if (unlockingSection) {
        toast.success("Section unlocked successfully");
      } else {
        toast.success("Vault unlocked successfully");
      }
      // Navigate to pending route if exists
      if (pendingNavigation) {
        router.push(pendingNavigation);
        setPendingNavigation(null);
      }
    }
  };

  // Handle forgot vault password - opens reset dialog in request mode
  const handleForgotVaultPassword = () => {
    setShowUnlockDialog(false);
    setUnlockCode("");
    setUnlockError("");
    setResetMode("request");
    setResetError("");
    setShowResetDialog(true);
  };

  // Handle sending vault password reset email
  const handleRequestVaultReset = async () => {
    setRequestLoading(true);
    setResetError("");
    try {
      const response = await vaultServiceInstance.requestVaultPasswordReset();
      if (response?.status === 200 && response?.data?.success) {
        toast.success("Reset link sent to your email");
        setShowResetDialog(false);
      } else {
        setResetError(response?.data?.message || "Failed to send reset link. Please try again.");
      }
    } catch (error: any) {
      setResetError(error?.response?.data?.message || "Failed to send reset link. Please try again.");
    } finally {
      setRequestLoading(false);
    }
  };

  // Handle resetting vault password with token
  const handleResetVaultPassword = async () => {
    setResetError("");

    if (!resetPassword.trim() || !resetConfirmPassword.trim()) {
      setResetError("Please fill in both fields");
      return;
    }
    if (resetPassword.length < 8) {
      setResetError("Password must be at least 8 characters long");
      return;
    }
    if (resetPassword !== resetConfirmPassword) {
      setResetError("Passwords do not match");
      return;
    }

    setResetLoading(true);
    try {
      const response = await vaultServiceInstance.resetVaultPassword({
        token: resetToken,
        password: resetPassword,
        confirmPassword: resetConfirmPassword,
      });

      if (response?.status === 200 && response?.data?.success) {
        toast.success("Vault password reset successfully");
        setShowResetDialog(false);
        setResetPassword("");
        setResetConfirmPassword("");
        setResetToken("");
        // Clear the query param from URL without navigation
        window.history.replaceState({}, "", "/vault");
      } else {
        setResetError(response?.data?.message || "Failed to reset password. Please try again.");
      }
    } catch (error: any) {
      setResetError(error?.response?.data?.message || "Failed to reset password. Please try again.");
    } finally {
      setResetLoading(false);
    }
  };

  // Handle control access click - check lock before navigating
  const handleControlAccessClick = () => {
    // Check if any section is locked (vault is locked)
    const isLocked = Object.values(lockedSections).some(locked => locked);

    if (isLocked) {
      // Set pending navigation path to navigate after unlock
      setPendingNavigation("/vault/access-control");
      setUnlockingSection(null); // null means unlock all
      setShowUnlockDialog(true);
      setUnlockCode("");
      setUnlockError("");
    } else {
      // Vault is unlocked, navigate directly
      router.push("/vault/access-control");
    }
  };

  // Filter data based on search query
  const filterData = (data: any[], type: string) => {
    if (!searchQuery.trim()) return data;
    const query = searchQuery.toLowerCase().trim();

    return data.filter((item: any) => {
      // Safely get string value, handling encrypted objects
      const safeStr = (val: any): string => {
        if (!val) return "";
        if (typeof val === "object" && val.iv !== undefined) return "";
        return String(val).toLowerCase();
      };

      switch (type) {
        case "bank":
          return (
            safeStr(item.bankName).includes(query) ||
            safeStr(item.accountHolderName).includes(query) ||
            safeStr(item.accountType).includes(query) ||
            safeStr(item.branchName).includes(query)
          );
        case "property":
          return (
            safeStr(item.propertyType).includes(query) ||
            safeStr(item.propertyAddress).includes(query) ||
            safeStr(item.documentType).includes(query) ||
            safeStr(item.fileName).includes(query)
          );
        case "insurance":
          return (
            safeStr(item.policyType).includes(query) ||
            safeStr(item.insuranceCompany).includes(query) ||
            safeStr(item.policyHolderName).includes(query)
          );
        case "healthcare":
          return (
            safeStr(item.directiveType).includes(query) ||
            safeStr(item.title).includes(query) ||
            safeStr(item.fileName).includes(query) ||
            safeStr(item.provider).includes(query)
          );
        case "legal":
          return (
            safeStr(item.title).includes(query) ||
            safeStr(item.category).includes(query) ||
            safeStr(item.description).includes(query) ||
            safeStr(item.fileName).includes(query)
          );
        default:
          return true;
      }
    });
  };

  const getFilteredCount = (data: any[], type: string) => {
    if (!searchQuery.trim()) return data.length;
    return filterData(data, type).length;
  };

  const stats = [
    { label: "Bank Details", value: getFilteredCount(bankDetailsHook.data, "bank"), icon: Building2, color: "from-blue-500 to-blue-600" },
    { label: "Properties", value: getFilteredCount(propertyDocumentsHook.data, "property"), icon: Home, color: "from-green-500 to-green-600" },
    { label: "Insurance", value: getFilteredCount(insurancePoliciesHook.data, "insurance"), icon: Shield, color: "from-purple-500 to-purple-600" },
    { label: "Healthcare", value: getFilteredCount(healthcareDirectivesHook.data, "healthcare"), icon: Bandage, color: "from-red-500 to-red-600" },
    { label: "Legal Docs", value: getFilteredCount(legalFinancialInfoHook.data, "legal"), icon: Gavel, color: "from-orange-500 to-orange-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <VaultErrorBoundary>
      <div className="w-full">
        <VaultHeader
          lockedSections={lockedSections}
          onUnlockClick={handleUnlockClick}
          onControlAccessClick={handleControlAccessClick}
        />
        <VaultStats stats={stats} />
        <VaultSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalResults={searchQuery.trim() ? stats.reduce((sum, s) => sum + s.value, 0) : undefined}
        />

        {/* Main Content */}
        <div className="space-y-3 sm:space-y-4">
          {/* Bank Details Section */}
          <VaultSection
            title="Bank Details"
            subtitle="Manage bank accounts and financial institutions"
            icon={Building2}
            iconColor="from-blue-500 to-blue-600"
            isLocked={lockedSections.bank}
            isExpanded={expandedSections.bank}
            onToggleExpand={() => toggleSection("bank")}
            onAdd={() => handleAddItem("bank")}
            onUnlock={() => {
              setUnlockingSection("bank");
              setShowUnlockDialog(true);
            }}
            addButtonText="Add Details"
          >
            <SectionContent
              type="bank"
              data={filterData(bankDetailsHook.data, "bank")}
              loading={bankDetailsHook.loading}
              isLocked={lockedSections.bank}
              onEdit={(item) => handleEditItem(item, "bank")}
              onDelete={(id, name) => handleDeleteItem(id, "bank", name)}
              onAdd={() => handleAddItem("bank")}
              emptyIcon={Building2}
              emptyTitle="No bank accounts linked yet"
              emptyDescription="Start by adding your first bank account to securely store your financial information."
              addButtonText="Link Bank Account"
            />
          </VaultSection>

          {/* Property Documents Section */}
          <VaultSection
            title="Property Documents"
            subtitle="Real estate deeds, titles and registrations"
            icon={Home}
            iconColor="from-green-500 to-green-600"
            isLocked={lockedSections.property}
            isExpanded={expandedSections.property}
            onToggleExpand={() => toggleSection("property")}
            onAdd={() => handleAddItem("property")}
            onUnlock={() => {
              setUnlockingSection("property");
              setShowUnlockDialog(true);
            }}
            addButtonText="Upload File"
          >
            <SectionContent
              type="property"
              data={filterData(propertyDocumentsHook.data, "property")}
              loading={propertyDocumentsHook.loading}
              isLocked={lockedSections.property}
              onEdit={(item) => handleEditItem(item, "property")}
              onDelete={(id, name) => handleDeleteItem(id, "property", name)}
              onAdd={() => handleAddItem("property")}
              emptyIcon={Home}
              emptyTitle="No property records found"
              emptyDescription="Securely upload your property deeds, titles, and related documents for easy access."
              addButtonText="Upload Property Deed"
            />
          </VaultSection>

          {/* Insurance Policies Section */}
          <VaultSection
            title="Insurance Policies"
            subtitle="Life, Health, Vehicle and Asset insurance"
            icon={Shield}
            iconColor="from-purple-500 to-purple-600"
            isLocked={lockedSections.insurance}
            isExpanded={expandedSections.insurance}
            onToggleExpand={() => toggleSection("insurance")}
            onAdd={() => handleAddItem("insurance")}
            onUnlock={() => {
              setUnlockingSection("insurance");
              setShowUnlockDialog(true);
            }}
            addButtonText="Add Policy"
          >
            <SectionContent
              type="insurance"
              data={filterData(insurancePoliciesHook.data, "insurance")}
              loading={insurancePoliciesHook.loading}
              isLocked={lockedSections.insurance}
              onEdit={(item) => handleEditItem(item, "insurance")}
              onDelete={(id, name) => handleDeleteItem(id, "insurance", name)}
              onAdd={() => handleAddItem("insurance")}
              emptyIcon={Shield}
              emptyTitle="Secure your future"
              emptyDescription="Add your insurance policy details to keep all your coverage information in one secure place."
              addButtonText="Add Policy Document"
            />
          </VaultSection>

          {/* Healthcare Directives Section */}
          <VaultSection
            title="Healthcare Directives"
            subtitle="Living wills, healthcare proxies and medical directives"
            icon={Bandage}
            iconColor="from-red-500 to-red-600"
            isLocked={lockedSections.healthcare}
            isExpanded={expandedSections.healthcare}
            onToggleExpand={() => toggleSection("healthcare")}
            onAdd={() => handleAddItem("healthcare")}
            onUnlock={() => {
              setUnlockingSection("healthcare");
              setShowUnlockDialog(true);
            }}
            addButtonText="Upload File"
          >
            <SectionContent
              type="healthcare"
              data={filterData(healthcareDirectivesHook.data, "healthcare")}
              loading={healthcareDirectivesHook.loading}
              isLocked={lockedSections.healthcare}
              onEdit={(item) => handleEditItem(item, "healthcare")}
              onDelete={(id, name) => handleDeleteItem(id, "healthcare", name)}
              onAdd={() => handleAddItem("healthcare")}
              emptyIcon={Bandage}
              emptyTitle="No healthcare directives"
              emptyDescription="Upload your living will, healthcare proxy, and medical directives to ensure your wishes are known."
              addButtonText="Upload Healthcare Document"
            />
          </VaultSection>

          {/* Legal/Financial Information Section */}
          <VaultSection
            title="Legal/Financial Information"
            subtitle="Wills, trusts, power of attorney and financial documents"
            icon={Gavel}
            iconColor="from-amber-500 to-amber-600"
            isLocked={lockedSections.legal}
            isExpanded={expandedSections.legal}
            onToggleExpand={() => toggleSection("legal")}
            onAdd={() => handleAddItem("legal")}
            onUnlock={() => {
              setUnlockingSection("legal");
              setShowUnlockDialog(true);
            }}
            addButtonText="Add Document"
          >
            <SectionContent
              type="legal"
              data={filterData(legalFinancialInfoHook.data, "legal")}
              loading={legalFinancialInfoHook.loading}
              isLocked={lockedSections.legal}
              onEdit={(item) => handleEditItem(item, "legal")}
              onDelete={(id, name) => handleDeleteItem(id, "legal", name)}
              onAdd={() => handleAddItem("legal")}
              emptyIcon={Gavel}
              emptyTitle="No legal documents"
              emptyDescription="Store your wills, trusts, power of attorney, and other important legal documents securely."
              addButtonText="Add Legal Document"
            />
          </VaultSection>
        </div>
      </div>

      {/* Vault Modals */}
      {modalType === "bank" && (
        <BankDetailsModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "property" && (
        <PropertyDocumentModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "insurance" && (
        <InsurancePolicyModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "healthcare" && (
        <HealthcareDirectiveModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {modalType === "legal" && (
        <LegalFinancialInfoModal
          open={showModal}
          onClose={handleCloseModal}
          onSubmit={handleModalSubmit}
          editingItem={editingItem}
        />
      )}

      {/* Set Password Dialog */}
      <SetPasswordDialog
        open={showSetPasswordDialog}
        onClose={() => {
          setShowSetPasswordDialog(false);
          setNewPassword("");
          setConfirmNewPassword("");
          setSetPasswordError("");
        }}
        newPassword={newPassword}
        onNewPasswordChange={setNewPassword}
        confirmNewPassword={confirmNewPassword}
        onConfirmNewPasswordChange={setConfirmNewPassword}
        error={setPasswordError}
        onSetPassword={handleSetPassword}
      />

      {/* Unlock Dialog */}
      <UnlockDialog
        open={showUnlockDialog}
        onClose={() => {
          setShowUnlockDialog(false);
          setUnlockCode("");
          setUnlockError("");
          setUnlockingSection(null);
          setPendingNavigation(null);
        }}
        unlockCode={unlockCode}
        onUnlockCodeChange={setUnlockCode}
        unlockError={unlockError}
        onUnlock={handleUnlockWithToast}
        unlockingSection={unlockingSection}
        onForgotPassword={handleForgotVaultPassword}
      />

      {/* Reset Vault Password Dialog */}
      <ResetVaultPasswordDialog
        open={showResetDialog}
        onClose={() => {
          setShowResetDialog(false);
          setResetError("");
          setResetPassword("");
          setResetConfirmPassword("");
          if (resetToken) {
            setResetToken("");
            window.history.replaceState({}, "", "/vault");
          }
        }}
        mode={resetMode}
        onSendResetLink={handleRequestVaultReset}
        requestLoading={requestLoading}
        password={resetPassword}
        onPasswordChange={setResetPassword}
        confirmPassword={resetConfirmPassword}
        onConfirmPasswordChange={setResetConfirmPassword}
        onResetPassword={handleResetVaultPassword}
        resetLoading={resetLoading}
        error={resetError}
      />

      {/* Delete Confirmation Dialog */}
      <VaultDeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setDeleteItemId(null);
          setDeleteItemType("");
          setDeleteItemName("");
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Vault Item"
        message="Are you sure you want to permanently delete this item from your vault?"
        itemName={deleteItemName}
        loading={isDeleting}
      />
      </VaultErrorBoundary>
    </div>
  );
};

export default VaultPage;
