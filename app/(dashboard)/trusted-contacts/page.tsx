'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import Datetime from 'react-datetime';
import 'react-datetime/css/react-datetime.css';
import moment from 'moment';
import { z } from 'zod';
import Button from '@/app/components/ui/Button';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { Dialog } from '@mui/material';
import { AlertCircle, Check, CheckCircle, Mail, MoreVertical, Plus, Search, Send, Shield, Trash2, User, Users, X } from 'lucide-react';
import AlertDialog from '@/app/components/popups/AlertDialog';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';

// Schema with datetime as string
const contactsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  datetime: z.string().min(1, 'Date and Time is required'),
});

type ContactsType = z.infer<typeof contactsSchema>;

const Page = () => {
  const userInfo = useAppSelector(getUserInfoData);
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [contacts, setContacts] = useState<ContactsType>({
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
  const [trustedContacts, setTrustedContacts] = useState([]);
  const [resentLoading, setResentLoading] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedContactName, setSelectedContactName] = useState('');
  const [emailCheckLoading, setEmailCheckLoading] = useState<string | null>(null);

  const handleEmailClick = async (email: string) => {
    if (emailCheckLoading) return; // Prevent multiple clicks while loading
    
    setEmailCheckLoading(email);
    
    try {
      const response = await appServiceInstance.checkEmailRegistration(email);
      
      if (response?.status === 200) {
        const isRegistered = response.data?.data?.isRegistered;
        
        if (isRegistered) {
          // Email is registered, redirect to login
          toast.info(`Redirecting to login for ${email}...`);
          // Store email for pre-filling login form
          localStorage.setItem('prefillEmail', email);
          window.location.href = '/login';
        } else {
          // Email is not registered, redirect to signup as legacy_creator
          toast.info(`Redirecting to signup for ${email} as legacy creator...`);
          // Store email and role for pre-filling signup form
          localStorage.setItem('prefillEmail', email);
          localStorage.setItem('prefillRole', 'legacy_creator');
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
      (contactsSchema.shape as any)[id as keyof ContactsType].parse(value);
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
    setContacts((prev) => ({
      ...prev,
      [id]: value,
    }));
    // Clear error when user types
    if (errors[id as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [id]: '',
      }));
    }
  };

  const handleDateChange = (val: moment.Moment | string) => {
    if (typeof val !== 'string' && val.toISOString) {
      const selectedDate = val;
      const now = moment();
      
      // Check if selected date/time is in the past
      if (selectedDate.isBefore(now)) {
        setErrors((prev) => ({
          ...prev,
          datetime: 'Please select a future date and time',
        }));
        return;
      }
      
      setContacts((prev) => ({
        ...prev,
        datetime: val.toISOString(),
      }));
      
      // Clear datetime error if valid future date is selected
      if (errors.datetime) {
        setErrors((prev) => ({
          ...prev,
          datetime: '',
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent self-invitation
    if (userInfo?.email && contacts.email.toLowerCase() === userInfo.email.toLowerCase()) {
      setErrors((prev) => ({
        ...prev,
        email: 'You cannot send an invitation to yourself',
        api: 'You cannot send an invitation to yourself'
      }));
      toast.error('You cannot send an invitation to yourself');
      return;
    }

    // Check if datetime is in the past
    if (contacts.datetime) {
      const selectedDate = moment(contacts.datetime);
      const now = moment();
      
      if (selectedDate.isBefore(now)) {
        setErrors((prev) => ({
          ...prev,
          datetime: 'Please select a future date and time',
        }));
        return;
      }
    }

    const result = contactsSchema.safeParse(contacts);
    if (!result.success) {
      console.log('Validation errors:', result.error.format());
      setErrors((prev: any) => ({
        ...prev,
        datetime: result?.error?.format()?.datetime?._errors?.[0] || 'Invalid datetime',
      }));
    } else {
      setLoading(true);
      const payload = {
        name: contacts.name,
        email: contacts.email,
      };

      try {
        const response = await appServiceInstance.addTrustedContacts(payload);
        if (response?.status === 201) {
          // Enhanced success message with contact details
          toast.success(
            `Invitation sent successfully to ${contacts.name} (${contacts.email})! They will receive an email invitation and must accept it to become an active trusted contact.`,
            {
              duration: 6000, // Show for 6 seconds to allow reading
              style: {
                background: '#10B981',
                color: 'white',
                fontSize: '14px',
                padding: '16px',
                borderRadius: '8px',
              },
            }
          );
          
          // Show additional info toast
          setTimeout(() => {
            toast.info(
              `You can track the status of ${contacts.name}'s invitation in the contacts list below.`,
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
          getTrustedContacts(); // Refresh the list
        } else {
          toast.error(response?.data?.message || "Failed to add person");
        }
      } catch (error: any) {
        toast.error(error?.message || "Failed to add person");
      } finally {
        setLoading(false);
        handleClose();
        setContacts({
          name: '',
          email: '',
          datetime: '',
        });
      }
    }
  };

  // Normalize status values from API to match filter options
  const normalizeStatus = (status: string | undefined): string => {
    if (!status) return 'pending';
    
    const normalized = status.toLowerCase().trim();
    
    // Map various status values to standard ones
    switch (normalized) {
      case 'active':
      case 'accepted':
      case 'approved':
        return 'active';
      case 'pending':
      case 'invited':
      case 'sent':
        return 'pending';
      case 'inactive':
      case 'rejected':
      case 'declined':
      case 'cancelled':
        return 'inactive';
      default:
        return 'pending';
    }
  };

  const getTrustedContacts = async () => {
    try {
      const response = await appServiceInstance.getTrustedContacts();

      if (response?.status === 200) {
        console.log("Trusted contacts response:", response.data.data);
        const contacts = response?.data?.data?.trustedContacts || [];

        // Validate each contact has an ID before setting state
        const validContacts = contacts.filter((contact: any) => contact && (contact._id || contact.id));
        if (validContacts.length !== contacts.length) {
          console.warn("Some contacts are missing IDs:", contacts);
        }

        // Add status and other UI properties if they don't exist
        const enhancedContacts = validContacts.map((contact: any) => ({
          ...contact,
          id: contact._id || contact.id,
          status: normalizeStatus(contact.status), // Normalize status to match filter options
          addedDate: contact.createdAt || contact.addedDate || new Date().toISOString(),
          role: contact.role || 'Trusted Contact'
        }));

        setTrustedContacts(enhancedContacts);
      } else {
        toast.error(response?.data?.message || "Failed to fetch trusted contacts");
      }
    } catch (error: any) {
      console.error("Error fetching trusted contacts:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteClose = () => {
    setDeleteOpen(false);
  }

  const hanldeDeleteConfirm = async () => {
    setLoading(true);
    console.log("Attempting to delete contact with ID:", selectedContactId);

    if (!selectedContactId) {
      console.error("No contact ID selected for deletion");
      setLoading(false);
      return;
    }

    try {
      const response = await appServiceInstance.deleteTrustedContact(selectedContactId);
      if (response?.status === 200) {
        toast.success("Trusted Contact deleted successfully!");
        setDeleteOpen(false);
        // Reset the selected ID after successful deletion
        setSelectedContactId('');
        // Refresh the contacts list
        getTrustedContacts();
      } else {
        toast.error(response?.data?.message || "Failed to delete trusted contact");
      }
    } catch (error: any) {
      console.error("Error deleting contact:", error);
      toast.error("An error occurred while deleting the contact");
    } finally {
      setLoading(false);
    }
  }

  const handleDeleteContact = (id: string, name: string) => {
    setSelectedContactId(id);
    setSelectedContactName(name);
    setDeleteOpen(true);
  }

  const getStatusStyle = (status: string) => {
    const normalized = normalizeStatus(status);
    switch (normalized) {
      case 'active':
        return 'bg-green-100 text-green-700 border border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border border-yellow-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-700 border border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-200';
    }
  };

  const handleResendInvite = async (contact: any) => {
    if (resentLoading) return; // Prevent multiple clicks while loading

    setResentLoading(true);
    // const contactId = contact.id || contact._id;

    try {
      // Create payload for resending invitation
      const payload = {
        name: contact.name,
        email: contact.email,
      };

      const response = await appServiceInstance.addTrustedContacts(payload);

      if (response?.status === 201) {
        // Enhanced resend confirmation message
        toast.success(
          `Invitation resent successfully to ${contact.name} (${contact.email})! They will receive a new email invitation.`,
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

        getTrustedContacts(); // Refresh the list to update status if needed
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
      getTrustedContacts();
    }
  }, [isMounted]);

  const filteredContacts = trustedContacts.filter((contact: any) => {
    const matchesSearch = contact.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchQuery.toLowerCase());
    // Normalize contact status for comparison
    const normalizedStatus = normalizeStatus(contact.status);
    const matchesFilter = selectedFilter === 'all' || normalizedStatus === selectedFilter;
    return matchesSearch && matchesFilter;
  });



  return (

    <div className="flex flex-col justify-center w-full mt-4 sm:mt-6 md:mt-10 min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9] p-3 sm:p-4 md:p-6">

      <div className="bg-white/80 backdrop-blur-xl md:rounded-3xl rounded-[12px] mb-6 sm:mb-8 md:mb-10 shadow-2xl border border-white/20 p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
        {/* Content Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-0 mb-6 sm:mb-8">
          <h2 className="text-[20px] sm:text-[24px] md:text-[30px] font-semibold text-gray-800 text-center sm:text-left">Add Trusted Contacts</h2>
          <button
            onClick={() => setOpen(true)}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-xl font-medium hover:scale-105 hover:[box-shadow:-1px_-1px_0_#000,0px_1px_0_#000,1px_0px_0_#000,-1px_3px_0_#000,0px_5px_0_#000] transition-all duration-300 shadow-lg cursor-pointer w-full sm:w-auto"
          >
            Add
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6 sm:mb-8 z-20">
          <div className="flex-1 relative z-3">
            <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 absolute z-20 left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search contacts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-[#F8FAFC]/50 border border-gray-200 rounded-xl focus:outline-none transition-all text-sm sm:text-base"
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

        {/* Contacts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredContacts.map((contact: any) => {
            const normalizedStatus = normalizeStatus(contact.status);
            return (
              <div key={contact.id} className="bg-gradient-to-br from-white to-gray-50 border border-[#425586]/10 rounded-xl p-4 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group hover:border-[#4A90E2]/30">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-[#F8FAFC] rounded-full flex items-center justify-center flex-shrink-0">
                      {contact.avatar ? (
                        <img src={contact.avatar} alt={contact.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-[#425586]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-800 text-base truncate">{contact.name}</h3>
                      <p className="text-xs text-gray-500 truncate">{contact.role}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <button
                      onClick={() => handleEmailClick(contact.email)}
                      disabled={emailCheckLoading === contact.email}
                      className={`text-gray-600 hover:text-[#425586] hover:underline transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed truncate flex-1 text-left ${
                        emailCheckLoading === contact.email ? 'animate-pulse' : ''
                      }`}
                      title="Click to check registration status and redirect to login/signup"
                    >
                      {emailCheckLoading === contact.email ? 'Checking...' : contact.email}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-700 flex-shrink-0">Status:</span>
                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusStyle(normalizedStatus)}`}>
                      {normalizedStatus === 'active' && <CheckCircle className="w-3.5 h-3.5" />}
                      {normalizedStatus === 'pending' && <AlertCircle className="w-3.5 h-3.5" />}
                      {normalizedStatus === 'inactive' && <X className="w-3.5 h-3.5" />}
                      <span>{normalizedStatus.toUpperCase()}</span>
                    </span>
                  </div>

                  <div className="text-xs text-gray-400">
                    Added on {new Date(contact.addedDate).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 mt-4">
                  {(normalizedStatus === 'pending' || normalizedStatus === 'inactive') && (
                    <button
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#F8FAFC]/50 ${resentLoading ? 'opacity-50 cursor-not-allowed' : ''} text-[#425586] rounded-lg font-medium hover:bg-[#F1F5F9] transition-colors text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                      onClick={() => handleResendInvite(contact)}
                      disabled={loading || resentLoading}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{resentLoading ? 'Resending...' : 'Resend Invite'}</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteContact(contact.id, contact.name)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 hover:shadow-md transition-all duration-300 text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={loading}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredContacts.length === 0 && (
          <div className="text-center py-8 sm:py-12">
            <Users className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">No contacts found</h3>
            <p className="text-sm sm:text-base text-gray-400 px-4">Try adjusting your search or filter criteria</p>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 sm:mt-12 bg-[#F8FAFC]/50 rounded-xl p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
            <Shield className="w-5 h-5 sm:w-6 sm:h-6 text-[#425586] flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h4 className="font-semibold text-gray-800 mb-2 text-sm sm:text-base">About Trusted Contacts</h4>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 leading-relaxed">
                Trusted contacts are individuals you authorize to access your important documents and information when needed.
                They will receive an invitation email and must accept it to become active.
              </p>
              <ul className="text-xs sm:text-sm text-gray-600 space-y-1 sm:space-y-2">
                <li className="flex items-start gap-2">
                  <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">Contacts can only access information you specifically share with them</span>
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
        // 1: Let the Paper overflow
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

        // 2: Let the Dialog container overflow
        sx={{
          '& .MuiDialog-container': {
            overflow: 'visible',
          }
        }}
      >
        <div className="p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-gray-800">Add New Contact</h3>
            <button
              onClick={() => handleClose()}
              className="w-7 h-7 sm:w-8 sm:h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <X className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
            </button>
          </div>
        </div>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:gap-4 md:rounded-3xl rounded-[15px] p-4 sm:p-6"
        >

          <InputWithLabel
            id="name"
            label="Name"
            placeholder="John Doe"
            type="text"
            onChange={handleInputChange}
            onBlur={handleBlur}
            value={contacts.name}
            error={errors?.name}
          />

          <InputWithLabel
            id="email"
            label="Email"
            placeholder="example@gmail.com"
            type="email"
            onChange={handleInputChange}
            onBlur={handleBlur}
            value={contacts.email}
            error={errors?.email}
          />

          <label className="text-sm font-medium text-gray-700 mb-2">Select Date & Time</label>
          <div className='relative'>
            <Datetime
              value={contacts.datetime ? new Date(contacts.datetime) : undefined}
              onChange={handleDateChange}
              className="custom-datetime-input"
              isValidDate={(current) => {
                return current.isAfter(moment(), 'day') || current.isSame(moment(), 'day');
              }}
              inputProps={{
                placeholder: "--Select a date and time.--",
                className: "w-full border border-gray-300 rounded-xl py-3 px-4"
              }}
            />
            {errors?.datetime && <p className="text-red-500 mt-1">{errors?.datetime}</p>}
          </div>

          <div className='flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 mt-3'>
            <Button variant='secondary' className='w-full sm:w-auto' onClick={handleClose} >Cancel</Button>
            <Button type="submit" isLoading={loading} className='w-full sm:w-auto' >Send Invitation</Button>
          </div>

          {/* <Button type="submit" isLoading={loading} >Add Person</Button> */}
        </form>
      </Dialog>

      {/* delete Dialog */}
      <AlertDialog
        open={deleteOpen}
        handleClose={handleDeleteClose}
        handleConfirm={hanldeDeleteConfirm}
        confirmText="Delete Contact"
        cancelText="Cancel"
        title="Delete Trusted Contact"
        description={`Are you sure you want to delete ${selectedContactName || 'this trusted contact'}?`}
        isLoading={loading}
        icon={<Trash2 className="w-8 h-8 text-red-600" />}
      />

    </div>
  );
};

export default Page;
