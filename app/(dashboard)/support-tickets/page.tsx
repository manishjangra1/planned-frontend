'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  HelpCircle,
  Search,
  Calendar,
  Filter,
  Plus,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  X,
  Eye,
  Send
} from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import SupportTicketDialog from '@/app/components/popups/SupportTicketDialog';
// import { usePageAccess } from '@/app/hooks/usePageAccess'; // Removed - no longer needed
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useDebounce } from '@/app/hooks/useDebounce';

interface Ticket {
  _id: string;
  relationship: string;
  description: string;
  status?: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority?: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
  response?: string;
  resolvedAt?: string;
  type?: string;
  userId?: any;
  adminResponse?: string;
}

const SupportTicketsPage: React.FC = () => {
  // Temporarily disabled to prevent logout issues
  // usePageAccess();

  const userInfo = useAppSelector(getUserInfoData);
  const userRole = typeof userInfo?.role === 'string' ? userInfo?.role : userInfo?.role?.name;
  const isStaff = userRole === 'admin' || userRole === 'subadmin';
  const isAdmin = userRole === 'admin'; // Keep isAdmin for specific admin-only UI if any


  const [tickets, setTickets] = useState<Ticket[]>([]);

  // Mock data for testing - remove this when API is working
  const useMockData = false; // Set to true to test with mock data
  const [loading, setLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [expandedTickets, setExpandedTickets] = useState<Set<string>>(new Set());
  const [localTickets, setLocalTickets] = useState<Ticket[]>([]); // Store locally created tickets

  // Responsive state management
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // Fetch tickets
  const fetchTickets = async () => {
    setLoading(true);
    try {
      // Use different endpoint based on user role
      const response = isStaff
        ? await appServiceInstance.getSupportTickets()
        : await appServiceInstance.getUserTickets();
      console.log('Support tickets response:', response); // Debug log

      if (response?.status === 200) {
        // Check different possible response structures
        let ticketsData = [];

        // Try different possible data structures
        if (response.data?.data?.reports) {
          ticketsData = response.data.data.reports;
        } else if (response.data?.data?.tickets) {
          ticketsData = response.data.data.tickets;
        } else if (Array.isArray(response.data?.data)) {
          ticketsData = response.data.data;
        } else if (response.data?.reports) {
          ticketsData = response.data.reports;
        } else if (response.data?.tickets) {
          ticketsData = response.data.tickets;
        }

        console.log('Extracted tickets data:', ticketsData); // Debug log
        setTickets(Array.isArray(ticketsData) ? ticketsData : []);

        if (!Array.isArray(ticketsData) || ticketsData.length === 0) {
          console.log('No tickets found in response');
        }
      } else {
        console.error('Failed response status:', response?.status);
        toast.error('Failed to fetch support tickets');
        setTickets([]);
      }
    } catch (error: any) {
      console.error('Error fetching tickets:', error);
      // Don't show error for 403 as it's handled above
      if (error?.response?.status !== 403) {
        toast.error(error?.message || 'Failed to fetch support tickets');
      }
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  // Mock data for testing
  const mockTickets: Ticket[] = [
    {
      _id: '1',
      relationship: 'Account Issue',
      description: 'I am unable to access my gallery section. When I click on it, nothing happens.',
      status: 'open',
      priority: 'high',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      _id: '2',
      relationship: 'Payment Question',
      description: 'I need help understanding the difference between the plans. Can someone explain?',
      status: 'resolved',
      priority: 'medium',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
      adminResponse: 'Thank you for your question. The main differences are in the features available. The Premium plan includes video obituaries and extended storage.',
      resolvedAt: new Date().toISOString(),
    }
  ];

  // Responsive detection
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
      setIsDesktop(width >= 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    if (useMockData) {
      // Use mock data for testing
      setTickets(mockTickets);
    } else {
      // Fetch real data from API
      fetchTickets();
    }
  }, [isStaff]);

  // Toggle expanded state
  const toggleExpanded = (ticketId: string) => {
    setExpandedTickets(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ticketId)) {
        newSet.delete(ticketId);
      } else {
        newSet.add(ticketId);
      }
      return newSet;
    });
  };

  // Filter and sort tickets
  const filteredAndSortedTickets = useMemo(() => {
    // Combine fetched tickets with locally created tickets
    const combinedMap = new Map();
    [...localTickets, ...tickets].forEach(ticket => {
      if (!combinedMap.has(ticket._id)) {
        combinedMap.set(ticket._id, ticket);
      }
    });
    const allTickets = Array.from(combinedMap.values());

    let filtered = [...allTickets];

    // Search filter (using debounced value)
    if (debouncedSearchTerm) {
      filtered = filtered.filter(ticket =>
        ticket.relationship?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        ticket.description?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        ticket._id?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(ticket => ticket.status === statusFilter);
    }

    // Date range filter
    if (fromDate) {
      filtered = filtered.filter(ticket =>
        new Date(ticket.createdAt) >= new Date(fromDate)
      );
    }
    if (toDate) {
      const endDate = new Date(toDate);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(ticket =>
        new Date(ticket.createdAt) <= endDate
      );
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'date-asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

    return filtered;
  }, [tickets, localTickets, debouncedSearchTerm, statusFilter, fromDate, toDate, sortBy]);

  // Format date
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  // Get status color and icon
  const getStatusConfig = (status?: string) => {
    switch (status || 'open') {
      case 'open':
        return {
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: <AlertCircle className="w-4 h-4" />,
          label: 'Open'
        };
      case 'in-progress':
        return {
          color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
          icon: <Clock className="w-4 h-4" />,
          label: 'In Progress'
        };
      case 'resolved':
        return {
          color: 'bg-green-50 text-green-700 border-green-200',
          icon: <CheckCircle className="w-4 h-4" />,
          label: 'Resolved'
        };
      case 'closed':
        return {
          color: 'bg-gray-50 text-gray-700 border-gray-200',
          icon: <X className="w-4 h-4" />,
          label: 'Closed'
        };
      default:
        return {
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: <AlertCircle className="w-4 h-4" />,
          label: 'Open'
        };
    }
  };

  // Get priority color
  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setFromDate('');
    setToDate('');
    setStatusFilter('all');
    setSortBy('date-desc');
  };

  // Calculate statistics
  const stats = useMemo(() => {
    const open = tickets.filter(t => !t.status || t.status === 'open').length;
    const inProgress = tickets.filter(t => t.status === 'in-progress').length;
    const resolved = tickets.filter(t => t.status === 'resolved').length;
    const closed = tickets.filter(t => t.status === 'closed').length;

    return { open, inProgress, resolved, closed, total: tickets.length };
  }, [tickets]);

  return (
    <div className={`min-h-screen bg-gray-50 ${isMobile ? 'p-3' : isTablet ? 'p-4' : 'p-6'}`}>
      {/* Header */}
      <div className={`bg-white rounded-xl ${isMobile ? 'p-4' : 'p-6'} mb-6 shadow-sm border border-gray-200`}>
        <div className={`flex ${isMobile ? 'flex-col gap-4' : 'flex-wrap gap-4 justify-between items-center'}`}>
          <div className={isMobile ? 'text-center' : ''}>
            <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-800 ${isMobile ? 'mb-1' : 'mb-1'}`}>Support Tickets</h1>
            <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600`}>
              {isStaff ? 'Manage and respond to support tickets' : 'Manage and track your support requests'}
            </p>
          </div>
          <div className={`flex ${isMobile ? 'flex-col gap-2' : 'gap-2'}`}>
            <button
              onClick={fetchTickets}
              className={`${isMobile ? 'px-4 py-2 text-sm' : 'px-4 py-2'} bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:shadow-md transition-all duration-300 flex items-center gap-2 ${isMobile ? 'w-full justify-center' : ''}`}
            >
              <RefreshCw className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'}`} />
              Refresh
            </button>
            {!isStaff && (
              <button
                onClick={() => setShowCreateDialog(true)}
                className={`${isMobile ? 'px-4 py-2 text-sm' : 'px-4 py-2'} bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 flex items-center gap-2 ${isMobile ? 'w-full justify-center' : ''}`}
              >
                <Plus className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'}`} />
                New Ticket
              </button>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className={`grid ${isMobile ? 'grid-cols-2 gap-3' : isTablet ? 'grid-cols-3 gap-4' : 'grid-cols-2 md:grid-cols-5 gap-4'} ${isMobile ? 'mt-4' : 'mt-6'}`}>
          <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-4'} hover:shadow-md transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>Total</p>
                <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-gray-900 ${isMobile ? 'mt-1' : 'mt-1'}`}>{stats.total}</p>
              </div>
              <div className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-gray-50`}>
                <MessageSquare className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-500`} />
              </div>
            </div>
          </div>
          <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-4'} hover:shadow-md transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>Open</p>
                <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-blue-600 ${isMobile ? 'mt-1' : 'mt-1'}`}>{stats.open}</p>
              </div>
              <div className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-blue-50`}>
                <AlertCircle className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-blue-500`} />
              </div>
            </div>
          </div>
          <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-4'} hover:shadow-md transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>In Progress</p>
                <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-yellow-600 ${isMobile ? 'mt-1' : 'mt-1'}`}>{stats.inProgress}</p>
              </div>
              <div className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-yellow-50`}>
                <Clock className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-yellow-500`} />
              </div>
            </div>
          </div>
          <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-4'} hover:shadow-md transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>Resolved</p>
                <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-green-600 ${isMobile ? 'mt-1' : 'mt-1'}`}>{stats.resolved}</p>
              </div>
              <div className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-green-50`}>
                <CheckCircle className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-green-500`} />
              </div>
            </div>
          </div>
          <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-4'} hover:shadow-md transition-all`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>Closed</p>
                <p className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-gray-600 ${isMobile ? 'mt-1' : 'mt-1'}`}>{stats.closed}</p>
              </div>
              <div className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-gray-50`}>
                <X className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-500`} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`bg-white rounded-xl ${isMobile ? 'p-4' : 'p-6'} mb-6 shadow-sm border border-gray-200`}>
        <div className={`flex items-center gap-2 ${isMobile ? 'mb-3' : 'mb-4'}`}>
          <Filter className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-[#425586]`} />
          <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800`}>Filters</h3>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : isTablet ? 'grid-cols-2 gap-4' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4'}`}>
          {/* Search */}
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${isMobile ? 'w-4 h-4' : 'w-4 h-4'} text-gray-400`} />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full ${isMobile ? 'pl-10 pr-4 py-3 text-sm' : 'pl-10 pr-4 py-2'} border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all`}
            />
          </div>

          {/* From Date */}
          <div>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={`w-full ${isMobile ? 'px-4 py-3 text-sm' : 'px-4 py-2'} border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all`}
              placeholder="From date"
            />
          </div>

          {/* To Date */}
          <div>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className={`w-full ${isMobile ? 'px-4 py-3 text-sm' : 'px-4 py-2'} border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all`}
              placeholder="To date"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`w-full ${isMobile ? 'px-4 py-3 text-sm' : 'px-4 py-2'} border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all`}
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            {/* <option value="in-progress">In Progress</option> */}
            <option value="resolved">Resolved</option>
            {/* <option value="closed">Closed</option> */}
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={`w-full ${isMobile ? 'px-4 py-3 text-sm' : 'px-4 py-2'} border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#425586]/20 focus:border-[#425586] transition-all`}
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            {/* <option value="status">Status</option> */}
          </select>
        </div>

        {/* Active Filters */}
        {(searchTerm || fromDate || toDate || statusFilter !== 'all') && (
          <div className={`${isMobile ? 'mt-3' : 'mt-4'} flex items-center gap-2`}>
            <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600`}>Active filters:</span>
            <button
              onClick={clearFilters}
              className={`${isMobile ? 'text-xs' : 'text-sm'} text-[#425586] hover:text-[#4A90E2] font-medium`}
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Tickets List */}
      <div className={`${isMobile ? 'space-y-3' : 'space-y-4'}`}>
        {loading ? (
          <div className={`bg-white rounded-xl ${isMobile ? 'p-8' : 'p-12'} text-center shadow-sm border border-gray-200`}>
            <div className={`animate-spin rounded-full ${isMobile ? 'h-8 w-8' : 'h-10 w-10'} border-t-2 border-b-2 border-[#425586] mx-auto`}></div>
            <p className={`${isMobile ? 'mt-3 text-sm' : 'mt-4'} text-gray-600`}>Loading tickets...</p>
          </div>
        ) : filteredAndSortedTickets.length === 0 ? (
          <div className={`bg-white rounded-xl ${isMobile ? 'p-8' : 'p-12'} text-center shadow-sm border border-gray-200`}>
            <MessageSquare className={`${isMobile ? 'w-10 h-10' : 'w-12 h-12'} text-gray-300 mx-auto ${isMobile ? 'mb-3' : 'mb-4'}`} />
            <p className={`${isMobile ? 'text-sm' : ''} text-gray-600 font-medium`}>No support tickets found</p>
            <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-500 ${isMobile ? 'mt-1' : 'mt-2'}`}>
              {searchTerm || fromDate || toDate || statusFilter !== 'all'
                ? 'Try adjusting your filters'
                : isStaff
                  ? 'No support tickets have been submitted yet'
                  : 'Click "New Ticket" to create your first support request'}
            </p>
          </div>
        ) : (
          filteredAndSortedTickets.map((ticket) => {
            const statusConfig = getStatusConfig(ticket.status || 'open');
            const isExpanded = expandedTickets.has(ticket._id);

            return (
              <div key={ticket._id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all">
                <div
                  className={`${isMobile ? 'p-4' : 'p-6'} cursor-pointer`}
                  onClick={() => toggleExpanded(ticket._id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className={`flex ${isMobile ? 'flex-col gap-2' : 'items-center gap-3'} ${isMobile ? 'mb-3' : 'mb-2'}`}>
                        <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800`}>
                          {ticket.relationship || 'Support Request'}
                        </h3>
                        <div className={`flex ${isMobile ? 'flex-wrap gap-2' : 'items-center gap-3'}`}>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full ${isMobile ? 'text-[10px]' : 'text-xs'} font-medium border ${statusConfig.color}`}>
                            {statusConfig.icon}
                            {statusConfig.label}
                          </span>
                          {ticket.priority && (
                            <span className={`px-2 py-1 rounded-full ${isMobile ? 'text-[10px]' : 'text-xs'} font-medium ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority.toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>

                      <p className={`text-gray-600 ${isMobile ? 'text-xs' : 'text-sm'} line-clamp-2 ${isMobile ? 'mb-3' : 'mb-3'}`}>
                        {ticket.description}
                      </p>

                      <div className={`flex ${isMobile ? 'flex-col gap-2' : 'items-center gap-4'} ${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500`}>
                        <div className="flex items-center gap-1">
                          <Calendar className={`${isMobile ? 'w-3 h-3' : 'w-3 h-3'}`} />
                          <span>Created: {formatDate(ticket.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className={`${isMobile ? 'w-3 h-3' : 'w-3 h-3'}`} />
                          <span>Updated: {formatDate(ticket.updatedAt)}</span>
                        </div>
                        <div className="text-gray-400">
                          ID: #{ticket._id.slice(-8)}
                        </div>
                      </div>
                    </div>

                    <button className={`${isMobile ? 'p-2' : 'p-2'} hover:bg-gray-50 rounded-lg transition-colors`}>
                      {isExpanded ? (
                        <ChevronUp className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-400`} />
                      ) : (
                        <ChevronDown className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-gray-400`} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className={`border-t border-gray-200 bg-gray-50 ${isMobile ? 'p-4' : 'p-6'}`}>
                    <div className={`${isMobile ? 'space-y-3' : 'space-y-4'}`}>
                      <div>
                        <h4 className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700 ${isMobile ? 'mb-1' : 'mb-2'}`}>Full Description</h4>
                        <p className={`text-gray-600 ${isMobile ? 'text-xs' : 'text-sm'} whitespace-pre-wrap`}>
                          {ticket.description}
                        </p>
                      </div>

                      {(ticket.response || ticket.adminResponse) && (
                        <div>
                          <h4 className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700 ${isMobile ? 'mb-1' : 'mb-2'}`}>Support Response</h4>
                          <div className={`bg-white rounded-lg ${isMobile ? 'p-3' : 'p-4'} border border-gray-200`}>
                            <p className={`text-gray-600 ${isMobile ? 'text-xs' : 'text-sm'} whitespace-pre-wrap`}>
                              {ticket.response || ticket.adminResponse}
                            </p>
                          </div>
                        </div>
                      )}

                      {ticket.resolvedAt && (
                        <div className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500`}>
                          Resolved on: {formatDate(ticket.resolvedAt)}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Support Ticket Dialog */}
      <SupportTicketDialog
        open={showCreateDialog}
        setOpen={(open) => {
          setShowCreateDialog(open);
          if (!open) {
            // Refresh tickets after closing dialog
            fetchTickets();
          }
        }}
        onSuccess={(newTicket) => {
          // Add the new ticket to the local state
          // setLocalTickets(prev => [newTicket, ...prev]);
          // Also add to main tickets array for immediate display
          setTickets(prev => [newTicket, ...prev]);
          toast.success('Your ticket has been created successfully!');
        }}
      />
    </div>
  );
};

export default SupportTicketsPage;