"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@mui/material";
import { X, AlertCircle } from "lucide-react";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import FileUpload from "../FileUpload";
import { safeVaultFieldForEdit, formatDateForInput } from "@/app/utils/vaultDisplayHelper";

interface PropertyDocumentModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<boolean>;
  editingItem?: any;
}

const PropertyDocumentModal: React.FC<PropertyDocumentModalProps> = ({
  open,
  onClose,
  onSubmit,
  editingItem,
}) => {
  const [formData, setFormData] = useState({
    propertyType: "",
    propertyAddress: "",
    parcelNumber: "",
    documentType: "",
    description: "",
    purchaseDate: "",
    purchasePrice: "",
    currentValue: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        propertyType: safeVaultFieldForEdit(editingItem.propertyType) || "",
        propertyAddress: safeVaultFieldForEdit(editingItem.propertyAddress) || "",
        parcelNumber: safeVaultFieldForEdit(editingItem.parcelNumber) || "",
        documentType: safeVaultFieldForEdit(editingItem.documentType) || "",
        description: safeVaultFieldForEdit(editingItem.description) || "",
        purchaseDate: formatDateForInput(editingItem.purchaseDate),
        purchasePrice: editingItem.purchasePrice?.toString() || "",
        currentValue: editingItem.currentValue?.toString() || "",
      });
    } else {
      setFormData({
        propertyType: "",
        propertyAddress: "",
        parcelNumber: "",
        documentType: "",
        description: "",
        purchaseDate: "",
        purchasePrice: "",
        currentValue: "",
      });
      setFile(null);
    }
    setErrors({});
  }, [editingItem, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.propertyType.trim()) {
      newErrors.propertyType = "Property type is required";
    }
    if (!formData.propertyAddress.trim()) {
      newErrors.propertyAddress = "Property address is required";
    } else if (formData.propertyAddress.trim().length < 5) {
      newErrors.propertyAddress = "Property address must be at least 5 characters";
    }
    if (!formData.documentType.trim()) {
      newErrors.documentType = "Document type is required";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 2) {
      newErrors.description = "Description must be at least 2 characters";
    }
    if (!formData.purchaseDate) {
      newErrors.purchaseDate = "Purchase date is required";
    }
    if (!formData.purchasePrice.trim()) {
      newErrors.purchasePrice = "Purchase price is required";
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData.purchasePrice.trim())) {
      newErrors.purchasePrice = "Purchase price must be a valid number";
    }
    if (!formData.currentValue.trim()) {
      newErrors.currentValue = "Current value is required";
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData.currentValue.trim())) {
      newErrors.currentValue = "Current value must be a valid number";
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
      
      formDataToSend.append("propertyType", formData.propertyType);
      formDataToSend.append("propertyAddress", formData.propertyAddress);
      if (formData.parcelNumber) {
        formDataToSend.append("parcelNumber", formData.parcelNumber);
      }
      formDataToSend.append("documentType", formData.documentType);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("purchaseDate", formData.purchaseDate);
      formDataToSend.append("purchasePrice", formData.purchasePrice);
      formDataToSend.append("currentValue", formData.currentValue);
      
      const success = await onSubmit(formDataToSend);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Error submitting property document:", error);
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
            {editingItem ? "Edit Property Document" : "Upload Property Document"}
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

          {/* Row 1: Property Type | Document Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="property-type" className="block text-sm font-medium text-gray-700 mb-2">
                Property Type *
              </label>
              <select
                id="property-type"
                value={formData.propertyType}
                onChange={(e) => handleInputChange("propertyType", e.target.value)}
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.propertyType ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select property type</option>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="land">Land</option>
                <option value="industrial">Industrial</option>
                <option value="other">Other</option>
              </select>
              {errors.propertyType && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.propertyType}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="property-doc-type" className="block text-sm font-medium text-gray-700 mb-2">
                Document Type *
              </label>
              <select
                id="property-doc-type"
                value={formData.documentType}
                onChange={(e) => handleInputChange("documentType", e.target.value)}
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.documentType ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select document type</option>
                <option value="deed">Deed</option>
                <option value="title">Title</option>
                <option value="lease">Lease</option>
                <option value="mortgage">Mortgage</option>
                <option value="tax_document">Tax Document</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </select>
              {errors.documentType && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.documentType}
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Property Address | Parcel Number */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Property Address *"
                placeholder="Enter property address"
                value={formData.propertyAddress}
                onChange={(e) =>
                  handleInputChange("propertyAddress", e.target.value)
                }
                error={errors.propertyAddress}
              />
            </div>
            <div>
              <InputWithLabel
                label="Parcel Number (APN)"
                placeholder="Enter assessor's parcel number"
                value={formData.parcelNumber}
                onChange={(e) =>
                  handleInputChange("parcelNumber", e.target.value)
                }
              />
            </div>
          </div>

          {/* Row 3: Purchase Date | Current Value */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Purchase Date *"
                type="date"
                value={formData.purchaseDate}
                onChange={(e) => handleInputChange("purchaseDate", e.target.value)}
                error={errors.purchaseDate}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Value ($) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
                <input
                  type="number"
                  placeholder="Enter amount in USD"
                  value={formData.currentValue}
                  onChange={(e) => handleInputChange("currentValue", e.target.value)}
                  className={`w-full pl-8 pr-4 py-3 bg-blue-50/40 border ${
                    errors.currentValue ? "border-red-400" : "border-gray-200"
                  } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              {errors.currentValue && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.currentValue}
                </p>
              )}
            </div>
          </div>

          {/* Row 4: Purchase Price (with $) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purchase Price ($) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
                <input
                  type="number"
                  placeholder="Enter amount in USD"
                  value={formData.purchasePrice}
                  onChange={(e) =>
                    handleInputChange("purchasePrice", e.target.value)
                  }
                  className={`w-full pl-8 pr-4 py-3 bg-blue-50/40 border ${
                    errors.purchasePrice ? "border-red-400" : "border-gray-200"
                  } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              {errors.purchasePrice && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.purchasePrice}
                </p>
              )}
            </div>
          </div>

          {/* Row 4: Description (full width) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              placeholder="Add description..."
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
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

export default PropertyDocumentModal;
