'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
    Check, 
    Mail, 
    Lock, 
    Eye, 
    EyeOff, 
    User, 
    ArrowRight, 
    AlertCircle, 
    CheckCircle, 
    Loader2,
    Shield,
    Sparkles,
    UserPlus
} from 'lucide-react';
import Link from 'next/link';
import { z } from 'zod';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';

// Define individual field schemas for validation during blur events
const fieldSchemas = {
    fullName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email Address"),
    password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[a-z]/, "Password must contain at least one lowercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(6, "Password must be at least 6 characters")
};

// Complete schema for form submission validation
const SignupSchema = z.object({
    fullName: fieldSchemas.fullName,
    email: fieldSchemas.email,
    password: fieldSchemas.password,
    confirmPassword: fieldSchemas.confirmPassword
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

type SignupData = z.infer<typeof SignupSchema>;

// Helper function to get user-friendly error messages for signup
const getSignupErrorMessage = (response: any): string => {
  if (!response) {
    return "Unable to connect to the server. Please check your connection and try again.";
  }

  const status = response.status;
  const data = response.data;

  switch (status) {
    case 400:
      // Handle specific validation errors
      if (data?.message) {
        if (data.message.includes('email') && data.message.includes('already')) {
          return "An account with this email already exists. Please use a different email or try signing in.";
        }
        if (data.message.includes('email') && data.message.includes('invalid')) {
          return "Please enter a valid email address.";
        }
        if (data.message.includes('password') && data.message.includes('weak')) {
          return "Password is too weak. Please choose a stronger password with at least 6 characters, including uppercase, lowercase, and numbers.";
        }
        if (data.message.includes('name') || data.message.includes('fullName')) {
          return "Please enter a valid full name with at least 2 characters.";
        }
        return data.message;
      }
      return "Please check your information and try again.";
    case 409:
      return "An account with this email already exists. Please use a different email or try signing in.";
    case 422:
      return "Please check your information and try again.";
    case 429:
      return "Too many signup attempts. Please wait a few minutes before trying again.";
    case 500:
      return "Server error. Please try again in a few moments.";
    case 503:
      return "Service temporarily unavailable. Please try again later.";
    default:
      // Check for specific error messages in the response
      if (data?.message) {
        // Handle specific backend error messages
        if (data.message.includes('email') && data.message.includes('exists')) {
          return "An account with this email already exists. Please use a different email or try signing in.";
        }
        if (data.message.includes('email') && data.message.includes('taken')) {
          return "This email address is already registered. Please use a different email or try signing in.";
        }
        if (data.message.includes('password') && data.message.includes('weak')) {
          return "Password is too weak. Please choose a stronger password.";
        }
        if (data.message.includes('validation') || data.message.includes('invalid')) {
          return "Please check your information and try again.";
        }
        return data.message;
      }
      return "Something went wrong. Please try again.";
  }
};

// Define error interface
interface SignupErrors {
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    api?: string;
}


const Signup: React.FC = () => {

    const router = useRouter();
    const [checked, setChecked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [signupData, setSignupData] = useState<SignupData>({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [selectedRole, setSelectedRole] = useState<string>('legacy_creator');
    const [signupError, setSignupError] = useState<SignupErrors>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [mounted, setMounted] = useState(false);

    // handleInputChange
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setSignupData((prev) => ({
            ...prev,
            [id]: value
        }));

        // clears error when user types
        if (signupError[id as keyof SignupErrors]) {
            setSignupError((prev) => ({
                ...prev,
                [id]: undefined
            }));
        }
    }

    // handleBlur
    const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFocusedField(null);

        try {
            // Validate the field using its individual schema
            if (id in fieldSchemas) {
                fieldSchemas[id as keyof typeof fieldSchemas].parse(value);
            }

            // Additional check for confirmPassword
            if (id === 'confirmPassword' && value !== signupData.password) {
                throw new Error("Passwords do not match");
            }

            // Clear error if validation passes
            setSignupError((prev) => ({
                ...prev,
                [id]: undefined
            }));
        } catch (error: any) {
            let errorMessage = "Invalid input";

            if (error instanceof z.ZodError) {
                errorMessage = error.errors[0].message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            setSignupError((prev) => ({
                ...prev,
                [id]: errorMessage
            }));
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            SignupSchema.parse(signupData);
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                const newErrors: Record<string, string> = {};
                error.errors.forEach((err: any) => {
                    const path = err.path[0];
                    if (path) {
                        newErrors[path] = err.message;
                    }
                });
                setSignupError(newErrors as SignupErrors);
                setLoading(false);
                return;
            }
        }

        if (!checked) {
            setSignupError((prev) => ({
                ...prev,
                api: "Please agree to the terms and conditions"
            }));
            setLoading(false);
            return;
        }

        const payload = {
            name: signupData.fullName,
            email: signupData.email,
            password: signupData.password,
            confirmPassword: signupData.confirmPassword,
            role: selectedRole,
        }

        try {
            const response = await appServiceInstance.signUp(payload);
            if (response?.status === 201) {
                setSuccessMessage('Account created successfully! Redirecting to login...');
                toast.success('Please verify your email to get started!');
                setTimeout(() => {
                    router.push('/login');
                }, 2000);
            } else {
                // Handle different error scenarios with user-friendly messages
                const errorMessage = getSignupErrorMessage(response);
                setSignupError((prev) => ({
                    ...prev,
                    api: errorMessage
                }));
            }
        } catch (error: any) {
            console.error("Signup Error:", error);
            
            // Handle different types of errors with user-friendly messages
            let errorMessage = "Unable to create account. Please try again.";
            
            if (error?.response?.status === 400) {
                errorMessage = "Please check your information and try again.";
            } else if (error?.response?.status === 409) {
                errorMessage = "An account with this email already exists. Please use a different email or try signing in.";
            } else if (error?.response?.status === 422) {
                errorMessage = "Please check your information and try again.";
            } else if (error?.response?.status === 429) {
                errorMessage = "Too many signup attempts. Please wait a few minutes before trying again.";
            } else if (error?.response?.status === 500) {
                errorMessage = "Server error. Please try again in a few moments.";
            } else if (error?.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error?.message) {
                errorMessage = error.message;
            }
            
            setSignupError((prev) => ({
                ...prev,
                api: errorMessage
            }));
        } finally {
            setLoading(false);
        }

    };

    useEffect(() => {
        setMounted(true);
        
        // Check for pre-filled email and role from email click
        const prefillEmail = sessionStorage.getItem('prefillEmail') || localStorage.getItem('prefillEmail');
        const prefillRole = sessionStorage.getItem('prefillRole') || localStorage.getItem('prefillRole');

        if (prefillEmail) {
            setSignupData(prev => ({ ...prev, email: prefillEmail }));
            sessionStorage.removeItem('prefillEmail');
            localStorage.removeItem('prefillEmail');
        }

        if (prefillRole) {
            setSelectedRole(prefillRole);
            sessionStorage.removeItem('prefillRole');
            localStorage.removeItem('prefillRole');
        }
    }, []);

    // Password strength indicator
    const getPasswordStrength = (password: string) => {
        let strength = 0;
        if (password.length >= 6) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        return strength;
    };

    const passwordStrength = getPasswordStrength(signupData.password);

    return (
        <div className={`relative transition duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Success Message */}
                    {successMessage && (
                        <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg animate-fadeIn">
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                            <span className="text-green-700 font-medium">{successMessage}</span>
                        </div>
                    )}

                    {/* Name and Email Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Full Name Field */}
                        <div className="space-y-2">
                            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                                Full Name
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <User className={`h-5 w-5 transition-colors duration-300 ${
                                        focusedField === 'fullName'
                                            ? 'text-[#425586]'
                                            : signupError.fullName
                                                ? 'text-red-400'
                                                : 'text-gray-400'
                                    }`} />
                                </div>
                                <input
                                    id="fullName"
                                    type="text"
                                    value={signupData.fullName}
                                    onChange={handleInputChange}
                                    onFocus={() => setFocusedField('fullName')}
                                    onBlur={handleBlur}
                                    placeholder="John Doe"
                                    className={`block w-full pl-10 pr-3 py-3 border rounded-lg transition duration-200 text-gray-900 placeholder-gray-400 ${
                                        signupError.fullName
                                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                            : 'border-gray-300 hover:border-gray-400 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20'
                                    } focus:outline-none`}
                                />
                            </div>
                            {signupError.fullName && (
                                <p className="text-sm text-red-600 animate-fadeIn">{signupError.fullName}</p>
                            )}
                        </div>

                        {/* Email Field */}
                        <div className="space-y-2">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email Address
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Mail className={`h-5 w-5 transition-colors duration-300 ${
                                        focusedField === 'email'
                                            ? 'text-[#425586]'
                                            : signupError.email
                                                ? 'text-red-400'
                                                : 'text-gray-400'
                                    }`} />
                                </div>
                                <input
                                    id="email"
                                    type="email"
                                    value={signupData.email}
                                    onChange={handleInputChange}
                                    onFocus={() => setFocusedField('email')}
                                    onBlur={handleBlur}
                                    placeholder="you@example.com"
                                    className={`block w-full pl-10 pr-3 py-3 border rounded-lg transition duration-200 text-gray-900 placeholder-gray-400 ${
                                        signupError.email
                                            ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                            : 'border-gray-300 hover:border-gray-400 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20'
                                    } focus:outline-none`}
                                />
                            </div>
                            {signupError.email && (
                                <p className="text-sm text-red-600 animate-fadeIn">{signupError.email}</p>
                            )}
                        </div>
                    </div>

                    {/* Password Field */}
                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                            Password
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className={`h-5 w-5 transition-colors duration-300 ${
                                    focusedField === 'password'
                                        ? 'text-[#425586]'
                                        : signupError.password
                                            ? 'text-red-400'
                                            : 'text-gray-400'
                                }`} />
                            </div>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                value={signupData.password}
                                onChange={handleInputChange}
                                onFocus={() => setFocusedField('password')}
                                onBlur={handleBlur}
                                placeholder="Create a strong password"
                                className={`block w-full pl-10 pr-12 py-3 border rounded-lg transition duration-200 text-gray-900 placeholder-gray-400 ${
                                    signupError.password
                                        ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                        : 'border-gray-300 hover:border-gray-400 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20'
                                } focus:outline-none`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                ) : (
                                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                )}
                            </button>
                        </div>
                        {signupError.password && (
                            <p className="text-sm text-red-600 animate-fadeIn">{signupError.password}</p>
                        )}
                        
                        {/* Password Strength Indicator */}
                        {signupData.password && (
                            <div className="mt-1">
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((level) => (
                                        <div
                                            key={level}
                                            className={`h-0.5 flex-1 rounded-full transition duration-300 ${
                                                passwordStrength >= level
                                                    ? level <= 2
                                                        ? 'bg-red-400'
                                                        : level <= 3
                                                            ? 'bg-yellow-400'
                                                            : 'bg-green-400'
                                                    : 'bg-gray-200'
                                            }`}
                                        />
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    Strength: {passwordStrength <= 2 ? 'Weak' : passwordStrength <= 3 ? 'Fair' : 'Strong'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Confirm Password Field */}
                    <div className="space-y-2">
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                            Confirm Password
                        </label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className={`h-5 w-5 transition-colors duration-300 ${
                                    focusedField === 'confirmPassword'
                                        ? 'text-[#425586]'
                                        : signupError.confirmPassword
                                            ? 'text-red-400'
                                            : 'text-gray-400'
                                }`} />
                            </div>
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={signupData.confirmPassword}
                                onChange={handleInputChange}
                                onFocus={() => setFocusedField('confirmPassword')}
                                onBlur={handleBlur}
                                placeholder="Re-enter your password"
                                className={`block w-full pl-10 pr-12 py-3 border rounded-lg transition duration-200 text-gray-900 placeholder-gray-400 ${
                                    signupError.confirmPassword
                                        ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                                        : 'border-gray-300 hover:border-gray-400 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20'
                                } focus:outline-none`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            >
                                {showConfirmPassword ? (
                                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                ) : (
                                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
                                )}
                            </button>
                        </div>
                        {signupError.confirmPassword && (
                            <p className="text-sm text-red-600 animate-fadeIn">{signupError.confirmPassword}</p>
                        )}
                        {signupData.confirmPassword && signupData.password === signupData.confirmPassword && (
                            <p className="text-sm text-green-600 flex items-center gap-1 animate-fadeIn">
                                <CheckCircle className="w-4 h-4" />
                                Passwords match
                            </p>
                        )}
                    </div>

                    {/* Role Selection */}
                    <div className="hidden space-y-2">
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                            Account Type
                        </label>
                        <div className="relative">
                            <select
                                id="role"
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="block w-full px-3 py-3 border border-gray-300 rounded-lg transition duration-200 text-gray-900 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 focus:outline-none"
                            >
                                <option value="legacy_creator">Legacy Creator</option>
                                <option value="trusted_contact">Trusted Contact</option>
                            </select>
                        </div>
                        <p className="text-xs text-gray-500">
                            {selectedRole === 'legacy_creator' 
                                ? 'Create and manage your own memorial content' 
                                : 'Access and manage memorial content shared with you'
                            }
                        </p>
                    </div>

                    {/* Terms Checkbox */}
                    <label className="flex items-start cursor-pointer group">
                        <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                                setChecked(e.target.checked);
                                setSignupError((prev) => ({
                                    ...prev,
                                    api: undefined
                                }));
                            }}
                            className="sr-only"
                        />
                        <div className={`mt-0.5 w-5 h-5 border-2 rounded transition duration-300 flex items-center justify-center ${
                            checked
                                ? 'bg-[#425586] border-[#425586]'
                                : 'bg-white border-gray-300 group-hover:border-gray-400'
                        }`}>
                            {checked && (
                                <Check className="w-3 h-3 text-white" />
                            )}
                        </div>
                        <span className="ml-2 text-sm text-gray-700 leading-relaxed">
                            I agree to the{' '}
                            <Link
                                href="/terms"
                                className="text-[#425586] hover:text-[#7B68EE] underline transition-colors"
                            >
                                Terms of Service
                            </Link>
                            {' '}and{' '}
                            <Link
                                href="/privacy-policy"
                                className="text-[#425586] hover:text-[#7B68EE] underline transition-colors"
                            >
                                Privacy Policy
                            </Link>
                        </span>
                    </label>


                    {/* API Error Message */}
                    {signupError?.api && (
                        <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-lg animate-fadeIn">
                            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-red-700 text-sm font-medium">{signupError.api}</p>
                                {/* {(signupError.api.includes('already exists') || signupError.api.includes('already registered')) && (
                                    <Link
                                        href="/login"
                                        className="text-sm text-red-600 underline hover:text-red-800 mt-1 inline-block"
                                    >
                                        Sign In Instead
                                    </Link>
                                )} */}
                                {/* {signupError.api.includes('email') && !signupError.api.includes('already') && (
                                    <Link
                                        href="/forgot-password"
                                        className="text-sm text-red-600 underline hover:text-red-800 mt-1 inline-block ml-2"
                                    >
                                        Forgot Password?
                                    </Link>
                                )} */}
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading || !!successMessage}
                        className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-white transition duration-200 transform ${
                            loading || successMessage
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-[#425586] to-[#7B68EE] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
                        }`}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                <span>Creating Account...</span>
                            </>
                        ) : successMessage ? (
                            <>
                                <CheckCircle className="w-5 h-5" />
                                <span>Success!</span>
                            </>
                        ) : (
                            <>
                                <UserPlus className="w-5 h-5" />
                                <span>Sign Up & Get Started</span>
                            </>
                        )}
                    </button>


                    {/* Sign In Link */}
                    <div className="text-center pt-4">
                        <span className="text-gray-600">
                            Already have an account?{' '}
                            <Link
                                href="/login"
                                className="font-semibold text-[#425586] hover:text-[#7B68EE] transition-colors duration-200"
                            >
                                Sign In
                            </Link>
                        </span>
                    </div>
                </form>
        </div>
    );
};

export default Signup;
