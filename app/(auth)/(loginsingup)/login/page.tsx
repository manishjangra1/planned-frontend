'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { z } from 'zod';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  CheckCircle,
  AlertCircle,
  Loader2,
  Shield,
  Heart
} from 'lucide-react';
import { useAppDispatch } from '@/app/store/hooks';
import { setRole, setUserInfo, setUserPlan } from '@/app/store/reducers/life.reducer';
import { setToken } from '@/app/utils/helpers';
import appServiceInstance from '@/app/services/AppServices';
import { cookies } from 'next/headers';

// Type for error state
type LoginErrors = {
  email?: string;
  password?: string;
  api?: string;
};

// Zod schema for validation
const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginData = z.infer<typeof LoginSchema>;

// Helper function to get user-friendly error messages
const getLoginErrorMessage = (response: any): string => {
  if (!response) {
    return "Unable to connect to the server. Please check your connection and try again.";
  }

  const status = response.status;
  const data = response.data;

  switch (status) {
    case 401:
      return "Invalid email or password. Please check your credentials and try again.";
    case 403:
      return "Your account is not authorized. Please contact support if you believe this is an error.";
    case 404:
      return "Account not found. Please check your email address or sign up for a new account.";
    case 429:
      return "Too many login attempts. Please wait a few minutes before trying again.";
    case 500:
      return "Server error. Please try again in a few moments.";
    case 503:
      return "Service temporarily unavailable. Please try again later.";
    default:
      // Check for specific error messages in the response
      if (data?.message) {
        // Handle specific backend error messages
        if (data.message.includes('email') && data.message.includes('not found')) {
          return "No account found with this email address. Please check your email or sign up for a new account.";
        }
        if (data.message.includes('password') || data.message.includes('incorrect')) {
          return "Incorrect password. Please try again or use 'Forgot Password' to reset it.";
        }
        if (data.message.includes('verified') || data.message.includes('verification')) {
          return "Please verify your email address before logging in. Check your inbox for a verification email.";
        }
        if (data.message.includes('blocked') || data.message.includes('suspended')) {
          return "Your account has been temporarily suspended. Please contact support for assistance.";
        }
        return data.message;
      }
      return "Something went wrong. Please try again.";
  }
};

// Security features to display
// const securityFeatures = [
//   { icon: <Shield className="w-4 h-4" />, text: "256-bit encryption" },
//   { icon: <Lock className="w-4 h-4" />, text: "Secure authentication" },
//   { icon: <Heart className="w-4 h-4" />, text: "Your data is safe" }
// ];



