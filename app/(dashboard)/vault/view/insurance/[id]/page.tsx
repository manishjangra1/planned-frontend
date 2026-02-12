"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Shield, Calendar, DollarSign, User, Phone, Mail, MapPin, Users, AlertCircle } from "lucide-react";
import vaultServiceInstance from "@/app/services/vaultService";
import { safeVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";
import { toast } from "sonner";

const InsurancePolicyViewPage = () => {
  const params = useParams();
  const router = useRouter();
  const policyId = params.id as string;

  const [policy, setPolicy] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPolicy = async () => {
      if (!policyId) return;

      setLoading(true);
      setError(null);

      try {
        const response = await vaultServiceInstance.getInsurancePolicyById(policyId);

        if (response?.status === 200 && response?.data?.success) {
          setPolicy(response.data.data);
        } else {
          setError(response?.data?.message || "Failed to load insurance policy");
          toast.error(response?.data?.message || "Failed to load insurance policy");
        }
      } catch (err: any) {
        const errorMessage = err?.message || "An error occurred while loading insurance policy";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchPolicy();
  }, [policyId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading insurance policy...</p>
        </div>
      </div>
    );
  }

  if (error || !policy) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Insurance Policy Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The insurance policy you're looking for doesn't exist or has been removed."}</p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#3a4a76] transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Insurance Policy</h1>
                  <p className="text-sm text-gray-500 mt-1 capitalize">
                    {safeVaultField(policy.policyType) || "Insurance Policy"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="space-y-6">
            {/* Policy Type */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <Shield className="w-4 h-4" />
                <span>Policy Type</span>
              </div>
              <p className="text-lg font-semibold text-gray-900 capitalize">
                {(() => {
                  const type = safeVaultField(policy.policyType);
                  switch (type) {
                    case "whole_life": return "Whole Life";
                    case "long_term_care": return "Long-Term Care";
                    default: return type?.replace(/_/g, " ");
                  }
                })()}
              </p>
            </div>

            {/* Insurance Company */}
            <div>
              <div className="text-sm text-gray-500 mb-2">Insurance Company</div>
              <p className="text-lg font-medium text-gray-900">
                {safeVaultField(policy.insuranceCompany)}
              </p>
            </div>

            {/* Policy Number */}
            <div>
              <div className="text-sm text-gray-500 mb-2">Policy Number</div>
              <p className="text-lg font-mono font-medium text-gray-900">
                {safeVaultField(policy.policyNumber)}
              </p>
            </div>

            {/* Group Number */}
            {policy.groupNumber && safeVaultField(policy.groupNumber) && (
              <div>
                <div className="text-sm text-gray-500 mb-2">Group Number</div>
                <p className="text-lg font-mono font-medium text-gray-900">
                  {safeVaultField(policy.groupNumber)}
                </p>
              </div>
            )}

            {/* Member ID */}
            {policy.memberId && safeVaultField(policy.memberId) && (
              <div>
                <div className="text-sm text-gray-500 mb-2">Member ID</div>
                <p className="text-lg font-mono font-medium text-gray-900">
                  {safeVaultField(policy.memberId)}
                </p>
              </div>
            )}

            {/* Policy Holder Name */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <User className="w-4 h-4" />
                <span>Policy Holder Name</span>
              </div>
              <p className="text-lg font-medium text-gray-900">
                {safeVaultField(policy.policyHolderName)}
              </p>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {policy.startDate && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Calendar className="w-4 h-4" />
                    <span>Start Date</span>
                  </div>
                  <p className="text-base font-medium text-gray-900">
                    {formatVaultDate(policy.startDate)}
                  </p>
                </div>
              )}
              {policy.endDate && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Calendar className="w-4 h-4" />
                    <span>End Date</span>
                  </div>
                  <p className="text-base font-medium text-gray-900">
                    {formatVaultDate(policy.endDate)}
                  </p>
                </div>
              )}
            </div>

            {/* Premium Information */}
            {(policy.premiumAmount || policy.premiumFrequency) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {policy.premiumAmount && (
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                      <DollarSign className="w-4 h-4" />
                      <span>Premium Amount</span>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">
                      ${policy.premiumAmount.toLocaleString()}
                    </p>
                  </div>
                )}
                {policy.premiumFrequency && (
                  <div>
                    <div className="text-sm text-gray-500 mb-2">Premium Frequency</div>
                    <p className="text-base font-medium text-gray-900 capitalize">
                      {safeVaultField(policy.premiumFrequency)}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Coverage Amount */}
            {policy.coverageAmount && (
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span>Coverage Amount</span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  ${policy.coverageAmount.toLocaleString()}
                </p>
              </div>
            )}

            {/* Agent Information */}
            {(policy.agentName || policy.agentContact) && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Agent Information</h3>
                <div className="space-y-4">
                  {policy.agentName && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Agent Name</div>
                      <p className="text-base font-medium text-gray-900">
                        {safeVaultField(policy.agentName)}
                      </p>
                    </div>
                  )}
                  {policy.agentContact && (
                    <div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                        <Phone className="w-4 h-4" />
                        <span>Contact</span>
                      </div>
                      <p className="text-base font-medium text-gray-900">
                        {safeVaultField(policy.agentContact)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Beneficiaries */}
            {policy.beneficiaries && Array.isArray(policy.beneficiaries) && policy.beneficiaries.length > 0 && (
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>Beneficiaries</span>
                </h3>
                <div className="space-y-4">
                  {policy.beneficiaries.map((beneficiary: any, index: number) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {beneficiary.name && (
                          <div>
                            <div className="text-xs text-gray-500 mb-1">Name</div>
                            <p className="text-sm font-medium text-gray-900">
                              {safeVaultField(beneficiary.name)}
                            </p>
                          </div>
                        )}
                        {beneficiary.relationship && (
                          <div>
                            <div className="text-xs text-gray-500 mb-1">Relationship</div>
                            <p className="text-sm font-medium text-gray-900 capitalize">
                              {safeVaultField(beneficiary.relationship)}
                            </p>
                          </div>
                        )}
                        {beneficiary.dateOfBirth && (
                          <div>
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <Calendar className="w-3 h-3" />
                              <span>Date of Birth</span>
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {formatVaultDate(beneficiary.dateOfBirth)}
                            </p>
                          </div>
                        )}
                        {beneficiary.contactNumber && (
                          <div>
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <Phone className="w-3 h-3" />
                              <span>Contact</span>
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {safeVaultField(beneficiary.contactNumber)}
                            </p>
                          </div>
                        )}
                        {beneficiary.email && (
                          <div>
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <Mail className="w-3 h-3" />
                              <span>Email</span>
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {safeVaultField(beneficiary.email)}
                            </p>
                          </div>
                        )}
                        {beneficiary.address && (
                          <div className="md:col-span-2">
                            <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                              <MapPin className="w-3 h-3" />
                              <span>Address</span>
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {safeVaultField(beneficiary.address)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {policy.notes && safeVaultField(policy.notes) && (
              <div className="border-t border-gray-200 pt-6">
                <div className="text-sm text-gray-500 mb-2">Notes</div>
                <p className="text-base text-gray-900 whitespace-pre-wrap">
                  {safeVaultField(policy.notes)}
                </p>
              </div>
            )}

            {/* Last Updated */}
            {(policy.updatedAt || policy.createdAt) && (
              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>Last Updated</span>
                </div>
                <p className="text-base text-gray-900">
                  {formatVaultDate(policy.updatedAt || policy.createdAt)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InsurancePolicyViewPage;
