"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Users,
  ArrowLeft,
  Edit,
  Lock,
  Unlock,
  Mail,
  User,
  Shield,
  CheckCircle,
  X,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Dialog } from "@mui/material";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import { toast } from "sonner";
import VaultDeleteConfirmationDialog from "@/app/components/vault/VaultDeleteConfirmationDialog";
import { formatVaultDate, safeVaultFieldForEdit } from "@/app/utils/vaultDisplayHelper";
import vaultServiceInstance from "@/app/services/vaultService";

// Types
interface AccessControl {
  _id: string;
  contactName: string;
  contactEmail: string;
  accessLevel: "view" | "edit" | "full";
  sections: string[];
  createdAt: string;
  status: "active" | "pending" | "revoked";
  phoneNumber?: string;
  relationship?: string;
  notes?: string;
}

const AccessControlPage = () => {
  const router = useRouter();
  const [accessControls, setAccessControls] = useState<AccessControl[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Lock/Unlock states
  const [isLocked, setIsLocked] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [unlockCode, setUnlockCode] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Delete confirmation dialog states
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);
  const [deleteItemName, setDeleteItemName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    contactName: "",
    contactEmail: "",
    phoneNumber: "",
    relationship: "",
    accessLevel: "view" as "view" | "edit" | "full",
    sections: [] as string[],
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const availableSections = [
    "Bank Details",
    "Property Documents",
    "Insurance Policies",
    "Healthcare Directives",
    "Legal/Financial Information",
  ];

  // Fetch access controls from API
  const fetchAccessControls = useCallback(async () => {
    try {
      const response = await vaultServiceInstance.getAccessControls();
      if (response?.status === 200 && response?.data?.success) {
        setAccessControls(response.data.data.accessControls || []);
      }
    } catch (error) {
      console.error("Error fetching access controls:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize: check password status and load data
  useEffect(() => {
    const init = async () => {
      try {
        const response = await vaultServiceInstance.getVaultPasswordStatus();
        if (response?.status === 200 && response?.data?.success) {
          const { hasPassword } = response.data.data;
          setIsLocked(hasPassword);
        } else {
          setIsLocked(false);
        }
      } catch (error) {
        console.error("Error checking password status:", error);
        setIsLocked(false);
      }
      await fetchAccessControls();
    };
    init();
  }, [fetchAccessControls]);

  // Validation
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.contactName.trim()) {
      newErrors.contactName = "Contact name is required";
    }

    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      newErrors.contactEmail = "Please enter a valid email address";
    }

    if (formData.sections.length === 0) {
      newErrors.sections = "Please select at least one section";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form input changes
  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Handle section toggle
  const toggleSection = (section: string) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.includes(section)
        ? prev.sections.filter((s) => s !== section)
        : [...prev.sections, section],
    }));
    if (errors.sections) {
      setErrors((prev) => ({ ...prev, sections: "" }));
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      contactName: "",
      contactEmail: "",
      phoneNumber: "",
      relationship: "",
      accessLevel: "view",
      sections: [],
      notes: "",
    });
    setErrors({});
    setEditingId(null);
  };

  // Handle add/edit
  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        contactName: formData.contactName,
        contactEmail: formData.contactEmail,
        phoneNumber: formData.phoneNumber || undefined,
        relationship: formData.relationship || undefined,
        accessLevel: formData.accessLevel,
        sections: formData.sections,
        notes: formData.notes || undefined,
      };

      let response;
      if (editingId) {
        response = await vaultServiceInstance.updateAccessControl(editingId, payload);
      } else {
        response = await vaultServiceInstance.createAccessControl(payload);
      }

      if (response?.status === 200 || response?.status === 201) {
        toast.success(editingId ? "Access control updated successfully" : "Access granted successfully");
        setShowAddDialog(false);
        resetForm();
        await fetchAccessControls();
      } else {
        toast.error(response?.data?.message || "Failed to save access control");
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit
  const handleEdit = (access: AccessControl) => {
    setFormData({
      contactName: safeVaultFieldForEdit(access.contactName),
      contactEmail: safeVaultFieldForEdit(access.contactEmail),
      phoneNumber: safeVaultFieldForEdit(access.phoneNumber),
      relationship: access.relationship || "",
      accessLevel: access.accessLevel,
      sections: access.sections,
      notes: safeVaultFieldForEdit(access.notes),
    });
    setEditingId(access._id);
    setShowAddDialog(true);
  };

  // Handle delete click - opens confirmation dialog
  const handleDelete = (id: string, contactName?: string) => {
    setDeleteItemId(id);
    setDeleteItemName(contactName || "Access Control");
    setShowDeleteDialog(true);
  };

  // Handle confirmed deletion
  const handleConfirmDelete = async () => {
    if (!deleteItemId) return;

    setIsDeleting(true);
    try {
      const response = await vaultServiceInstance.deleteAccessControl(deleteItemId);
      if (response?.status === 200) {
        toast.success("Access control deleted successfully");
        await fetchAccessControls();
      } else {
        toast.error(response?.data?.message || "Failed to delete access control");
      }

      setShowDeleteDialog(false);
      setDeleteItemId(null);
      setDeleteItemName("");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete access control");
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle status change
  const handleStatusChange = async (id: string, status: "active" | "pending" | "revoked") => {
    try {
      const response = await vaultServiceInstance.updateAccessControlStatus(id, status);
      if (response?.status === 200) {
        toast.success(`Access status updated to ${status}`);
        await fetchAccessControls();
      } else {
        toast.error(response?.data?.message || "Failed to update status");
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  // Handle unlock code verification
  const handleUnlock = async () => {
    setUnlockError("");
    if (unlockCode.trim() === "") {
      setUnlockError("Please enter your password");
      return;
    }

    try {
      const response = await vaultServiceInstance.verifyVaultPassword({
        password: unlockCode,
      });

      if (response?.status === 200 && response?.data?.success) {
        setIsLocked(false);
        setShowUnlockDialog(false);
        setUnlockCode("");
        setUnlockError("");
        toast.success("Access control unlocked successfully");
        // Execute pending action if any
        if (pendingAction) {
          pendingAction();
          setPendingAction(null);
        }
      } else {
        const errorMessage = response?.data?.message || "Invalid password. Please try again.";
        setUnlockError(errorMessage);
        setUnlockCode("");
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || "Unable to verify password. Please try again.";
      setUnlockError(errorMessage);
    }
  };

  // Handle Grant Access button click
  const handleGrantAccessClick = () => {
    if (isLocked) {
      setPendingAction(() => {
        resetForm();
        setShowAddDialog(true);
      });
    } else {
      resetForm();
      setShowAddDialog(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading access controls...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 sm:mb-6"
        >
          <div
            className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 border border-white/30"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(248,250,252,0.92) 100%)",
              boxShadow: "0 12px 30px -12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.15)",
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={() => router.push("/vault")}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                  <Users className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <div>
                  <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 bg-clip-text text-transparent mb-1.5 sm:mb-2"
                  >
                    Control Access
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-gray-600 text-sm sm:text-base md:text-lg leading-snug"
                  >
                    Manage who can access your vault and what they can see
                  </motion.p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleGrantAccessClick}
                  className="flex items-center gap-2"
                >
                  Grant Access
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6 sm:mb-8"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border border-white/50">
              <div className="text-2xl sm:text-3xl font-bold text-gray-800 mb-1">
                {accessControls.length}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">Total Access</div>
            </div>
            <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border border-white/50">
              <div className="text-2xl sm:text-3xl font-bold text-green-600 mb-1">
                {accessControls.filter((a) => a.status === "active").length}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">Active</div>
            </div>
            <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border border-white/50">
              <div className="text-2xl sm:text-3xl font-bold text-yellow-600 mb-1">
                {accessControls.filter((a) => a.status === "pending").length}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">Pending</div>
            </div>
            <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-lg border border-white/50">
              <div className="text-2xl sm:text-3xl font-bold text-red-600 mb-1">
                {accessControls.filter((a) => a.status === "revoked").length}
              </div>
              <div className="text-xs sm:text-sm text-gray-600">Revoked</div>
            </div>
          </div>
        </motion.div>

        {/* Access Controls List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20"
        >
          {accessControls.length === 0 ? (
            <div className="text-center py-12 sm:py-16">
              <Users className="w-16 h-16 sm:w-20 sm:h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg sm:text-xl font-medium text-gray-600 mb-2">
                No access controls set up
              </h3>
              <p className="text-sm sm:text-base text-gray-400 mb-6">
                Grant access to executors, advisors, or trusted contacts
              </p>
              <Button
                onClick={handleGrantAccessClick}
                className="flex items-center gap-2 mx-auto"
              >
                Grant First Access
              </Button>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              {accessControls.map((access) => (
                <div
                  key={access._id}
                  className="bg-gradient-to-br from-blue-50 to-blue-50/50 rounded-xl p-4 sm:p-5 border border-blue-200/50 hover:shadow-lg transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <h3 className="font-semibold text-gray-800 text-base sm:text-lg">
                          {access.contactName}
                        </h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${access.status === "active"
                              ? "bg-green-100 text-green-700"
                              : access.status === "pending"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                            }`}
                        >
                          {access.status}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Mail className="w-4 h-4" />
                          <span>{access.contactEmail}</span>
                        </div>
                        {access.phoneNumber && (
                          <div className="flex items-center gap-2 text-gray-600">
                            <User className="w-4 h-4" />
                            <span>{access.phoneNumber}</span>
                          </div>
                        )}
                        {access.relationship && (
                          <div className="flex items-center gap-2 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span>{access.relationship}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">Access Level:</span>
                          <span className="font-semibold text-gray-800 capitalize">
                            {access.accessLevel}
                          </span>
                        </div>
                        <div className="flex items-start gap-2 flex-wrap">
                          <span className="text-gray-600 mt-1">Sections:</span>
                          {access.sections.map((section, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-blue-200/50 text-blue-800 text-xs rounded-full"
                            >
                              {section}
                            </span>
                          ))}
                        </div>
                        {access.notes && (
                          <div className="text-gray-600 mt-2">
                            <span className="font-medium">Notes: </span>
                            <span>{access.notes}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                          <Calendar className="w-3 h-3" />
                          <span>
                            Granted: {formatVaultDate(access.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      {access.status !== "active" && (
                        <button
                          onClick={() => {
                            if (isLocked) {
                              setPendingAction(() => () => handleStatusChange(access._id, "active"));
                              setShowUnlockDialog(true);
                              setUnlockCode("");
                              setUnlockError("");
                            } else {
                              handleStatusChange(access._id, "active");
                            }
                          }}
                          className="flex items-center justify-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={isLocked}
                        >
                          <CheckCircle className="w-4 h-4" />
                          Activate
                        </button>
                      )}
                      {access.status !== "revoked" && (
                        <button
                          onClick={() => {
                            if (isLocked) {
                              setPendingAction(() => () => handleDelete(access._id, access.contactName));
                              setShowUnlockDialog(true);
                              setUnlockCode("");
                              setUnlockError("");
                            } else {
                              handleDelete(access._id, access.contactName);
                            }
                          }}
                          className="flex items-center justify-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={isLocked}
                        >
                          <Lock className="w-4 h-4" />
                          Revoke
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (isLocked) {
                            setPendingAction(() => () => handleEdit(access));
                            setShowUnlockDialog(true);
                            setUnlockCode("");
                            setUnlockError("");
                          } else {
                            handleEdit(access);
                          }
                        }}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isLocked}
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Add/Edit Dialog */}
        {showAddDialog && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
                  {editingId ? "Edit Access Control" : "Grant Access"}
                </h3>
                <button
                  onClick={() => {
                    setShowAddDialog(false);
                    resetForm();
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="space-y-4 sm:space-y-6">
                {/* Contact Name */}
                <div>
                  <InputWithLabel
                    label="Contact Name *"
                    placeholder="Enter contact name"
                    value={formData.contactName}
                    onChange={(e) => handleInputChange("contactName", e.target.value)}
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.contactName}
                    </p>
                  )}
                </div>

                {/* Contact Email */}
                <div>
                  <InputWithLabel
                    label="Email Address *"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.contactEmail}
                    onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                  />
                  {errors.contactEmail && (
                    <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.contactEmail}
                    </p>
                  )}
                </div>

                {/* Phone Number */}
                <div>
                  <InputWithLabel
                    label="Phone Number"
                    type="tel"
                    placeholder="Enter phone number (optional)"
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                  />
                </div>

                {/* Relationship */}
                <div>
                  <InputWithLabel
                    label="Relationship"
                    placeholder="e.g., Executor, Advisor, Family Member (optional)"
                    value={formData.relationship}
                    onChange={(e) => handleInputChange("relationship", e.target.value)}
                  />
                </div>

                {/* Access Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Access Level *
                  </label>
                  <select
                    value={formData.accessLevel}
                    onChange={(e) =>
                      handleInputChange("accessLevel", e.target.value as "view" | "edit" | "full")
                    }
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="view">View Only - Can only view documents</option>
                    <option value="edit">Edit - Can view and edit documents</option>
                    <option value="full">Full Access - Complete control over vault</option>
                  </select>
                </div>

                {/* Sections */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Sections * {errors.sections && (
                      <span className="text-red-600 text-xs ml-2">
                        {errors.sections}
                      </span>
                    )}
                  </label>
                  <div className="space-y-2 border border-gray-200 rounded-xl p-4 bg-gray-50">
                    {availableSections.map((section) => (
                      <label
                        key={section}
                        className="flex items-center gap-3 p-2 hover:bg-white rounded-lg cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={formData.sections.includes(section)}
                          onChange={() => toggleSection(section)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{section}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    placeholder="Add any additional notes or instructions..."
                    value={formData.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={3}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddDialog(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit} disabled={submitting}>
                    {submitting
                      ? "Saving..."
                      : editingId
                        ? "Update Access"
                        : "Grant Access"}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Unlock Dialog */}
        <Dialog
          open={showUnlockDialog}
          onClose={() => {
            setShowUnlockDialog(false);
            setUnlockCode("");
            setUnlockError("");
            setPendingAction(null);
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: { xs: '0px', sm: '20px' },
            }
          }}
        >
          <div className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                  <Lock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800">Unlock Access Control</h3>
                  <p className="text-sm text-gray-600">Enter your password to access control settings</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowUnlockDialog(false);
                  setUnlockCode("");
                  setUnlockError("");
                  setPendingAction(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <InputWithLabel
                  label="Password"
                  type="password"
                  placeholder="Enter password"
                  value={unlockCode}
                  onChange={(e) => {
                    setUnlockCode(e.target.value);
                    setUnlockError("");
                  }}
                />
                {unlockError && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {unlockError}
                  </p>
                )}
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowUnlockDialog(false);
                    setUnlockCode("");
                    setUnlockError("");
                    setPendingAction(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUnlock}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium hover:from-blue-600 hover:to-blue-700 transition flex items-center gap-2 shadow-md"
                >
                  <Unlock className="w-4 h-4" />
                  Unlock
                </button>
              </div>
            </div>
          </div>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <VaultDeleteConfirmationDialog
          isOpen={showDeleteDialog}
          onClose={() => {
            setShowDeleteDialog(false);
            setDeleteItemId(null);
            setDeleteItemName("");
          }}
          onConfirm={handleConfirmDelete}
          title="Delete Access Control"
          message="Are you sure you want to permanently delete this access control? This action cannot be undone."
          itemName={deleteItemName}
          loading={isDeleting}
        />
      </div>
    </div>
  );
};

export default AccessControlPage;
