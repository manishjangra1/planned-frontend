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
  Heart,
  Sparkles,
  User
} from 'lucide-react';
import { useAppDispatch } from '@/app/store/hooks';
import { setRole, setUserInfo, setUserPlan } from '@/app/store/reducers/life.reducer';
import { setToken } from '@/app/utils/helpers';
import appServiceInstance from '@/app/services/AppServices';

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

// Security features to display
const securityFeatures = [
  { icon: <Shield className="w-4 h-4" />, text: "256-bit encryption" },
  { icon: <Lock className="w-4 h-4" />, text: "Secure authentication" },
  { icon: <Heart className="w-4 h-4" />, text: "Your data is safe" }
];

const LoginEnhanced = () => {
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

  useEffect(() => {
    setMounted(true);
    // Check for saved email if remember me was checked
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setLoginData(prev => ({ ...prev, email: savedEmail }));
      setRememberMe(true);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [id]: value,
    }));

    // Clear error for this field when user starts typing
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
          Promise.resolve()
            .then(() => setToken(userData))
            .then(() => {
              dispatch(setUserInfo(userData.user));
              dispatch(setRole(userData.user?.role));
              dispatch(setUserPlan(userData.user?.activePlan));
            })
            .then(() => {
              const redirectPath =
                userData.user?.role === 'legacy_creator'
                  ? '/dashboard'
                  : userData.user?.role === 'admin'
                    ? '/content-manage'
                    : userData.user?.role === 'trusted_contact'
                      ? '/legacy-creators'
                      : '/dashboard';

              return router.push(redirectPath);
            })
            .catch((err) => {
              console.error("Post-login redirect error:", err);
            });
        }, 1000);
      } else if (response?.status === 401) {
        setLoginError({
          api: "Invalid email or password. Please try again.",
        });
      } else {
        setLoginError({
          api: response?.data?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (error) {
      console.error("Login Error:", error);
      setLoginError({
        api: "Unable to connect to the server. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Success Message */}
        {successMessage && (
          <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-xl animate-fadeIn">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-green-700 font-medium">{successMessage}</span>
          </div>
        )}

        {/* Email Field */}
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
            Email Address
          </label>
          <div className={`relative group transition-all duration-300 ${
            focusedField === 'email' ? 'scale-[1.02]' : ''
          }`}>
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
              className={`block w-full pl-10 pr-3 py-3 border-2 rounded-xl transition-all duration-300 ${
                loginError.email
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                  : focusedField === 'email'
                    ? 'border-[#425586] ring-2 ring-[#425586]/20'
                    : 'border-gray-200 hover:border-gray-300 focus:border-[#425586]'
              } focus:outline-none focus:ring-2 focus:ring-[#425586]/20`}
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
          <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
            Password
          </label>
          <div className={`relative group transition-all duration-300 ${
            focusedField === 'password' ? 'scale-[1.02]' : ''
          }`}>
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
              className={`block w-full pl-10 pr-12 py-3 border-2 rounded-xl transition-all duration-300 ${
                loginError.password
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                  : focusedField === 'password'
                    ? 'border-[#425586] ring-2 ring-[#425586]/20'
                    : 'border-gray-200 hover:border-gray-300 focus:border-[#425586]'
              } focus:outline-none focus:ring-2 focus:ring-[#425586]/20`}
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
          <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-xl animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-700 text-sm">{loginError.api}</p>
              {loginError.api === 'Email not verified' && (
                <Link
                  href="/resend-verification"
                  className="text-sm text-red-600 underline hover:text-red-800 mt-1 inline-block"
                >
                  Resend Verification Email
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || !!successMessage}
          className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-semibold text-white transition-all duration-300 transform ${
            loading || successMessage
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-[#425586] to-[#7B68EE] hover:from-[#7B68EE] hover:to-[#425586] hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]'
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

        {/* Security Features */}
        <div className="flex items-center justify-center gap-6 pt-4 border-t border-gray-100">
          {securityFeatures.map((feature, index) => (
            <div key={index} className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="text-gray-400">{feature.icon}</span>
              <span>{feature.text}</span>
            </div>
          ))}
        </div>

        {/* Sign Up Link */}
        <div className="text-center pt-2">
          <span className="text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="font-semibold text-[#425586] hover:text-[#7B68EE] transition-colors duration-300"
            >
              Sign Up
            </Link>
          </span>
        </div>
      </form>

      {/* Decorative Elements */}
      <div className="absolute -top-10 -right-10 w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full blur-2xl opacity-50" />
      <div className="absolute -bottom-10 -left-10 w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full blur-2xl opacity-50" />
    </div>
  );
};

export default LoginEnhanced;