"use client";
import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { z } from "zod";

import AppServices from "@/app/services/AppServices";
import { toast } from "sonner";
import InputWithLabel from "@/app/components/ui/InputWithLabel";
import Button from "@/app/components/ui/Button";

// Validation schema — matches update-password requirements
const passwordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "Password must be at least 6 characters long")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z
      .string()
      .min(6, "Password must be at least 6 characters"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ResetPasswordPage = () => {
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({
    newPassword: "",
    confirmPassword: "",
    api: "",
  });
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const submitInFlight = useRef(false);

  useEffect(() => {
    if (!token) {
      toast.error("Reset token is missing");
      router.push("/forgot-password");
    }
  }, [token, router]);

  const validateForm = () => {
    let isValid = true;
    const newErrors = { newPassword: "", confirmPassword: "", api: "" };

    try {
      passwordSchema.parse(formData);
    } catch (error: any) {
      const fieldErrors = error.format();
      if (fieldErrors.newPassword?._errors) {
        newErrors.newPassword = fieldErrors.newPassword._errors[0];
        isValid = false;
      }
      if (fieldErrors.confirmPassword?._errors) {
        newErrors.confirmPassword = fieldErrors.confirmPassword._errors[0];
        isValid = false;
      }
    }

    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !token) {
      return;
    }
    if (submitInFlight.current) {
      return;
    }

    submitInFlight.current = true;
    setSubmitting(true);
    setErrors((prev) => ({ ...prev, api: "" }));

    try {
      const payload = {
        token: token,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      };
      const response = await AppServices.ResetPasswordField(payload);

      if (response?.status === 200) {
        toast.success("Password reset successfully");
        localStorage.removeItem("reset-email");
        router.push("/login");
        return;
      }

      const msg =
        response?.data?.message || "Failed to reset password";
      const isRateLimit = response?.status === 429;
      const displayMsg = isRateLimit
        ? "Too many attempts. Please try again in 15 minutes."
        : msg;

      setErrors((prev) => ({ ...prev, api: displayMsg }));
      toast.error(displayMsg);
    } catch (error: any) {
      const response = error?.response;
      const msg =
        response?.data?.message ||
        error?.message ||
        "Something went wrong";
      const isRateLimit = response?.status === 429;
      const displayMsg = isRateLimit
        ? "Too many attempts. Please try again in 15 minutes."
        : msg;

      setErrors((prev) => ({ ...prev, api: displayMsg }));
      toast.error(displayMsg);
    } finally {
      submitInFlight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen p-4">
      <div className="w-full max-w-md bg-white shadow-md p-6 rounded-[15px]">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-semibold font-conthrax mb-2">
            Reset your password
          </h1>
          <p className="text-gray-600">
            Enter a new password below to change your password
          </p>
        </div>

        {errors.api && (
          <div className="p-3 mb-4 bg-red-50 text-red-500 rounded-md">
            {errors.api}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <InputWithLabel
              label="New Password"
              id="newPassword"
              type={"password"}
              placeholder="Enter your new password"
              className="!bg-[#e8f0fe] pr-10"
              value={formData.newPassword}
              onChange={(e) =>
                setFormData({ ...formData, newPassword: e.target.value })
              }
              error={errors.newPassword}
            />
          </div>

          <div className="relative">
            <InputWithLabel
              label="Confirm Password"
              id="confirmPassword"
              type={"password"}
              placeholder="Confirm your password"
              className="!bg-[#e8f0fe] pr-10"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
              error={errors.confirmPassword}
            />
          </div>

          {/* Password Requirements */}
          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
            <p className="font-semibold text-gray-700 mb-3 text-sm">
              Password Requirements
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${formData.newPassword.length >= 6 ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                At least 6 characters
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${/[A-Z]/.test(formData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                One uppercase letter
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${/[a-z]/.test(formData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                One lowercase letter
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <div className={`w-2 h-2 rounded-full ${/[0-9]/.test(formData.newPassword) ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                One number
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full mt-6"
            isLoading={submitting}
            disabled={submitting}
          >
            Reset Password
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
