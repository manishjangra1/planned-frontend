'use client';

import appServiceInstance from '@/app/services/AppServices';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { 
  Loader2, CheckCircle, XCircle, Clock, AlertCircle, Search, Filter,
  Mail, MoreVertical, ChevronLeft, ChevronRight,
  FileX, TrendingUp, TrendingDown, Eye
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useDebounce } from '@/app/hooks/useDebounce';

dayjs.extend(relativeTime);

// Define an interface for the Financial Advisor Invitation data structure
interface FinancialAdvisorInvitation {
  id: string;
  legacyCreatorId: string;
  legacyCreatorName: string;
  legacyCreatorEmail: string;
  invitationStatus: 'pending' | 'accepted' | 'rejected';
  invitationToken?: string | null;
  invitationExpires?: string | null;
  scheduledDateTime?: string | null;
}

const FinancialAdvisorRequestsPage: React.FC = () => {
  const router = useRouter();
  const userInfo = useAppSelector(getUserInfoData);
  const [loading, setLoading] = useState(false);
  const [invitations, setInvitations] = useState<FinancialAdvisorInvitation[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted' | 'rejected' | 'expired'>('all');
  const [dateFilter, setDateFilter] = useState('30');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Helper function to determine the display status of an invitation
  const getDisplayStatus = (invitation: FinancialAdvisorInvitation) => {
    if (invitation.invitationStatus === 'pending' && invitation.invitationExpires) {
      const expiryDate = dayjs(invitation.invitationExpires);
      if (expiryDate.isBefore(dayjs())) {
        return 'expired';
      }
    }
    return invitation.invitationStatus;
  };

  // Function to fetch received invitations
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await appServiceInstance.getFinancialAdvisorReceivedInvitations();
      console.log('Received financial advisor invitations:', response);
      if (response?.status === 200) {
        const receivedInvitations = response.data?.data?.receivedInvitations || [];
        const transformedData = receivedInvitations.map((invitation: any) => ({
          id: invitation.id,
          legacyCreatorId: invitation.legacyCreatorId,
          legacyCreatorName: invitation.legacyCreatorName,
          legacyCreatorEmail: invitation.legacyCreatorEmail,
          invitationStatus: invitation.status,
          invitationToken: invitation.invitationToken,
          invitationExpires: invitation.invitationExpires,
          scheduledDateTime: invitation.scheduledDateTime
        }));
        setInvitations(transformedData);
      } else {
        toast.error(response?.data?.message || 'Failed to fetch financial advisor invitations.');
      }
    } catch (err: any) {
      console.error('Error fetching financial advisor invitations:', err);
      toast.error(err.message || 'An unexpected error occurred while fetching financial advisor invitations.');
    } finally {
      setLoading(false);
    }
  };

  // Function to handle accept/reject actions
  const handleAcceptReject = async (invitation: FinancialAdvisorInvitation, action: 'accept' | 'reject') => {
    if (getDisplayStatus(invitation) !== 'pending') {
      toast.error('This invitation is no longer pending or has expired.');
      return;
    }

    if (!invitation.invitationToken) {
      toast.error('Invitation token is missing for this action.');
      return;
    }

    setActionLoading(invitation.id);
    try {
      const payload = {
        legacyCreatorId: invitation.legacyCreatorId,
        invitationToken: invitation.invitationToken,
      };
      
      let response;
      if (action === 'accept') {
        response = await appServiceInstance.acceptFinancialAdvisorInvitation(payload);
      } else {
        response = await appServiceInstance.rejectFinancialAdvisorInvitation(payload);
      }

      if (response?.status === 200) {
        toast.success(`Invitation ${action === 'accept' ? 'accepted' : 'rejected'} successfully!`);
        fetchData();
      } else {
        toast.error(response?.data?.message || `Failed to ${action} invitation.`);
      }
    } catch (err: any) {
      console.error(`Error on ${action} action:`, err);
      toast.error(err.message || `An error occurred while trying to ${action} the invitation.`);
    } finally {
      setActionLoading(null);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    if (userInfo?.role) {
      fetchData();
    }
  }, [userInfo?.role]);

  // Filter and search functionality
  const filteredInvitations = invitations.filter(invitation => {
    const displayStatus = getDisplayStatus(invitation);
    const matchesSearch = invitation.legacyCreatorName.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                          invitation.legacyCreatorEmail.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                          invitation.legacyCreatorId.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || displayStatus === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Calculate stats
  const stats = {
    total: invitations.length,
    pending: invitations.filter(i => getDisplayStatus(i) === 'pending').length,
    accepted: invitations.filter(i => getDisplayStatus(i) === 'accepted').length,
    rejected: invitations.filter(i => getDisplayStatus(i) === 'rejected').length,
    expired: invitations.filter(i => getDisplayStatus(i) === 'expired').length
  };

  // Calculate acceptance rate
  const acceptanceRate = stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0;

  // Pagination
  const totalPages = Math.ceil(filteredInvitations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedInvitations = filteredInvitations.slice(startIndex, endIndex);

  // Calculate days until expiry
  const getDaysUntilExpiry = (expiryDate: string | null | undefined) => {
    if (!expiryDate) return null;
    const days = dayjs(expiryDate).diff(dayjs(), 'day');
    return days > 0 ? `${days} Days` : 'Expired';
  };

  // Format sending date
  const formatSendingDate = (date: string | null | undefined) => {
    if (!date) return null;
    return dayjs(date).format('MMM DD, YYYY');
  };

  // Get user initials for avatar
  const getUserInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="p-6 space-y-6">
        {/* Received Invitations Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-[#1E293B] to-[#334155] rounded-2xl p-6 shadow-xl"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#3B82F6] rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Received Invitations</h2>
                <p className="text-sm text-gray-300">
                  Monitor and manage professional requests to become a financial advisor on your platform.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-8">
              <div className="text-right">
                <p className="text-4xl font-bold text-white">{stats.total}</p>
                <p className="text-sm text-gray-300 mt-1">TOTAL INVITATIONS</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-green-400">{acceptanceRate}%</p>
                <p className="text-sm text-gray-300 mt-1">ACCEPTANCE RATE</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Compact Status Overview Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg shadow-sm flex-shrink-0">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 mb-1">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-green-700 rounded-lg shadow-sm flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 mb-1">Accepted</p>
                <p className="text-2xl font-bold text-gray-900">{stats.accepted}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-red-500 to-red-700 rounded-lg shadow-sm flex-shrink-0">
                <XCircle className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 mb-1">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">{stats.rejected}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-700 rounded-lg shadow-sm flex-shrink-0">
                <FileX className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 mb-1">Expired</p>
                <p className="text-2xl font-bold text-gray-900">{stats.expired}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Search and Filter Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl p-4 shadow-md"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, email or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="365">Last Year</option>
            </select>
            <button className="px-4 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </button>
          </div>
        </motion.div>

        {/* Data Table */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#425586]" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-xl shadow-md overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      INVITED BY
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      CONTACT INFORMATION
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      STATUS
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      INVITATION DATE
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <AnimatePresence>
                    {paginatedInvitations.map((invitation, index) => {
                      const displayStatus = getDisplayStatus(invitation);
                      const daysUntilExpiry = getDaysUntilExpiry(invitation.invitationExpires);
                      return (
                        <motion.tr
                          key={invitation.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                                {getUserInitials(invitation.legacyCreatorName)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-900">{invitation.legacyCreatorName}</p>
                                <p className="text-xs text-gray-500">ID: {invitation.legacyCreatorId.slice(0, 12)}...</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-700">{invitation.legacyCreatorEmail}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                              displayStatus === 'accepted'
                                ? 'bg-green-100 text-green-800'
                                : displayStatus === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : displayStatus === 'expired'
                                    ? 'bg-gray-100 text-gray-800'
                                    : 'bg-orange-100 text-orange-800'
                            }`}>
                              <span className={`w-2 h-2 rounded-full ${
                                displayStatus === 'accepted'
                                  ? 'bg-green-500'
                                  : displayStatus === 'rejected'
                                    ? 'bg-red-500'
                                    : displayStatus === 'expired'
                                      ? 'bg-gray-500'
                                      : 'bg-orange-500'
                              }`}></span>
                              {displayStatus.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {formatSendingDate(invitation.scheduledDateTime) ? (
                              <span className="text-sm text-gray-700">{formatSendingDate(invitation.scheduledDateTime)}</span>
                            ) : (
                              <span className="text-sm text-gray-400">—</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            {displayStatus === 'pending' ? (
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleAcceptReject(invitation, 'accept')}
                                  disabled={actionLoading === invitation.id}
                                  className="px-4 py-1.5 bg-green-600 text-white text-xs font-semibold rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                                >
                                  {actionLoading === invitation.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin inline" />
                                  ) : (
                                    'APPROVE'
                                  )}
                                </button>
                                <button
                                  onClick={() => handleAcceptReject(invitation, 'reject')}
                                  disabled={actionLoading === invitation.id}
                                  className="px-4 py-1.5 bg-gray-200 text-gray-700 text-xs font-semibold rounded hover:bg-gray-300 transition-colors disabled:opacity-50"
                                >
                                  DENY
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => router.push('/financial-advisor-requests/demo-vault')}
                                  className="px-4 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                                  title="View Details"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Details
                                </button>
                                {/* <button className="p-1.5 hover:bg-gray-100 rounded transition-colors">
                                  <MoreVertical className="w-4 h-4 text-gray-400" />
                                </button> */}
                              </div>
                            )}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredInvitations.length)} of {filteredInvitations.length} results
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 text-gray-600" />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? 'bg-[#425586] text-white'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <>
                      <span className="px-2 text-gray-500">...</span>
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        className="px-3 py-1.5 rounded text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-12 py-6 text-center border-t border-gray-200 bg-white">
        <p className="text-sm text-gray-600">
          © 2024 FinAdvisor Professional Platform. All rights reserved. Built with precision and trust.
        </p>
      </footer>
    </div>
  );
};

export default FinancialAdvisorRequestsPage;