const Login = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState<LoginErrors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loginData, setLoginData] = useState<LoginData>({
    email: "",
    password: "",
  });

  // Animation states
  const [mounted, setMounted] = useState(false);

  // Check for pre-filled email from email click
  useEffect(() => {
    const prefillEmail = localStorage.getItem('prefillEmail');
    if (prefillEmail) {
      setLoginData(prev => ({ ...prev, email: prefillEmail }));
      // Clear the prefill email after using it
      localStorage.removeItem('prefillEmail');
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [id]: value,
    }));

    if (loginError[id as keyof LoginErrors]) {
      setLoginError((prev) => ({
        ...prev,
        [id]: undefined,
      }));
    }
  };

  const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFocusedField(null);
    
    try {
      (LoginSchema.shape as any)[id as keyof LoginData].parse(value);
      setLoginError((prev) => ({
        ...prev,
        [id]: undefined,
      }));
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        setLoginError((prev) => ({
          ...prev,
          [id]: error.errors[0].message,
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError({});

    try {
      LoginSchema.parse(loginData);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        const newErrors: LoginErrors = {};
        error.errors.forEach((err: any) => {
          const path = err.path[0] as keyof LoginErrors;
          newErrors[path] = err.message;
        });
        setLoginError(newErrors);
        setLoading(false);
        return;
      }
    }

    try {
      const response = await appServiceInstance.signIn(loginData);

      if (response?.status === 200) {
        const userData = response?.data?.data;
        
        // Save email if remember me is checked
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', loginData.email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }

        setSuccessMessage('Login successful! Redirecting...');
        
        // Add a small delay for the success message to be visible
        setTimeout(() => {
          try {
            // Set token and cookies first
            setToken(userData);
            
            // Update Redux state
            dispatch(setUserInfo(userData.user));
            dispatch(setRole(userData.user?.role));
            dispatch(setUserPlan(userData.user?.activePlan));
            
            // Force a small delay to ensure cookies are set
            setTimeout(() => {
              // Determine redirect path based on role
              let redirectPath = '/dashboard';
              if (userData.user?.role === 'admin' || userData.user?.role === 'super-admin') {
                redirectPath = '/content-manage';
              } else if (userData.user?.role === 'legacy_creator') {
                redirectPath = '/dashboard';
              } else if (userData.user?.role === 'trusted_contact') {
                redirectPath = '/legacy-creators';
              }
              
              // Use window.location for more reliable redirect in production
              if (process.env.NODE_ENV === 'production') {
                window.location.href = redirectPath;
              } else {
                router.push(redirectPath);
              }
            }, 500);
          } catch (err) {
            console.error("Post-login setup error:", err);
            setLoginError({
              api: "Login successful but redirect failed. Please refresh the page.",
            });
          }
        }, 1000);
      } else {
        // Handle different error scenarios with user-friendly messages
        const errorMessage = getLoginErrorMessage(response);
        setLoginError({
          api: errorMessage,
        });
      }
    } catch (error: any) {
      console.error("Login Error:", error);
      
      // Handle different types of errors with user-friendly messages
      let errorMessage = "Unable to connect to the server. Please check your connection and try again.";
      
      if (error?.response?.status === 401) {
        errorMessage = "Invalid email or password. Please check your credentials and try again.";
      } else if (error?.response?.status === 403) {
        errorMessage = "Your account is not authorized. Please contact support if you believe this is an error.";
      } else if (error?.response?.status === 429) {
        errorMessage = "Too many login attempts. Please wait a few minutes before trying again.";
      } else if (error?.response?.status === 500) {
        errorMessage = "Server error. Please try again in a few moments.";
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setLoginError({
        api: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    // Check for saved email if remember me was checked
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setLoginData(prev => ({ ...prev, email: savedEmail }));
      setRememberMe(true);
    }
  }, [])

  return (
    <div className={`relative transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Success Message */}
        {successMessage && (
          <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg animate-fadeIn">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="text-green-700 font-medium">{successMessage}</span>
          </div>
        )}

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
                  : loginError.email 
                    ? 'text-red-400' 
                    : 'text-gray-400'
              }`} />
            </div>
            <input
              id="email"
              type="email"
              value={loginData.email}
              onChange={handleInputChange}
              onFocus={() => setFocusedField('email')}
              onBlur={handleBlur}
              placeholder="you@example.com"
              className={`block w-full pl-10 pr-3 py-3 border rounded-lg transition-all duration-200 text-gray-900 placeholder-gray-400 ${
                loginError.email
                  ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                  : 'border-gray-300 hover:border-gray-400 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20'
              } focus:outline-none`}
            />
            {loginError.email && (
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500" />
              </div>
            )}
          </div>
          {loginError.email && (
            <p className="text-sm text-red-600 mt-1 animate-fadeIn">{loginError.email}</p>
          )}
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
                  : loginError.password
                    ? 'text-red-400'
                    : 'text-gray-400'
              }`} />
            </div>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={loginData.password}
              onChange={handleInputChange}
              onFocus={() => setFocusedField('password')}
              onBlur={handleBlur}
              placeholder="Enter your password"
              className={`block w-full pl-10 pr-12 py-3 border rounded-lg transition-all duration-200 text-gray-900 placeholder-gray-400 ${
                loginError.password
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
          {loginError.password && (
            <p className="text-sm text-red-600 mt-1 animate-fadeIn">{loginError.password}</p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center cursor-pointer group">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="sr-only"
            />
            <div className={`w-5 h-5 border-2 rounded transition-all duration-300 flex items-center justify-center ${
              rememberMe
                ? 'bg-[#425586] border-[#425586]'
                : 'bg-white border-gray-300 group-hover:border-gray-400'
            }`}>
              {rememberMe && (
                <CheckCircle className="w-3 h-3 text-white" />
              )}
            </div>
            <span className="ml-2 text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
              Remember me
            </span>
          </label>

          <Link
            href="/forgot-password"
            className="text-sm text-[#425586] hover:text-[#7B68EE] transition-colors duration-300 font-medium"
          >
            Forgot password?
          </Link>
        </div>

        {/* API Error Message */}
        {loginError.api && (
          <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-lg animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-red-700 text-sm font-medium">{loginError.api}</p>
              {(loginError.api.includes('verification') || loginError.api.includes('verify')) && (
                <Link
                  href="/resend-verification"
                  className="text-sm text-red-600 underline hover:text-red-800 mt-1 inline-block"
                >
                  Resend Verification Email
                </Link>
              )}
              {/* {loginError.api.includes('password') && (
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
          className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium text-white transition-all duration-200 transform ${
            loading || successMessage
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-[#425586] to-[#7B68EE] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : successMessage ? (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Success!</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>


        {/* Sign Up Link */}
        <div className="text-center pt-4">
          <span className="text-gray-600">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="font-semibold text-[#425586] hover:text-[#7B68EE] transition-colors duration-200"
            >
              Sign Up
            </Link>
          </span>
        </div>
      </form>

    </div>
  );
};

export default Login;
