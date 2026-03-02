'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dayjs from 'dayjs';
import { z } from 'zod';
import Button from '@/app/components/ui/Button';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { Dialog } from '@mui/material';
import { AlertCircle, Check, CheckCircle, Lock, Loader2, Mail, MoreVertical, Plus, Search, Send, Shield, Trash2, User, Users, X, BadgeDollarSign } from 'lucide-react';
import AlertDialog from '@/app/components/popups/AlertDialog';
import { useAppSelector } from '@/app/store/hooks';
import { getUserEmail } from '@/app/store/reducers/life.selector';

// Schema with datetime as string
const financialAdvisorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  datetime: z.string().min(1, 'Date and Time is required'),
});

type FinancialAdvisorType = z.infer<typeof financialAdvisorSchema>;

const InviteFinancialAdvisorPage = () => {
  const userEmail = useAppSelector(getUserEmail);
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [advisor, setAdvisor] = useState<FinancialAdvisorType>({
    name: '',
    email: '',
    datetime: '',
  });
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    datetime: '',
    api: '',
  });
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [financialAdvisors, setFinancialAdvisors] = useState([]);
  const [resentLoading, setResentLoading] = useState(false);
  const [selectedAdvisorId, setSelectedAdvisorId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedAdvisorName, setSelectedAdvisorName] = useState('');
  const [emailCheckLoading, setEmailCheckLoading] = useState<string | null>(null);
  // Reset advisor vault password (from email link)
  const [resetAdvisorVaultOpen, setResetAdvisorVaultOpen] = useState(false);
  const [resetAdvisorToken, setResetAdvisorToken] = useState('');
  const [resetAdvisorId, setResetAdvisorId] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetSubmitLoading, setResetSubmitLoading] = useState(false);
  const [resetError, setResetError] = useState('');

  const handleEmailClick = async (email: string) => {
    if (emailCheckLoading) return;

    setEmailCheckLoading(email);

    try {
      const response = await appServiceInstance.checkEmailRegistration(email);

      if (response?.status === 200) {
        const isRegistered = response.data?.data?.isRegistered;

        if (isRegistered) {
          toast.info(`Redirecting to login for ${email}...`);
          sessionStorage.setItem('prefillEmail', email);
          window.location.href = '/login';
        } else {
          toast.info(`Redirecting to signup for ${email} as legacy creator...`);
          sessionStorage.setItem('prefillEmail', email);
          sessionStorage.setItem('prefillRole', 'legacy_creator');
          window.location.href = '/signup';
        }
      } else {
        toast.error('Unable to check email registration status');
      }
    } catch (error: any) {
      console.error('Error checking email registration:', error);
      toast.error('Unable to check email registration status');
    } finally {
      setEmailCheckLoading(null);
    }
  };

  const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    try {
      (financialAdvisorSchema.shape as any)[id as keyof FinancialAdvisorType].parse(value);
      setErrors((prev) => ({
        ...prev,
        [id]: '',
      }));
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        setErrors((prev) => ({
          ...prev,
          [id]: error.errors[0].message,
        }));
      }
    }
  };

  const handleClose = () => {
    setOpen(false);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setAdvisor((prev) => ({
      ...prev,
      [id]: value,
    }));
    if (errors[id as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [id]: '',
      }));
    }
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value) {
      const selected = dayjs(value);
      const now = dayjs();

      if (selected.isBefore(now)) {
        setErrors((prev) => ({
          ...prev,
          datetime: 'Please select a future date and time',
        }));
        return;
      }

      setAdvisor((prev) => ({
        ...prev,
        datetime: selected.toISOString(),
      }));
    }

    if (errors.datetime) {
      setErrors((prev) => ({
        ...prev,
        datetime: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (userEmail && advisor.email.toLowerCase() === userEmail.toLowerCase()) {
      setErrors((prev) => ({
        ...prev,
        email: 'You cannot send an invitation to yourself',
        api: 'You cannot send an invitation to yourself'
      }));
      toast.error('You cannot send an invitation to yourself');
      return;
    }

    if (advisor.datetime) {
      const selectedDate = dayjs(advisor.datetime);
      const now = dayjs();

      if (selectedDate.isBefore(now)) {
        setErrors((prev) => ({
          ...prev,
          datetime: 'Please select a future date and time',
        }));
        return;
      }
    }

    const result = financialAdvisorSchema.safeParse(advisor);
    if (!result.success) {
      setErrors((prev: any) => ({
        ...prev,
        datetime: result?.error?.format()?.datetime?._errors?.[0] || 'Invalid datetime',
      }));
    } else {
      setLoading(true);
      const payload = {
        name: advisor.name,
        email: advisor.email,
        scheduledDateTime: advisor.datetime || null,
      };

      try {
        const response = await appServiceInstance.inviteFinancialAdvisor(payload);
        if (response?.status === 201) {
          toast.success(
            `Invitation sent successfully to ${advisor.name} (${advisor.email})! They will receive an email invitation and must accept it to become an active financial advisor.`,
            {
              duration: 6000,
              style: {
                background: '#10B981',
                color: 'white',
                fontSize: '14px',
                padding: '16px',
                borderRadius: '8px',
              },
            }
          );

          setTimeout(() => {
            toast.info(
              `You can track the status of ${advisor.name}'s invitation in the advisors list below.`,
              {
                duration: 4000,
                style: {
                  background: '#3B82F6',
                  color: 'white',
                  fontSize: '14px',
                  padding: '16px',
                  borderRadius: '8px',
                },
              }
            );
          }, 1000);

          handleClose();
          getFinancialAdvisors();
        } else {
          toast.error(response?.data?.message || "Failed to add financial advisor");
        }
      } catch (error: any) {
        toast.error(error?.message || "Failed to add financial advisor");
      } finally {
        setLoading(false);
        handleClose();
        setAdvisor({
          name: '',
          email: '',
          datetime: '',
        });
      }
    }
  };

  const getFinancialAdvisors = async () => {
    try {
      const response = await appServiceInstance.getFinancialAdvisors();
      if (response?.status === 200) {
        const advisors = response?.data?.data?.financialAdvisors || [];
        const validAdvisors = advisors.filter((advisor: any) => advisor && (advisor._id || advisor.id));
        const enhancedAdvisors = validAdvisors.map((advisor: any) => ({
          ...advisor,
          id: advisor._id || advisor.id,
          status: advisor.status || 'pending',
          addedDate: advisor.createdAt || new Date().toISOString(),
          role: advisor.role || 'Financial Advisor'
        }));
        setFinancialAdvisors(enhancedAdvisors);
      } else {
        toast.error(response?.data?.message || "Failed to fetch financial advisors");
      }
    } catch (error: any) {
      console.error("Error fetching financial advisors:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteClose = () => {
    setDeleteOpen(false);
  }

  const handleDeleteConfirm = async () => {
    setLoading(true);
    if (!selectedAdvisorId) {
      setLoading(false);
      return;
    }

    try {
      const response = await appServiceInstance.deleteFinancialAdvisor(selectedAdvisorId);
      if (response?.status === 200) {
        toast.success("Financial Advisor deleted successfully!");
        setDeleteOpen(false);
        setSelectedAdvisorId('');
        getFinancialAdvisors();
      } else {
        toast.error(response?.data?.message || "Failed to delete financial advisor");
      }
    } catch (error: any) {
      console.error("Error deleting financial advisor:", error);
      toast.error("An error occurred while deleting the financial advisor");
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteAdvisor = (id: string, name: string) => {
    setSelectedAdvisorId(id);
    setSelectedAdvisorName(name);
    setDeleteOpen(true);
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
      case 'accepted':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'inactive':
        return 'bg-gray-100 text-gray-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const handleResendInvite = async (advisor: any) => {
    if (resentLoading) return;

    setResentLoading(true);
    try {
      const payload = {
        name: advisor.name,
        email: advisor.email,
      };

      const response = await appServiceInstance.inviteFinancialAdvisor(payload);
      if (response?.status === 201) {
        toast.success(
          `Invitation resent successfully to ${advisor.name} (${advisor.email})! They will receive a new email invitation.`,
          {
            duration: 5000,
            style: {
              background: '#10B981',
              color: 'white',
              fontSize: '14px',
              padding: '16px',
              borderRadius: '8px',
            },
          }
        );
        setResentLoading(false);
        getFinancialAdvisors();
      } else {
        toast.error(response?.data?.message || "Failed to resend invitation");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to resend invitation");
      setResentLoading(false);
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      getFinancialAdvisors();
    }
  }, [isMounted]);

  const searchParams = useSearchParams();
  useEffect(() => {
    const token = searchParams.get('resetAdvisorVaultPassword');
    const advisorId = searchParams.get('advisorId');
    if (token && advisorId) {
      setResetAdvisorToken(token);
      setResetAdvisorId(advisorId);
      setResetAdvisorVaultOpen(true);
    }
  }, [searchParams]);

  const handleCloseResetAdvisorVault = () => {
    setResetAdvisorVaultOpen(false);
    setResetAdvisorToken('');
    setResetAdvisorId('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setResetError('');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('resetAdvisorVaultPassword');
      url.searchParams.delete('advisorId');
      window.history.replaceState({}, '', url.pathname + url.search || url.pathname);
    }
  };

  const handleSubmitResetAdvisorVault = async () => {
    setResetError('');
    if (!resetNewPassword || resetNewPassword.length < 8) {
      setResetError('Password must be at least 8 characters');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetError('Passwords do not match');
      return;
    }
    setResetSubmitLoading(true);
    try {
      const response = await appServiceInstance.resetAdvisorVaultPassword({
        token: resetAdvisorToken,
        advisorId: resetAdvisorId,
        password: resetNewPassword,
        confirmPassword: resetConfirmPassword,
      });
      if (response?.status === 200) {
        toast.success(response?.data?.message || 'Financial advisor vault password reset successfully.');
        handleCloseResetAdvisorVault();
      } else {
        setResetError(response?.data?.message || 'Failed to reset password.');
      }
    } catch {
      setResetError('Failed to reset vault password.');
    } finally {
      setResetSubmitLoading(false);
    }
  };

  const filteredAdvisors = financialAdvisors.filter((advisor: any) => {
    const matchesSearch = advisor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      advisor.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || advisor.status === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  if (!isMounted) {
    return null;
  }

  return (
    <div className="flex flex-col justify-center w-full mt-4 sm:mt-6 md:mt-10 min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">
      <div className="bg-white/80 backdrop-blur-xl md:rounded-3xl rounded-[12px] mb-6 sm:mb-8 md:mb-10 shadow-2xl border border-white/20 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-0 mb-6 sm:mb-8">
          <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-semibold text-gray-800 text-center sm:text-left flex items-center gap-2">
            <BadgeDollarSign className="w-6 h-6 sm:w-7 sm:h-7 text-[#425586]" />
            Invite Financial Advisor
          </h2>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-xl font-medium hover:scale-105 transition duration-300 shadow-lg cursor-pointer w-full sm:w-auto"
          >
            Add
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8 z-20">
          <div className="flex-1 relative z-3">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 absolute z-20 left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search financial advisors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-[#F8FAFC]/50 border border-gray-200 rounded-xl focus:outline-none transition text-sm sm:text-base"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 sm:py-3 bg-[#F8FAFC]/50 border border-gray-200 rounded-xl focus:outline-none text-sm sm:text-base"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {filteredAdvisors.map((advisor: any) => (
            <div key={advisor.id} className="bg-gradient-to-br from-white to-gray-50 border border-[#425586]/10 rounded-2xl p-4 sm:p-6 hover:shadow-xl hover:scale-105 transition duration-300 group hover:border-[#4A90E2]/30">
              <div className="flex items-start justify-between mb-3 sm:mb-4">
                <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-[#F8FAFC] rounded-full flex items-center justify-center flex-shrink-0">
                    {advisor.avatar ? (
                      <img src={advisor.avatar} alt={advisor.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <BadgeDollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-[#425586]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-800 text-base sm:text-lg truncate">{advisor.name}</h3>
                    <p className="text-xs sm:text-sm text-gray-500 truncate">{advisor.role}</p>
                  </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex-shrink-0 ml-2">
                  <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 hover:text-gray-600" />
                </button>
              </div>

              <div className="space-y-2 sm:space-y-3">
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                  <button
                    onClick={() => handleEmailClick(advisor.email)}
                    disabled={emailCheckLoading === advisor.email}
                    className={`text-gray-600 hover:text-[#425586] hover:underline transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed truncate ${emailCheckLoading === advisor.email ? 'animate-pulse' : ''
                      }`}
                    title="Click to check registration status and redirect to login/signup"
                  >
                    {emailCheckLoading === advisor.email ? 'Checking...' : advisor.email}
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 sm:gap-2 min-w-0">
                    <span className="text-xs sm:text-sm font-medium text-gray-700 flex-shrink-0">Status:</span>
                    <span className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(advisor.status)}`}>
                      {(advisor.status === 'active' || advisor.status === 'accepted') && <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                      {advisor.status === 'pending' && <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
                      {advisor.status === 'inactive' && <X className="w-3 h-3 sm:w-4 sm:h-4" />}
                      <span className="hidden sm:inline">{(advisor.status === 'accepted' ? 'ACTIVE' : advisor.status.toUpperCase())}</span>
                      <span className="sm:hidden">{(advisor.status === 'accepted' ? 'Active' : advisor.status.charAt(0).toUpperCase() + advisor.status.slice(1))}</span>
                    </span>
                  </div>
                </div>

                <div className="text-xs text-gray-400">
                  Added on {new Date(advisor.addedDate).toLocaleDateString()}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 mt-4 sm:mt-6">
                {(advisor.status === 'pending' || advisor.status === 'rejected') && (
                  <button
                    className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-[#F8FAFC]/50 ${resentLoading ? 'opacity-50 cursor-not-allowed' : ''} text-[#425586] rounded-lg font-medium hover:bg-[#F1F5F9] transition-colors text-xs sm:text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                    onClick={() => handleResendInvite(advisor)}
                    disabled={loading}
                  >
                    <Send className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">{resentLoading ? 'Resend Invite...' : 'Resend Invite'}</span>
                    <span className="sm:hidden">{resentLoading ? 'Resend...' : 'Resend'}</span>
                  </button>
                )}
                <button
                  onClick={() => handleDeleteAdvisor(advisor.id, advisor.name)}
                  className="flex-1 flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 hover:scale-105 hover:shadow-md transition duration-300 text-xs sm:text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredAdvisors.length === 0 && (
          <div className="text-center py-8 sm:py-12">
            <BadgeDollarSign className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No financial advisors found</h3>
            <p className="text-sm sm:text-base text-gray-400 px-4">Try adjusting your search or filter criteria</p>
          </div>
        )}

        <div className="mt-8 sm:mt-12 bg-[#F8FAFC]/50 rounded-xl p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
            <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-[#425586] flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">About Financial Advisors</h4>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 leading-relaxed">
                Financial advisors are professionals you authorize to help manage your financial information and documents.
                They will receive an invitation email and must accept it to become active.
              </p>
              <ul className="text-xs sm:text-sm text-gray-600 space-y-1 sm:space-y-2">
                <li className="flex items-start gap-2">
                  <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">Advisors can only access information you specifically share with them</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">You can revoke access at any time</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">All activities are logged for your security</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <Dialog
        open={open}
        onClose={() => { handleClose() }}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        maxWidth="sm"
        fullWidth
        fullScreen={false}
        PaperProps={{
          sx: {
            overflow: 'visible',
            p: 0,
            m: 0,
            borderRadius: { xs: '0px', sm: '20px' },
            maxHeight: { xs: '100vh', sm: '90vh' },
            margin: { xs: '0px', sm: '32px' },
            width: { xs: '100%', sm: 'auto' },
            height: { xs: '100%', sm: 'auto' },
          }
        }}
        sx={{
          '& .MuiDialog-container': {
            overflow: 'visible',
          }
        }}
      >
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-gray-800">Add New Financial Advisor</h3>
            <button
              onClick={() => handleClose()}
              className="w-7 h-7 sm:w-8 sm:h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6">
          <div className="space-y-4">
            <InputWithLabel
              id="name"
              label="Name *"
              type="text"
              value={advisor.name}
              onChange={handleInputChange}
              onBlur={handleBlur}
              error={errors.name}
              placeholder="Enter financial advisor name"
            />

            <InputWithLabel
              id="email"
              label="Email *"
              type="email"
              value={advisor.email}
              onChange={handleInputChange}
              onBlur={handleBlur}
              error={errors.email}
              placeholder="Enter email address"
            />

            <div>
              <label htmlFor="datetime" className="block text-sm font-medium text-gray-700 mb-2">
                Scheduled Date & Time *
              </label>
              <input
                type="datetime-local"
                value={advisor.datetime ? dayjs(advisor.datetime).format('YYYY-MM-DDTHH:mm') : ''}
                onChange={handleDateChange}
                placeholder="Select date and time"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent ${errors.datetime ? 'border-red-500' : 'border-gray-300'
                  }`}
              />
              {errors.datetime && (
                <p className="mt-1 text-sm text-red-600">{errors.datetime}</p>
              )}
            </div>

            {errors.api && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {errors.api}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                onClick={handleClose}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-[#425586] hover:bg-[#4A90E2] text-white"
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Invitation'}
              </Button>
            </div>
          </div>
        </form>
      </Dialog>

      <AlertDialog
        open={deleteOpen}
        handleClose={handleDeleteClose}
        handleConfirm={handleDeleteConfirm}
        confirmText="Delete Financial Advisor"
        cancelText="Cancel"
        title="Delete Financial Advisor"
        description={`Are you sure you want to delete ${selectedAdvisorName || 'this financial advisor'}? This action cannot be undone.`}
        isLoading={loading}
        icon={<Trash2 className="w-8 h-8 text-red-600" />}
      />

      {/* Reset Financial Advisor Vault Password (from email link) */}
      <Dialog
        open={resetAdvisorVaultOpen}
        onClose={handleCloseResetAdvisorVault}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            p: 0,
            overflow: 'hidden',
          },
        }}
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#425586] rounded-xl flex items-center justify-center">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Reset Financial Advisor Vault Password</h2>
              <p className="text-sm text-gray-500 mt-0.5">Set a new password for the advisor to access your vault.</p>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
            <input
              type="password"
              value={resetNewPassword}
              onChange={(e) => { setResetNewPassword(e.target.value); setResetError(''); }}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] outline-none"
              placeholder="At least 8 characters"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
            <input
              type="password"
              value={resetConfirmPassword}
              onChange={(e) => { setResetConfirmPassword(e.target.value); setResetError(''); }}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] outline-none"
              placeholder="Re-enter password"
            />
          </div>
          {resetError && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg border border-red-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {resetError}
            </div>
          )}
        </div>
        <div className="p-6 pt-0 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCloseResetAdvisorVault}
            className="px-5 py-2.5 text-gray-700 font-medium hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmitResetAdvisorVault}
            disabled={resetSubmitLoading}
            className="px-5 py-2.5 bg-[#425586] text-white font-medium rounded-xl hover:bg-[#5165a6] transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {resetSubmitLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Resetting...
              </>
            ) : (
              'Set New Password'
            )}
          </button>
        </div>
      </Dialog>
    </div>
  );
};

export default InviteFinancialAdvisorPage;
