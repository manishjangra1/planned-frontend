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
    return (
      <div className="text-center py-8 sm:py-12">
        <EmptyIcon className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
        <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">{emptyTitle}</h3>
        <p className="text-sm sm:text-base text-gray-400 mb-4">{emptyDescription}</p>
        <Button onClick={onAdd} disabled={isLocked}>
          {addButtonText}
        </Button>
      </div>
    );
  }

  const renderBankContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {data.map((bank: any) => (
        <div key={bank._id} className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-4 sm:p-5 border border-blue-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-semibold text-gray-800 text-base sm:text-lg mb-1">{safeVaultField(bank.bankName) || "Bank Detail"}</h3>
              <p className="text-sm text-gray-600 capitalize">{safeVaultField(bank.accountType)}</p>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => router.push(`/vault/view/bank/${bank._id}`)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View details"
              >
                <Eye className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(bank)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(bank._id, getVaultField(bank.bankName, "Bank Detail"))}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-gray-600">Account Holder:</span>
              <span className="font-medium text-gray-800">{safeVaultField(bank.accountHolderName)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">Account:</span>
              <span className="font-mono text-gray-800">{safeVaultField(bank.accountNumber)}</span>
            </div>
            {bank.ifscCode && safeVaultField(bank.ifscCode) && (
              <div className="flex items-center gap-2">
                <span className="text-gray-600">IFSC Code:</span>
                <span className="font-mono text-gray-800">{safeVaultField(bank.ifscCode)}</span>
              </div>
            )}
            {bank.branchName && safeVaultField(bank.branchName) && (
              <div className="flex items-center gap-2">
                <span className="text-gray-600">Branch:</span>
                <span className="text-gray-800">{safeVaultField(bank.branchName)}</span>
              </div>
            )}
            <div className="text-xs text-gray-500 mt-3">
              Last updated: {formatVaultDate(bank.updatedAt || bank.createdAt)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPropertyContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {data.map((doc: any) => (
        <div key={doc._id} className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-xl p-4 sm:p-5 border border-green-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-1 capitalize">{safeVaultField(doc.propertyType) || "Property Document"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">{safeVaultField(doc.propertyAddress)}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FileText className="w-3 h-3" />
                <span>{safeVaultField(doc.fileName)}</span>
              </div>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => router.push(`/vault/view/property/${doc._id}`)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
              >
                <Eye className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(doc)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(doc._id, getVaultField(doc.propertyType, getVaultField(doc.fileName, "Property Document")))}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Uploaded: {formatVaultDate(doc.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderInsuranceContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {data.map((policy: any) => (
        <div key={policy._id} className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-xl p-4 sm:p-5 border border-purple-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 text-base sm:text-lg mb-1 capitalize">{safeVaultField(policy.policyType) || "Insurance Policy"}</h3>
              <p className="text-sm text-gray-600 mb-2">{safeVaultField(policy.insuranceCompany)}</p>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Policy #:</span>
                  <span className="font-mono text-gray-800">{safeVaultField(policy.policyNumber)}</span>
                </div>
                {policy.coverageAmount && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Coverage:</span>
                    <span className="font-semibold text-gray-800">${policy.coverageAmount.toLocaleString()}</span>
                  </div>
                )}
                {policy.endDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Expires: {formatVaultDate(policy.endDate)}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => router.push(`/vault/view/insurance/${policy._id}`)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View details"
              >
                <Eye className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(policy)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(policy._id, getVaultField(policy.policyType, getVaultField(policy.insuranceCompany, "Insurance Policy")))}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderHealthcareContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {data.map((directive: any) => (
        <div key={directive._id} className="bg-gradient-to-br from-red-50 to-red-100/50 rounded-xl p-4 sm:p-5 border border-red-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-1 capitalize">{safeVaultField(directive.directiveType)?.replace('_', ' ') || "Healthcare Directive"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-2">{safeVaultField(directive.title)}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <FileText className="w-3 h-3" />
                <span>{safeVaultField(directive.fileName)}</span>
              </div>
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => router.push(`/vault/view/healthcare/${directive._id}`)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
              >
                <Eye className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(directive)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(directive._id, getVaultField(directive.title, getVaultField(directive.directiveType, getVaultField(directive.fileName, "Healthcare Directive"))))}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Uploaded: {formatVaultDate(directive.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderLegalContent = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {data.map((item: any) => (
        <div key={item._id} className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-4 sm:p-5 border border-amber-200/50 hover:shadow-lg transition-all">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 bg-amber-200/50 text-amber-800 text-xs rounded-full capitalize">{safeVaultField(item.category)?.replace('_', ' ') || "Document"}</span>
              </div>
              <h3 className="font-semibold text-gray-800 text-base sm:text-lg mb-1">{safeVaultField(item.title) || "Legal/Financial Document"}</h3>
              {item.description && safeVaultField(item.description) && (
                <p className="text-sm text-gray-600 mb-2">{safeVaultField(item.description)}</p>
              )}
              {item.fileName && safeVaultField(item.fileName) && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <FileText className="w-3 h-3" />
                  <span>{safeVaultField(item.fileName)}</span>
                </div>
              )}
            </div>
            <div className="flex gap-1">
              <button 
                onClick={() => router.push(`/vault/view/legal/${item._id}`)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
              >
                <Eye className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onEdit(item)}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
              <button 
                onClick={() => onDelete(item._id, getVaultField(item.title, getVaultField(item.category, getVaultField(item.fileName, "Legal/Financial Document"))))}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500">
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
