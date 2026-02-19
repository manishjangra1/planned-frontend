"use client";

import { Dialog } from "@mui/material";
import { Lock, X, AlertCircle } from "lucide-react";
import InputWithLabel from "@/app/components/ui/InputWithLabel";

interface SetPasswordDialogProps {
  open: boolean;
  onClose: () => void;
  newPassword: string;
  onNewPasswordChange: (value: string) => void;
  confirmNewPassword: string;
  onConfirmNewPasswordChange: (value: string) => void;
  error: string;
  onSetPassword: () => void;
}

const getPasswordStrength = (password: string): number => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  return strength;
};

export default function SetPasswordDialog({
  open,
  onClose,
  newPassword,
  onNewPasswordChange,
  confirmNewPassword,
  onConfirmNewPasswordChange,
  error,
  onSetPassword,
}: SetPasswordDialogProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSetPassword();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      aria-label="Set vault password"
      aria-describedby="set-password-dialog-description"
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
              <h3 className="text-lg sm:text-xl font-bold text-gray-800">Set Vault Password</h3>
              <p id="set-password-dialog-description" className="text-sm text-gray-600">
                Create a password to lock vault section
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
                label="Create Password"
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => onNewPasswordChange(e.target.value)}
                autoComplete="new-password"
              />
              {newPassword && (
                <div className="mt-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          getPasswordStrength(newPassword) >= level
                            ? level <= 1 ? "bg-red-400"
                              : level <= 2 ? "bg-amber-400"
                              : level <= 3 ? "bg-blue-400"
                              : "bg-green-400"
                            : "bg-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {getPasswordStrength(newPassword) <= 1 ? "Weak"
                      : getPasswordStrength(newPassword) <= 2 ? "Fair"
                      : getPasswordStrength(newPassword) <= 3 ? "Good"
                      : "Strong"}
                  </p>
                </div>
              )}
            </div>
            <div>
              <InputWithLabel
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                value={confirmNewPassword}
                onChange={(e) => onConfirmNewPasswordChange(e.target.value)}
                autoComplete="new-password"
              />
              {error && (
                <p
                  className="mt-2 text-sm text-red-600 flex items-center gap-1"
                  role="alert"
                  aria-live="polite"
                >
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </p>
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
                Save & Lock
              </button>
            </div>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
