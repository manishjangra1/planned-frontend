'use client';
import appServiceInstance from '@/app/services/AppServices';
import { formatDateTime as formatDate } from '@/app/utils/helpers';
import React, { useEffect, useState, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  Avatar,
  Tooltip
} from '@mui/material';
import {
  RefreshCcw,
  Eye,
  X,
  Search,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Mail,
  Calendar,
  FileText,
  Tag,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
  Activity,
  TrendingUp,
  ArrowUpRight,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { useDebounce } from '@/app/hooks/useDebounce';

interface Report {
  _id: string;
  name: string;
  email: string;
  relationship: string;
  description: string;
  adminResponse: string | null;
  priority: 'low' | 'medium' | 'high';
  user: {
    _id: string;
    email: string;
    name: string;
  } | null;
  type: 'ticket' | 'contact';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  createdAt: string;
}

const ReportsPage = () => {
  const [allData, setAllData] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
    limit: 10
  });
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [params, setParams] = useState({
    page: 1,
    limit: 10,
    search: '',
    type: '',
    status: ''
  });
  const [updateStatusLoading, setUpdateStatusLoading] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState('');
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await appServiceInstance.getAllSupportTicketsAdmin(params);
      if (response.status === 200) {
        setAllData(response.data.data.reports || []);
        const apiPagination = response.data.data.pagination;
        if (apiPagination) {
          setPagination({
            currentPage: apiPagination.page,
            totalPages: apiPagination.totalPages,
            total: apiPagination.total,
            limit: apiPagination.limit
          });
        }
      } else {
        throw new Error('Failed to fetch reports');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  }, [params]);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setParams(prev => ({ ...prev, page: value }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };


  const formatShortDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const handleViewDetails = (report: Report) => {
    setSelectedReport(report);
    setDetailsDialogOpen(true);
  };

  const handleCloseDetailsDialog = () => {
    setDetailsDialogOpen(false);
    setSelectedReport(null);
  };

  const getNextStatus = (current: string): string => {
    switch (current) {
      case 'open': return 'in-progress';
      case 'in-progress': return 'resolved';
      case 'resolved': return 'closed';
      case 'closed': return 'open';
      default: return 'open';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'open': return 'Open';
      case 'in-progress': return 'In Progress';
      case 'resolved': return 'Resolved';
      case 'closed': return 'Closed';
      default: return status;
    }
  };

  const handleUpdateStatus = async (reportId: string, currentStatus: string) => {
    const newStatus = getNextStatus(currentStatus);

    // Optimistically update the UI
    const previousData = [...allData];
    setAllData(previousData.map(report =>
      report._id === reportId ? { ...report, status: newStatus as Report['status'] } : report
    ));

    setUpdateStatusLoading(true);
    setSelectedReportId(reportId);

    try {
      const response = await appServiceInstance.updateReportStatus(reportId, { status: newStatus, adminResponse: '' });
      if (response?.status === 200) {
        toast.success(`Report status updated to ${getStatusLabel(newStatus)}`);
      } else {
        throw new Error('Failed to update report status');
      }
    } catch (err: any) {
      // Revert optimistic update on failure
      setAllData(previousData);
      console.error('Error updating report status:', err);
      toast.error(err.message || 'Failed to update report status');
    } finally {
      setUpdateStatusLoading(false);
      setSelectedReportId('');
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Update params when debounced search term changes
  useEffect(() => {
    setParams(prev => ({ ...prev, search: debouncedSearchTerm, page: 1 }));
  }, [debouncedSearchTerm]);

  // Fetch data when params change
  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const openCount = allData.filter(r => r.status === 'open').length;
  const inProgressCount = allData.filter(r => r.status === 'in-progress').length;
  const resolvedCount = allData.filter(r => r.status === 'resolved').length;
  const closedCount = allData.filter(r => r.status === 'closed').length;
  const doneCount = resolvedCount + closedCount;
  const responseRate = pagination.total > 0 ? Math.round((doneCount / pagination.total) * 100) : 0;

  return (
    <div className="p-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Support Tickets</h1>
          <p className="text-sm text-gray-600 mt-1">Manage customer inquiries and support requests</p>
        </div>
        <button
          onClick={fetchAllData}
          className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition duration-300"
        >
          <RefreshCcw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Stats Cards - Theme Design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Tickets</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pagination.total}</p>
              <p className="text-xs text-gray-400 mt-1">All time</p>
            </div>
            <div className="p-3 rounded-xl bg-[#425586]/10">
              <MessageSquare className="w-6 h-6 text-[#425586]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Open</p>
              <p className="text-3xl font-bold text-amber-600 mt-2">{openCount}</p>
              <p className="text-xs text-gray-400 mt-1">Active now</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50">
              <AlertCircle className="w-6 h-6 text-amber-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Resolved</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{resolvedCount}</p>
              <p className="text-xs text-gray-400 mt-1">Completed</p>
            </div>
            <div className="p-3 rounded-xl bg-green-50">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Response Rate</p>
              <p className="text-3xl font-bold text-[#4A90E2] mt-2">{responseRate}%</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] h-2 rounded-full transition duration-500"
                  style={{ width: `${responseRate}%` }}></div>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#4A90E2]/10">
              <Activity className="w-6 h-6 text-[#4A90E2]" />
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Filters */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
        <div className="flex flex-wrap gap-3 items-center">
          <TextField
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={handleSearchChange}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search className="w-4 h-4 text-gray-400" />
                </InputAdornment>
              ),
              className: "rounded-lg"
            }}
            sx={{
              minWidth: 250,
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#4A90E2',
                },
              }
            }}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={params.type}
              onChange={(e) => setParams(prev => ({ ...prev, type: e.target.value, page: 1 }))}
              displayEmpty
              className="rounded-lg"
            >
              <MenuItem value="">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  All Types
                </div>
              </MenuItem>
              <MenuItem value="ticket">Ticket</MenuItem>
              <MenuItem value="contact">Contact</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <Select
              value={params.status}
              onChange={(e) => setParams(prev => ({ ...prev, status: e.target.value, page: 1 }))}
              displayEmpty
              className="rounded-lg"
            >
              <MenuItem value="">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  All Status
                </div>
              </MenuItem>
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="in-progress">In Progress</MenuItem>
              <MenuItem value="resolved">Resolved</MenuItem>
              <MenuItem value="closed">Closed</MenuItem>
            </Select>
          </FormControl>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} className="rounded-lg">
          {error}
        </Alert>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        <Table>
          <TableHead>
            <TableRow className="bg-gray-50 border-b border-gray-200">
              <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Customer</TableCell>
              <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Subject</TableCell>
              <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Status</TableCell>
              <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Date</TableCell>
              <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="!py-12">
                  <CircularProgress size={40} className="text-[#425586]" />
                  <Typography className="mt-2 text-gray-500">Loading tickets...</Typography>
                </TableCell>
              </TableRow>
            ) : allData?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" className="!py-12">
                  <div className="text-gray-400">
                    <MessageSquare className="w-16 h-16 mx-auto mb-3 text-gray-300" />
                    <Typography variant="h6" className="text-gray-500 mb-1">No tickets found</Typography>
                    <Typography variant="body2" className="text-gray-400">
                      Tickets will appear here when customers submit them
                    </Typography>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              allData.map((report, index) => (
                <TableRow
                  key={index}
                  className="hover:bg-blue-50/10 transition duration-300 border-b border-gray-100 group"
                >
                  <TableCell className="!py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-medium text-sm shadow-sm">
                          {getInitials(report.name)}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white shadow-sm"
                          style={{
                            backgroundColor: report.status === 'open' ? '#F59E0B' : report.status === 'in-progress' ? '#F97316' : report.status === 'resolved' ? '#10B981' : '#6B7280'
                          }}></div>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800 text-sm">
                          {report.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {report.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="!py-4">
                    <div>
                      <button
                        onClick={() => handleViewDetails(report)}
                        className="font-semibold text-gray-800 text-sm hover:text-[#425586] transition-colors cursor-pointer inline-flex items-center gap-1.5 group/link"
                      >
                        {report.relationship || 'Support Request'}
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#4A90E2] opacity-0 group-hover/link:opacity-100 transition transform" />
                      </button>
                      <div className="mt-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium rounded-md bg-[#425586]/10 text-[#425586]">
                          <Tag className="w-3 h-3" />
                          {report.type === 'ticket' ? 'Ticket' : 'Contact'}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="!py-4">
                    <div className="flex flex-col gap-1.5">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                        report.status === 'open' ? 'bg-amber-100 text-amber-700'
                        : report.status === 'in-progress' ? 'bg-orange-100 text-orange-700'
                        : report.status === 'resolved' ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                      }`}>
                        {report.status === 'open' ? (
                          <><div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></div>Open</>
                        ) : report.status === 'in-progress' ? (
                          <><Clock className="w-3.5 h-3.5" />In Progress</>
                        ) : report.status === 'resolved' ? (
                          <><CheckCircle className="w-3.5 h-3.5" />Resolved</>
                        ) : (
                          <><X className="w-3.5 h-3.5" />Closed</>
                        )}
                      </div>
                      {report.priority && (
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold w-fit ${
                          report.priority === 'high' ? 'bg-red-50 text-red-600'
                          : report.priority === 'medium' ? 'bg-yellow-50 text-yellow-600'
                          : 'bg-green-50 text-green-600'
                        }`}>
                          {report.priority.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="!py-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <div>
                        <div className="text-xs font-medium text-gray-700">
                          {new Date(report.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {new Date(report.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="!py-4">
                    <div className="flex items-center justify-center gap-2">
                      <Tooltip title="View Details" placement="top">
                        <button
                          onClick={() => handleViewDetails(report)}
                          className="p-2 rounded-lg hover:bg-[#425586]/10 transition duration-200 text-[#425586] hover:text-[#425586]"
                        >
                          <Eye size={16} />
                        </button>
                      </Tooltip>
                      <button
                        onClick={() => handleUpdateStatus(report._id, report.status)}
                        disabled={updateStatusLoading && selectedReportId === report._id}
                        className={`
                            px-4 py-1.5 rounded-md text-xs font-medium transition duration-200 hover:shadow-md
                            ${report.status === 'open' || report.status === 'in-progress'
                            ? 'bg-[#425586] text-white hover:bg-[#425586]/90'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }
                            ${updateStatusLoading && selectedReportId === report._id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                          `}
                        title={`Mark as ${getStatusLabel(getNextStatus(report.status))}`}
                      >
                        {getStatusLabel(getNextStatus(report.status))}
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Enhanced Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-between items-center mt-4 bg-white rounded-lg p-3 border border-gray-200">
          <Typography variant="body2" className="text-gray-600 font-medium">
            Showing {((params.page - 1) * params.limit) + 1}-{Math.min(params.page * params.limit, pagination.total)} of {pagination.total} tickets
          </Typography>
          <Pagination
            count={pagination.totalPages}
            page={pagination.currentPage}
            onChange={handlePageChange}
            color="primary"
            className="[&_.Mui-selected]:bg-gradient-to-r [&_.Mui-selected]:from-[#425586] [&_.Mui-selected]:to-[#4A90E2]"
          />
        </div>
      )}

      {/* Modern Theme-Styled Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={handleCloseDetailsDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          className: "!rounded-2xl overflow-hidden shadow-2xl"
        }}
      >
        <div className="bg-gradient-to-r from-[#425586] to-[#4A90E2] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Ticket Details</h2>
              <p className="text-white/80 text-sm mt-1">View and manage support ticket</p>
            </div>
            <IconButton
              onClick={handleCloseDetailsDialog}
              size="small"
              className="text-white hover:bg-white/20 rounded-lg"
            >
              <X size={20} />
            </IconButton>
          </div>
        </div>

        <DialogContent className="!p-6">
          {selectedReport && (
            <div className="space-y-5">
              {/* Customer Info Section */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-semibold text-lg shadow-md">
                    {getInitials(selectedReport.name)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{selectedReport.name}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
                      <Mail className="w-4 h-4" />
                      {selectedReport.email}
                    </p>
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                  selectedReport.status === 'open' ? 'bg-amber-100 text-amber-700'
                  : selectedReport.status === 'in-progress' ? 'bg-orange-100 text-orange-700'
                  : selectedReport.status === 'resolved' ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
                }`}>
                  <span className="flex items-center gap-2">
                    {selectedReport.status === 'open' && <><div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>Open Ticket</>}
                    {selectedReport.status === 'in-progress' && <><Clock className="w-4 h-4" />In Progress</>}
                    {selectedReport.status === 'resolved' && <><CheckCircle className="w-4 h-4" />Resolved</>}
                    {selectedReport.status === 'closed' && <><X className="w-4 h-4" />Closed</>}
                  </span>
                </div>
              </div>

              {/* Quick Info Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#425586]/5 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#425586]/10 rounded-lg">
                      <Tag className="w-5 h-5 text-[#425586]" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Type</p>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">
                        {selectedReport.type === 'ticket' ? 'Support Ticket' : 'Contact Form'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#4A90E2]/5 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-[#4A90E2]/10 rounded-lg">
                      <Calendar className="w-5 h-5 text-[#4A90E2]" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Created</p>
                      <p className="text-sm font-semibold text-gray-900 mt-0.5">
                        {formatDate(selectedReport.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Subject & Message */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase text-gray-500 tracking-wider flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-[#425586]" />
                    Subject
                  </label>
                  <div className="bg-gray-50 rounded-lg px-4 py-3">
                    <p className="font-semibold text-gray-900">
                      {selectedReport.relationship || 'Support Request'}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase text-gray-500 tracking-wider flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-[#4A90E2]" />
                    Message
                  </label>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto">
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {selectedReport.description || 'No description provided'}
                    </p>
                  </div>
                </div>

                {selectedReport.adminResponse && (
                  <div>
                    <label className="text-xs font-semibold uppercase text-gray-500 tracking-wider flex items-center gap-2 mb-2">
                      <Shield className="w-4 h-4 text-green-600" />
                      Admin Response
                    </label>
                    <div className="bg-green-50 rounded-lg p-4 max-h-48 overflow-y-auto border border-green-200">
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedReport.adminResponse}
                      </p>
                    </div>
                  </div>
                )}

                {selectedReport.priority && (
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold uppercase text-gray-500 tracking-wider">Priority:</label>
                    <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                      selectedReport.priority === 'high' ? 'bg-red-50 text-red-600'
                      : selectedReport.priority === 'medium' ? 'bg-yellow-50 text-yellow-600'
                      : 'bg-green-50 text-green-600'
                    }`}>
                      {selectedReport.priority.toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              {/* Associated User */}
              {selectedReport.user && (
                <div className="bg-gradient-to-r from-[#425586]/5 to-[#4A90E2]/5 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-white rounded-lg shadow-sm">
                      <User className="w-5 h-5 text-[#425586]" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Associated Account</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">{selectedReport.user.name}</p>
                      <p className="text-xs text-gray-600">{selectedReport.user.email}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>

        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t">
          <button
            onClick={() => {
              if (selectedReport) {
                handleUpdateStatus(selectedReport._id, selectedReport.status);
                handleCloseDetailsDialog();
              }
            }}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition duration-200 flex items-center gap-2 ${
              selectedReport?.status === 'open' || selectedReport?.status === 'in-progress'
              ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white hover:shadow-md'
              : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:shadow-md'
            }`}
          >
            {selectedReport ? getStatusLabel(getNextStatus(selectedReport.status)) : 'Update'}
          </button>
          <button
            onClick={handleCloseDetailsDialog}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </Dialog>
    </div>
  );
};

export default ReportsPage;