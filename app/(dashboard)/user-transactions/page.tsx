'use client';

import React, { useEffect, useState, useMemo } from 'react';
// import { usePageAccess } from '@/app/hooks/usePageAccess'; // Removed - no longer needed
import { useDebounce } from '@/app/hooks/useDebounce';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Chip,
    Alert,
    IconButton,
    Grid,
    Card,
    CardContent,
    Pagination,
    Tooltip,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    InputAdornment,
    Button as MuiButton,
} from '@mui/material';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { 
    Eye, 
    Search, 
    Download, 
    Filter, 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    Receipt, 
    CreditCard,
    Calendar,
    ChevronUp,
    ChevronDown,
    RefreshCw,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    RotateCcw,
    ArrowUpRight,
    ArrowDownRight,
    BarChart3,
    PieChart,
    Activity
} from 'lucide-react';
import TransactionDetailsDialog from './TransactionDetailsDialog';
// Chart components removed - using custom mini chart instead

interface Transaction {
    _id: string;
    user: {
        _id: string;
        name: string;
        email: string;
    };
    plan: {
        _id: string;
        name: string;
        price: number;
        maintenanceFee: number;
    };
    type: 'purchase' | 'upgrade' | 'maintenance';
    status: 'completed' | 'pending' | 'failed' | 'refunded';
    amount: number;
    currency: string;
    stripeCustomerId: string;
    planSnapshot: {
        name: string;
        price: number;
        maintenanceFee: number;
        features: string[];
    };
    description: string;
    metadata?: {
        isUpgrade?: boolean;
        priceDifference?: number;
        previousPlan?: string;
        upgradePriceId?: string;
    };
    transactionDate: string;
    createdAt: string;
    updatedAt: string;
    stripeSessionId?: string;
    paidAt?: string;
    stripePaymentIntentId?: string;
    stripeSubscriptionId?: string;
}

