"use client";

import React, { useState, forwardRef } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps {
  label?: string;
  type?: string;
  placeholder?: string;
  id?: string;
  name?: string;
  value?: string;
  required?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string | boolean;
  helperText?: string;
  className?: string;
  nextRef?: React.RefObject<HTMLInputElement> | null;
  readOnly?: boolean;
  autoComplete?: string;
}

const InputWithLabel = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      type = "text",
      placeholder = "",
      id,
      name,
      value,
      required = false,
      onChange,
      onBlur,
      error,
      helperText,
      className = "",
      nextRef,
      readOnly,
      autoComplete,
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Check if Enter is pressed and nextRef is valid
      if (e.key === "Enter" && nextRef && nextRef.current) {
        e.preventDefault(); // Prevent form submission or default action
        nextRef.current.focus(); // Move focus to the next input
      }
    };

    return (
      <div className=" justify-left mb-0 form-group flex flex-col">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor={id}>
            {label}
          </label>
        )}
        <div>
          <div className="relative w-full">
            <input
              className={`w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none truncate ${className} ${error ? "input-error border-red-400" : ""
                }`}
              id={id}
              name={name}
              placeholder={placeholder}
              type={type === "password" && showPassword ? "text" : type}
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              onKeyDown={handleKeyDown}
              ref={ref}
              required={required}
              suppressHydrationWarning
              readOnly={readOnly}
              autoComplete={autoComplete}
            />
            {type === "password" && (
              <button
                type="button"
                className="absolute cursor-pointer inset-y-0 right-4 flex items-center pl-3 bg-transparent border-none"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            )}
          </div>
          {(helperText || error) && (
            <div
              className={`mt-1 text-left ml-2 text-sm ${error ? "text-red-500" : "text-gray-500"
                }`}
            >
              {helperText || (typeof error === "string" ? error : "")}
            </div>
          )}
        </div>
      </div>
    );
  }
);

InputWithLabel.displayName = "InputWithLabel";

export default InputWithLabel;
