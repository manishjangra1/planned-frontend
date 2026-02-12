"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CreditCard, Edit, Trash2, Eye, Lock, Unlock, ChevronUp, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/app/components/ui/Button";
import SkeletonLoader from "@/app/components/vault/SkeletonLoader";
import { safeVaultField, getVaultField, formatVaultDate } from "@/app/utils/vaultDisplayHelper";

interface BankDetailsSectionProps {
  data: any[];
  loading: boolean;
  isLocked: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onAdd: () => void;
  onEdit: (item: any) => void;
  onDelete: (id: string, name?: string) => void;
  onUnlock: () => void;
}

export default function BankDetailsSection({
  data,
  loading,
  isLocked,
  isExpanded,
  onToggleExpand,
  onAdd,
  onEdit,
  onDelete,
  onUnlock,
}: BankDetailsSectionProps) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl border border-white/20 relative"
    >
      {isLocked && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl z-10 flex flex-col items-center justify-center">
          <Lock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Section Locked</h3>
          <p className="text-sm sm:text-base text-gray-500 text-center px-4 mb-4">Unlock the vault to access this section</p>
          <button
            onClick={onUnlock}
            className="flex flex-row items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition-colors"
          >
            <Unlock className="w-5 h-5 text-white" />
            <span className="text-sm font-medium text-white">Unlock</span>
          </button>
        </div>
      )}
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg sm:rounded-xl">
            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">Bank Details</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="small"
            onClick={onToggleExpand}
            className="p-2"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
          <Button
            size="small"
            onClick={onAdd}
            disabled={isLocked}
          >
            Add Bank Details
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            {loading ? (
              <SkeletonLoader count={2} variant="card" />
            ) : data.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <CreditCard className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No bank details added</h3>
                <p className="text-sm sm:text-base text-gray-400 mb-4">Add your bank account information securely</p>
                <Button onClick={onAdd} disabled={isLocked}>
                  Add Bank Details
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {data.map((bank: any) => (
                  <div key={bank._id} className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-3 sm:p-4 border border-blue-200/50 hover:shadow-lg transition">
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
                      <div className="text-xs text-gray-500 mt-1.5 pt-1 border-t border-blue-200/30">
                        Last updated: {formatVaultDate(bank.updatedAt || bank.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
