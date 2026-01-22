"use client";

import { useRouter } from "next/navigation";
import { Edit, Trash2, Eye, FileText, Calendar } from "lucide-react";
import SkeletonLoader from "@/app/components/vault/SkeletonLoader";
import Button from "@/app/components/ui/Button";
import { safeVaultField, getVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";
import { CreditCard, Home, Shield, Heart, Scale, LucideIcon } from "lucide-react";

interface SectionContentProps {
  type: "bank" | "property" | "insurance" | "healthcare" | "legal";
  data: any[];
  loading: boolean;
  isLocked: boolean;
  onEdit: (item: any) => void;
  onDelete: (id: string, name?: string) => void;
  onAdd: () => void;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyDescription: string;
  addButtonText: string;
}

export default function SectionContent({
  type,
  data,
  loading,
  isLocked,
  onEdit,
  onDelete,
  onAdd,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyDescription,
  addButtonText,
}: SectionContentProps) {
  const router = useRouter();

  if (loading) {
    return <SkeletonLoader count={type === "property" || type === "healthcare" ? 3 : 2} variant="card" />;
  }

  if (data.length === 0) {
    // Get button color based on type
    const getButtonColor = () => {
      switch (type) {
        case "bank":
          return "bg-blue-500 hover:bg-blue-600";
        case "property":
          return "bg-green-500 hover:bg-green-600";
        case "insurance":
          return "bg-purple-500 hover:bg-purple-600";
        case "healthcare":
          return "bg-red-500 hover:bg-red-600";
        case "legal":
          return "bg-amber-500 hover:bg-amber-600";
        default:
          return "bg-blue-500 hover:bg-blue-600";
      }
    };

    return (
      <div className="relative text-center py-6">
        <div className="mb-4">
          <EmptyIcon className="w-16 h-16 sm:w-20 sm:h-20 text-gray-200 mx-auto opacity-40" strokeWidth={1} />
        </div>
        <h3 className="text-base font-bold text-gray-800 mb-1.5">{emptyTitle}</h3>
        <p className="text-sm text-gray-600 mb-4 max-w-md mx-auto">{emptyDescription}</p>
        <button
          onClick={onAdd}
          disabled={isLocked}
          className={`px-4 py-2 ${getButtonColor()} disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors`}
        >
          {addButtonText}
        </button>
        {/* Refresh icon on the right */}
        <button className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
          <svg className="w-3.5 h-3.5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    );
  }

  const renderBankContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {data.map((bank: any) => (
        <div key={bank._id} className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-3 sm:p-4 border border-blue-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5 truncate">{safeVaultField(bank.bankName) || "Bank Detail"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 capitalize">{safeVaultField(bank.accountType)}</p>
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button 
                onClick={() => router.push(`/vault/view/bank/${bank._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View details"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(bank)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(bank._id, getVaultField(bank.bankName, "Bank Detail"))}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </button>
            </div>
          </div>
          <div className="space-y-1 text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-gray-600 whitespace-nowrap text-xs">Account Holder:</span>
              <span className="font-medium text-gray-800 truncate">{safeVaultField(bank.accountHolderName)}</span>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-gray-600 whitespace-nowrap text-xs">Account:</span>
              <span className="font-mono text-gray-800 truncate">{safeVaultField(bank.accountNumber)}</span>
            </div>
            {bank.ifscCode && safeVaultField(bank.ifscCode) && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-gray-600 whitespace-nowrap text-xs">IFSC Code:</span>
                <span className="font-mono text-gray-800 truncate">{safeVaultField(bank.ifscCode)}</span>
              </div>
            )}
            {bank.branchName && safeVaultField(bank.branchName) && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-gray-600 whitespace-nowrap text-xs">Branch:</span>
                <span className="text-gray-800 truncate">{safeVaultField(bank.branchName)}</span>
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-blue-200/30">
              Last updated: {formatVaultDate(bank.updatedAt || bank.createdAt)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPropertyContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {data.map((doc: any) => (
        <div key={doc._id} className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl p-3 sm:p-4 border border-green-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5 capitalize truncate">{safeVaultField(doc.propertyType) || "Property Document"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-1.5 truncate">{safeVaultField(doc.propertyAddress)}</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <FileText className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{safeVaultField(doc.fileName)}</span>
              </div>
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button 
                onClick={() => router.push(`/vault/view/property/${doc._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(doc)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(doc._id, getVaultField(doc.propertyType, getVaultField(doc.fileName, "Property Document")))}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-green-200/30">
            Uploaded: {formatVaultDate(doc.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderInsuranceContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {data.map((policy: any) => (
        <div key={policy._id} className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-3 sm:p-4 border border-purple-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5 capitalize truncate">{safeVaultField(policy.policyType) || "Insurance Policy"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-1.5 truncate">{safeVaultField(policy.insuranceCompany)}</p>
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-gray-600 whitespace-nowrap text-xs">Policy #:</span>
                  <span className="font-mono text-gray-800 truncate">{safeVaultField(policy.policyNumber)}</span>
                </div>
                {policy.coverageAmount && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-gray-600 whitespace-nowrap text-xs">Coverage:</span>
                    <span className="font-semibold text-gray-800 truncate">${policy.coverageAmount.toLocaleString()}</span>
                  </div>
                )}
                {policy.endDate && (
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-600 text-xs truncate">Expires: {formatVaultDate(policy.endDate)}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button 
                onClick={() => router.push(`/vault/view/insurance/${policy._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View details"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(policy)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(policy._id, getVaultField(policy.policyType, getVaultField(policy.insuranceCompany, "Insurance Policy")))}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderHealthcareContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {data.map((directive: any) => (
        <div key={directive._id} className="bg-gradient-to-br from-red-50 to-red-100/50 rounded-xl p-3 sm:p-4 border border-red-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5 capitalize truncate">{safeVaultField(directive.directiveType)?.replace('_', ' ') || "Healthcare Directive"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-1.5 truncate">{safeVaultField(directive.title)}</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <FileText className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{safeVaultField(directive.fileName)}</span>
              </div>
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button 
                onClick={() => router.push(`/vault/view/healthcare/${directive._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(directive)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(directive._id, getVaultField(directive.title, getVaultField(directive.directiveType, getVaultField(directive.fileName, "Healthcare Directive"))))}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-red-200/30">
            Uploaded: {formatVaultDate(directive.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderLegalContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {data.map((item: any) => (
        <div key={item._id} className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-3 sm:p-4 border border-amber-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="px-2 py-0.5 bg-amber-200/50 text-amber-800 text-xs rounded-full capitalize truncate">{safeVaultField(item.category)?.replace('_', ' ') || "Document"}</span>
              </div>
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5 truncate">{safeVaultField(item.title) || "Legal/Financial Document"}</h3>
              {item.description && safeVaultField(item.description) && (
                <p className="text-xs sm:text-sm text-gray-600 mb-1.5 truncate">{safeVaultField(item.description)}</p>
              )}
              {item.fileName && safeVaultField(item.fileName) && (
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <FileText className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{safeVaultField(item.fileName)}</span>
                </div>
              )}
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button 
                onClick={() => router.push(`/vault/view/legal/${item._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(item)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-3.5 h-3.5 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(item._id, getVaultField(item.title, getVaultField(item.category, getVaultField(item.fileName, "Legal/Financial Document"))))}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-amber-200/30">
            Added: {formatVaultDate(item.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  switch (type) {
    case "bank":
      return renderBankContent();
    case "property":
      return renderPropertyContent();
    case "insurance":
      return renderInsuranceContent();
    case "healthcare":
      return renderHealthcareContent();
    case "legal":
      return renderLegalContent();
    default:
      return null;
  }
}
