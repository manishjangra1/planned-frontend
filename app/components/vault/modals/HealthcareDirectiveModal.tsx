"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@mui/material";
import { X, AlertCircle } from "lucide-react";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import FileUpload from "../FileUpload";
import { safeVaultFieldForEdit, formatDateForInput } from "@/app/utils/vaultDisplayHelper";

interface HealthcareDirectiveModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (formData: FormData) => Promise<boolean>;
  editingItem?: any;
}

const HealthcareDirectiveModal: React.FC<HealthcareDirectiveModalProps> = ({
  open,
  onClose,
  onSubmit,
  editingItem,
}) => {
  const [formData, setFormData] = useState({
    directiveType: "",
    title: "",
    effectiveDate: "",
    expirationDate: "",
    healthcareAgentName: "",
    healthcareAgentRelationship: "",
    healthcareAgentContact: "",
    healthcareAgentEmail: "",
    description: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        directiveType: safeVaultFieldForEdit(editingItem.directiveType) || "",
        title: safeVaultFieldForEdit(editingItem.title) || "",
        effectiveDate: formatDateForInput(editingItem.effectiveDate),
        expirationDate: formatDateForInput(editingItem.expirationDate),
        healthcareAgentName: safeVaultFieldForEdit(editingItem.healthcareAgent?.name) || "",
        healthcareAgentRelationship: safeVaultFieldForEdit(editingItem.healthcareAgent?.relationship) || "",
        healthcareAgentContact: safeVaultFieldForEdit(editingItem.healthcareAgent?.contactNumber) || "",
        healthcareAgentEmail: safeVaultFieldForEdit(editingItem.healthcareAgent?.email) || "",
        description: safeVaultFieldForEdit(editingItem.description) || "",
      });
    } else {
      setFormData({
        directiveType: "",
        title: "",
        effectiveDate: "",
        expirationDate: "",
        healthcareAgentName: "",
        healthcareAgentRelationship: "",
        healthcareAgentContact: "",
        healthcareAgentEmail: "",
        description: "",
      });
      setFile(null);
    }
    setErrors({});
  }, [editingItem, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.directiveType.trim()) {
      newErrors.directiveType = "Directive type is required";
    }
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }
    if (!formData.effectiveDate) {
      newErrors.effectiveDate = "Effective date is required";
    }
    if (!formData.expirationDate) {
      newErrors.expirationDate = "Expiration date is required";
    } else if (formData.effectiveDate && formData.expirationDate && formData.expirationDate < formData.effectiveDate) {
      newErrors.expirationDate = "Expiration date must be on or after effective date";
    }
    if (!formData.healthcareAgentName.trim()) {
      newErrors.healthcareAgentName = "Healthcare agent name is required";
    }
    if (!formData.healthcareAgentRelationship.trim()) {
      newErrors.healthcareAgentRelationship = "Healthcare agent relationship is required";
    }
    if (!formData.healthcareAgentContact.trim()) {
      newErrors.healthcareAgentContact = "Healthcare agent contact number is required";
    }
    if (!formData.healthcareAgentEmail.trim()) {
      newErrors.healthcareAgentEmail = "Healthcare agent email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.healthcareAgentEmail.trim())) {
      newErrors.healthcareAgentEmail = "Healthcare agent email is invalid";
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

      formDataToSend.append("directiveType", formData.directiveType);
      formDataToSend.append("title", formData.title);
      formDataToSend.append("effectiveDate", formData.effectiveDate);
      formDataToSend.append("expirationDate", formData.expirationDate);

      const healthcareAgent = {
        name: formData.healthcareAgentName,
        relationship: formData.healthcareAgentRelationship,
        contactNumber: formData.healthcareAgentContact,
        email: formData.healthcareAgentEmail,
      };
      formDataToSend.append("healthcareAgent", JSON.stringify(healthcareAgent));
      formDataToSend.append("description", formData.description);

      const success = await onSubmit(formDataToSend);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Error submitting healthcare directive:", error);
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
              ? "Edit Healthcare Directive"
              : "Upload Healthcare Directive"}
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

          {/* Row 1: Directive Type | Title */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="healthcare-directive-type" className="block text-sm font-medium text-gray-700 mb-2">
                Directive Type *
              </label>
              <select
                id="healthcare-directive-type"
                value={formData.directiveType}
                onChange={(e) =>
                  handleInputChange("directiveType", e.target.value)
                }
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.directiveType ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select directive type</option>
                <option value="living_will">Living Will</option>
                <option value="healthcare_proxy">Healthcare Proxy</option>
                <option value="power_of_attorney">Power of Attorney</option>
                <option value="advance_directive">Advance Directive</option>
                <option value="dnr">DNR (Do Not Resuscitate)</option>
                <option value="hipaa_authorization">HIPAA Authorization</option>
                <option value="other">Other</option>
              </select>
              {errors.directiveType && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.directiveType}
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

          {/* Row 2: Effective Date | Expiration Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-lg font-semibold text-gray-800 mb-4">
              Healthcare Agent
            </h4>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <InputWithLabel
                    label="Name *"
                    placeholder="Enter agent name"
                    value={formData.healthcareAgentName}
                    onChange={(e) =>
                      handleInputChange("healthcareAgentName", e.target.value)
                    }
                    error={errors.healthcareAgentName}
                  />
                </div>
                <div>
                  <InputWithLabel
                    label="Relationship *"
                    placeholder="e.g., Spouse, Family Member"
                    value={formData.healthcareAgentRelationship}
                    onChange={(e) =>
                      handleInputChange(
                        "healthcareAgentRelationship",
                        e.target.value
                      )
                    }
                    error={errors.healthcareAgentRelationship}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <InputWithLabel
                    label="Contact Number *"
                    placeholder="Enter contact number"
                    value={formData.healthcareAgentContact}
                    onChange={(e) =>
                      handleInputChange(
                        "healthcareAgentContact",
                        e.target.value
                      )
                    }
                    error={errors.healthcareAgentContact}
                  />
                </div>
                <div>
                  <InputWithLabel
                    label="Email *"
                    type="email"
                    placeholder="Enter email"
                    value={formData.healthcareAgentEmail}
                    onChange={(e) =>
                      handleInputChange(
                        "healthcareAgentEmail",
                        e.target.value
                      )
                    }
                    error={errors.healthcareAgentEmail}
                  />
                </div>
              </div>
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
            {editingItem ? "Update" : "Upload"} Directive
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default HealthcareDirectiveModal;
