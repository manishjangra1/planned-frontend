'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { formatDateTime as formatDate } from '@/app/utils/helpers';
import { useDebounce } from '@/app/hooks/useDebounce';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Pagination from '@mui/material/Pagination';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import InputAdornment from '@mui/material/InputAdornment';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import {
    Eye,
    Search,
    Download,
    TrendingUp,
    DollarSign,
    Receipt,
    CreditCard,
    Calendar,
    RefreshCw,
    CheckCircle,
    XCircle,
    Clock,
    RotateCcw,
    ArrowUpRight,
    BarChart3,
    Activity,
    ChevronDown,
    ChevronUp,
    LayoutList,
    LayoutGrid,
} from 'lucide-react';
import TransactionDetailsDialog from './TransactionDetailsDialog';

// --- Types ---

interface Transaction {
    _id: string;
    user: { _id: string; name: string; email: string };
    plan: { _id: string; name: string; price: number; maintenanceFee: number };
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

interface PaginationData {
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

// --- Pure helpers (hoisted outside component) ---

const STATUS_CONFIG: Record<string, { color: 'success' | 'warning' | 'error' | 'info' | 'default'; icon: React.ReactNode }> = {
    completed: { color: 'success', icon: <CheckCircle className="w-3.5 h-3.5" /> },
    pending: { color: 'warning', icon: <Clock className="w-3.5 h-3.5" /> },
    failed: { color: 'error', icon: <XCircle className="w-3.5 h-3.5" /> },
    refunded: { color: 'info', icon: <RotateCcw className="w-3.5 h-3.5" /> },
};

const TYPE_CONFIG: Record<string, { color: 'primary' | 'info' | 'secondary' | 'default'; icon: React.ReactNode }> = {
    purchase: { color: 'primary', icon: <CreditCard className="w-3.5 h-3.5" /> },
    upgrade: { color: 'info', icon: <ArrowUpRight className="w-3.5 h-3.5" /> },
    maintenance: { color: 'secondary', icon: <RefreshCw className="w-3.5 h-3.5" /> },
};

const getStatusColor = (status: string) => STATUS_CONFIG[status]?.color ?? 'default';
const getStatusIcon = (status: string) => STATUS_CONFIG[status]?.icon ?? null;
const getTypeColor = (type: string) => TYPE_CONFIG[type]?.color ?? 'default';
const getTypeIcon = (type: string) => TYPE_CONFIG[type]?.icon ?? null;

// --- Component ---

const Page = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [summary, setSummary] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [chartOpen, setChartOpen] = useState(false);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 500);
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [sortBy, setSortBy] = useState('date-desc');
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

    // Pagination
    const [page, setPage] = useState(1);
    const limit = 20;

