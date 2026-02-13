"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@mui/material";
import { X, AlertCircle } from "lucide-react";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import FileUpload from "../FileUpload";
import { safeVaultFieldForEdit } from "@/app/utils/vaultDisplayHelper";

interface LegalFinancialInfoModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<boolean>;
  editingItem?: any;
}

const LegalFinancialInfoModal: React.FC<LegalFinancialInfoModalProps> = ({
  open,
  onClose,
  onSubmit,
  editingItem,
}) => {
  const [formData, setFormData] = useState({
    category: "",
    title: "",
    documentDate: "",
    effectiveDate: "",
    expirationDate: "",
    attorneyName: "",
    attorneyContact: "",
    description: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        category: safeVaultFieldForEdit(editingItem.category) || "",
        title: safeVaultFieldForEdit(editingItem.title) || "",
        documentDate: editingItem.documentDate
          ? editingItem.documentDate.split("T")[0]
          : "",
        effectiveDate: editingItem.effectiveDate
          ? editingItem.effectiveDate.split("T")[0]
          : "",
        expirationDate: editingItem.expirationDate
          ? editingItem.expirationDate.split("T")[0]
          : "",
        attorneyName: safeVaultFieldForEdit(editingItem.attorneyName) || "",
        attorneyContact: safeVaultFieldForEdit(editingItem.attorneyContact) || "",
        description: safeVaultFieldForEdit(editingItem.description) || "",
      });
    } else {
      setFormData({
        category: "",
        title: "",
        documentDate: "",
        effectiveDate: "",
        expirationDate: "",
        attorneyName: "",
        attorneyContact: "",
        description: "",
      });
      setFile(null);
    }
    setErrors({});
  }, [editingItem, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }
    if (!formData.documentDate) {
      newErrors.documentDate = "Document date is required";
    }
    if (!formData.effectiveDate) {
      newErrors.effectiveDate = "Effective date is required";
    } else if (formData.documentDate && formData.effectiveDate && formData.effectiveDate < formData.documentDate) {
      newErrors.effectiveDate = "Effective date must be on or after document date";
    }
    if (!formData.expirationDate) {
      newErrors.expirationDate = "Expiration date is required";
    } else if (formData.effectiveDate && formData.expirationDate && formData.expirationDate < formData.effectiveDate) {
      newErrors.expirationDate = "Expiration date must be on or after effective date";
    }
    if (!formData.attorneyName.trim()) {
      newErrors.attorneyName = "Attorney name is required";
    }
    if (!formData.attorneyContact.trim()) {
      newErrors.attorneyContact = "Attorney contact is required";
    } else if (formData.attorneyContact.trim().length < 5) {
      newErrors.attorneyContact = "Attorney contact must be at least 5 characters";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 2) {
      newErrors.description = "Description must be at least 2 characters";
    }
    if (!editingItem && !file) {
      newErrors.file = "File is required";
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
      const formDataToSend = new FormData();

      if (file) {
        formDataToSend.append("file", file);
      }

      formDataToSend.append("category", formData.category);
      formDataToSend.append("title", formData.title);
      formDataToSend.append("documentDate", formData.documentDate);
      formDataToSend.append("effectiveDate", formData.effectiveDate);
      formDataToSend.append("expirationDate", formData.expirationDate);
      formDataToSend.append("attorneyName", formData.attorneyName);
      formDataToSend.append("attorneyContact", formData.attorneyContact);
      formDataToSend.append("description", formData.description);

      const success = await onSubmit(formDataToSend);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Error submitting legal/financial info:", error);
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
            {editingItem
              ? "Edit Legal/Financial Information"
              : "Upload Legal/Financial Information"}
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
          {!editingItem && (
            <div>
              <FileUpload
                onFileSelect={(selectedFile) => setFile(selectedFile)}
                onRemove={() => setFile(null)}
                accept=".jpg,.jpeg,.png,.webp,.heic,.pdf,.doc,.docx"
                maxSizeMB={10}
                label="Upload Document *"
                error={errors.file}
                value={file}
                isVaultUpload={true}
              />
            </div>
          )}

          {/* Row 1: Category | Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="legal-category" className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                id="legal-category"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.category ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select category</option>
                <option value="will">Will</option>
                <option value="trust">Trust</option>
                <option value="power_of_attorney">Power of Attorney</option>
                <option value="tax_document">Tax Document</option>
                <option value="investment">Investment</option>
                <option value="loan">Loan</option>
                <option value="contract">Contract</option>
                <option value="beneficiary_designation">Beneficiary Designation</option>
                <option value="other">Other</option>
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.category}
                </p>
              )}
            </div>
            <div>
              <InputWithLabel
                label="Title *"
                placeholder="Enter document title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                error={errors.title}
              />
            </div>
          </div>

          {/* Row 2: Document Date | Effective Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Document Date *"
                type="date"
                value={formData.documentDate}
                onChange={(e) =>
                  handleInputChange("documentDate", e.target.value)
                }
                error={errors.documentDate}
              />
            </div>
            <div>
              <InputWithLabel
                label="Effective Date *"
                type="date"
                value={formData.effectiveDate}
                onChange={(e) =>
                  handleInputChange("effectiveDate", e.target.value)
                }
                error={errors.effectiveDate}
              />
            </div>
          </div>

          {/* Row 3: Expiration Date (full width) */}
          <div>
            <InputWithLabel
              label="Expiration Date *"
              type="date"
              value={formData.expirationDate}
              onChange={(e) =>
                handleInputChange("expirationDate", e.target.value)
              }
              error={errors.expirationDate}
            />
          </div>

          {/* Row 4: Attorney Name | Attorney Contact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Attorney Name *"
                placeholder="Enter attorney name"
                value={formData.attorneyName}
                onChange={(e) =>
                  handleInputChange("attorneyName", e.target.value)
                }
                error={errors.attorneyName}
              />
            </div>

            <div>
              <InputWithLabel
                label="Attorney Contact *"
                placeholder="Enter attorney contact"
                value={formData.attorneyContact}
                onChange={(e) =>
                  handleInputChange("attorneyContact", e.target.value)
                }
                error={errors.attorneyContact}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              placeholder="Add description..."
              value={formData.description}
              onChange={(e) =>
                handleInputChange("description", e.target.value)
              }
              className={`w-full px-4 py-3 bg-blue-50/40 border ${
                errors.description ? "border-red-400" : "border-gray-200"
              } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
              rows={3}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.description}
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
            {editingItem ? "Update" : "Upload"} Document
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default LegalFinancialInfoModal;
