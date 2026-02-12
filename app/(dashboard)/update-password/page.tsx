'use client';
import Button from '@/app/components/ui/Button';
import InputWithLabel from '@/app/components/ui/InputWithLabel'
import appServiceInstance from '@/app/services/AppServices';
import React, { useRef, useState } from 'react'
import { toast } from 'sonner';
import { z } from 'zod';

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Password must be at least 6 characters"),
  newPassword: z.string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string().min(6, "Password must be at least 6 characters"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: "New password must be different from current password",
  path: ["newPassword"],
});

type UpdatePasswordData = z.infer<typeof updatePasswordSchema>;

const Page = () => {
  // updatePasswordStates
  const [updatePasswordData, setUpdatePasswordData] = useState<UpdatePasswordData>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [updatePasswordError, setUpdatePasswordError] = useState<Partial<UpdatePasswordData>>({});

  // Add these state variables and functions
  const [updatePasswordLoading, setUpdatePasswordLoading] = useState(false);
  const passwordFormRef = useRef<HTMLFormElement>(null);

  // Add this function to handle password input changes
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setUpdatePasswordData((prev) => ({
      ...prev,
      [id]: value,
    }));

    // Clear error when user types
    if (updatePasswordError[id as keyof UpdatePasswordData]) {
      setUpdatePasswordError((prev) => ({
        ...prev,
        [id]: undefined,
      }));
    }
  };

  // Add this function to handle password field blur events
  const handlePasswordBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { id, value } = e.target;

  try {
    if (id === 'currentPassword') {
      z.string().min(6, "Password must be at least 6 characters").parse(value);
    } else if (id === 'newPassword') {
      z.string()
        .min(6, "Password must be at least 6 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .parse(value);

      if (
        updatePasswordData.confirmPassword &&
        updatePasswordData.confirmPassword !== value
      ) {
        throw new z.ZodError([
          {
            code: "custom",
            message: "Passwords do not match",
            path: ["confirmPassword"],
          },
        ]);
      }

      if (
        updatePasswordData.currentPassword &&
        updatePasswordData.currentPassword === value
      ) {
        throw new z.ZodError([
          {
            code: "custom",
            message: "New password must be different from current password",
            path: ["newPassword"],
          },
        ]);
      }
    } else if (id === 'confirmPassword') {
      z.string().min(6, "Password must be at least 6 characters").parse(value);

      if (
        updatePasswordData.newPassword &&
        updatePasswordData.newPassword !== value
      ) {
        throw new z.ZodError([
          {
            code: "custom",
            message: "Passwords do not match",
            path: ["confirmPassword"],
          },
        ]);
      }
    }

    setUpdatePasswordError((prev) => ({ ...prev, [id]: undefined }));
  } catch (error) {
    if (error instanceof z.ZodError) {
      setUpdatePasswordError((prev) => ({
        ...prev,
        [id]: error.errors[0].message,
      }));
    }
  }
};


  // Add this function to handle password update submission
  const handleUpdatePassword = async () => {
    try {
      setUpdatePasswordLoading(true);

      // Validate all fields
      updatePasswordSchema.parse(updatePasswordData);

      // Submit to server
      const response = await appServiceInstance.updatePassword({
        currentPassword: updatePasswordData.currentPassword,
        newPassword: updatePasswordData.newPassword,
        confirmNewPassword: updatePasswordData.confirmPassword
      });

      if (response.status === 200) {
        toast.success("Password updated successfully");

        // Reset form
        setUpdatePasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setUpdatePasswordError({});
      } else {
        toast.error(response.data?.message || "Failed to update password");
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          const path = err.path[0];
          if (path) {
            newErrors[path] = err.message;
          }
        });
        setUpdatePasswordError(newErrors);
      } else {
        toast.error("An unexpected error occurred");
        console.error(error);
      }
    } finally {
      setUpdatePasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Clean Professional Header */}
      <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-200 max-w-3xl mx-auto">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">
            Change Password
          </h1>
          <p className="text-sm text-gray-600">
            Keep your account secure by updating your password regularly
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-sm p-8 w-[90%] max-w-2xl border border-gray-200">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Update Your Password</h2>
            <p className="text-sm text-gray-600">
              Enter your current password and create a new secure password
            </p>
          </div>

          {/* <X className="absolute top-3 right-3 cursor-pointer bg-gray-200 hover:bg-red-200 rounded-full p-1"
            size={30}
            onClick={() => setShowPopup(false)} /> */}

          <form ref={passwordFormRef} className="space-y-6" onSubmit={(e) => { e.preventDefault(); handleUpdatePassword(); }}>
            <div className="relative group">
              <InputWithLabel
                id="currentPassword"
                label="Current Password"
                type={"password"}
                placeholder="Enter your current password"
                value={updatePasswordData.currentPassword}
                onChange={handlePasswordChange}
                onBlur={handlePasswordBlur}
                error={updatePasswordError.currentPassword}
                className="focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300"
              />
            </div>

            <div className="relative group">
              <InputWithLabel
                id="newPassword"
                label="New Password"
                type={"password"}
                placeholder="Create a strong new password"
                value={updatePasswordData.newPassword}
                onChange={handlePasswordChange}
                onBlur={handlePasswordBlur}
                error={updatePasswordError.newPassword}
                className="focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300"
              />
            </div>

            <div className="relative group">
              <InputWithLabel
                id="confirmPassword"
                label="Confirm New Password"
                type={"password"}
                placeholder="Re-enter your new password"
                value={updatePasswordData.confirmPassword}
                onChange={handlePasswordChange}
                onBlur={handlePasswordBlur}
                error={updatePasswordError.confirmPassword}
                className="focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300"
              />
            </div>
          </form>

          <div className="flex justify-center gap-4 mt-8">
            <button
              type="button"
              onClick={() => {
                setUpdatePasswordData({
                  currentPassword: '',
                  newPassword: '',
                  confirmPassword: '',
                });
                setUpdatePasswordError({});
              }}
              className="px-6 py-3 border-2 border-gray-300 text-gray-600 rounded-full font-semibold hover:bg-gray-50 hover:scale-105 transition duration-300"
            >
              Reset Form
            </button>
            <button
              type="button"
              onClick={handleUpdatePassword}
              disabled={updatePasswordLoading}
              className="px-8 py-3 bg-[#425586] text-white rounded-full font-semibold shadow-lg hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] hover:scale-105 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {updatePasswordLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Updating...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Update Password
                </>
              )}
            </button>
          </div>

          {/* Enhanced Password Requirements */}
          <div className="mt-8 p-4 bg-gradient-to-r from-[#425586]/5 to-[#4A90E2]/5 rounded-xl border border-[#425586]/20">
            <p className="font-semibold text-[#425586] mb-3 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Password Requirements
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${updatePasswordData.newPassword.length >= 6 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                At least 6 characters
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${/[A-Z]/.test(updatePasswordData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                One uppercase letter
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${/[a-z]/.test(updatePasswordData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                One lowercase letter
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${/[0-9]/.test(updatePasswordData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                One number
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Page