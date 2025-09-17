'use client';

import React, { useEffect, useState } from 'react';
import { triggerDownload } from '@/app/utils/domUtils';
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
    TextField,
    Button,
    Grid,
    Card,
    CardContent,
    Pagination,
    InputAdornment,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Tooltip
} from '@mui/material';
import { RefreshCcw, Search, Download, Eye, Filter, X, DollarSign, TrendingUp, Activity, Calendar, CreditCard, CheckCircle, AlertCircle, Clock, ArrowUpRight, Package } from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import TransactionDetailsDialog from '../../user-transactions/TransactionDetailsDialog';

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

const AllTransactionsPage = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [summary, setSummary] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Responsive state management
    const [isMobile, setIsMobile] = useState(false);
    const [isTablet, setIsTablet] = useState(false);
    const [isDesktop, setIsDesktop] = useState(false);

    // Pagination
    const [page, setPage] = useState(1);
    const [limit] = useState(20);

    // Filters
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [status, setStatus] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [userId, setUserId] = useState('');
    const [planId, setPlandId] = useState('');


    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);


    const fetchAllTransactions = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await appServiceInstance.getAllTransactionByAdmin({
                page,
                limit,
                search,
                type,
                status,
                startDate,
                endDate,
                userId,
                planId,
            });

            if (response.status === 200 && response.data.success) {
                setTransactions(response.data.data.transactions);
                setPagination(response.data.data.pagination);
                setSummary(response.data.data.summary || []);
            } else {
                throw new Error(response.data.message || 'Failed to fetch transactions');
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong while fetching transactions');
        } finally {
            setLoading(false);
        }
    };

    const handleExportTransactions = () => {
        if (transactions.length === 0) {
            toast.error('No transactions to export');
            return;
        }

        const headers = [
            "Transaction ID",
            "User Name",
            "User Email",
            "Plan",
            "Amount",
            "Type",
            "Status",
            "Currency",
            "Description",
            "Transaction Date"
        ];

        const rows = transactions.map(t => ([
            t._id,
            t.user?.name || '',
            t.user?.email || '',
            t.plan?.name || '',
            t.amount,
            t.type,
            t.status,
            t.currency,
            t.description,
            new Date(t.transactionDate).toLocaleString()
        ]));

        const csvContent =
            [headers, ...rows]
                .map(e => e.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
                .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `transactions-${new Date().toISOString().split('T')[0]}.csv`);
        URL.revokeObjectURL(url);

        toast.success('Exported filtered transactions successfully');
    };

    const getTransactionDetail = async (id: string) => {
        try {
            setLoading(true);
            const response = await appServiceInstance.getTransactionDetailByAdmin(id);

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

    const clearFilters = () => {
        setSearch('');
        setType('');
        setStatus('');
        setStartDate('');
        setEndDate('');
        setUserId('');
        setPlandId('');
        setPage(1);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedTransaction(null);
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

    const getTotalRevenue = () => {
        return summary.reduce((total, item) => total + item.totalAmount, 0);
    };

    const getTotalTransactions = () => {
        return summary.reduce((total, item) => total + item.count, 0);
    };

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
        fetchAllTransactions();
    }, [page, search, type, status, startDate, endDate, userId, planId]);

    return (
        <div className={`${isMobile ? 'py-2 pb-2 mb-3' : 'md:py-2 pb-2 mb-5'}`}>
            <Box className="grid">
                {/* Enhanced Header */}
                <div className={`bg-white rounded-2xl ${isMobile ? 'p-4' : 'p-6'} mb-6 shadow-sm border border-gray-200`}>
                    <div className={`flex ${isMobile ? 'flex-col gap-4' : 'gap-3 flex-wrap justify-between items-center'}`}>
                        <div className={isMobile ? 'text-center' : ''}>
                            <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-800 ${isMobile ? 'mb-1' : 'mb-1'}`}>
                                Transaction Management
                            </h1>
                            <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600`}>
                                Monitor and manage all platform transactions in real-time
                            </p>
                        </div>
                        <div className={`flex ${isMobile ? 'flex-col gap-2' : 'gap-3'}`}>
                            <button
                                onClick={handleExportTransactions}
                                className={`${isMobile ? 'px-4 py-2 text-sm' : 'px-4 py-2'} bg-white border border-[#425586]/20 text-[#425586] rounded-lg font-medium flex items-center gap-2 hover:bg-[#425586]/5 hover:border-[#425586]/40 transition-all duration-300 ${isMobile ? 'w-full justify-center' : ''}`}
                            >
                                <Download className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'}`} />
                                Export
                            </button>
                            <button
                                onClick={fetchAllTransactions}
                                className={`${isMobile ? 'px-4 py-2 text-sm' : 'px-4 py-2'} bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition-all duration-300 ${isMobile ? 'w-full justify-center' : ''}`}
                            >
                                <RefreshCcw className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'}`} />
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Enhanced Stats Cards */}
                {summary.length > 0 && (
                    <div className={`grid ${isMobile ? 'grid-cols-2 gap-3' : isTablet ? 'grid-cols-2 gap-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'} ${isMobile ? 'mb-4' : 'mb-6'}`}>
                        {/* Total Transactions Card */}
                        <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-5'} hover:shadow-lg transition-all`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>Total Transactions</p>
                                    <p className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold text-gray-900 ${isMobile ? 'mt-1' : 'mt-2'}`}>{pagination?.totalTransactions || getTotalTransactions()}</p>
                                    <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-400 ${isMobile ? 'mt-0.5' : 'mt-1'}`}>All time</p>
                                </div>
                                <div className={`${isMobile ? 'p-2' : 'p-3'} rounded-xl bg-[#425586]/10`}>
                                    <svg className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} text-[#425586]`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Total Revenue Card */}
                        <div className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-5'} hover:shadow-lg transition-all`}>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>Revenue</p>
                                    <p className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold text-green-600 ${isMobile ? 'mt-1' : 'mt-2'}`}>${getTotalRevenue().toLocaleString()}</p>
                                    <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-400 ${isMobile ? 'mt-0.5' : 'mt-1'}`}>Total earned</p>
                                </div>
                                <div className={`${isMobile ? 'p-2' : 'p-3'} rounded-xl bg-green-50`}>
                                    <svg className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} text-green-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Dynamic Cards for Purchase/Upgrade/etc */}
                        {summary.map((item, index) => (
                            <div key={index} className={`bg-white rounded-xl border border-gray-200 ${isMobile ? 'p-3' : 'p-5'} hover:shadow-lg transition-all`}>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-500 uppercase tracking-wider font-medium`}>{item._id}</p>
                                        <p className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold text-[#4A90E2] ${isMobile ? 'mt-1' : 'mt-2'}`}>{item.count}</p>
                                        <div className={`flex items-center gap-2 ${isMobile ? 'mt-1' : 'mt-2'}`}>
                                            <span className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-gray-400`}>Revenue:</span>
                                            <span className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700`}>${item.totalAmount.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div className={`${isMobile ? 'p-2' : 'p-3'} rounded-xl ${
                                        item._id === 'purchase' ? 'bg-[#4A90E2]/10' :
                                        item._id === 'upgrade' ? 'bg-amber-50' :
                                        'bg-[#425586]/10'
                                    }`}>
                                        {item._id === 'purchase' ? (
                                            <svg className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} text-[#4A90E2]`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                        ) : item._id === 'upgrade' ? (
                                            <svg className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} text-amber-500`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                                            </svg>
                                        ) : (
                                            <svg className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} text-[#425586]`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Enhanced Filters */}
                <Paper className={`!${isMobile ? 'p-3' : 'p-4'} ${isMobile ? 'mb-4' : 'mb-6'} !shadow-sm !rounded-xl !border !border-gray-200`}>
                    <Typography variant="subtitle2" className={`${isMobile ? 'mb-2' : 'mb-3'} !font-semibold !text-gray-700 flex items-center gap-2`}>
                        <Filter className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'}`} />
                        Filter Transactions
                    </Typography>
                    <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : isTablet ? 'grid-cols-2 gap-4' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4'}`}>
                        <div>
                            <TextField
                                fullWidth
                                label="Search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                size={isMobile ? "medium" : "small"}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search size={isMobile ? 20 : 18} />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </div>

                        <div>
                            <FormControl fullWidth size={isMobile ? "medium" : "small"}>
                                <InputLabel>Type</InputLabel>
                                <Select
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    label="Type"
                                >
                                    <MenuItem value="">All Types</MenuItem>
                                    <MenuItem value="purchase">Purchase</MenuItem>
                                    <MenuItem value="upgrade">Upgrade</MenuItem>
                                    <MenuItem value="maintenance">Maintenance</MenuItem>
                                </Select>
                            </FormControl>
                        </div>
                        <div>
                            <FormControl fullWidth size={isMobile ? "medium" : "small"}>
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    label="Status"
                                >
                                    <MenuItem value="">All Status</MenuItem>
                                    <MenuItem value="completed">Completed</MenuItem>
                                    <MenuItem value="pending">Pending</MenuItem>
                                    <MenuItem value="failed">Failed</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        <div>
                            <FormControl fullWidth size={isMobile ? "medium" : "small"}>
                                <InputLabel>Plan</InputLabel>
                                <Select
                                    value={planId}
                                    onChange={(e) => setPlandId(e.target.value)}
                                    label="Plan"
                                >
                                    <MenuItem value="">All Plans</MenuItem>
                                    <MenuItem value="687778b071ae84ddfd16f0ca">Basic</MenuItem>
                                    <MenuItem value="687778b171ae84ddfd16f0cc">Tier One</MenuItem>
                                    <MenuItem value="687778b271ae84ddfd16f0ce">Tier Two</MenuItem>
                                    <MenuItem value="687778b271ae84ddfd16f0cd">Tier Three</MenuItem>
                                    <MenuItem value="687778b571ae84ddfd16f0d2">Tier Four</MenuItem>
                                </Select>
                            </FormControl>
                        </div>

                        <div>
                            <TextField
                                fullWidth
                                label="Start Date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                size={isMobile ? "medium" : "small"}
                                InputLabelProps={{ shrink: true }}
                            />
                        </div>
                        <div>
                            <TextField
                                fullWidth
                                label="End Date"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                size={isMobile ? "medium" : "small"}
                                InputLabelProps={{ shrink: true }}
                            />
                        </div>
                        <div>
                            <button
                                onClick={clearFilters}
                                className={`w-full ${isMobile ? 'px-4 py-3 text-sm' : 'px-4 py-2'} bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all duration-300 flex items-center justify-center gap-2`}
                            >
                                <X className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'}`} />
                                Clear
                            </button>
                        </div>
                    </div>
                </Paper>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* Enhanced Transactions Table */}
                {isMobile ? (
                    // Mobile Card View
                    <div className="space-y-3">
                        {loading ? (
                            <div className="bg-white rounded-lg p-8 text-center shadow-sm border border-gray-200">
                                <CircularProgress />
                                <p className="mt-4 text-gray-600">Loading transactions...</p>
                            </div>
                        ) : transactions.length === 0 ? (
                            <div className="bg-white rounded-lg p-8 text-center shadow-sm border border-gray-200">
                                <p className="text-gray-600 font-medium">No transactions found</p>
                            </div>
                        ) : (
                            transactions.map((transaction) => (
                                <div key={transaction._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-medium text-sm">
                                                {transaction.user?.name?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-800 text-sm">{transaction.user?.name}</div>
                                                <div className="text-xs text-gray-500">{transaction.user?.email}</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => getTransactionDetail(transaction._id)}
                                            className="p-2 rounded-lg hover:bg-[#425586]/10 transition-all duration-200 text-[#425586]"
                                        >
                                            <Eye size={16} />
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-gray-500">Plan:</span>
                                            <span className="text-sm font-medium text-gray-800">{transaction.plan?.name}</span>
                                        </div>
                                        
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-gray-500">Amount:</span>
                                            <span className="font-bold text-green-600">${transaction.amount}</span>
                                        </div>
                                        
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-gray-500">Type:</span>
                                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold ${
                                                transaction.type === 'purchase' ? 'bg-[#4A90E2]/10 text-[#4A90E2]' :
                                                transaction.type === 'upgrade' ? 'bg-amber-100 text-amber-700' :
                                                'bg-[#425586]/10 text-[#425586]'
                                            }`}>
                                                {transaction.type === 'upgrade' && <TrendingUp className="w-3 h-3" />}
                                                {transaction.type === 'purchase' && <CreditCard className="w-3 h-3" />}
                                                {transaction.type === 'maintenance' && <Package className="w-3 h-3" />}
                                                {transaction.type}
                                            </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-gray-500">Status:</span>
                                            <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold ${
                                                transaction.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                transaction.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                transaction.status === 'failed' ? 'bg-red-100 text-red-700' :
                                                'bg-gray-100 text-gray-700'
                                            }`}>
                                                {transaction.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                                                {transaction.status === 'pending' && <Clock className="w-3 h-3" />}
                                                {transaction.status === 'failed' && <AlertCircle className="w-3 h-3" />}
                                                {transaction.status}
                                            </div>
                                        </div>
                                        
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs text-gray-500">Date:</span>
                                            <div className="text-xs text-gray-600">
                                                {new Date(transaction.transactionDate).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    // Desktop Table View
                    <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                        <Table>
                            <TableHead>
                                <TableRow className="bg-gray-50 border-b border-gray-200">
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Customer</TableCell>
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Plan</TableCell>
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Amount</TableCell>
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Type</TableCell>
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Status</TableCell>
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Date</TableCell>
                                    <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center">
                                            <CircularProgress />
                                        </TableCell>
                                    </TableRow>
                                ) : transactions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center">
                                            No transactions found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    transactions.map((transaction, index) => (
                                        <TableRow 
                                            key={transaction._id} 
                                            className="hover:bg-blue-50/30 transition-all duration-300 border-b border-gray-100 group"
                                        >
                                            <TableCell className="!py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-medium text-sm">
                                                        {transaction.user?.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-800 text-sm">{transaction.user?.name}</div>
                                                        <div className="text-xs text-gray-500">{transaction.user?.email}</div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="!py-4">
                                                <div>
                                                    <div className="font-semibold text-gray-800 text-sm">{transaction.plan?.name}</div>
                                                    <div className="text-xs text-gray-500">
                                                        ${transaction.plan?.price} + ${transaction.plan?.maintenanceFee}/yr
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="!py-4">
                                                <div className="font-bold text-green-600 text-lg">
                                                    ${transaction.amount}
                                                </div>
                                                <div className="text-[10px] text-gray-500 uppercase">
                                                    {transaction.currency}
                                                </div>
                                            </TableCell>
                                            <TableCell className="!py-4">
                                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                                                    transaction.type === 'purchase' ? 'bg-[#4A90E2]/10 text-[#4A90E2]' :
                                                    transaction.type === 'upgrade' ? 'bg-amber-100 text-amber-700' :
                                                    'bg-[#425586]/10 text-[#425586]'
                                                }`}>
                                                    {transaction.type === 'upgrade' && <TrendingUp className="w-3 h-3" />}
                                                    {transaction.type === 'purchase' && <CreditCard className="w-3 h-3" />}
                                                    {transaction.type === 'maintenance' && <Package className="w-3 h-3" />}
                                                    {transaction.type}
                                                </div>
                                            </TableCell>
                                            <TableCell className="!py-4">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                                                    transaction.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                    transaction.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                    transaction.status === 'failed' ? 'bg-red-100 text-red-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                    {transaction.status === 'completed' && <CheckCircle className="w-3.5 h-3.5" />}
                                                    {transaction.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                                                    {transaction.status === 'failed' && <AlertCircle className="w-3.5 h-3.5" />}
                                                    {transaction.status}
                                                </div>
                                            </TableCell>
                                            <TableCell className="!py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                                    <div>
                                                        <div className="text-xs font-medium text-gray-700">
                                                            {new Date(transaction.transactionDate).toLocaleDateString('en-US', {
                                                                month: 'short',
                                                                day: 'numeric',
                                                                year: 'numeric'
                                                            })}
                                                        </div>
                                                        <div className="text-[10px] text-gray-500">
                                                            {new Date(transaction.transactionDate).toLocaleTimeString('en-US', {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="!py-4">
                                                <div className="flex items-center justify-center">
                                                    <Tooltip title="View Details" placement="top">
                                                        <button
                                                            onClick={() => getTransactionDetail(transaction._id)}
                                                            className="p-2 rounded-lg hover:bg-[#425586]/10 transition-all duration-200 text-[#425586]"
                                                        >
                                                            <Eye size={16} />
                                                        </button>
                                                    </Tooltip>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                )}


                <TransactionDetailsDialog
                    open={dialogOpen}
                    onClose={(handleCloseDialog)}
                    data={selectedTransaction}
                />

                {/* Enhanced Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className={`${isMobile ? 'flex flex-col gap-3' : 'flex justify-between items-center'} ${isMobile ? 'mt-3' : 'mt-4'} bg-white rounded-lg ${isMobile ? 'p-3' : 'p-3'} border border-gray-200`}>
                        <Typography variant="body2" className={`${isMobile ? 'text-center text-xs' : ''} text-gray-600 font-medium`}>
                            Showing {((page - 1) * limit) + 1}-{Math.min(page * limit, pagination.totalTransactions)} of {pagination.totalTransactions} transactions
                        </Typography>
                        <div className={isMobile ? 'flex justify-center' : ''}>
                            <Pagination
                                count={pagination.totalPages}
                                page={pagination.currentPage}
                                onChange={(_, value) => setPage(value)}
                                color="primary"
                                size={isMobile ? "small" : "medium"}
                                className="[&_.Mui-selected]:bg-gradient-to-r [&_.Mui-selected]:from-[#425586] [&_.Mui-selected]:to-[#4A90E2]"
                            />
                        </div>
                    </div>
                )}
            </Box>
        </div>
    );
};

export default AllTransactionsPage;