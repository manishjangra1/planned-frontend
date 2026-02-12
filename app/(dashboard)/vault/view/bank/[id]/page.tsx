"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CreditCard, Building2, User, Calendar, MapPin, AlertCircle } from "lucide-react";
import vaultServiceInstance from "@/app/services/vaultService";
import { safeVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";
import { toast } from "sonner";

const BankDetailViewPage = () => {
  const params = useParams();
  const router = useRouter();
  const bankId = params.id as string;

  const [bankDetail, setBankDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBankDetail = async () => {
      if (!bankId) return;

      setLoading(true);
      setError(null);

      try {
        const response = await vaultServiceInstance.getBankDetailById(bankId);

        if (response?.status === 200 && response?.data?.success) {
          setBankDetail(response.data.data);
        } else {
          setError(response?.data?.message || "Failed to load bank details");
          toast.error(response?.data?.message || "Failed to load bank details");
        }
      } catch (err: any) {
        const errorMessage = err?.message || "An error occurred while loading bank details";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchBankDetail();
  }, [bankId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bank details...</p>
        </div>
      </div>
    );
  }

  if (error || !bankDetail) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Bank Details Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The bank details you're looking for don't exist or have been removed."}</p>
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
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Bank Details</h1>
                  <p className="text-sm text-gray-500 mt-1">{safeVaultField(bankDetail.bankName) || "Bank Account"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="space-y-6">
            {/* Bank Name */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <Building2 className="w-4 h-4" />
                <span>Bank Name</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">
                {safeVaultField(bankDetail.bankName)}
              </p>
            </div>

            {/* Account Holder Name */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <User className="w-4 h-4" />
                <span>Account Holder Name</span>
              </div>
              <p className="text-lg font-medium text-gray-900">
                {safeVaultField(bankDetail.accountHolderName)}
              </p>
            </div>

            {/* Account Number */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <CreditCard className="w-4 h-4" />
                <span>Account Number</span>
              </div>
              <p className="text-lg font-mono font-medium text-gray-900">
                {safeVaultField(bankDetail.accountNumber)}
              </p>
            </div>

            {/* Account Type */}
            <div>
              <div className="text-sm text-gray-500 mb-2">Account Type</div>
              <p className="text-lg font-medium text-gray-900 capitalize">
                {(() => {
                  const type = safeVaultField(bankDetail.accountType);
                  switch (type) {
                    case "money_market": return "Money Market";
                    case "cd": return "Certificate of Deposit";
                    case "checking": return "Checking";
                    case "savings": return "Savings";
                    default: return type;
                  }
                })()}
              </p>
            </div>

            {/* Routing Number */}
            {bankDetail.routingNumber && safeVaultField(bankDetail.routingNumber) && (
              <div>
                <div className="text-sm text-gray-500 mb-2">Routing Number</div>
                <p className="text-lg font-mono font-medium text-gray-900">
                  {safeVaultField(bankDetail.routingNumber)}
                </p>
              </div>
            )}

            {/* Branch Name */}
            {bankDetail.branchName && safeVaultField(bankDetail.branchName) && (
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span>Branch Name</span>
                </div>
                <p className="text-lg font-medium text-gray-900">
                  {safeVaultField(bankDetail.branchName)}
                </p>
              </div>
            )}

            {/* Branch Address */}
            {bankDetail.branchAddress && safeVaultField(bankDetail.branchAddress) && (
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span>Branch Address</span>
                </div>
                <p className="text-base text-gray-900">
                  {safeVaultField(bankDetail.branchAddress)}
                </p>
              </div>
            )}

            {/* Notes */}
            {bankDetail.notes && safeVaultField(bankDetail.notes) && (
              <div>
                <div className="text-sm text-gray-500 mb-2">Notes</div>
                <p className="text-base text-gray-900 whitespace-pre-wrap">
                  {safeVaultField(bankDetail.notes)}
                </p>
              </div>
            )}

            {/* Last Updated */}
            {(bankDetail.updatedAt || bankDetail.createdAt) && (
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>Last Updated</span>
                </div>
                <p className="text-base text-gray-900">
                  {formatVaultDate(bankDetail.updatedAt || bankDetail.createdAt)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankDetailViewPage;
