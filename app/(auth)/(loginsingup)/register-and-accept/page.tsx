'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { z } from 'zod';
import { Check } from 'lucide-react';
import Cookies from 'js-cookie';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import Button from '@/app/components/ui/Button';
import { useAppDispatch } from '@/app/store/hooks';
import { setRole, setUserInfo } from '@/app/store/reducers/life.reducer';
import appServiceInstance from '@/app/services/AppServices';
import { setToken } from '@/app/utils/helpers';

// Validation schemas
const fieldSchemas = {
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email Address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
};

const SignupSchema = z
  .object(fieldSchemas)
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupData = z.infer<typeof SignupSchema>;
interface SignupErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  api?: string;
}

const Signup: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const invitationToken = searchParams.get('invitationToken');
  const isRegistered = searchParams.get('isRegistered');
  const emailValue = searchParams.get('email');
  const role = searchParams.get('role') || 'legacy_creator'; // Default to legacy_creator as per backend changes

  const [signupData, setSignupData] = useState<SignupData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [signupError, setSignupError] = useState<SignupErrors>({});
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  // Clear cookies and reset store on mount
  useEffect(() => {
    Cookies.remove('token');
    Cookies.remove('expiryTime');
    Cookies.remove('role');
    dispatch(setUserInfo(null));
    dispatch(setRole(''));
  }, [dispatch]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setSignupData((prev) => ({ ...prev, [id]: value }));
    if (signupError[id as keyof SignupErrors]) {
      setSignupError((prev) => ({ ...prev, [id]: undefined }));
    }
  };

  const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;

    try {
      if (id in fieldSchemas) {
        fieldSchemas[id as keyof typeof fieldSchemas].parse(value);
      }
      if (id === 'confirmPassword' && value !== signupData.password) {
        throw new Error('Passwords do not match');
      }
      setSignupError((prev) => ({ ...prev, [id]: undefined }));
    } catch (error) {
      const errorMessage =
        error instanceof z.ZodError
          ? error.errors[0].message
          : error instanceof Error
            ? error.message
            : 'Invalid input';
      setSignupError((prev) => ({ ...prev, [id]: errorMessage }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invitationToken) return;

    setLoading(true);

    if (isRegistered === 'false') {
      try {
        SignupSchema.parse(signupData);
      } catch (error: any) {
        if (error instanceof z.ZodError) {
          const newErrors: Record<string, string> = {};
          error.errors.forEach((err: any) => {
            const path = err.path[0];
            if (path) newErrors[path] = err.message;
          });
          setSignupError(newErrors as SignupErrors);
          setLoading(false);
          return;
        }
      }
    }

    if (isRegistered === 'false' && !checked) {
      setSignupError((prev) => ({
        ...prev,
        api: 'Please agree to the terms and conditions',
      }));
      setLoading(false);
      return;
    }

    const payload: any = {
      email: signupData.email,
      password: signupData.password,
      invitationToken,
      isRegistered: isRegistered === 'false' ? false : true,
      role: role, // Include role parameter as per backend changes
    };

    if (isRegistered === 'false') {
      payload.confirmPassword = signupData.confirmPassword;
      payload.name = signupData.fullName;
    }

    try {
      const response = await appServiceInstance.RegisterTrustedContact(payload);
      if (response?.status === 201 || response?.status === 200) {
        setToken(response?.data?.data);
        dispatch(setUserInfo(response.data.data.user));
        dispatch(setRole(response?.data?.data?.user?.role || role));
        
        // Route based on role after successful registration
        if (role === 'legacy_creator') {
          router.push('/dashboard');
        } else {
          router.push('/legacy-creators'); // Default for trusted_contact
        }
      } else {
        setSignupError((prev) => ({
          ...prev,
          api: response.data?.message || 'Something went wrong',
        }));
      }
    } catch (err) {
      console.error('Registration error:', err);
      setSignupError((prev) => ({
        ...prev,
        api: 'Something went wrong',
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleCheckboxToggle = () => {
    setChecked((prev) => !prev);
    setSignupError((prev) => ({ ...prev, api: undefined }));
  };

  useEffect(() => {
    if (emailValue) {
      setSignupData((prev) => ({ ...prev, email: emailValue }));
    }
  }, [emailValue]);

  return (
    <div className="flex flex-col">
      {/* Role indicator */}
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Registering as:</strong> {role === 'legacy_creator' ? 'Legacy Creator' : 'Trusted Contact'}
        </p>
        {role === 'legacy_creator' && (
          <p className="text-xs text-blue-600 mt-1">
            You will be able to create and manage legacy profiles for your loved ones.
          </p>
        )}
        {role === 'trusted_contact' && (
          <p className="text-xs text-blue-600 mt-1">
            You will be able to access and manage legacy profiles you've been invited to.
          </p>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className={isRegistered === 'false' ? 'flex gap-2' : 'block'}>
          {isRegistered === 'false' && (
            <InputWithLabel
              id="fullName"
              type="text"
              placeholder="John Doe"
              label="Full Name"
              onChange={handleInputChange}
              onBlur={handleBlur}
              error={signupError.fullName}
            />
          )}
          <InputWithLabel
            id="email"
            type="email"
            placeholder="example@gmail.com"
            label="Email Address"
            onChange={handleInputChange}
            onBlur={handleBlur}
            value={emailValue || signupData.email}
            readOnly={!!emailValue}
            error={signupError.email}
          />
        </div>

        <InputWithLabel
          id="password"
          type="password"
          placeholder="**********"
          label="Password"
          onChange={handleInputChange}
          onBlur={handleBlur}
          error={signupError.password}
        />

        {isRegistered === 'false' && (
          <InputWithLabel
            id="confirmPassword"
            type="password"
            placeholder="********"
            label="Confirm Password"
            onChange={handleInputChange}
            onBlur={handleBlur}
            error={signupError.confirmPassword}
          />
        )}

        {/* Terms and conditions only during signup */}
        {isRegistered === 'false' && (
          <div className="flex items-start gap-2">
            <div
              className="flex items-start gap-2 cursor-pointer"
              onClick={handleCheckboxToggle}
            >
              <div
                className={`w-5 h-5 flex items-center justify-center rounded border transition-colors
                ${checked ? 'bg-custom-primary border-custom-primary' : 'bg-white border-gray-300'}`}
              >
                {checked && <Check size={16} strokeWidth={3} className="text-white" />}
              </div>
              <label className="text-sm text-gray-700 leading-snug select-none">
                I agree to the{' '}
                <a href="/privacy-policy" className="text-custom-primary underline hover:text-blue-700">
                  Terms & Privacy Policy
                </a>
              </label>
            </div>
          </div>
        )}

        {signupError.api && (
          <p className="text-sm text-red-500">{signupError.api}</p>
        )}

        <Button isLoading={loading}>
          {isRegistered === 'false' ? 'Sign Up' : 'Sign in'}
        </Button>
      </form>

      <div className="text-center text-xs text-gray-500 mt-10">
        © {new Date().getFullYear()} My Life My Story
      </div>
    </div>
  );
};

export default Signup;
