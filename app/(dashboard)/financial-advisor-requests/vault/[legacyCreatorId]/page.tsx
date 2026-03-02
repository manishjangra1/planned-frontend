"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Building2, Home, Shield, Bandage, Gavel, Loader2, AlertCircle, Eye, EyeOff, Lock, X } from "lucide-react";
import appServiceInstance from "@/app/services/AppServices";
import VaultSection from "@/app/components/vault/sections/VaultSection";
import SectionContent from "@/app/components/vault/sections/SectionContent";
import { getVaultField } from "@/app/utils/vaultDisplayHelper";
import UnlockDialog from "@/app/components/vault/dialogs/UnlockDialog";
import SetPasswordDialog from "@/app/components/vault/dialogs/SetPasswordDialog";
import type { VaultData, LegacyCreator } from "@/app/types/financial-advisor.types";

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

  // Password States
  const [requirePassword, setRequirePassword] = useState(false);
  const [isPasswordSet, setIsPasswordSet] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [showSetPasswordDialog, setShowSetPasswordDialog] = useState(false);
  const [vaultPassword, setVaultPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  // Reset with token from email (advisor opens link)
  const searchParams = useSearchParams();
  const resetTokenFromUrl = searchParams.get("resetAdvisorVaultPassword");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetSubmitLoading, setResetSubmitLoading] = useState(false);
  const [resetFormError, setResetFormError] = useState("");

  useEffect(() => {
    if (legacyCreatorId) {
      fetchVaultData();
    }
  }, [legacyCreatorId]);

  const fetchVaultData = async (password?: string) => {
    setLoading(true);
    setError(null);
    setPasswordError("");

    try {
      const response = await appServiceInstance.getLegacyCreatorVaultForAdvisor(legacyCreatorId, password);

      if (response?.status === 200 && response?.data?.success) {
        const data = response.data.data;

        if (data.requirePassword) {
          setRequirePassword(true);
          setIsPasswordSet(data.isPasswordSet);
          setLegacyCreator(data.legacyCreator);
          if (data.isPasswordSet) {
            setShowUnlockDialog(true);
          } else {
            setShowSetPasswordDialog(true);
          }
          setLoading(false);
          return;
        }

        setLegacyCreator(data.legacyCreator);
        setVaultData(data.vault);
        setPermissions(data.permissions || []);
        setRequirePassword(false);
        setShowUnlockDialog(false);
        setShowSetPasswordDialog(false);
      } else {
        const errorMessage = response?.data?.message || "Failed to load vault data";
        if (password) {
          setPasswordError(errorMessage);
        } else {
          setError(errorMessage);
          toast.error(errorMessage);
        }
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || "An error occurred while loading vault data";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = () => {
    if (!vaultPassword) {
      setPasswordError("Please enter the password");
      return;
    }
    fetchVaultData(vaultPassword);
  };

  const handleSetPassword = async () => {
    const pwd = newPassword || passwordInput;
    const confirm = confirmNewPassword || confirmPasswordInput;
    if (!pwd || pwd.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return;
    }
    if (pwd !== confirm) {
      setPasswordError("Passwords do not match");
      return;
    }
  
    setLoading(true);
    setPasswordError("");
    try {
      const response = await appServiceInstance.setVaultPasswordForAdvisor(legacyCreatorId, { password: pwd });
      if (response?.status === 200) {
        toast.success("Vault password set successfully");
        setShowSetPasswordDialog(false);
        setPasswordInput("");
        setConfirmPasswordInput("");
        setNewPassword("");
        setConfirmNewPassword("");
        fetchVaultData(pwd);
      } else {
        setPasswordError(response?.data?.message || "Failed to set password");
      }
    } catch (err: any) {
      setPasswordError(err.message || "An error occurred while setting password");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!passwordInput) {
      setPasswordError("Please enter the password");
      return;
    }
    setSubmittingPassword(true);
    try {
      await fetchVaultData(passwordInput);
    } catch {
      setPasswordError("Invalid password");
    } finally {
      setSubmittingPassword(false);
    }
  };

  const handleRequestReset = async () => {
    setResettingPassword(true);
    setPasswordError("");
    try {
      const response = await appServiceInstance.requestAdvisorVaultPasswordReset(legacyCreatorId);
      if (response?.status === 200) {
        toast.success(response?.data?.message || "Reset link sent to your email.");
      } else {
        toast.error(response?.data?.message || "Failed to send reset link.");
      }
    } catch {
      toast.error("Failed to request vault password reset.");
    } finally {
      setResettingPassword(false);
    }
  };

  const clearResetTokenFromUrl = () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("resetAdvisorVaultPassword");
    window.history.replaceState({}, "", url.pathname + (url.search || ""));
  };

  const handleSubmitResetWithToken = async () => {
    if (!resetTokenFromUrl) return;
    setResetFormError("");
    if (!resetNewPassword || resetNewPassword.length < 8) {
      setResetFormError("Password must be at least 8 characters");
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetFormError("Passwords do not match");
      return;
    }
    setResetSubmitLoading(true);
    try {
      const response = await appServiceInstance.resetAdvisorVaultPasswordByAdvisor(legacyCreatorId, {
        token: resetTokenFromUrl,
        password: resetNewPassword,
        confirmPassword: resetConfirmPassword,
      });
      if (response?.status === 200) {
        toast.success(response?.data?.message || "Vault password reset successfully.");
        clearResetTokenFromUrl();
        setResetNewPassword("");
        setResetConfirmPassword("");
        setResetFormError("");
        fetchVaultData(resetNewPassword);
      } else {
        setResetFormError(response?.data?.message || "Failed to reset password.");
      }
    } catch {
      setResetFormError("Failed to reset vault password.");
    } finally {
      setResetSubmitLoading(false);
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

  // Reset vault password with token from email (advisor opened link)
  if (resetTokenFromUrl) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
          <div className="p-6 pb-0 flex items-start justify-between">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Set New Vault Password</h2>
                <p className="text-gray-500 text-sm mt-1">Use the link from your email to set a new password for this vault.</p>
              </div>
            </div>
            <button
              onClick={() => { clearResetTokenFromUrl(); router.push("/financial-advisor-requests"); }}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">New Password</label>
              <input
                type="password"
                value={resetNewPassword}
                onChange={(e) => { setResetNewPassword(e.target.value); setResetFormError(""); }}
                className="w-full pl-4 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition placeholder:text-gray-400"
                placeholder="At least 8 characters"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">Confirm Password</label>
              <input
                type="password"
                value={resetConfirmPassword}
                onChange={(e) => { setResetConfirmPassword(e.target.value); setResetFormError(""); }}
                className="w-full pl-4 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition placeholder:text-gray-400"
                placeholder="Re-enter password"
              />
            </div>
            {resetFormError && (
              <div className="text-red-500 text-sm flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg border border-red-100">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {resetFormError}
              </div>
            )}
          </div>
          <div className="p-6 pt-0 flex items-center justify-end gap-3">
            <button
              onClick={() => { clearResetTokenFromUrl(); router.push("/financial-advisor-requests"); }}
              className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-50 rounded-xl transition-colors border border-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitResetWithToken}
              disabled={resetSubmitLoading}
              className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition flex items-center gap-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {resetSubmitLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Set New Password
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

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

  // Password Protection UI
  if (requirePassword) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
          {/* Header */}
          <div className="p-6 pb-0 flex items-start justify-between">
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-sm">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {isPasswordSet ? "Unlock Vault" : "Set Vault Password"}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {isPasswordSet
                    ? "Enter your password to access the vault"
                    : "Create a password to lock vault section"}
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push("/financial-advisor-requests")}
              className="text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-4">
            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-gray-700">
                {isPasswordSet ? "Enter Password" : "Create Password"}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition placeholder:text-gray-400"
                  placeholder={isPasswordSet ? "Enter your password" : "Enter new password"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password Input (Only when setting password) */}
            {!isPasswordSet && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-gray-700">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition placeholder:text-gray-400"
                    placeholder="Re-enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {passwordError && (
              <div className="text-red-500 text-sm flex items-center gap-2 bg-red-50 px-3 py-2 rounded-lg border border-red-100">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {passwordError}
              </div>
            )}

            {/* Reset vault password (when password is already set) */}
            {isPasswordSet && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleRequestReset}
                  disabled={resettingPassword}
                  className="text-sm text-[#425586] hover:text-[#5165a6] hover:underline disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {resettingPassword ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Forgot password? Request reset (link sent to your email)"
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 pt-0 flex items-center justify-end gap-3">
            <button
              onClick={() => router.push("/financial-advisor-requests")}
              className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-50 rounded-xl transition-colors border border-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={isPasswordSet ? handlePasswordSubmit : handleSetPassword}
              disabled={submittingPassword}
              className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition flex items-center gap-2 shadow-sm shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submittingPassword ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{isPasswordSet ? "Unlock Vault" : "Save & Lock"}</span>
                </>
              )}
            </button>
          </div>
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

  if (requirePassword && !showUnlockDialog && !showSetPasswordDialog) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <Lock className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Vault Locked</h2>
          <p className="text-gray-600 mb-6">A password is required to view documents from {legacyCreator?.name}.</p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => isPasswordSet ? setShowUnlockDialog(true) : setShowSetPasswordDialog(true)}
              className="px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#5165a6] transition-colors font-medium"
            >
              {isPasswordSet ? "Unlock Vault" : "Set Vault Password"}
            </button>
            <button
              onClick={() => router.push("/financial-advisor-requests")}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Back to Requests
            </button>
          </div>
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
        <div className="space-y-4">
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
              viewOnly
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
              viewOnly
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
              viewOnly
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
              viewOnly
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
              viewOnly
            />
          </VaultSection>
        </div>
      </div>

      <UnlockDialog
        open={showUnlockDialog}
        onClose={() => setShowUnlockDialog(false)}
        unlockCode={vaultPassword}
        onUnlockCodeChange={setVaultPassword}
        unlockError={passwordError}
        onUnlock={handleUnlock}
        unlockingSection={null}
      />

      <SetPasswordDialog
        open={showSetPasswordDialog}
        onClose={() => setShowSetPasswordDialog(false)}
        newPassword={newPassword}
        onNewPasswordChange={setNewPassword}
        confirmNewPassword={confirmNewPassword}
        onConfirmNewPasswordChange={setConfirmNewPassword}
        error={passwordError}
        onSetPassword={handleSetPassword}
      />
    </div>
  );
};

export default AdvisorVaultViewPage;
