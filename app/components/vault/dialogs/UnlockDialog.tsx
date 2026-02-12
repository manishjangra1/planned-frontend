"use client";

import { Dialog } from "@mui/material";
import { Lock, X, AlertCircle } from "lucide-react";
import InputWithLabel from "@/app/components/ui/InputWithLabel";

interface UnlockDialogProps {
  open: boolean;
  onClose: () => void;
  unlockCode: string;
  onUnlockCodeChange: (value: string) => void;
  unlockError: string;
  onUnlock: () => void;
  unlockingSection: string | null;
  onForgotPassword?: () => void;
}

export default function UnlockDialog({
  open,
  onClose,
  unlockCode,
  onUnlockCodeChange,
  unlockError,
  onUnlock,
  unlockingSection,
  onForgotPassword,
}: UnlockDialogProps) {
  const getSectionName = (section: string | null) => {
    if (!section) return "Vault";
    const names: Record<string, string> = {
      bank: "Bank Details",
      property: "Property Documents",
      insurance: "Insurance Policies",
      healthcare: "Healthcare Directives",
      legal: "Legal/Financial Information",
    };
    return names[section] || "Section";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUnlock();
  };

  const dialogLabel = unlockingSection
    ? `Unlock ${getSectionName(unlockingSection)}`
    : "Unlock Vault";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-label={dialogLabel}
      role="alertdialog"
      aria-describedby="unlock-dialog-description"
      PaperProps={{
        sx: {
          borderRadius: { xs: '0px', sm: '20px' },
        }
      }}
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-[#425586] to-[#4A90E2] rounded-lg">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                {dialogLabel}
              </h3>
              <p id="unlock-dialog-description" className="text-sm text-gray-600">
                {unlockingSection ? `Enter your password to unlock this section` : "Enter your unlock code to access all vault details"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <InputWithLabel
                label="Unlock Code"
                type="password"
                placeholder="Enter unlock code"
                value={unlockCode}
                onChange={(e) => onUnlockCodeChange(e.target.value)}
                autoComplete="off"
              />
              {unlockError && (
                <p
                  className="mt-2 text-sm text-red-600 flex items-center gap-1"
                  role="alert"
                  aria-live="polite"
                >
                  <AlertCircle className="w-4 h-4" />
                  {unlockError}
                </p>
              )}
              {onForgotPassword && (
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                >
                  Forgot your vault password?
                </button>
              )}
            </div>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium hover:from-blue-600 hover:to-blue-700 transition flex items-center gap-2 shadow-md"
              >
                <Lock className="w-4 h-4" />
                Unlock
              </button>
            </div>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
