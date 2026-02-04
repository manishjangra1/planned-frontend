'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Button,
  Pagination,
  InputAdornment,
  Chip,
} from '@mui/material';
import {
  Shield,
  RefreshCcw,
  Search,
  Download,
  FileText,
  Users,
  Activity,
  CreditCard,
  Receipt,
  Filter,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useComplianceData } from '@/app/hooks/useComplianceData';
import { useDebounce } from '@/app/hooks/useDebounce';
import appServiceInstance from '@/app/services/AppServices';
import { triggerDownload } from '@/app/utils/domUtils';
import { toast } from 'sonner';
import Link from 'next/link';

const CHART_COLORS = ['#425586', '#4A90E2', '#6B9BD1', '#8FB4E8', '#B8D4F0'];

function formatDate(d: string) {
  return new Date(d).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ComplianceDashboardPage() {
  const { filters, setFilters, data, loading, error, refetch } = useComplianceData();
  const [logSearch, setLogSearch] = useState('');
  const [logPage, setLogPage] = useState(1);
  const [txPage, setTxPage] = useState(1);
  const debouncedLogSearch = useDebounce(logSearch, 400);

  const filteredLogs = useMemo(() => {
    if (!data?.documentAccessLogs) return [];
    let list = data.documentAccessLogs;
    if (debouncedLogSearch) {
      const q = debouncedLogSearch.toLowerCase();
      list = list.filter(
        (l) =>
          l.userIdentifier?.toLowerCase().includes(q) ||
          l.userName?.toLowerCase().includes(q) ||
          l.actionType?.toLowerCase().includes(q) ||
          l.logType?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [data?.documentAccessLogs, debouncedLogSearch]);

  const logPageSize = 5;
  const paginatedLogs = useMemo(() => {
    const start = (logPage - 1) * logPageSize;
    return filteredLogs.slice(start, start + logPageSize);
  }, [filteredLogs, logPage]);
  const logTotalPages = Math.ceil(filteredLogs.length / logPageSize) || 1;

  const topRecentTx = data?.subscriptionAndTransactions?.recentTransactions?.slice(0, 5) ?? [];

  const handleExportReport = async () => {
    try {
      const params: Record<string, string> = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const response = await appServiceInstance.getComplianceData(params);
      if (response?.data?.data) {
        const blob = new Blob([JSON.stringify(response.data.data, null, 2)], {
          type: 'application/json',
        });
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `compliance-report-${new Date().toISOString().slice(0, 10)}.json`);
        URL.revokeObjectURL(url);
        toast.success('Report downloaded');
      }
    } catch {
      toast.error('Failed to download report');
    }
  };

  if (error) {
    return (
      <Box className="p-6 max-w-2xl">
        <Alert severity="error" className="rounded-xl" sx={{ py: 1.5 }}>
          {error}
        </Alert>
        <Button
          startIcon={<RefreshCcw size={18} />}
          onClick={refetch}
          sx={{ mt: 2 }}
          className="bg-[#425586] hover:bg-[#374a6d]"
        >
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="w-full py-2 pb-10">
        {/* Page Actions */}
        <div className="flex items-center justify-end gap-3 mb-6">
          <Button
            variant="outlined"
            size="small"
            startIcon={<Download size={16} />}
            onClick={handleExportReport}
            sx={{
              borderColor: '#425586',
              color: '#425586',
              borderRadius: 2,
              '&:hover': { borderColor: '#374a6d', backgroundColor: 'rgba(66, 85, 134, 0.06)' },
            }}
          >
            Export Report
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<RefreshCcw size={16} />}
            onClick={refetch}
            disabled={loading}
            sx={{
              background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)',
              boxShadow: '0 2px 8px rgba(66, 85, 134, 0.35)',
              borderRadius: 2,
              '&:hover': { boxShadow: '0 4px 12px rgba(66, 85, 134, 0.45)' },
            }}
          >
            Refresh
          </Button>
        </div>

        {/* Global filters */}
        <Paper
          elevation={0}
          className="rounded-2xl border border-gray-200 bg-white/80 backdrop-blur-sm shadow-sm mb-6 overflow-hidden"
          sx={{ p: { xs: 2.5, sm: 3 } }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#425586]/10">
              <Filter className="w-4 h-4 text-[#425586]" />
            </span>
            <Typography variant="subtitle1" fontWeight={600} color="text.primary">
              Filters
            </Typography>
            <Typography variant="body2" color="text.secondary" className="hidden sm:inline ml-1">
              (apply to all sections)
            </Typography>
          </div>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <TextField
                fullWidth
                size="small"
                label="Start date"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <TextField
                fullWidth
                size="small"
                label="End date"
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <FormControl fullWidth size="small" sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
                <InputLabel>User role</InputLabel>
                <Select
                  value={filters.roleName || ''}
                  label="User role"
                  onChange={(e) => setFilters({ roleName: e.target.value })}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="subadmin">Sub-admin</MenuItem>
                  <MenuItem value="trusted_contact">Trusted contact</MenuItem>
                  <MenuItem value="legacy_creator">Legacy creator</MenuItem>
                  <MenuItem value="financial_advisor">Financial advisor</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <TextField
                fullWidth
                size="small"
                label="Executor ID"
                value={filters.executorId}
                onChange={(e) => setFilters({ executorId: e.target.value })}
                placeholder="User ID"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
              <TextField
                fullWidth
                size="small"
                label="Plan ID"
                value={filters.planId}
                onChange={(e) => setFilters({ planId: e.target.value })}
                placeholder="Plan ID"
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
              />
            </Grid>
          </Grid>
        </Paper>

        {loading ? (
          <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center" minHeight={360} gap={2}>
            <CircularProgress size={44} sx={{ color: '#425586' }} />
            <Typography variant="body2" color="text.secondary">Loading compliance data...</Typography>
          </Box>
        ) : !data ? null : (
          <>
            {/* 1. Overview KPI cards */}
            <section className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-[#425586] to-[#4A90E2]" />
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  System health overview
                </Typography>
              </div>
              <Grid container spacing={2}>
                {[
                  { label: 'Total users', value: data.overview.totalUsers, icon: Users, color: '#425586' },
                  { label: 'Active users', value: data.overview.activeUsers, icon: Activity, color: '#059669', valueSx: { color: '#059669' } },
                  { label: 'Transactions (range)', value: data.overview.totalTransactionsInRange, icon: Receipt, color: '#4A90E2' },
                  { label: 'Revenue (range)', value: `$${Number(data.overview.totalRevenueInRange).toLocaleString()}`, icon: CreditCard, color: '#059669', valueSx: { color: '#047857' } },
                  { label: 'Open tickets', value: data.overview.openTickets, icon: Activity, color: '#d97706', valueSx: { color: '#b45309' } },
                  { label: 'Static pages', value: data.overview.staticPagesCount, icon: FileText, color: '#64748b' },
                ].map((item, idx) => (
                  <Grid size={{ xs: 6, sm: 4, lg: 2 }} key={idx}>
                    <Paper
                      elevation={0}
                      className="h-full rounded-2xl border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <Typography variant="caption" color="text.secondary" display="block" fontWeight={500}>
                            {item.label}
                          </Typography>
                          <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, ...(item.valueSx || {}) }}>
                            {item.value}
                          </Typography>
                        </div>
                        <span
                          className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl"
                          style={{ backgroundColor: `${item.color}18` }}
                        >
                          <item.icon className="w-5 h-5" style={{ color: item.color }} />
                        </span>
                      </div>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </section>

            {/* 2. User & visitor activity */}
            <section className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-[#425586] to-[#4A90E2]" />
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  User & visitor activity
                </Typography>
              </div>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={600} sx={{ mb: 2 }}>
                      Registrations over time
                    </Typography>
                    <ResponsiveContainer width="100%" height={320}>
                      <LineChart data={data.userActivity.registrationsOverTime} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v: number) => [v, 'Registrations']} contentStyle={{ borderRadius: 12 }} />
                        <Line type="monotone" dataKey="count" stroke="#425586" strokeWidth={2} dot={{ r: 4 }} name="Registrations" />
                      </LineChart>
                    </ResponsiveContainer>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={600} sx={{ mb: 2 }}>
                      Users by role
                    </Typography>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart
                        data={data.userActivity.usersByRole.map((r, i) => ({ ...r, fill: CHART_COLORS[i % CHART_COLORS.length] }))}
                        margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="role" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip contentStyle={{ borderRadius: 12 }} />
                        <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Paper>
                </Grid>
              </Grid>
            </section>

            {/* 3. Executor activity */}
            {/* <section className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-[#425586] to-[#4A90E2]" />
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  Executor activity
                </Typography>
                <Typography variant="body2" color="text.secondary" className="hidden sm:inline">(admin/subadmin actions)</Typography>
              </div>
              <TableContainer
                component={Paper}
                elevation={0}
                className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm"
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Action</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Document</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Executor</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Timestamp</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.executorActivity.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 6 }} color="text.secondary">
                          No executor actions in the selected range
                        </TableCell>
                      </TableRow>
                    ) : (
                      data.executorActivity.map((row) => (
                        <TableRow key={row.id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                          <TableCell sx={{ py: 1.2 }}>{row.actionType}</TableCell>
                          <TableCell sx={{ py: 1.2 }}>{row.documentTitle || row.documentSlug}</TableCell>
                          <TableCell sx={{ py: 1.2 }}>{row.executorName || row.executorEmail || row.executorId || '—'}</TableCell>
                          <TableCell sx={{ py: 1.2 }}>{formatDate(row.timestamp)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </section> */}

            {/* 4. Subscription & transaction reports (Charts Only) */}
            <section className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-[#425586] to-[#4A90E2]" />
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  Subscription & transaction insights
                </Typography>
              </div>
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm h-full">
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={600} sx={{ mb: 2 }}>
                      Revenue by plan
                    </Typography>
                    <ResponsiveContainer width="100%" height={320}>
                      <PieChart>
                        <Pie
                          data={data.subscriptionAndTransactions.byPlan.map((p, i) => ({
                            name: p.planName || 'Unknown',
                            value: p.totalAmount,
                            fill: CHART_COLORS[i % CHART_COLORS.length],
                          }))}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={110}
                          label={({ name, value }) => `${name}: $${Number(value).toLocaleString()}`}
                        />
                        <Tooltip formatter={(v: number) => [`$${Number(v).toLocaleString()}`, 'Revenue']} contentStyle={{ borderRadius: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm h-full">
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={600} sx={{ mb: 2 }}>
                      Transaction summary by type
                    </Typography>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart
                        data={data.subscriptionAndTransactions.transactionSummary.map((s, i) => ({
                          type: s.type,
                          count: s.count,
                          revenue: s.totalAmount,
                          fill: CHART_COLORS[i % CHART_COLORS.length],
                        }))}
                        margin={{ top: 8, right: 16, left: 0, bottom: 8 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="type" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip contentStyle={{ borderRadius: 12 }} />
                        <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="revenue" name="Revenue ($)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Paper>
                </Grid>
              </Grid>
            </section>

            {/* 5. Sub-section: Recent Activity & Logs Grid */}
            <section className="mb-8">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-[#425586] to-[#4A90E2]" />
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  Recent monitoring & activity
                </Typography>
              </div>

              <Grid container spacing={3}>
                {/* Transactions Section */}
                <Grid size={{ xs: 12, lg: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-5 h-[520px] flex flex-col shadow-sm">
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-[#425586]/10 text-[#425586]">
                          <Receipt size={18} />
                        </span>
                        <Typography variant="subtitle1" fontWeight={600}>Recent Transactions</Typography>
                      </div>
                      <Button
                        component={Link}
                        href="/all-transactions"
                        size="small"
                        sx={{ color: '#425586', textTransform: 'none', fontWeight: 600, fontSize: '0.8rem' }}
                      >
                        View all
                      </Button>
                    </div>

                    <div className="flex-1 overflow-hidden">
                      {topRecentTx.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center py-10 opacity-60">
                          <Receipt size={40} className="mb-2 text-gray-300" />
                          <Typography variant="body2">No recent transactions</Typography>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {topRecentTx.map((tx) => (
                            <Box
                              key={tx._id}
                              className="p-3 rounded-xl border border-gray-50 bg-gray-50/30 hover:bg-white hover:border-[#425586]/20 hover:shadow-sm transition-all flex items-center gap-4"
                            >
                              <div className="flex-1 min-w-0">
                                <Typography variant="body2" fontWeight={600} className="truncate">{tx.userName || '—'}</Typography>
                                <Typography variant="caption" color="text.secondary" className="truncate block font-mono">
                                  {tx.userEmail}
                                </Typography>
                              </div>
                              <div className="hidden sm:block w-32">
                                <Typography variant="caption" color="text.secondary" className="block uppercase tracking-wider font-semibold">Plan</Typography>
                                <Typography variant="body2" className="truncate font-medium">{tx.planName || '—'}</Typography>
                              </div>
                              <div className="text-right">
                                <Typography variant="body1" fontWeight={700} color="#425586">
                                  ${Number(tx.amount).toLocaleString()}
                                </Typography>
                                <Chip
                                  size="small"
                                  label={tx.status}
                                  color={tx.status === 'success' ? 'success' : 'default'}
                                  sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                                />
                              </div>
                            </Box>
                          ))}
                        </div>
                      )}
                    </div>
                  </Paper>
                </Grid>

                {/* Document Access Logs Section */}
                <Grid size={{ xs: 12, lg: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-5 h-[520px] flex flex-col shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-[#4A90E2]/10 text-[#4A90E2]">
                          <Activity size={18} />
                        </span>
                        <Typography variant="subtitle1" fontWeight={600}>Document Access Logs</Typography>
                      </div>
                      <TextField
                        size="small"
                        placeholder="Search logs..."
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search size={14} className="text-gray-400" />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          width: { xs: '100%', sm: 160 },
                          '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.8rem', bgcolor: '#f8fafc' }
                        }}
                      />
                    </div>

                    <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5, mb: 2 }} className="custom-scrollbar">
                      {paginatedLogs.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center py-10 opacity-60">
                          <Activity size={40} className="mb-2 text-gray-300" />
                          <Typography variant="body2">No log entries found</Typography>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {paginatedLogs.map((log) => (
                            <Box
                              key={log._id}
                              className="p-3 rounded-xl border border-gray-50 bg-gray-50/30 hover:bg-white hover:border-[#4A90E2]/20 hover:shadow-sm transition-all flex items-center gap-3"
                            >
                              <div className="w-10 h-10 rounded-full flex-shrink-0 bg-white border border-gray-100 flex items-center justify-center text-[#4A90E2]">
                                <FileText size={18} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                  <Typography variant="body2" fontWeight={600} className="truncate">{log.actionType}</Typography>
                                  <Typography variant="caption" color="text.secondary" sx={{ ml: 1, whiteSpace: 'nowrap' }}>
                                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </Typography>
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <Typography variant="caption" color="text.secondary" className="truncate">{log.userName || 'Anonymous'}</Typography>
                                  <span className="text-[10px] text-gray-300">•</span>
                                  <Chip
                                    size="small"
                                    label={log.logType}
                                    sx={{
                                      height: 16,
                                      fontSize: '0.65rem',
                                      bgcolor: '#f1f5f9',
                                      color: '#475569',
                                      border: 'none'
                                    }}
                                  />
                                </div>
                              </div>
                            </Box>
                          ))}
                        </div>
                      )}
                    </Box>

                    {logTotalPages > 1 && (
                      <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1, borderTop: '1px solid #f1f5f9' }}>
                        <Pagination
                          count={logTotalPages}
                          page={logPage}
                          onChange={(_, p) => setLogPage(p)}
                          size="small"
                          sx={{
                            '& .MuiPaginationItem-root': { borderRadius: 1.5, fontSize: '0.75rem' },
                            '& .Mui-selected': { bgcolor: '#425586 !important', color: 'white' }
                          }}
                        />
                      </Box>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </section>

            {/* 6. Reports & legal documents */}
            <section className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-6 rounded-full bg-gradient-to-b from-[#425586] to-[#4A90E2]" />
                <Typography variant="h6" fontWeight={600} color="text.primary">
                  Reports & legal documents
                </Typography>
              </div>
              <Grid container spacing={2} className="mb-6">
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm h-full flex items-start gap-4">
                    <span className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-[#425586]/12">
                      <Download className="w-6 h-6 text-[#425586]" />
                    </span>
                    <div className="min-w-0">
                      <Typography fontWeight={600} variant="subtitle1">Download compliance report</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        JSON export of current compliance data for the selected filters.
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<Download size={16} />}
                        onClick={handleExportReport}
                        sx={{ mt: 2, color: '#425586', '&:hover': { backgroundColor: 'rgba(66, 85, 134, 0.08)' } }}
                      >
                        Download
                      </Button>
                    </div>
                  </Paper>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper elevation={0} className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm h-full flex items-start gap-4">
                    <span className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-[#4A90E2]/12">
                      <FileText className="w-6 h-6 text-[#4A90E2]" />
                    </span>
                    <div className="min-w-0">
                      <Typography fontWeight={600} variant="subtitle1">Manage static compliance pages</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Edit privacy policy, terms, and other legal content from Content Management.
                      </Typography>
                      <Button
                        size="small"
                        component={Link}
                        href="/content-manage"
                        sx={{ mt: 2, color: '#4A90E2', '&:hover': { backgroundColor: 'rgba(74, 144, 226, 0.08)' } }}
                      >
                        Open Content Management
                      </Button>
                    </div>
                  </Paper>
                </Grid>
              </Grid>
              <Paper elevation={0} className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                <Typography variant="subtitle2" color="text.secondary" fontWeight={600} sx={{ px: 3, pt: 3, pb: 1 }}>
                  Static compliance pages (privacy, terms, legal)
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Slug</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Last updated</TableCell>
                      <TableCell sx={{ fontWeight: 600, py: 1.5, color: 'text.secondary' }}>Updated by</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.staticCompliancePages.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 6 }} color="text.secondary">No static pages found</TableCell>
                      </TableRow>
                    ) : (
                      data.staticCompliancePages.map((p) => (
                        <TableRow key={p._id} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                          <TableCell sx={{ py: 1.2 }}>{p.title}</TableCell>
                          <TableCell sx={{ py: 1.2 }}>
                            <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">{p.slug}</code>
                          </TableCell>
                          <TableCell sx={{ py: 1.2 }}>
                            <Chip size="small" label={p.isActive ? 'Active' : 'Inactive'} color={p.isActive ? 'success' : 'default'} />
                          </TableCell>
                          <TableCell sx={{ py: 1.2 }}>{p.lastUpdatedAt ? formatDate(p.lastUpdatedAt) : '—'}</TableCell>
                          <TableCell sx={{ py: 1.2 }}>{p.lastUpdatedBy?.name || p.lastUpdatedBy?.email || '—'}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Paper>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
