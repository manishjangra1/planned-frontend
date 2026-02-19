"use client";

import { useRouter } from "next/navigation";
import { Edit, Trash2, Eye, FileText, Calendar, LucideIcon } from "lucide-react";
import SkeletonLoader from "@/app/components/vault/SkeletonLoader";
import { safeVaultField, getVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";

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
  /** When true, only the view (eye) button is shown; edit and delete are hidden. */
  viewOnly?: boolean;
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
  viewOnly = false,
}: SectionContentProps) {
  const router = useRouter();

  const getExpiryStatus = (endDate: any): { label: string; className: string } | null => {
    if (!endDate) return null;
    try {
      const expiry = new Date(endDate);
      if (isNaN(expiry.getTime())) return null;
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      if (expiry < now) {
        return { label: "Expired", className: "bg-red-100 text-red-700 border-red-200" };
      }
      if (expiry < thirtyDaysFromNow) {
        return { label: "Expiring Soon", className: "bg-amber-100 text-amber-700 border-amber-200" };
      }
      return null;
    } catch {
      return null;
    }
  };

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
      </div>
    );
  }

  const renderBankContent = () => (
    <div role="list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {data.map((bank: any) => (
        <div role="listitem" key={bank._id} className="bg-white rounded-xl p-3 sm:p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition">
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
                aria-label="View details"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              {!viewOnly && (
                <>
                  <button
                    onClick={() => onEdit(bank)}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Edit"
                    aria-label="Edit"
                  >
                    <Edit className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => onDelete(bank._id, getVaultField(bank.bankName, "Bank Detail"))}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </button>
                </>
              )}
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
            {bank.routingNumber && safeVaultField(bank.routingNumber) && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-gray-600 whitespace-nowrap text-xs">Routing Number:</span>
                <span className="font-mono text-gray-800 truncate">{safeVaultField(bank.routingNumber)}</span>
              </div>
            )}
            {bank.branchName && safeVaultField(bank.branchName) && (
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-gray-600 whitespace-nowrap text-xs">Branch:</span>
                <span className="text-gray-800 truncate">{safeVaultField(bank.branchName)}</span>
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-gray-200">
              Last updated: {formatVaultDate(bank.updatedAt || bank.createdAt)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderPropertyContent = () => (
    <div role="list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {data.map((doc: any) => (
        <div role="listitem" key={doc._id} className="bg-white rounded-xl p-3 sm:p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition">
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
                aria-label="View document"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              {!viewOnly && (
                <>
                  <button
                    onClick={() => onEdit(doc)}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Edit"
                    aria-label="Edit"
                  >
                    <Edit className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => onDelete(doc._id, getVaultField(doc.propertyType, getVaultField(doc.fileName, "Property Document")))}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-gray-200">
            Uploaded: {formatVaultDate(doc.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderInsuranceContent = () => (
    <div role="list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {data.map((policy: any) => (
        <div role="listitem" key={policy._id} className={`bg-white rounded-xl p-3 sm:p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition ${
          getExpiryStatus(policy.endDate)?.label === "Expired" ? "border-l-4 border-l-red-400" :
          getExpiryStatus(policy.endDate)?.label === "Expiring Soon" ? "border-l-4 border-l-amber-400" : ""
        }`}>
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
                  <>
                    {(() => {
                      const expiryStatus = getExpiryStatus(policy.endDate);
                      return expiryStatus ? (
                        <span className={`inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded border ${expiryStatus.className}`}>
                          {expiryStatus.label}
                        </span>
                      ) : null;
                    })()}
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-600 text-xs truncate">Expires: {formatVaultDate(policy.endDate)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button
                onClick={() => router.push(`/vault/view/insurance/${policy._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View details"
                aria-label="View details"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              {!viewOnly && (
                <>
                  <button
                    onClick={() => onEdit(policy)}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Edit"
                    aria-label="Edit"
                  >
                    <Edit className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => onDelete(policy._id, getVaultField(policy.policyType, getVaultField(policy.insuranceCompany, "Insurance Policy")))}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderHealthcareContent = () => (
    <div role="list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {data.map((directive: any) => (
        <div role="listitem" key={directive._id} className={`bg-white rounded-xl p-3 sm:p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition ${
          getExpiryStatus(directive.expirationDate)?.label === "Expired" ? "border-l-4 border-l-red-400" :
          getExpiryStatus(directive.expirationDate)?.label === "Expiring Soon" ? "border-l-4 border-l-amber-400" : ""
        }`}>
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-800 text-sm sm:text-base mb-0.5 capitalize truncate">{safeVaultField(directive.directiveType)?.replaceAll('_', ' ') || "Healthcare Directive"}</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-1.5 truncate">{safeVaultField(directive.title)}</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <FileText className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{safeVaultField(directive.fileName)}</span>
              </div>
              {directive.expirationDate && (
                <>
                  {(() => {
                    const expiryStatus = getExpiryStatus(directive.expirationDate);
                    return expiryStatus ? (
                      <span className={`inline-block mt-1 px-1.5 py-0.5 text-[10px] font-semibold rounded border ${expiryStatus.className}`}>
                        {expiryStatus.label}
                      </span>
                    ) : null;
                  })()}
                </>
              )}
            </div>
            <div className="flex gap-0.5 ml-2 flex-shrink-0">
              <button
                onClick={() => router.push(`/vault/view/healthcare/${directive._id}`)}
                className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLocked}
                title="View document"
                aria-label="View document"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              {!viewOnly && (
                <>
                  <button
                    onClick={() => onEdit(directive)}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Edit"
                    aria-label="Edit"
                  >
                    <Edit className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => onDelete(directive._id, getVaultField(directive.title, getVaultField(directive.directiveType, getVaultField(directive.fileName, "Healthcare Directive"))))}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-gray-200">
            Uploaded: {formatVaultDate(directive.createdAt)}
          </div>
        </div>
      ))}
    </div>
  );

  const renderLegalContent = () => (
    <div role="list" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
      {data.map((item: any) => (
        <div role="listitem" key={item._id} className={`bg-white rounded-xl p-3 sm:p-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-gray-300 transition ${
          getExpiryStatus(item.expirationDate)?.label === "Expired" ? "border-l-4 border-l-red-400" :
          getExpiryStatus(item.expirationDate)?.label === "Expiring Soon" ? "border-l-4 border-l-amber-400" : ""
        }`}>
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="px-2 py-0.5 bg-amber-200/50 text-amber-800 text-xs rounded-full capitalize truncate">{safeVaultField(item.category)?.replaceAll('_', ' ') || "Document"}</span>
                {(() => {
                  const expiryStatus = getExpiryStatus(item.expirationDate);
                  return expiryStatus ? (
                    <span className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border ${expiryStatus.className}`}>
                      {expiryStatus.label}
                    </span>
                  ) : null;
                })()}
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
                aria-label="View document"
              >
                <Eye className="w-3.5 h-3.5 text-gray-600" />
              </button>
              {!viewOnly && (
                <>
                  <button
                    onClick={() => onEdit(item)}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Edit"
                    aria-label="Edit"
                  >
                    <Edit className="w-3.5 h-3.5 text-gray-600" />
                  </button>
                  <button
                    onClick={() => onDelete(item._id, getVaultField(item.title, getVaultField(item.category, getVaultField(item.fileName, "Legal/Financial Document"))))}
                    className="p-1.5 hover:bg-white/50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isLocked}
                    title="Delete"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-gray-200">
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
