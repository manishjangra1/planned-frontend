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
    ifscCode: "",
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
        ifscCode: safeVaultField(editingItem.ifscCode) || "",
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
        ifscCode: "",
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
    }
    if (!formData.accountType.trim()) {
      newErrors.accountType = "Account type is required";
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
      <div className="p-4 sm:p-6 md:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-800">
            {editingItem ? "Edit Bank Details" : "Add Bank Details"}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="space-y-4 sm:space-y-6">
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Type *
            </label>
            <select
              value={formData.accountType}
              onChange={(e) => handleInputChange("accountType", e.target.value)}
              className={`w-full px-4 py-3 bg-blue-50/40 border ${
                errors.accountType ? "border-red-400" : "border-gray-200"
              } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              <option value="">Select account type</option>
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
              <option value="current">Current</option>
              <option value="other">Other</option>
            </select>
            {errors.accountType && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.accountType}
              </p>
            )}
          </div>

          <div>
            <InputWithLabel
              label="IFSC Code"
              placeholder="Enter IFSC code (optional)"
              value={formData.ifscCode}
              onChange={(e) => handleInputChange("ifscCode", e.target.value)}
            />
          </div>

          <div>
            <InputWithLabel
              label="Branch Name"
              placeholder="Enter branch name (optional)"
              value={formData.branchName}
              onChange={(e) => handleInputChange("branchName", e.target.value)}
            />
          </div>

          <div>
            <InputWithLabel
              label="Branch Address"
              placeholder="Enter branch address (optional)"
              value={formData.branchAddress}
              onChange={(e) =>
                handleInputChange("branchAddress", e.target.value)
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              placeholder="Add any additional notes..."
              value={formData.notes}
              onChange={(e) => handleInputChange("notes", e.target.value)}
              className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
            />
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} isLoading={loading}>
              {editingItem ? "Update" : "Add"} Bank Details
            </Button>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default BankDetailsModal;
