"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  useBankDetails,
  usePropertyDocuments,
  useInsurancePolicies,
  useHealthcareDirectives,
  useLegalFinancialInfo,
} from "@/app/hooks/useVaultData";
import { useVaultLock } from "@/app/hooks/useVaultLock";
import BankDetailsModal from "@/app/components/vault/modals/BankDetailsModal";
import PropertyDocumentModal from "@/app/components/vault/modals/PropertyDocumentModal";
import InsurancePolicyModal from "@/app/components/vault/modals/InsurancePolicyModal";
import HealthcareDirectiveModal from "@/app/components/vault/modals/HealthcareDirectiveModal";
import LegalFinancialInfoModal from "@/app/components/vault/modals/LegalFinancialInfoModal";
import VaultDeleteConfirmationDialog from "@/app/components/vault/VaultDeleteConfirmationDialog";
import VaultHeader from "@/app/components/vault/VaultHeader";
import VaultStats from "@/app/components/vault/VaultStats";
import VaultSearch from "@/app/components/vault/VaultSearch";
import VaultSection from "@/app/components/vault/sections/VaultSection";
import SectionContent from "@/app/components/vault/sections/SectionContent";
import UnlockDialog from "@/app/components/vault/dialogs/UnlockDialog";
import SetPasswordDialog from "@/app/components/vault/dialogs/SetPasswordDialog";
import { CreditCard, Home, Shield, Heart, Scale, Users } from "lucide-react";
import vaultServiceInstance from "@/app/services/vaultService";
import { getVaultField } from "@/app/utils/vaultDisplayHelper";

const VaultPage = () => {
  const router = useRouter();
  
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

  // Data hooks with API integration - only fetch if respective section is unlocked
  const bankDetailsHook = useBankDetails({ autoFetch: !lockedSections.bank });
  const propertyDocumentsHook = usePropertyDocuments({ autoFetch: !lockedSections.property });
  const insurancePoliciesHook = useInsurancePolicies({ autoFetch: !lockedSections.insurance });
  const healthcareDirectivesHook = useHealthcareDirectives({ autoFetch: !lockedSections.healthcare });
  const legalFinancialInfoHook = useLegalFinancialInfo({ autoFetch: !lockedSections.legal });

  // Modal states
  const [editingItem, setEditingItem] = useState<any>(null);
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
  const handleEditItem = (item: any, type: string) => {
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
  const handleModalSubmit = async (data: any) => {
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

  const stats = [
    { label: "Bank Accounts", value: bankDetailsHook.data.length, icon: CreditCard, color: "from-blue-500 to-blue-600" },
    { label: "Properties", value: propertyDocumentsHook.data.length, icon: Home, color: "from-green-500 to-green-600" },
    { label: "Insurance Policies", value: insurancePoliciesHook.data.length, icon: Shield, color: "from-purple-500 to-purple-600" },
    { label: "Healthcare Docs", value: healthcareDirectivesHook.data.length, icon: Heart, color: "from-red-500 to-red-600" },
    { label: "Legal Documents", value: legalFinancialInfoHook.data.length, icon: Scale, color: "from-amber-500 to-amber-600" },
    { label: "Authorized Users", value: 0, icon: Users, color: "from-indigo-500 to-indigo-600" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <VaultHeader 
          lockedSections={lockedSections} 
          onUnlockClick={handleUnlockClick}
          onControlAccessClick={handleControlAccessClick}
        />
        <VaultStats stats={stats} />
        <VaultSearch searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        {/* Main Content */}
        <div className="space-y-4 sm:space-y-6">
          {/* Bank Details Section */}
          <VaultSection
            title="Bank Details"
            icon={CreditCard}
            iconColor="from-blue-500 to-blue-600"
            isLocked={lockedSections.bank}
            isExpanded={expandedSections.bank}
            onToggleExpand={() => toggleSection("bank")}
            onAdd={() => handleAddItem("bank")}
            onUnlock={() => {
              setUnlockingSection("bank");
              setShowUnlockDialog(true);
            }}
            addButtonText="Add Bank Details"
          >
            <SectionContent
              type="bank"
              data={bankDetailsHook.data}
              loading={bankDetailsHook.loading}
              isLocked={lockedSections.bank}
              onEdit={(item) => handleEditItem(item, "bank")}
              onDelete={(id, name) => handleDeleteItem(id, "bank", name)}
              onAdd={() => handleAddItem("bank")}
              emptyIcon={CreditCard}
              emptyTitle="No bank details added"
              emptyDescription="Add your bank account information securely"
              addButtonText="Add Bank Details"
            />
          </VaultSection>

          {/* Property Documents Section */}
          <VaultSection
            title="Property Documents"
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
            addButtonText="Upload Document"
          >
            <SectionContent
              type="property"
              data={propertyDocumentsHook.data}
              loading={propertyDocumentsHook.loading}
              isLocked={lockedSections.property}
              onEdit={(item) => handleEditItem(item, "property")}
              onDelete={(id, name) => handleDeleteItem(id, "property", name)}
              onAdd={() => handleAddItem("property")}
              emptyIcon={Home}
              emptyTitle="No property documents"
              emptyDescription="Upload property deeds, titles, and related documents"
              addButtonText="Upload Document"
            />
          </VaultSection>

          {/* Insurance Policies Section */}
          <VaultSection
            title="Insurance Policies"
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
              data={insurancePoliciesHook.data}
              loading={insurancePoliciesHook.loading}
              isLocked={lockedSections.insurance}
              onEdit={(item) => handleEditItem(item, "insurance")}
              onDelete={(id, name) => handleDeleteItem(id, "insurance", name)}
              onAdd={() => handleAddItem("insurance")}
              emptyIcon={Shield}
              emptyTitle="No insurance policies"
              emptyDescription="Add your insurance policy information"
              addButtonText="Add Policy"
            />
          </VaultSection>

          {/* Healthcare Directives Section */}
          <VaultSection
            title="Healthcare Directives"
            icon={Heart}
            iconColor="from-red-500 to-red-600"
            isLocked={lockedSections.healthcare}
            isExpanded={expandedSections.healthcare}
            onToggleExpand={() => toggleSection("healthcare")}
            onAdd={() => handleAddItem("healthcare")}
            onUnlock={() => {
              setUnlockingSection("healthcare");
              setShowUnlockDialog(true);
            }}
            addButtonText="Upload Document"
          >
            <SectionContent
              type="healthcare"
              data={healthcareDirectivesHook.data}
              loading={healthcareDirectivesHook.loading}
              isLocked={lockedSections.healthcare}
              onEdit={(item) => handleEditItem(item, "healthcare")}
              onDelete={(id, name) => handleDeleteItem(id, "healthcare", name)}
              onAdd={() => handleAddItem("healthcare")}
              emptyIcon={Heart}
              emptyTitle="No healthcare directives"
              emptyDescription="Upload living wills, healthcare proxies, and medical directives"
              addButtonText="Upload Document"
            />
          </VaultSection>

          {/* Legal/Financial Information Section */}
          <VaultSection
            title="Legal/Financial Information"
            icon={Scale}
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
              data={legalFinancialInfoHook.data}
              loading={legalFinancialInfoHook.loading}
              isLocked={lockedSections.legal}
              onEdit={(item) => handleEditItem(item, "legal")}
              onDelete={(id, name) => handleDeleteItem(id, "legal", name)}
              onAdd={() => handleAddItem("legal")}
              emptyIcon={Scale}
              emptyTitle="No legal/financial documents"
              emptyDescription="Store wills, trusts, power of attorney, and financial documents"
              addButtonText="Add Document"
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
    </div>
  );
};

export default VaultPage;
