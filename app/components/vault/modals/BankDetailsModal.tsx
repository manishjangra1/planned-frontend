"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@mui/material";
import { X, AlertCircle } from "lucide-react";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import { safeVaultField } from "@/app/utils/vaultDisplayHelper";

interface BankDetailsModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<boolean>;
  editingItem?: any;
}

const BankDetailsModal: React.FC<BankDetailsModalProps> = ({
  open,
  onClose,
  onSubmit,
  editingItem,
}) => {
  const [formData, setFormData] = useState({
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    accountType: "",
    routingNumber: "",
    branchName: "",
    branchAddress: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        bankName: safeVaultField(editingItem.bankName) || "",
        accountHolderName: safeVaultField(editingItem.accountHolderName) || "",
        accountNumber: safeVaultField(editingItem.accountNumber) || "",
        accountType: safeVaultField(editingItem.accountType) || "",
        routingNumber: safeVaultField(editingItem.routingNumber) || "",
        branchName: safeVaultField(editingItem.branchName) || "",
        branchAddress: safeVaultField(editingItem.branchAddress) || "",
        notes: safeVaultField(editingItem.notes) || "",
      });
    } else {
      setFormData({
        bankName: "",
        accountHolderName: "",
        accountNumber: "",
        accountType: "",
        routingNumber: "",
        branchName: "",
        branchAddress: "",
        notes: "",
      });
    }
    setErrors({});
  }, [editingItem, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.bankName.trim()) {
      newErrors.bankName = "Bank name is required";
    }
    if (!formData.accountHolderName.trim()) {
      newErrors.accountHolderName = "Account holder name is required";
    }
    if (!formData.accountNumber.trim()) {
      newErrors.accountNumber = "Account number is required";
    } else if (!/^\d+$/.test(formData.accountNumber.trim())) {
      newErrors.accountNumber = "Account number must contain only digits";
    }
    if (!formData.accountType.trim()) {
      newErrors.accountType = "Account type is required";
    }
    if (!formData.routingNumber.trim()) {
      newErrors.routingNumber = "Routing number is required";
    } else if (!/^\d{9}$/.test(formData.routingNumber.trim())) {
      newErrors.routingNumber = "Please enter a valid 9-digit routing number";
    }
    if (!formData.branchName.trim()) {
      newErrors.branchName = "Branch name is required";
    }
    if (!formData.branchAddress.trim()) {
      newErrors.branchAddress = "Branch address is required";
    } else if (formData.branchAddress.trim().length < 5) {
      newErrors.branchAddress = "Branch address must be at least 5 characters";
    }
    if (!formData.notes.trim()) {
      newErrors.notes = "Notes is required";
    } else if (formData.notes.trim().length < 2) {
      newErrors.notes = "Notes must be at least 2 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const success = await onSubmit(formData);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Error submitting bank details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: { xs: "0px", sm: "20px" },
        },
      }}
    >
      <div className="flex flex-col max-h-[90vh]">
        {/* Fixed Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 md:p-8 pb-4 border-b border-gray-200 shrink-0 bg-white">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
            {editingItem ? "Edit Bank Details" : "Add Bank Details"}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <div className="space-y-4 sm:space-y-6">
          {/* Row 1: Bank Name | Account Holder Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Bank Name *"
                placeholder="Enter bank name"
                value={formData.bankName}
                onChange={(e) => handleInputChange("bankName", e.target.value)}
                error={errors.bankName}
              />
            </div>
            <div>
              <InputWithLabel
                label="Account Holder Name *"
                placeholder="Enter account holder name"
                value={formData.accountHolderName}
                onChange={(e) =>
                  handleInputChange("accountHolderName", e.target.value)
                }
                error={errors.accountHolderName}
              />
            </div>
          </div>

          {/* Row 2: Account Number | Account Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Account Number *"
                placeholder="Enter account number"
                value={formData.accountNumber}
                onChange={(e) => handleInputChange("accountNumber", e.target.value)}
                error={errors.accountNumber}
              />
            </div>
            <div>
              <label htmlFor="bank-account-type" className="block text-sm font-medium text-gray-700 mb-2">
                Account Type *
              </label>
              <select
                id="bank-account-type"
                value={formData.accountType}
                onChange={(e) => handleInputChange("accountType", e.target.value)}
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.accountType ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select account type</option>
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
                <option value="money_market">Money Market</option>
                <option value="cd">Certificate of Deposit (CD)</option>
                <option value="other">Other</option>
              </select>
              {errors.accountType && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.accountType}
                </p>
              )}
            </div>
          </div>

          {/* Row 3: Routing Number | Branch Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Routing Number *"
                placeholder="Enter 9-digit routing number"
                value={formData.routingNumber}
                onChange={(e) => handleInputChange("routingNumber", e.target.value)}
                error={errors.routingNumber}
              />
            </div>
            <div>
              <InputWithLabel
                label="Branch Name *"
                placeholder="Enter branch name"
                value={formData.branchName}
                onChange={(e) => handleInputChange("branchName", e.target.value)}
                error={errors.branchName}
              />
            </div>
          </div>

          {/* Row 4: Branch Address (full width) */}
          <div>
            <InputWithLabel
              label="Branch Address *"
              placeholder="Enter branch address"
              value={formData.branchAddress}
              onChange={(e) =>
                handleInputChange("branchAddress", e.target.value)
              }
              error={errors.branchAddress}
            />
          </div>

          {/* Row 5: Notes (full width) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes *
            </label>
            <textarea
              placeholder="Add any additional notes..."
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              className={`w-full px-4 py-3 bg-blue-50/40 border ${
                errors.notes ? "border-red-400" : "border-gray-200"
              } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
              rows={3}
            />
            {errors.notes && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.notes}
              </p>
            )}
          </div>
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="flex gap-3 justify-end p-4 sm:p-6 md:p-8 pt-4 border-t border-gray-200 shrink-0 bg-white">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={loading}>
            {editingItem ? "Update" : "Add"} Bank Details
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default BankDetailsModal;