    const fetchAllTransactions = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await appServiceInstance.getAllTransactionByUser({ page, limit });
            if (!response?.data?.success) {
                throw new Error(response?.data?.message || 'Failed to fetch transactions');
            }
            const { transactions: fetched, pagination: pag, summary: sum } = response.data.data;
            setTransactions(fetched || []);
            setPagination(pag || null);
            setSummary(sum || []);
        } catch (err: any) {
            const msg = err.message || 'Failed to fetch transactions';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    }, [page, limit]);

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
            toast.error(err.message || 'Failed to fetch transaction details');
        } finally {
            setLoading(false);
        }
    };

    const filteredAndSortedTransactions = useMemo(() => {
        let filtered = [...transactions];

        if (debouncedSearchTerm) {
            const term = debouncedSearchTerm.toLowerCase();
            filtered = filtered.filter(t =>
                t.user?.name?.toLowerCase().includes(term) ||
                t.user?.email?.toLowerCase().includes(term) ||
                t.plan?.name?.toLowerCase().includes(term) ||
                t._id?.toLowerCase().includes(term) ||
                t.description?.toLowerCase().includes(term)
            );
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(t => t.status === statusFilter);
        }
        if (typeFilter !== 'all') {
            filtered = filtered.filter(t => t.type === typeFilter);
        }

        if (dateRange !== 'all') {
            const now = new Date();
            const startDate = new Date();
            switch (dateRange) {
                case 'today': startDate.setHours(0, 0, 0, 0); break;
                case 'week': startDate.setDate(now.getDate() - 7); break;
                case 'month': startDate.setMonth(now.getMonth() - 1); break;
                case 'year': startDate.setFullYear(now.getFullYear() - 1); break;
            }
            filtered = filtered.filter(t => new Date(t.transactionDate) >= startDate);
        }

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'date-desc': return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime();
                case 'date-asc': return new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
                case 'amount-desc': return b.amount - a.amount;
                case 'amount-asc': return a.amount - b.amount;
                default: return 0;
            }
        });

        return filtered;
    }, [transactions, debouncedSearchTerm, statusFilter, typeFilter, dateRange, sortBy]);

    // Single-pass analytics (combines 3 filters into 1 loop)
    const analytics = useMemo(() => {
        let completedCount = 0, failedCount = 0, pendingCount = 0, totalRevenue = 0;
        const monthlyData = new Map<string, { count: number; amount: number }>();

        for (const t of filteredAndSortedTransactions) {
            if (t.status === 'completed') {
                completedCount++;
                totalRevenue += t.amount;
                const month = new Date(t.transactionDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                const cur = monthlyData.get(month) || { count: 0, amount: 0 };
                monthlyData.set(month, { count: cur.count + 1, amount: cur.amount + t.amount });
            } else if (t.status === 'failed') {
                failedCount++;
            } else if (t.status === 'pending') {
                pendingCount++;
            }
        }

        const total = filteredAndSortedTransactions.length;
        return {
            totalRevenue,
            avgTransaction: totalRevenue / (completedCount || 1),
            successRate: (completedCount / (total || 1)) * 100,
            completedCount,
            failedCount,
            pendingCount,
            monthlyData: Array.from(monthlyData.entries()).slice(-6),
        };
    }, [filteredAndSortedTransactions]);

    const maxRevenue = useMemo(
        () => Math.max(...analytics.monthlyData.map(([, d]) => d.amount), 1),
        [analytics.monthlyData]
    );

    const exportToCSV = useCallback(() => {
        const headers = ['Transaction ID', 'Date', 'Plan', 'Amount', 'Type', 'Status', 'Currency'];
        const rows = filteredAndSortedTransactions.map(t => [
            t._id,
            formatDate(t.transactionDate),
            t.plan?.name || 'N/A',
            t.amount,
            t.type,
            t.status,
            t.currency,
        ]);
        const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success('Exported successfully');
    }, [filteredAndSortedTransactions]);

    const clearFilters = useCallback(() => {
        setSearchTerm('');
        setStatusFilter('all');
        setTypeFilter('all');
        setDateRange('all');
    }, []);

    const hasActiveFilters = searchTerm || statusFilter !== 'all' || typeFilter !== 'all' || dateRange !== 'all';

    useEffect(() => {
        fetchAllTransactions();
    }, [fetchAllTransactions]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#F9FAFB] via-[#F8FAFC] to-[#F1F5F9]">
            <div className="max-w-[1400px] mx-auto px-3 sm:px-5 py-4 sm:py-6 space-y-4">

                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 tracking-tight">
                            Transaction History
                        </h1>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Your payment history and billing overview
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={fetchAllTransactions}
                            className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:shadow-md transition duration-300 flex items-center gap-1.5"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Refresh
                        </button>
                        <button
                            onClick={exportToCSV}
                            className="px-3 py-1.5 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg text-xs font-medium hover:shadow-lg transition duration-300 flex items-center gap-1.5"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* Compact Stats Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {[
                        { label: 'Total Billing', value: `$${analytics.totalRevenue.toFixed(0)}`, icon: <DollarSign className="w-4 h-4" />, iconBg: 'bg-green-50', iconColor: 'text-green-500' },
                        { label: 'Avg Transaction', value: `$${analytics.avgTransaction.toFixed(2)}`, icon: <TrendingUp className="w-4 h-4" />, iconBg: 'bg-blue-50', iconColor: 'text-blue-500' },
                        { label: 'Success Rate', value: `${analytics.successRate.toFixed(0)}%`, icon: <Activity className="w-4 h-4" />, iconBg: 'bg-purple-50', iconColor: 'text-purple-500' },
                        { label: 'Completed', value: `${analytics.completedCount}`, icon: <CheckCircle className="w-4 h-4" />, iconBg: 'bg-green-50', iconColor: 'text-green-500' },
                        { label: 'Failed', value: `${analytics.failedCount}`, icon: <XCircle className="w-4 h-4" />, iconBg: 'bg-red-50', iconColor: 'text-red-500' },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-white rounded-xl border border-gray-100 p-3 flex items-center gap-3 hover:shadow-md transition duration-200"
                        >
                            <div className={`p-1.5 rounded-lg ${stat.iconBg}`}>
                                <span className={stat.iconColor}>{stat.icon}</span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium truncate">{stat.label}</p>
                                <p className="text-base font-bold text-gray-800 leading-tight">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Collapsible Revenue Chart */}
                {analytics.monthlyData.length > 0 ? (
                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                        <button
                            onClick={() => setChartOpen(prev => !prev)}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-gray-50/50 transition"
                        >
                            <span className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                                <BarChart3 className="w-4 h-4 text-[#425586]" />
                                Purchase History (Last 6 Months)
                            </span>
                            {chartOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                        </button>

                        {chartOpen ? (
                            <div className="px-4 pb-4">
                                <div className="h-40 relative">
                                    <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-[10px] text-gray-400 pr-2 w-10">
                                        <span>${maxRevenue.toFixed(0)}</span>
                                        <span>${(maxRevenue * 0.5).toFixed(0)}</span>
                                        <span>$0</span>
                                    </div>
                                    <div className="ml-12 h-full flex items-end gap-2">
                                        {analytics.monthlyData.map(([month, data], i) => {
                                            const height = (data.amount / maxRevenue) * 100;
                                            return (
                                                <Tooltip key={i} title={`${month}: $${data.amount.toFixed(2)}`}>
                                                    <div className="flex-1 flex flex-col items-center justify-end h-full group">
                                                        <div className="w-full relative">
                                                            <div
                                                                className="bg-gradient-to-t from-[#425586] to-[#4A90E2] rounded-t-md transition-all duration-300 cursor-pointer group-hover:from-[#7B68EE] group-hover:to-[#4A90E2]"
                                                                style={{ height: `${height}%`, minHeight: '4px' }}
                                                            />
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 mt-1 truncate">
                                                            {month.split(' ')[0]}
                                                        </span>
                                                    </div>
                                                </Tooltip>
                                            );
                                        })}
                                    </div>
                                </div>
                                <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between text-[11px]">
                                    <span className="text-gray-400">
                                        Total: <strong className="text-green-600">${analytics.monthlyData.reduce((s, [, d]) => s + d.amount, 0).toFixed(2)}</strong>
                                    </span>
                                    <span className="text-gray-400">
                                        Avg: <strong className="text-blue-600">${(analytics.monthlyData.reduce((s, [, d]) => s + d.amount, 0) / analytics.monthlyData.length).toFixed(2)}</strong>
                                    </span>
                                </div>
                            </div>
                        ) : null}
                    </div>
                ) : null}

                {/* Compact Filters */}
                <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
                    <div className="flex flex-col lg:flex-row gap-2.5">
                        <div className="flex-1">
                            <TextField
                                fullWidth
                                variant="outlined"
                                placeholder="Search transactions..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                size="small"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search className="w-4 h-4 text-gray-400" />
                                            </InputAdornment>
                                        ),
                                        sx: { fontSize: '0.8rem', borderRadius: '0.5rem' },
                                    },
                                }}
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <FormControl size="small" sx={{ minWidth: 110 }}>
                                <InputLabel sx={{ fontSize: '0.75rem' }}>Status</InputLabel>
                                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} label="Status" sx={{ fontSize: '0.8rem', borderRadius: '0.5rem' }}>
                                    <MenuItem value="all">All</MenuItem>
                                    <MenuItem value="completed">Completed</MenuItem>
                                    <MenuItem value="pending">Pending</MenuItem>
                                    <MenuItem value="failed">Failed</MenuItem>
                                    <MenuItem value="refunded">Refunded</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl size="small" sx={{ minWidth: 100 }}>
                                <InputLabel sx={{ fontSize: '0.75rem' }}>Type</InputLabel>
                                <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} label="Type" sx={{ fontSize: '0.8rem', borderRadius: '0.5rem' }}>
                                    <MenuItem value="all">All</MenuItem>
                                    <MenuItem value="purchase">Purchase</MenuItem>
                                    <MenuItem value="upgrade">Upgrade</MenuItem>
                                    <MenuItem value="maintenance">Maintenance</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl size="small" sx={{ minWidth: 110 }}>
                                <InputLabel sx={{ fontSize: '0.75rem' }}>Period</InputLabel>
                                <Select value={dateRange} onChange={(e) => setDateRange(e.target.value)} label="Period" sx={{ fontSize: '0.8rem', borderRadius: '0.5rem' }}>
                                    <MenuItem value="all">All Time</MenuItem>
                                    <MenuItem value="today">Today</MenuItem>
                                    <MenuItem value="week">7 Days</MenuItem>
                                    <MenuItem value="month">30 Days</MenuItem>
                                    <MenuItem value="year">1 Year</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl size="small" sx={{ minWidth: 120 }}>
                                <InputLabel sx={{ fontSize: '0.75rem' }}>Sort</InputLabel>
                                <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)} label="Sort" sx={{ fontSize: '0.8rem', borderRadius: '0.5rem' }}>
                                    <MenuItem value="date-desc">Newest</MenuItem>
                                    <MenuItem value="date-asc">Oldest</MenuItem>
                                    <MenuItem value="amount-desc">Highest</MenuItem>
                                    <MenuItem value="amount-asc">Lowest</MenuItem>
                                </Select>
                            </FormControl>
                            <div className="flex items-center rounded-lg border border-gray-200 overflow-hidden">
                                <Tooltip title="Table">
                                    <IconButton
                                        size="small"
                                        onClick={() => setViewMode('table')}
                                        sx={{ borderRadius: 0, px: 1, color: viewMode === 'table' ? '#425586' : '#9CA3AF', bgcolor: viewMode === 'table' ? 'rgba(66,85,134,0.08)' : 'transparent' }}
                                    >
                                        <LayoutList className="w-4 h-4" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Cards">
                                    <IconButton
                                        size="small"
                                        onClick={() => setViewMode('cards')}
                                        sx={{ borderRadius: 0, px: 1, color: viewMode === 'cards' ? '#425586' : '#9CA3AF', bgcolor: viewMode === 'cards' ? 'rgba(66,85,134,0.08)' : 'transparent' }}
                                    >
                                        <LayoutGrid className="w-4 h-4" />
                                    </IconButton>
                                </Tooltip>
                            </div>
                        </div>
                    </div>

                    {/* Active Filters */}
                    {hasActiveFilters ? (
                        <div className="mt-2.5 pt-2 border-t border-gray-100 flex flex-wrap gap-1.5 items-center">
                            <span className="text-[11px] text-gray-400">Filters:</span>
                            {searchTerm ? <Chip label={`"${searchTerm}"`} onDelete={() => setSearchTerm('')} size="small" sx={{ height: 22, fontSize: '0.7rem' }} /> : null}
                            {statusFilter !== 'all' ? <Chip label={statusFilter} onDelete={() => setStatusFilter('all')} size="small" color={getStatusColor(statusFilter)} sx={{ height: 22, fontSize: '0.7rem' }} /> : null}
                            {typeFilter !== 'all' ? <Chip label={typeFilter} onDelete={() => setTypeFilter('all')} size="small" color={getTypeColor(typeFilter)} sx={{ height: 22, fontSize: '0.7rem' }} /> : null}
                            {dateRange !== 'all' ? <Chip label={dateRange} onDelete={() => setDateRange('all')} size="small" sx={{ height: 22, fontSize: '0.7rem' }} /> : null}
                            <button onClick={clearFilters} className="text-[11px] font-medium text-[#425586] underline ml-1">Clear all</button>
                        </div>
                    ) : null}
                </div>

                {/* Error */}
                {error ? (
                    <Alert severity="error" sx={{ borderRadius: '0.75rem', fontSize: '0.8rem' }}>{error}</Alert>
                ) : null}

                {/* Content */}
                {loading ? (
                    <div className="bg-white rounded-xl border border-gray-100 p-12 text-center shadow-sm">
                        <CircularProgress size={28} sx={{ color: '#425586' }} />
                        <p className="mt-3 text-xs text-gray-400">Loading transactions...</p>
                    </div>
                ) : viewMode === 'table' ? (
                    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ '& th': { fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#9CA3AF', borderBottom: '1.5px solid #E5E7EB', py: 1.5, whiteSpace: 'nowrap' } }}>
                                        <TableCell>ID</TableCell>
                                        <TableCell>Date</TableCell>
                                        <TableCell>Plan</TableCell>
                                        <TableCell align="right">Amount</TableCell>
                                        <TableCell>Type</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="center" sx={{ width: 48 }}></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredAndSortedTransactions.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center" sx={{ py: 8, border: 0 }}>
                                                <Receipt className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                                <p className="text-xs text-gray-400">No transactions found</p>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredAndSortedTransactions.map((t) => (
                                            <TableRow
                                                key={t._id}
                                                hover
                                                sx={{
                                                    '& td': { fontSize: '0.8rem', py: 1.5, borderBottom: '1px solid #F3F4F6' },
                                                    '&:hover': { bgcolor: 'rgba(66,85,134,0.02)' },
                                                    cursor: 'pointer',
                                                }}
                                                onClick={() => getTransactionDetail(t._id)}
                                            >
                                                <TableCell>
                                                    <span className="font-mono text-[11px] text-gray-400">...{t._id?.slice(-8)}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-xs text-gray-500 whitespace-nowrap">{formatDate(t.transactionDate)}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-semibold text-xs text-gray-700">{t.plan?.name || 'N/A'}</span>
                                                </TableCell>
                                                <TableCell align="right">
                                                    <span className="font-bold text-sm text-green-600 tabular-nums">${t.amount || 0}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        icon={getTypeIcon(t.type) as React.ReactElement}
                                                        label={t.type}
                                                        color={getTypeColor(t.type)}
                                                        size="small"
                                                        sx={{ height: 22, fontSize: '0.65rem', textTransform: 'capitalize', '& .MuiChip-icon': { fontSize: 14 } }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        icon={getStatusIcon(t.status) as React.ReactElement}
                                                        label={t.status}
                                                        color={getStatusColor(t.status)}
                                                        size="small"
                                                        sx={{ height: 22, fontSize: '0.65rem', textTransform: 'capitalize', '& .MuiChip-icon': { fontSize: 14 } }}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => { e.stopPropagation(); getTransactionDetail(t._id); }}
                                                        sx={{ color: '#4A90E2', '&:hover': { bgcolor: 'rgba(74,144,226,0.08)' } }}
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                        {filteredAndSortedTransactions.length === 0 ? (
                            <div className="col-span-full bg-white rounded-xl border border-gray-100 p-12 text-center shadow-sm">
                                <Receipt className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                                <p className="text-xs text-gray-400">No transactions found</p>
                            </div>
                        ) : (
                            filteredAndSortedTransactions.map((t) => (
                                <Card
                                    key={t._id}
                                    sx={{
                                        borderRadius: '0.75rem',
                                        border: '1px solid #F3F4F6',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                                        transition: 'all 0.2s',
                                        cursor: 'pointer',
                                        '&:hover': { boxShadow: '0 4px 12px rgba(0,0,0,0.08)', transform: 'translateY(-1px)' },
                                    }}
                                    onClick={() => getTransactionDetail(t._id)}
                                >
                                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="text-lg font-bold text-[#425586]">${t.amount}</p>
                                                <p className="text-[10px] text-gray-400 uppercase tracking-wider">{t.currency || 'USD'}</p>
                                            </div>
                                            <Chip
                                                icon={getStatusIcon(t.status) as React.ReactElement}
                                                label={t.status}
                                                color={getStatusColor(t.status)}
                                                size="small"
                                                sx={{ height: 20, fontSize: '0.6rem', textTransform: 'capitalize' }}
                                            />
                                        </div>
                                        <div className="bg-gray-50 rounded-lg p-2 mb-2">
                                            <p className="text-xs font-semibold text-gray-700">{t.plan?.name || 'N/A'}</p>
                                            <p className="text-[10px] text-gray-400">${t.plan?.price || 0} + ${t.plan?.maintenanceFee || 0}/mo</p>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <Chip
                                                icon={getTypeIcon(t.type) as React.ReactElement}
                                                label={t.type}
                                                color={getTypeColor(t.type)}
                                                size="small"
                                                sx={{ height: 20, fontSize: '0.6rem', textTransform: 'capitalize' }}
                                            />
                                            <span className="text-[10px] text-gray-400 flex items-center gap-1">
                                                <Calendar className="w-2.5 h-2.5" />
                                                {formatDate(t.transactionDate)}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                )}

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 ? (
                    <div className="flex justify-center">
                        <Pagination
                            count={pagination.totalPages}
                            page={pagination.currentPage}
                            onChange={(_, v) => setPage(v)}
                            color="primary"
                            size="small"
                            showFirstButton
                            showLastButton
                            sx={{
                                p: 1,
                                borderRadius: '0.75rem',
                                bgcolor: '#fff',
                                border: '1px solid #F3F4F6',
                                '& .MuiPaginationItem-root': { fontSize: '0.75rem', minWidth: 32, height: 32 },
                            }}
                        />
                    </div>
                ) : null}
            </div>

            {/* Dialog */}
            <TransactionDetailsDialog
                open={dialogOpen}
                onClose={() => { setDialogOpen(false); setSelectedTransaction(null); }}
                data={selectedTransaction}
            />
        </div>
    );
};

export default Page;
