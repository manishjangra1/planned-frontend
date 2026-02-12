import React from "react";
import { createPortal } from "react-dom";
import { LogOut, X, AlertCircle } from "lucide-react";

interface LogoutDialogProps {
  isOpen: boolean;
  isLoggingOut: boolean;
  userInfo: UserInfo | null;
  onClose: () => void;
  onConfirm: () => void;
}

const LogoutDialog: React.FC<LogoutDialogProps> = ({
  isOpen,
  isLoggingOut,
  userInfo,
  onClose,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[999] flex items-center justify-center p-4"
      role="dialog"
      aria-labelledby="logout-dialog-title"
    >
      <div className="bg-white md:rounded-2xl rounded-[12px] shadow-2xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <LogOut className="w-5 h-5 text-red-600" aria-hidden="true" />
              </div>
              <h3
                id="logout-dialog-title"
                className="text-xl font-bold text-gray-800"
              >
                Confirm Logout
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="Close logout dialog"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8 text-red-600" aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">
                Are you sure you want to logout?
              </h4>
            </div>
            {userInfo?.name && (
              <p className="text-sm text-gray-700">
                Logged in as:{" "}
                <span className="font-medium text-gray-900">
                  {userInfo.name}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            aria-label="Cancel logout"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoggingOut}
            className={`flex-1 px-4 py-3 bg-gradient-to-t from-red-500 to-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2`}
            aria-label={isLoggingOut ? "Logging out" : "Confirm logout"}
          >
            {isLoggingOut ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Logging out...</span>
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4" />
                <span>Yes, Logout</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default LogoutDialog;