'use client';

import appServiceInstance from '@/app/services/AppServices';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { 
  Loader2, CheckCircle, XCircle, Users, UserCheck, 
  UserX, Clock, AlertCircle, Search, Filter,
  Mail, Shield, Calendar, Sparkles
} from 'lucide-react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useDebounce } from '@/app/hooks/useDebounce';

dayjs.extend(relativeTime);

// Define an interface for the LegacyCreator data structure
interface LegacyCreator {
  id: string;
  name: string;
  email: string;
  invitationStatus: 'pending' | 'accepted' | 'rejected';
  invitationToken?: string | null; // invitationToken can be null if invitation is not pending
  invitationExpires?: string | null; // Added invitationExpires, assuming it comes from the API
}

// Add proper typing for the component
const RequestPage: React.FC = () => {
  const userInfo = useAppSelector(getUserInfoData);
  const [loading, setLoading] = useState(false);
  const [usersData, setUsersData] = useState<LegacyCreator[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted' | 'rejected' | 'expired'>('all');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Helper function to determine the display status of an invitation
  const getDisplayStatus = (user: LegacyCreator) => {
    if (user.invitationStatus === 'pending' && user.invitationExpires) {
      const expiryDate = dayjs(user.invitationExpires);
      if (expiryDate.isBefore(dayjs())) {
        return 'expired';
      }
    }
    return user.invitationStatus;
  };

  // Function to fetch data based on user role
  // NOTE: This page shows TRUSTED CONTACT invitations for legacy creators
  const fetchData = async () => {
    setLoading(true);
    try {
      let response;
      
      if (userInfo?.role === 'legacy_creator') {
        // For legacy creators, fetch TRUSTED CONTACT received invitations
        // IMPORTANT: Using getReceivedInvitations to get TRUSTED CONTACT invitations
        // This calls /trusted-contacts/received-invitations endpoint
        response = await appServiceInstance.getReceivedInvitations();
        console.log('Received trusted contact invitations:', response);
        if (response?.status === 200) {
          console.log('Received trusted contact invitations:', response.data.data.receivedInvitations);
          const receivedInvitations = response.data.data.receivedInvitations || [];
          // Transform received invitations to match the interface
          const transformedData = receivedInvitations.map((invitation: any) => ({
            id: invitation.legacyCreatorId,
            name: invitation.legacyCreatorName,
            email: invitation.legacyCreatorEmail,
            invitationStatus: invitation.status,
            invitationToken: invitation.invitationToken,
            invitationExpires: invitation.invitationExpires
          }));
          setUsersData(transformedData);
        } else {
          // toast.error('Failed to fetch received invitations.');
        }
      } else {
        // For trusted contacts, fetch legacy creators (existing functionality)
        response = await appServiceInstance.getAllLeagcyCreator();
        if (response.status === 200) {
          setUsersData(response.data.data.legacyCreators || []);
        } else {
          toast.error('Failed to fetch legacy creators.');
        }
      }
    } catch (err: any) {
      console.error('Error fetching data:', err);
      toast.error(err.message || 'An unexpected error occurred while fetching data.');
    } finally {
      setLoading(false);
    }
  };

  // Function to handle accept/reject actions
  const handleAcceptReject = async (user: LegacyCreator, action: 'accept' | 'reject') => {
    // Prevent action if invitation is expired or not pending
    if (getDisplayStatus(user) !== 'pending') {
      toast.error('This invitation is no longer pending or has expired.');
      return;
    }

    // Ensure invitationToken is available for pending actions
    if (!user.invitationToken) {
      toast.error('Invitation token is missing for this action.');
      return;
    }

    setActionLoading(user.id); // Set loading for the specific user
    try {
      let response;
      
      if (userInfo?.role === 'legacy_creator') {
        // For legacy creators, use the new invitation API
        const payload = {
          legacyCreatorId: user.id,
          invitationToken: user.invitationToken,
        };
        
        if (action === 'accept') {
          response = await appServiceInstance.acceptInvitation(payload);
        } else {
          response = await appServiceInstance.rejectInvitation(payload);
        }
      } else {
        // For trusted contacts, use the existing API
        const payload = {
          legacyCreatorId: user.id,
          invitationToken: user.invitationToken, 
        };
        response = await appServiceInstance.acceptRejectRequest(payload, action);
      }

      if (response?.status === 200) {
        toast.success(`Request ${action === 'accept' ? 'accepted' : 'rejected'} successfully!`);
        fetchData(); // Refresh the list to reflect the status change
      } else {
        toast.error(response?.data?.message || `Failed to ${action} request.`);
      }
    } catch (err: any) {
      console.error(`Error on ${action} action:`, err);
      toast.error(err.message || `An error occurred while trying to ${action} the request.`);
    } finally {
      setActionLoading(null); // Clear loading state
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    if (userInfo?.role) {
      fetchData();
    }
  }, [userInfo?.role]);

  // Filter and search functionality
  const filteredUsers = usersData.filter(user => {
    const displayStatus = getDisplayStatus(user);
    const matchesSearch = user.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || displayStatus === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Stats calculation
  const stats = {
    total: usersData.length,
    pending: usersData.filter(u => getDisplayStatus(u) === 'pending').length,
    accepted: usersData.filter(u => getDisplayStatus(u) === 'accepted').length,
    rejected: usersData.filter(u => getDisplayStatus(u) === 'rejected').length,
    expired: usersData.filter(u => getDisplayStatus(u) === 'expired').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50/30 p-3 sm:p-4 md:p-6">
      {/* Enhanced Header with gradient and animation */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <div className="bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white flex items-center gap-2 sm:gap-3">
                <Shield className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex-shrink-0" />
                <span className="break-words">
                  {userInfo?.role === 'legacy_creator' ? 'Received Invitations' : 'Legacy Creators Management'}
                </span>
              </h1>
              <p className="text-blue-100 mt-2 text-sm sm:text-base">
                {userInfo?.role === 'legacy_creator' 
                  ? 'Manage invitations to become a trusted contact' 
                  : 'Manage and review legacy creator invitations'
                }
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-300 animate-pulse" />
              <div className="text-white text-center sm:text-left">
                <p className="text-xl sm:text-2xl font-bold">{stats.total}</p>
                <p className="text-xs sm:text-sm text-blue-100">
                  {userInfo?.role === 'legacy_creator' ? 'Total Invitations' : 'Total Creators'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Statistics Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6"
      >
        <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 shadow-md hover:shadow-lg transition-all border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-gray-500 text-xs sm:text-sm truncate">Pending</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">{stats.pending}</p>
            </div>
            <Clock className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-yellow-500 flex-shrink-0" />
          </div>
        </div>
        <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 shadow-md hover:shadow-lg transition-all border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-gray-500 text-xs sm:text-sm truncate">Accepted</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">{stats.accepted}</p>
            </div>
            <UserCheck className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-green-500 flex-shrink-0" />
          </div>
        </div>
        <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 shadow-md hover:shadow-lg transition-all border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-gray-500 text-xs sm:text-sm truncate">Rejected</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">{stats.rejected}</p>
            </div>
            <UserX className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-red-500 flex-shrink-0" />
          </div>
        </div>
        <div className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 shadow-md hover:shadow-lg transition-all border-l-4 border-gray-500">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-gray-500 text-xs sm:text-sm truncate">Expired</p>
              <p className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800">{stats.expired}</p>
            </div>
            <AlertCircle className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-gray-500 flex-shrink-0" />
          </div>
        </div>
      </motion.div>

      {/* Search and Filter Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg sm:rounded-xl shadow-md p-3 sm:p-4 mb-6"
      >
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent transition-all text-sm sm:text-base"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="text-gray-500 w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 sm:py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent transition-all text-sm sm:text-base"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      {loading ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-12 sm:py-16 md:py-20"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full blur-xl opacity-30 animate-pulse" />
            <Loader2 className="h-12 w-12 sm:h-14 sm:w-14 md:h-16 md:w-16 animate-spin text-[#425586] relative z-10" />
          </div>
          <p className="mt-4 text-base sm:text-lg text-gray-600 font-medium text-center px-4">
            {userInfo?.role === 'legacy_creator' ? 'Loading invitations...' : 'Loading legacy creators...'}
          </p>
        </motion.div>
      ) : filteredUsers.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 text-center shadow-lg"
        >
          <Users className="w-16 h-16 sm:w-18 sm:h-18 md:w-20 md:h-20 text-gray-300 mx-auto mb-3 sm:mb-4" />
          <p className="text-lg sm:text-xl font-semibold text-gray-700 mb-2">
            {userInfo?.role === 'legacy_creator' ? 'No invitations found' : 'No legacy creators found'}
          </p>
          <p className="text-sm sm:text-base text-gray-500 px-4">
            {searchTerm || filterStatus !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : userInfo?.role === 'legacy_creator' 
                ? 'You have no pending invitations at the moment'
                : 'Check back later or add new creators'
            }
          </p>
        </motion.div>
      ) : (
        <>
          {/* Desktop Table View */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="hidden lg:block bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-[#425586] to-[#7B68EE]">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      {userInfo?.role === 'legacy_creator' ? 'Invited By' : 'Creator Info'}
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white uppercase tracking-wider">
                      Expires
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-white uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <AnimatePresence>
                    {filteredUsers.map((user, index) => {
                      const displayStatus = getDisplayStatus(user);
                      return (
                        <motion.tr 
                          key={user.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 transition-all"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full bg-gradient-to-r from-[#425586] to-[#7B68EE] flex items-center justify-center text-white font-bold">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-semibold text-gray-900">{user.name}</div>
                                <div className="text-xs text-gray-500">ID: {user.id.slice(0, 8)}...</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-700">{user.email}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                              displayStatus === 'accepted'
                                ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800'
                                : displayStatus === 'rejected'
                                  ? 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800'
                                  : displayStatus === 'expired'
                                    ? 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800'
                                    : 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800'
                            }`}>
                              {displayStatus === 'accepted' && <CheckCircle className="w-3 h-3" />}
                              {displayStatus === 'rejected' && <XCircle className="w-3 h-3" />}
                              {displayStatus === 'expired' && <AlertCircle className="w-3 h-3" />}
                              {displayStatus === 'pending' && <Clock className="w-3 h-3" />}
                              {displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {user.invitationExpires && displayStatus === 'pending' ? (
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Calendar className="w-4 h-4" />
                                {dayjs(user.invitationExpires).fromNow()}
                              </div>
                            ) : (
                              <span className="text-sm text-gray-400">—</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            {displayStatus === 'pending' ? (
                              <div className="flex justify-center gap-2">
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleAcceptReject(user, 'accept')}
                                  disabled={actionLoading === user.id}
                                  className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-md hover:shadow-lg transition-all ${
                                    actionLoading === user.id ? 'opacity-70 cursor-not-allowed' : ''
                                  }`}
                                >
                                  {actionLoading === user.id ? (
                                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                                  )}
                                  Accept
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => handleAcceptReject(user, 'reject')}
                                  disabled={actionLoading === user.id}
                                  className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-md hover:shadow-lg transition-all ${
                                    actionLoading === user.id ? 'opacity-70 cursor-not-allowed' : ''
                                  }`}
                                >
                                  {actionLoading === user.id ? (
                                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <XCircle className="mr-1.5 h-3.5 w-3.5" />
                                  )}
                                  Reject
                                </motion.button>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-400">No actions available</span>
                            )}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Mobile/Tablet Card View */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:hidden space-y-4"
          >
            <AnimatePresence>
              {filteredUsers.map((user, index) => {
                const displayStatus = getDisplayStatus(user);
                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-xl shadow-lg p-4 sm:p-6 hover:shadow-xl transition-all"
                  >
                    {/* Header with Avatar and Name */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-gradient-to-r from-[#425586] to-[#7B68EE] flex items-center justify-center text-white font-bold text-lg sm:text-xl flex-shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{user.name}</h3>
                          <p className="text-xs sm:text-sm text-gray-500 truncate">ID: {user.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full text-xs font-semibold flex-shrink-0 ${
                        displayStatus === 'accepted'
                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800'
                          : displayStatus === 'rejected'
                            ? 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800'
                            : displayStatus === 'expired'
                              ? 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800'
                              : 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800'
                      }`}>
                        {displayStatus === 'accepted' && <CheckCircle className="w-3 h-3" />}
                        {displayStatus === 'rejected' && <XCircle className="w-3 h-3" />}
                        {displayStatus === 'expired' && <AlertCircle className="w-3 h-3" />}
                        {displayStatus === 'pending' && <Clock className="w-3 h-3" />}
                        <span className="hidden sm:inline">{displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1)}</span>
                        <span className="sm:hidden">{displayStatus.charAt(0).toUpperCase()}</span>
                      </span>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-2 mb-3">
                      <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm sm:text-base text-gray-700 truncate">{user.email}</span>
                    </div>

                    {/* Expiry */}
                    {user.invitationExpires && displayStatus === 'pending' && (
                      <div className="flex items-center gap-2 mb-4">
                        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-600">Expires {dayjs(user.invitationExpires).fromNow()}</span>
                      </div>
                    )}

                    {/* Actions */}
                    {displayStatus === 'pending' ? (
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAcceptReject(user, 'accept')}
                          disabled={actionLoading === user.id}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-md hover:shadow-lg transition-all ${
                            actionLoading === user.id ? 'opacity-70 cursor-not-allowed' : ''
                          }`}
                        >
                          {actionLoading === user.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4" />
                          )}
                          Accept
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAcceptReject(user, 'reject')}
                          disabled={actionLoading === user.id}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium text-white bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-md hover:shadow-lg transition-all ${
                            actionLoading === user.id ? 'opacity-70 cursor-not-allowed' : ''
                          }`}
                        >
                          {actionLoading === user.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <XCircle className="h-4 w-4" />
                          )}
                          Reject
                        </motion.button>
                      </div>
                    ) : (
                      <div className="text-center py-2">
                        <span className="text-sm text-gray-400">No actions available</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </div>
  );
};

export default RequestPage;
