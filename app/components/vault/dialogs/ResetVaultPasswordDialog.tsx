"use client";

import { Dialog } from "@mui/material";
import { KeyRound, X, AlertCircle, Mail, Loader2 } from "lucide-react";
import InputWithLabel from "@/app/components/ui/InputWithLabel";

interface ResetVaultPasswordDialogProps {
  open: boolean;
  onClose: () => void;
  mode: "request" | "reset";
  // Request mode
  onSendResetLink: () => void;
  requestLoading: boolean;
  // Reset mode
  password: string;
  onPasswordChange: (value: string) => void;
  confirmPassword: string;
  onConfirmPasswordChange: (value: string) => void;
  onResetPassword: () => void;
  resetLoading: boolean;
  // Shared
  error: string;
}

const getPasswordStrength = (password: string): number => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  return strength;
};

export default function ResetVaultPasswordDialog({
  open,
  onClose,
  mode,
  onSendResetLink,
  requestLoading,
  password,
  onPasswordChange,
  confirmPassword,
  onConfirmPasswordChange,
  onResetPassword,
  resetLoading,
  error,
}: ResetVaultPasswordDialogProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "request") {
      onSendResetLink();
    } else {
      onResetPassword();
    }
  };

  const isLoading = mode === "request" ? requestLoading : resetLoading;

  return (
    <Dialog
      open={open}
      onClose={isLoading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      aria-label={mode === "request" ? "Reset vault password" : "Set new vault password"}
      aria-describedby="reset-vault-password-description"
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
              <KeyRound className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-800">
                {mode === "request" ? "Reset Vault Password" : "Set New Vault Password"}
              </h3>
              <p id="reset-vault-password-description" className="text-sm text-gray-600">
                {mode === "request"
                  ? "We'll send a reset link to your email"
                  : "Enter your new vault password"}
              </p>
            </div>
          </div>
          {!isLoading && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {mode === "request" ? (
              <>
                <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <Mail className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">How it works:</p>
                    <ol className="list-decimal list-inside space-y-1 text-blue-700">
                      <li>We&apos;ll send a reset link to your registered email</li>
                      <li>Click the link in the email to set a new vault password</li>
                      <li>The link expires in 1 hour</li>
                    </ol>
                  </div>
                </div>
                {error && (
                  <p
                    className="text-sm text-red-600 flex items-center gap-1"
                    role="alert"
                    aria-live="polite"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </p>
                )}
              </>
            ) : (
              <>
                <div>
                  <InputWithLabel
                    label="New Vault Password"
                    type="password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    autoComplete="new-password"
                  />
                  {password && (
                    <div className="mt-1.5">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              getPasswordStrength(password) >= level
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
                        {getPasswordStrength(password) <= 1 ? "Weak"
                          : getPasswordStrength(password) <= 2 ? "Fair"
                          : getPasswordStrength(password) <= 3 ? "Good"
                          : "Strong"}
                      </p>
                    </div>
                  )}
                </div>
                <div>
                  <InputWithLabel
                    label="Confirm New Password"
                    type="password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => onConfirmPasswordChange(e.target.value)}
                    autoComplete="new-password"
                  />
                </div>
                {error && (
                  <p
                    className="text-sm text-red-600 flex items-center gap-1"
                    role="alert"
                    aria-live="polite"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </p>
                )}
              </>
            )}

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium hover:from-blue-600 hover:to-blue-700 transition flex items-center gap-2 shadow-md disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                {mode === "request"
                  ? requestLoading ? "Sending..." : "Send Reset Link"
                  : resetLoading ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
