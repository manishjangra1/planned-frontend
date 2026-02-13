"use client";

import React, { useState, useEffect } from "react";
import { Dialog } from "@mui/material";
import { X, AlertCircle, Plus, Trash2 } from "lucide-react";
import Button from "@/app/components/ui/Button";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import { safeVaultFieldForEdit } from "@/app/utils/vaultDisplayHelper";

interface Beneficiary {
  name: string;
  relationship?: string;
  dateOfBirth?: string;
  contactNumber?: string;
  email?: string;
  address?: string;
}

interface InsurancePolicyModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<boolean>;
  editingItem?: any;
}

const InsurancePolicyModal: React.FC<InsurancePolicyModalProps> = ({
  open,
  onClose,
  onSubmit,
  editingItem,
}) => {
  const [formData, setFormData] = useState({
    policyType: "",
    insuranceCompany: "",
    policyNumber: "",
    groupNumber: "",
    memberId: "",
    policyHolderName: "",
    startDate: "",
    endDate: "",
    premiumAmount: "",
    premiumFrequency: "",
    coverageAmount: "",
    agentName: "",
    agentContact: "",
    notes: "",
  });

  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        policyType: safeVaultFieldForEdit(editingItem.policyType) || "",
        insuranceCompany: safeVaultFieldForEdit(editingItem.insuranceCompany) || "",
        policyNumber: safeVaultFieldForEdit(editingItem.policyNumber) || "",
        groupNumber: safeVaultFieldForEdit(editingItem.groupNumber) || "",
        memberId: safeVaultFieldForEdit(editingItem.memberId) || "",
        policyHolderName: safeVaultFieldForEdit(editingItem.policyHolderName) || "",
        startDate: editingItem.startDate ? editingItem.startDate.split("T")[0] : "",
        endDate: editingItem.endDate ? editingItem.endDate.split("T")[0] : "",
        premiumAmount: editingItem.premiumAmount?.toString() || "",
        premiumFrequency: safeVaultFieldForEdit(editingItem.premiumFrequency) || "",
        coverageAmount: editingItem.coverageAmount?.toString() || "",
        agentName: safeVaultFieldForEdit(editingItem.agentName) || "",
        agentContact: safeVaultFieldForEdit(editingItem.agentContact) || "",
        notes: safeVaultFieldForEdit(editingItem.notes) || "",
      });
      setBeneficiaries(editingItem.beneficiaries || []);
    } else {
      setFormData({
        policyType: "",
        insuranceCompany: "",
        policyNumber: "",
        groupNumber: "",
        memberId: "",
        policyHolderName: "",
        startDate: "",
        endDate: "",
        premiumAmount: "",
        premiumFrequency: "",
        coverageAmount: "",
        agentName: "",
        agentContact: "",
        notes: "",
      });
      setBeneficiaries([]);
    }
    setErrors({});
  }, [editingItem, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.policyType.trim()) {
      newErrors.policyType = "Policy type is required";
    }
    if (!formData.insuranceCompany.trim()) {
      newErrors.insuranceCompany = "Insurance company is required";
    }
    if (!formData.policyNumber.trim()) {
      newErrors.policyNumber = "Policy number is required";
    }
    if (!formData.policyHolderName.trim()) {
      newErrors.policyHolderName = "Policy holder name is required";
    }
    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }
    if (!formData.endDate) {
      newErrors.endDate = "End date is required";
    } else if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      newErrors.endDate = "End date must be on or after start date";
    }
    if (!formData.premiumAmount) {
      newErrors.premiumAmount = "Premium amount is required";
    }
    if (!formData.premiumFrequency) {
      newErrors.premiumFrequency = "Premium frequency is required";
    }
    if (!formData.coverageAmount) {
      newErrors.coverageAmount = "Coverage amount is required";
    }
    if (!formData.agentName.trim()) {
      newErrors.agentName = "Agent name is required";
    }
    if (!formData.agentContact.trim()) {
      newErrors.agentContact = "Agent contact is required";
    } else if (formData.agentContact.trim().length < 5) {
      newErrors.agentContact = "Agent contact must be at least 5 characters";
    }
    if (!formData.notes.trim()) {
      newErrors.notes = "Notes is required";
    } else if (formData.notes.trim().length < 2) {
      newErrors.notes = "Notes must be at least 2 characters";
    }

    if (!beneficiaries || beneficiaries.length < 1) {
      newErrors.beneficiaries = "At least one beneficiary is required";
    } else {
      beneficiaries.forEach((b, index) => {
        if (!b.name?.trim()) {
          newErrors[`beneficiaries.${index}.name`] = "Name is required";
        }
        if (!b.relationship?.trim()) {
          newErrors[`beneficiaries.${index}.relationship`] = "Relationship is required";
        }
        if (!b.dateOfBirth?.trim()) {
          newErrors[`beneficiaries.${index}.dateOfBirth`] = "Date of birth is required";
        }
        if (!b.contactNumber?.trim()) {
          newErrors[`beneficiaries.${index}.contactNumber`] = "Contact number is required";
        }
        if (!b.email?.trim()) {
          newErrors[`beneficiaries.${index}.email`] = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) {
          newErrors[`beneficiaries.${index}.email`] = "Email is invalid";
        }
        if (!b.address?.trim()) {
          newErrors[`beneficiaries.${index}.address`] = "Address is required";
        }
      });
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
      const payload = {
        ...formData,
        premiumAmount: parseFloat(formData.premiumAmount),
        coverageAmount: parseFloat(formData.coverageAmount),
        groupNumber: formData.groupNumber || undefined,
        memberId: formData.memberId || undefined,
        beneficiaries,
      };

      const success = await onSubmit(payload);
      if (success) {
        onClose();
      }
    } catch (error) {
      console.error("Error submitting insurance policy:", error);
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

  const addBeneficiary = () => {
    setBeneficiaries([
      ...beneficiaries,
      {
        name: "",
        relationship: "",
        dateOfBirth: "",
        contactNumber: "",
        email: "",
        address: "",
      },
    ]);
  };

  const removeBeneficiary = (index: number) => {
    setBeneficiaries(beneficiaries.filter((_, i) => i !== index));
  };

  const updateBeneficiary = (index: number, field: string, value: string) => {
    const updated = [...beneficiaries];
    updated[index] = { ...updated[index], [field]: value };
    setBeneficiaries(updated);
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
            {editingItem ? "Edit Insurance Policy" : "Add Insurance Policy"}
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
          {/* Row 1: Policy Type | Insurance Company */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="insurance-policy-type" className="block text-sm font-medium text-gray-700 mb-2">
                Policy Type *
              </label>
              <select
                id="insurance-policy-type"
                value={formData.policyType}
                onChange={(e) => handleInputChange("policyType", e.target.value)}
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.policyType ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select policy type</option>
                <option value="life">Life Insurance</option>
                <option value="health">Health Insurance</option>
                <option value="auto">Auto Insurance</option>
                <option value="home">Home Insurance</option>
                <option value="term">Term Life</option>
                <option value="whole_life">Whole Life</option>
                <option value="umbrella">Umbrella</option>
                <option value="renters">Renters</option>
                <option value="long_term_care">Long-Term Care</option>
                <option value="dental">Dental</option>
                <option value="vision">Vision</option>
                <option value="disability">Disability Insurance</option>
                <option value="other">Other</option>
              </select>
              {errors.policyType && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.policyType}
                </p>
              )}
            </div>
            <div>
              <InputWithLabel
                label="Insurance Company *"
                placeholder="Enter insurance company"
                value={formData.insuranceCompany}
                onChange={(e) =>
                  handleInputChange("insuranceCompany", e.target.value)
                }
                error={errors.insuranceCompany}
              />
            </div>
          </div>

          {/* Row 2: Policy Number | Policy Holder Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Policy Number *"
                placeholder="Enter policy number"
                value={formData.policyNumber}
                onChange={(e) =>
                  handleInputChange("policyNumber", e.target.value)
                }
                error={errors.policyNumber}
              />
            </div>
            <div>
              <InputWithLabel
                label="Policy Holder Name *"
                placeholder="Enter policy holder name"
                value={formData.policyHolderName}
                onChange={(e) =>
                  handleInputChange("policyHolderName", e.target.value)
                }
                error={errors.policyHolderName}
              />
            </div>
          </div>

          {/* Row 2b: Group Number | Member ID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Group Number"
                placeholder="Enter group number"
                value={formData.groupNumber}
                onChange={(e) =>
                  handleInputChange("groupNumber", e.target.value)
                }
              />
            </div>
            <div>
              <InputWithLabel
                label="Member ID"
                placeholder="Enter member ID"
                value={formData.memberId}
                onChange={(e) =>
                  handleInputChange("memberId", e.target.value)
                }
              />
            </div>
          </div>

          {/* Row 3: Start Date | End Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <InputWithLabel
                label="Start Date *"
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange("startDate", e.target.value)}
                error={errors.startDate}
              />
            </div>
            <div>
              <InputWithLabel
                label="End Date *"
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange("endDate", e.target.value)}
                error={errors.endDate}
              />
            </div>
          </div>

          {/* Row 4: Premium Amount | Premium Frequency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Premium Amount ($) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
                <input
                  type="number"
                  placeholder="Enter amount in USD"
                  value={formData.premiumAmount}
                  onChange={(e) =>
                    handleInputChange("premiumAmount", e.target.value)
                  }
                  className={`w-full pl-8 pr-4 py-3 bg-blue-50/40 border ${
                    errors.premiumAmount ? "border-red-400" : "border-gray-200"
                  } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              {errors.premiumAmount && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.premiumAmount}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="insurance-premium-frequency" className="block text-sm font-medium text-gray-700 mb-2">
                Premium Frequency *
              </label>
              <select
                id="insurance-premium-frequency"
                value={formData.premiumFrequency}
                onChange={(e) =>
                  handleInputChange("premiumFrequency", e.target.value)
                }
                className={`w-full px-4 py-3 bg-blue-50/40 border ${
                  errors.premiumFrequency ? "border-red-400" : "border-gray-200"
                } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select frequency</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="semi_annual">Semi-Annual</option>
                <option value="annual">Annual</option>
                <option value="one_time">One-Time</option>
              </select>
              {errors.premiumFrequency && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.premiumFrequency}
                </p>
              )}
            </div>
          </div>

          {/* Row 5: Coverage Amount | Agent Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Coverage Amount ($) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">$</span>
                <input
                  type="number"
                  placeholder="Enter amount in USD"
                  value={formData.coverageAmount}
                  onChange={(e) =>
                    handleInputChange("coverageAmount", e.target.value)
                  }
                  className={`w-full pl-8 pr-4 py-3 bg-blue-50/40 border ${
                    errors.coverageAmount ? "border-red-400" : "border-gray-200"
                  } rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              {errors.coverageAmount && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.coverageAmount}
                </p>
              )}
            </div>
            <div>
              <InputWithLabel
                label="Agent Name *"
                placeholder="Enter agent name"
                value={formData.agentName}
                onChange={(e) => handleInputChange("agentName", e.target.value)}
                error={errors.agentName}
              />
            </div>
          </div>

          {/* Row 6: Agent Contact (full width) */}
          <div>
            <InputWithLabel
              label="Agent Contact *"
              placeholder="Enter agent contact"
              value={formData.agentContact}
              onChange={(e) =>
                handleInputChange("agentContact", e.target.value)
              }
              error={errors.agentContact}
            />
          </div>

          {/* Beneficiaries Section */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">
                Beneficiaries *
              </h4>
              <Button
                size="small"
                variant="outline"
                onClick={addBeneficiary}
                className="flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Beneficiary
              </Button>
            </div>
            {errors.beneficiaries && (
              <p className="mb-3 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.beneficiaries}
              </p>
            )}

            {beneficiaries.map((beneficiary, index) => (
              <div
                key={index}
                className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <h5 className="font-medium text-gray-700">
                    Beneficiary {index + 1}
                  </h5>
                  <button
                    type="button"
                    onClick={() => removeBeneficiary(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <InputWithLabel
                      label="Name *"
                      placeholder="Enter name"
                      value={beneficiary.name}
                      onChange={(e) =>
                        updateBeneficiary(index, "name", e.target.value)
                      }
                      error={errors[`beneficiaries.${index}.name`]}
                    />
                  </div>
                  <div>
                    <InputWithLabel
                      label="Relationship *"
                      placeholder="e.g., Spouse, Child"
                      value={beneficiary.relationship || ""}
                      onChange={(e) =>
                        updateBeneficiary(
                          index,
                          "relationship",
                          e.target.value
                        )
                      }
                      error={errors[`beneficiaries.${index}.relationship`]}
                    />
                  </div>
                  <div>
                    <InputWithLabel
                      label="Date of Birth *"
                      type="date"
                      value={beneficiary.dateOfBirth || ""}
                      onChange={(e) =>
                        updateBeneficiary(
                          index,
                          "dateOfBirth",
                          e.target.value
                        )
                      }
                      error={errors[`beneficiaries.${index}.dateOfBirth`]}
                    />
                  </div>
                  <div>
                    <InputWithLabel
                      label="Contact Number *"
                      placeholder="Enter contact number"
                      value={beneficiary.contactNumber || ""}
                      onChange={(e) =>
                        updateBeneficiary(
                          index,
                          "contactNumber",
                          e.target.value
                        )
                      }
                      error={errors[`beneficiaries.${index}.contactNumber`]}
                    />
                  </div>
                  <div>
                    <InputWithLabel
                      label="Email *"
                      type="email"
                      placeholder="Enter email"
                      value={beneficiary.email || ""}
                      onChange={(e) =>
                        updateBeneficiary(index, "email", e.target.value)
                      }
                      error={errors[`beneficiaries.${index}.email`]}
                    />
                  </div>
                  <div>
                    <InputWithLabel
                      label="Address *"
                      placeholder="Enter address"
                      value={beneficiary.address || ""}
                      onChange={(e) =>
                        updateBeneficiary(index, "address", e.target.value)
                      }
                      error={errors[`beneficiaries.${index}.address`]}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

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
            {editingItem ? "Update" : "Add"} Policy
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default InsurancePolicyModal;