interface Pagination {
    currentPage: number;
    totalPages: number;
    totalTransactions: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

interface Summary {
    _id: string;
    count: number;
    totalAmount: number;
}

const Page = () => {
    // usePageAccess(); // Removed - user-transactions is now accessible in all plans

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [summary, setSummary] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    // Filters and Search
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [sortBy, setSortBy] = useState('date-desc');
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

    // Pagination
    const [page, setPage] = useState(1);
    const [limit] = useState(20);

    const fetchAllTransactions = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await appServiceInstance.getAllTransactionByUser({ page, limit });

            if (!response) {
                throw new Error('No response received from API');
            }

            if (response.status !== 200) {
                throw new Error(`API returned status ${response.status}`);
            }

            if (!response.data?.success) {
                throw new Error(response.data?.message || 'Failed to fetch transactions');
            }

            const { transactions: fetchedTransactions, pagination: fetchedPagination, summary: fetchedSummary } = response.data.data;

            setTransactions(fetchedTransactions || []);
            setPagination(fetchedPagination || null);
            setSummary(fetchedSummary || []);

        } catch (err: any) {
            console.error('Error fetching transactions:', err);
            setError(err.message || 'Failed to fetch transactions');
            toast.error(err.message || 'Failed to fetch transactions');
        } finally {
            setLoading(false);
        }
    };

    const getTransactionDetail = async (id: string) => {
        try {
            setLoading(true);
            const response = await appServiceInstance.getTransactionDetail(id);

            if (!response?.data?.success) {
                throw new Error(response?.data?.message || 'Failed to fetch transaction details');
            }

            setSelectedTransaction(response.data.data);
            setDialogOpen(true);
        } catch (err: any) {
            console.error('Error fetching transaction details:', err);
            toast.error(err.message || 'Failed to fetch transaction details');
        } finally {
            setLoading(false);
        }
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedTransaction(null);
    };

    const formatDate = (dateString: string) => {
        try {
            return new Date(dateString).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch (err) {
            return 'Invalid Date';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'pending':
                return 'warning';
            case 'failed':
                return 'error';
            case 'refunded':
                return 'info';
            default:
                return 'default';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle className="w-4 h-4" />;
            case 'pending':
                return <Clock className="w-4 h-4" />;
            case 'failed':
                return <XCircle className="w-4 h-4" />;
            case 'refunded':
                return <RotateCcw className="w-4 h-4" />;
            default:
                return null;
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'purchase':
                return 'primary';
            case 'upgrade':
                return 'info';
            case 'maintenance':
                return 'secondary';
            default:
                return 'default';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'purchase':
                return <CreditCard className="w-4 h-4" />;
            case 'upgrade':
                return <ArrowUpRight className="w-4 h-4" />;
            case 'maintenance':
                return <RefreshCw className="w-4 h-4" />;
            default:
                return null;
        }
    };

    const getTotalRevenue = () => {
        return summary.reduce((total, item) => total + item.totalAmount, 0);
    };

    const getTotalTransactions = () => {
        return summary.reduce((total, item) => total + item.count, 0);
    };

    // Enhanced filtering and sorting
    const filteredAndSortedTransactions = useMemo(() => {
        let filtered = [...transactions];

        // Search filter (using debounced value)
        if (debouncedSearchTerm) {
            filtered = filtered.filter(t => 
                t.user?.name?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                t.user?.email?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                t.plan?.name?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                t._id?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                t.description?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(t => t.status === statusFilter);
        }

        // Type filter
        if (typeFilter !== 'all') {
            filtered = filtered.filter(t => t.type === typeFilter);
        }

        // Date range filter
        if (dateRange !== 'all') {
            const now = new Date();
            const startDate = new Date();
            
            switch (dateRange) {
                case 'today':
                    startDate.setHours(0, 0, 0, 0);
                    break;
                case 'week':
                    startDate.setDate(now.getDate() - 7);
                    break;
                case 'month':
                    startDate.setMonth(now.getMonth() - 1);
                    break;
                case 'year':
                    startDate.setFullYear(now.getFullYear() - 1);
                    break;
            }
            
            if (dateRange !== 'all') {
                filtered = filtered.filter(t => new Date(t.transactionDate) >= startDate);
            }
        }

        // Sorting
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date-desc':
                    return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime();
                case 'date-asc':
                    return new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
                case 'amount-desc':
                    return b.amount - a.amount;
                case 'amount-asc':
                    return a.amount - b.amount;
                default:
                    return 0;
            }
        });

        return filtered;
    }, [transactions, debouncedSearchTerm, statusFilter, typeFilter, dateRange, sortBy]);

    // Calculate analytics
    const analytics = useMemo(() => {
        const completed = filteredAndSortedTransactions.filter(t => t.status === 'completed');
        const failed = filteredAndSortedTransactions.filter(t => t.status === 'failed');
        const pending = filteredAndSortedTransactions.filter(t => t.status === 'pending');
        
        const totalRevenue = completed.reduce((sum, t) => sum + t.amount, 0);
        const avgTransaction = totalRevenue / (completed.length || 1);
        
        // Monthly data for chart
        const monthlyData = new Map();
        completed.forEach(t => {
            const month = new Date(t.transactionDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            const current = monthlyData.get(month) || { count: 0, amount: 0 };
            monthlyData.set(month, {
                count: current.count + 1,
                amount: current.amount + t.amount
            });
        });

        return {
            totalRevenue,
            avgTransaction,
            successRate: (completed.length / (filteredAndSortedTransactions.length || 1)) * 100,
            completedCount: completed.length,
            failedCount: failed.length,
            pendingCount: pending.length,
            monthlyData: Array.from(monthlyData.entries()).slice(-6)
        };
    }, [filteredAndSortedTransactions]);

    // Calculate max value for chart scaling
    const maxRevenue = Math.max(...analytics.monthlyData.map(([, data]) => data.amount), 1);

    const exportToCSV = () => {
        const headers = ['Transaction ID', 'Date', 'User', 'Email', 'Plan', 'Amount', 'Type', 'Status', 'Currency'];
        const data = filteredAndSortedTransactions.map(t => [
            t._id,
            formatDate(t.transactionDate),
            t.user?.name || 'N/A',
            t.user?.email || 'N/A',
            t.plan?.name || 'N/A',
            t.amount,
            t.type,
            t.status,
            t.currency
        ]);

        const csvContent = [
            headers.join(','),
            ...data.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        
        toast.success('Transactions exported successfully!');
    };

    useEffect(() => {
        fetchAllTransactions();
    }, [page]);

    return (
        <div className="min-h-screen bg-gray-50 p-2 sm:p-4 md:p-6">
            {/* Clean Professional Header */}
            <div className="bg-white rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 shadow-sm border border-gray-200">
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-between items-start sm:items-center mb-4 sm:mb-6">
                    <div className="w-full sm:w-auto">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">
                            Transaction History
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-600">
                            View and manage your payment history and transactions
                        </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <button
                            onClick={fetchAllTransactions}
                            className="px-3 sm:px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-medium hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                        >
                            <RefreshCw className="w-4 h-4" />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                        <button
                            onClick={exportToCSV}
                            className="px-3 sm:px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                        >
                            <Download className="w-4 h-4" />
                            <span className="hidden sm:inline">Export</span>
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
                    <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Billing</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">${analytics.totalRevenue.toFixed(0)}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-green-50">
                                <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Avg Transaction</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">${analytics.avgTransaction.toFixed(2)}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-blue-50">
                                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Success Rate</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{analytics.successRate.toFixed(1)}%</p>
                            </div>
                            <div className="p-2 rounded-lg bg-purple-50">
                                <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Completed</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{analytics.completedCount}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-green-50">
                                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Failed</p>
                                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{analytics.failedCount}</p>
                            </div>
                            <div className="p-2 rounded-lg bg-red-50">
                                <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Revenue Chart - Custom Simple Bar Chart */}
            {analytics.monthlyData.length > 0 && (
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-4 sm:p-6 mb-4 sm:mb-6">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-[#425586]" />
                        <span className="hidden sm:inline">Purchase History (Last 6 Months)</span>
                        <span className="sm:hidden">Purchase History</span>
                    </h3>
                    <div className="h-48 sm:h-64 relative overflow-x-auto">
                        {/* Y-axis labels */}
                        <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-500 pr-2 min-w-[50px]">
                            <span className="text-xs">${(maxRevenue).toFixed(0)}</span>
                            <span className="text-xs">${(maxRevenue * 0.75).toFixed(0)}</span>
                            <span className="text-xs">${(maxRevenue * 0.5).toFixed(0)}</span>
                            <span className="text-xs">${(maxRevenue * 0.25).toFixed(0)}</span>
                            <span className="text-xs">$0</span>
                        </div>
                        
                        {/* Chart bars */}
                        <div className="ml-12 sm:ml-14 h-full flex items-end justify-around gap-1 sm:gap-2 min-w-[400px]">
                            {analytics.monthlyData.map(([month, data], index) => {
                                const height = (data.amount / maxRevenue) * 100;
                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center justify-end h-full min-w-[50px]">
                                        <Tooltip title={`${month}: $${data.amount.toFixed(2)}`}>
                                            <div className="w-full relative group">
                                                <div 
                                                    className="bg-gradient-to-t from-[#425586] to-[#4A90E2] rounded-t-lg transition-all duration-300 hover:from-[#7B68EE] hover:to-[#4A90E2] cursor-pointer"
                                                    style={{ height: `${height}%`, minHeight: '4px' }}
                                                >
                                                    <div className="absolute -top-6 sm:-top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-1 sm:px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                                        ${data.amount.toFixed(0)}
                                                    </div>
                                                </div>
                                                <div className="text-xs text-gray-600 mt-1 sm:mt-2 text-center truncate">
                                                    {month.split(' ')[0]}
                                                </div>
                                            </div>
                                        </Tooltip>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    
                    {/* Chart summary */}
                    <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-200 flex flex-col sm:flex-row justify-between gap-2 text-xs sm:text-sm">
                        <span className="text-gray-600">
                            Total: <span className="font-bold text-green-600">
                                ${analytics.monthlyData.reduce((sum, [, data]) => sum + data.amount, 0).toFixed(2)}
                            </span>
                        </span>
                        <span className="text-gray-600">
                            Average: <span className="font-bold text-blue-600">
                                ${(analytics.monthlyData.reduce((sum, [, data]) => sum + data.amount, 0) / analytics.monthlyData.length).toFixed(2)}
                            </span>
                        </span>
                    </div>
                </div>
            )}

            {/* Filters and Search */}
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-4 sm:p-6 mb-4 sm:mb-6">
                <div className="flex flex-col gap-4">
                    {/* Search Bar */}
                    <div className="w-full">
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder="Search transactions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                                    </InputAdornment>
                                ),
                            }}
                            size="small"
                        />
                    </div>

                    {/* Filter Controls */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                        <FormControl size="small" fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                label="Status"
                            >
                                <MenuItem value="all">All Status</MenuItem>
                                <MenuItem value="completed">Completed</MenuItem>
                                <MenuItem value="pending">Pending</MenuItem>
                                <MenuItem value="failed">Failed</MenuItem>
                                <MenuItem value="refunded">Refunded</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" fullWidth>
                            <InputLabel>Type</InputLabel>
                            <Select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                                label="Type"
                            >
                                <MenuItem value="all">All Types</MenuItem>
                                <MenuItem value="purchase">Purchase</MenuItem>
                                <MenuItem value="upgrade">Upgrade</MenuItem>
                                <MenuItem value="maintenance">Maintenance</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" fullWidth>
                            <InputLabel>Date Range</InputLabel>
                            <Select
                                value={dateRange}
                                onChange={(e) => setDateRange(e.target.value)}
                                label="Date Range"
                            >
                                <MenuItem value="all">All Time</MenuItem>
                                <MenuItem value="today">Today</MenuItem>
                                <MenuItem value="week">Last 7 Days</MenuItem>
                                <MenuItem value="month">Last Month</MenuItem>
                                <MenuItem value="year">Last Year</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" fullWidth>
                            <InputLabel>Sort By</InputLabel>
                            <Select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                label="Sort By"
                            >
                                <MenuItem value="date-desc">Date (Newest)</MenuItem>
                                <MenuItem value="date-asc">Date (Oldest)</MenuItem>
                                <MenuItem value="amount-desc">Amount (High)</MenuItem>
                                <MenuItem value="amount-asc">Amount (Low)</MenuItem>
                            </Select>
                        </FormControl>

                        {/* View Mode Toggle */}
                        <div className="flex gap-2 justify-center sm:justify-start items-center">
                            <Tooltip title="Table View">
                                <IconButton
                                    onClick={() => setViewMode('table')}
                                    color={viewMode === 'table' ? 'primary' : 'default'}
                                    size="small"
                                >
                                    <FileText className="w-4 h-4" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Card View">
                                <IconButton
                                    onClick={() => setViewMode('cards')}
                                    color={viewMode === 'cards' ? 'primary' : 'default'}
                                    size="small"
                                >
                                    <PieChart className="w-4 h-4" />
                                </IconButton>
                            </Tooltip>
                        </div>
                    </div>
                </div>

                {/* Active Filters Display */}
                {(searchTerm || statusFilter !== 'all' || typeFilter !== 'all' || dateRange !== 'all') && (
                    <div className="mt-4 flex flex-wrap gap-2 items-center">
                        <span className="text-sm text-gray-600">Active filters:</span>
                        {searchTerm && (
                            <Chip
                                label={`Search: ${searchTerm}`}
                                onDelete={() => setSearchTerm('')}
                                size="small"
                            />
                        )}
                        {statusFilter !== 'all' && (
                            <Chip
                                label={`Status: ${statusFilter}`}
                                onDelete={() => setStatusFilter('all')}
                                size="small"
                                color={getStatusColor(statusFilter) as any}
                            />
                        )}
                        {typeFilter !== 'all' && (
                            <Chip
                                label={`Type: ${typeFilter}`}
                                onDelete={() => setTypeFilter('all')}
                                size="small"
                                color={getTypeColor(typeFilter) as any}
                            />
                        )}
                        {dateRange !== 'all' && (
                            <Chip
                                label={`Date: ${dateRange}`}
                                onDelete={() => setDateRange('all')}
                                size="small"
                            />
                        )}
                        <MuiButton
                            size="small"
                            onClick={() => {
                                setSearchTerm('');
                                setStatusFilter('all');
                                setTypeFilter('all');
                                setDateRange('all');
                            }}
                        >
                            Clear All
                        </MuiButton>
                    </div>
                )}
            </div>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    <Typography variant="body2" className="font-semibold">Error:</Typography>
                    {error}
                </Alert>
            )}

            {/* Transactions Display */}
            {loading ? (
                <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-8 sm:p-12 text-center">
                    <CircularProgress />
                    <Typography className="mt-4 text-sm sm:text-base">Loading transactions...</Typography>
                </div>
            ) : viewMode === 'table' ? (
                <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <TableContainer component={Paper} className="rounded-2xl shadow-none bg-transparent">
                            <Table>
                                <TableHead>
                                    <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100">
                                        <TableCell className="font-bold text-xs sm:text-sm">Transaction ID</TableCell>
                                        <TableCell className="font-bold text-xs sm:text-sm">Date</TableCell>
                                        <TableCell className="font-bold text-xs sm:text-sm">Plan</TableCell>
                                        <TableCell className="font-bold text-xs sm:text-sm">Amount</TableCell>
                                        <TableCell className="font-bold text-xs sm:text-sm">Type</TableCell>
                                        <TableCell className="font-bold text-xs sm:text-sm">Status</TableCell>
                                        <TableCell className="font-bold text-xs sm:text-sm">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredAndSortedTransactions.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center" className="py-8 sm:py-12">
                                                <Receipt className="w-8 h-8 sm:w-12 sm:h-12 text-gray-300 mx-auto mb-4" />
                                                <Typography variant="body2" color="textSecondary" className="text-xs sm:text-sm">
                                                    No transactions found
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredAndSortedTransactions.map((transaction) => (
                                            <TableRow key={transaction._id} hover className="transition-all duration-200">
                                                <TableCell className="py-2">
                                                    <div className="font-mono text-xs text-gray-600">
                                                        ...{transaction._id?.slice(-8)}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3 text-gray-400" />
                                                        <span className="text-xs">{formatDate(transaction.transactionDate)}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <div>
                                                        <div className="font-semibold text-xs sm:text-sm">{transaction.plan?.name || 'N/A'}</div>
                                                        <div className="text-xs text-gray-500">
                                                            ${transaction.plan?.price || 0} + ${transaction.plan?.maintenanceFee || 0} maint.
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <div className="font-bold text-sm sm:text-base text-green-600">
                                                        ${transaction.amount || 0}
                                                    </div>
                                                    <div className="text-xs text-gray-500 uppercase">
                                                        {transaction.currency || 'USD'}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <Chip
                                                        icon={getTypeIcon(transaction.type)}
                                                        label={transaction.type || 'unknown'}
                                                        color={getTypeColor(transaction.type) as any}
                                                        size="small"
                                                        className="capitalize text-xs"
                                                    />
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <Chip
                                                        icon={getStatusIcon(transaction.status)}
                                                        label={transaction.status || 'unknown'}
                                                        color={getStatusColor(transaction.status) as any}
                                                        size="small"
                                                        className="capitalize text-xs"
                                                    />
                                                </TableCell>
                                                <TableCell className="py-2">
                                                    <Tooltip title="View Details">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => getTransactionDetail(transaction._id)}
                                                            className="hover:bg-blue-50 transition-all duration-200"
                                                        >
                                                            <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    {filteredAndSortedTransactions.map((transaction) => (
                        <Card 
                            key={transaction._id} 
                            className="hover:shadow-xl transition-all duration-200 bg-gradient-to-br from-white to-gray-50 border border-gray-100"
                        >
                            <CardContent className="p-3 sm:p-4">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <Typography variant="h6" className="font-bold text-[#425586] text-lg sm:text-xl">
                                            ${transaction.amount}
                                        </Typography>
                                        <Typography variant="caption" className="text-gray-500 uppercase text-xs">
                                            {transaction.currency || 'USD'}
                                        </Typography>
                                    </div>
                                    <Chip
                                        icon={getStatusIcon(transaction.status)}
                                        label={transaction.status}
                                        color={getStatusColor(transaction.status) as any}
                                        size="small"
                                        className="scale-90 text-xs"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="bg-gray-50 rounded-lg p-2">
                                        <Typography variant="caption" className="text-gray-500 text-xs">Plan</Typography>
                                        <Typography variant="body2" className="font-semibold text-sm">
                                            {transaction.plan?.name || 'N/A'}
                                        </Typography>
                                        <Typography variant="caption" className="text-gray-500 text-xs">
                                            ${transaction.plan?.price || 0} + ${transaction.plan?.maintenanceFee || 0} maintenance
                                        </Typography>
                                    </div>

                                    <div className="flex justify-between items-center pt-2">
                                        <Chip
                                            icon={getTypeIcon(transaction.type)}
                                            label={transaction.type}
                                            color={getTypeColor(transaction.type) as any}
                                            size="small"
                                            className="scale-90 text-xs"
                                        />
                                        <Tooltip title="View Details">
                                            <IconButton
                                                size="small"
                                                onClick={() => getTransactionDetail(transaction._id)}
                                                className="hover:bg-blue-50"
                                            >
                                                <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                                            </IconButton>
                                        </Tooltip>
                                    </div>

                                    <div className="pt-2 border-t border-gray-200">
                                        <Typography variant="caption" className="text-gray-500 flex items-center gap-1 text-xs">
                                            <Calendar className="w-3 h-3" />
                                            {formatDate(transaction.transactionDate)}
                                        </Typography>
                                        <Typography variant="caption" className="text-gray-400 text-xs block mt-1">
                                            ID: ...{transaction._id?.slice(-8)}
                                        </Typography>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Transaction Details Dialog */}
            <TransactionDetailsDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                data={selectedTransaction}
            />

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
                <Box className="flex justify-center mt-4 sm:mt-6">
                    <Pagination
                        count={pagination.totalPages}
                        page={pagination.currentPage}
                        onChange={(_, value) => setPage(value)}
                        color="primary"
                        size="small"
                        showFirstButton
                        showLastButton
                        className="bg-white/90 backdrop-blur-xl rounded-xl p-2 shadow-lg"
                        sx={{
                            '& .MuiPaginationItem-root': {
                                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                minWidth: { xs: '32px', sm: '40px' },
                                height: { xs: '32px', sm: '40px' },
                            },
                            '& .MuiPaginationItem-icon': {
                                fontSize: { xs: '1rem', sm: '1.25rem' },
                            }
                        }}
                    />
                </Box>
            )}

            {/* Summary Footer */}
            <div className="mt-6 sm:mt-8 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                    <div className="text-center">
                        <Typography variant="h4" className="font-bold text-gray-800 text-2xl sm:text-3xl">
                            {filteredAndSortedTransactions.length}
                        </Typography>
                        <Typography variant="body2" className="text-gray-500 text-sm sm:text-base">
                            Filtered Transactions
                        </Typography>
                    </div>
                    <div className="text-center">
                        <Typography variant="h4" className="font-bold text-green-600 text-2xl sm:text-3xl">
                            ${analytics.totalRevenue.toFixed(2)}
                        </Typography>
                        <Typography variant="body2" className="text-gray-500 text-sm sm:text-base">
                            Total Purchases
                        </Typography>
                    </div>
                    <div className="text-center">
                        <Typography variant="h4" className="font-bold text-blue-600 text-2xl sm:text-3xl">
                            ${analytics.avgTransaction.toFixed(2)}
                        </Typography>
                        <Typography variant="body2" className="text-gray-500 text-sm sm:text-base">
                            Average Transaction
                        </Typography>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Page;