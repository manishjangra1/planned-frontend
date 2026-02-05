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
  IconButton,
  Card,
  CardContent,
  Tooltip as MuiTooltip,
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
  ArrowUpRight,
  ChevronRight,
  Calendar,
  Zap,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useComplianceData } from '@/app/hooks/useComplianceData';
import { useDebounce } from '@/app/hooks/useDebounce';
import appServiceInstance from '@/app/services/AppServices';
import { triggerDownload } from '@/app/utils/domUtils';
import { toast } from 'sonner';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { TopbarPortal } from '@/app/components/shared/TopbarPortal';

// Dynamic import for ApexCharts to handle SSR
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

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

// ----------------------------------------------------------------------
// Reusable Components
// ----------------------------------------------------------------------

const SectionHeader = ({ title, icon: Icon }: { title: string; icon?: React.ElementType }) => (
  <Box display="flex" alignItems="center" gap={1.5} mb={3}>
    <Box
      sx={{
        width: 4,
        height: 24,
        borderRadius: 2,
        background: 'linear-gradient(to bottom, #425586, #4A90E2)',
      }}
    />
    <Typography variant="h6" fontWeight={600} color="text.primary">
      {title}
    </Typography>
  </Box>
);

// ----------------------------------------------------------------------
// Main component
// ----------------------------------------------------------------------

export default function ComplianceDashboardPage() {
  const { filters, setFilters, data, loading, error, refetch } = useComplianceData();
  const [logSearch, setLogSearch] = useState('');
  const [logPage, setLogPage] = useState(1);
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
    const toastId = toast.loading('Generating report...');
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
        toast.success('Report downloaded successfully', { id: toastId });
      }
    } catch {
      toast.error('Failed to download report', { id: toastId });
    }
  };

  // ApexCharts Configs
  const registrationsChart = useMemo(() => {
    if (!data?.userActivity?.registrationsOverTime) return null;
    return {
      series: [{
        name: 'Registrations',
        data: data.userActivity.registrationsOverTime.map(d => d.count)
      }],
      options: {
        chart: {
          type: 'area',
          height: 350,
          toolbar: { show: false },
          zoom: { enabled: false }
        },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 3 },
        colors: ['#425586'],
        fill: {
          type: 'gradient',
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.45,
            opacityTo: 0.05,
            stops: [20, 100]
          }
        },
        xaxis: {
          categories: data.userActivity.registrationsOverTime.map(d => d.date),
          axisBorder: { show: false },
          axisTicks: { show: false }
        },
        yaxis: {
          labels: {
            formatter: (val: number) => val.toFixed(0)
          }
        },
        tooltip: { x: { format: 'dd MMM yyyy' } },
        grid: {
          borderColor: '#f1f1f1',
          strokeDashArray: 4
        }
      } as any
    };
  }, [data]);

  const rolesChart = useMemo(() => {
    if (!data?.userActivity?.usersByRole) return null;
    return {
      series: [{
        name: 'Users',
        data: data.userActivity.usersByRole.map(d => d.count)
      }],
      options: {
        chart: { type: 'bar', height: 350, toolbar: { show: false } },
        plotOptions: {
          bar: {
            borderRadius: 8,
            horizontal: true,
            distributed: true,
            barHeight: '60%',
          }
        },
        colors: CHART_COLORS,
        dataLabels: { enabled: false },
        xaxis: {
          categories: data.userActivity.usersByRole.map(d => d.role),
        },
        grid: {
          xaxis: { lines: { show: true } },
          yaxis: { lines: { show: false } }
        },
        legend: { show: false }
      } as any
    };
  }, [data]);

  const revenueChart = useMemo(() => {
    if (!data?.subscriptionAndTransactions?.byPlan) return null;
    return {
      series: data.subscriptionAndTransactions.byPlan.map(d => d.totalAmount),
      options: {
        chart: { type: 'donut', height: 350 },
        labels: data.subscriptionAndTransactions.byPlan.map(d => d.planName || 'Unknown'),
        colors: CHART_COLORS,
        legend: { position: 'bottom' },
        plotOptions: {
          pie: {
            donut: {
              size: '75%',
              labels: {
                show: true,
                total: {
                  show: true,
                  label: 'Total Revenue',
                  formatter: (w: any) => {
                    const total = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
                    return `$${total.toLocaleString()}`;
                  }
                }
              }
            }
          }
        },
        dataLabels: { enabled: false }
      } as any
    };
  }, [data]);

  const transactionSummaryChart = useMemo(() => {
    if (!data?.subscriptionAndTransactions?.transactionSummary) return null;
    return {
      series: [
        {
          name: 'Volume',
          data: data.subscriptionAndTransactions.transactionSummary.map(d => d.count)
        },
        {
          name: 'Revenue ($)',
          data: data.subscriptionAndTransactions.transactionSummary.map(d => d.totalAmount)
        }
      ],
      options: {
        chart: { type: 'bar', height: 350, toolbar: { show: false } },
        plotOptions: {
          bar: {
            borderRadius: 6,
            columnWidth: '55%',
          }
        },
        dataLabels: { enabled: false },
        colors: ['#425586', '#10B981'],
        xaxis: {
          categories: data.subscriptionAndTransactions.transactionSummary.map(d => d.type),
        },
        stroke: { show: true, width: 2, colors: ['transparent'] },
        yaxis: {
          title: { text: 'Metrics' }
        },
        fill: { opacity: 1 },
        tooltip: {
          y: {
            formatter: (val: number) => val.toLocaleString()
          }
        },
        legend: { position: 'top' }
      } as any
    };
  }, [data]);

  if (error) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert
          severity="error"
          sx={{ borderRadius: 4, mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={refetch} startIcon={<RefreshCcw size={16} />}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', py: 4, px: { xs: 2, md: 4 } }}>
      {/* Header Portal Section */}
      <TopbarPortal>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            onClick={handleExportReport}
            startIcon={<Download size={18} />}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              px: { xs: 1.5, md: 3 },
              fontSize: { xs: '0.75rem', md: '0.875rem' },
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': { bgcolor: '#f8fafc', borderColor: 'text.secondary' }
            }}
          >
            Export Report
          </Button>
          <Button
            variant="contained"
            onClick={refetch}
            disabled={loading}
            startIcon={<RefreshCcw size={18} />}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              px: { xs: 1.5, md: 3 },
              fontSize: { xs: '0.75rem', md: '0.875rem' },
              bgcolor: '#425586',
              '&:hover': { bgcolor: '#374a6d' },
              boxShadow: '0 4px 6px -1px rgb(66 85 134 / 0.1), 0 2px 4px -2px rgb(66 85 134 / 0.1)'
            }}
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </Button>
        </Box>
      </TopbarPortal>

      {/* Filter Section */}
      <Paper
        elevation={0}
        sx={{
          p: 3,
          mb: 6,
          borderRadius: '24px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <Filter size={18} className="text-gray-500" />
          <Typography variant="subtitle1" fontWeight={700}>Global Filters</Typography>
        </Box>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ endDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <FormControl fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}>
              <InputLabel>User Role</InputLabel>
              <Select
                value={filters.roleName || ''}
                label="User Role"
                onChange={(e) => setFilters({ roleName: e.target.value })}
              >
                <MenuItem value="">All Roles</MenuItem>
                <MenuItem value="subadmin">Sub-admin</MenuItem>
                <MenuItem value="trusted_contact">Trusted Contact</MenuItem>
                <MenuItem value="legacy_creator">Legacy Creator</MenuItem>
                <MenuItem value="financial_advisor">Financial Advisor</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <TextField
              fullWidth
              label="Executor ID"
              placeholder="Search by ID"
              value={filters.executorId}
              onChange={(e) => setFilters({ executorId: e.target.value })}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
            <TextField
              fullWidth
              label="Plan ID"
              placeholder="Search by ID"
              value={filters.planId}
              onChange={(e) => setFilters({ planId: e.target.value })}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
            />
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={12}>
          <CircularProgress size={48} sx={{ color: '#4F46E5', mb: 2 }} />
          <Typography color="text.secondary" fontWeight={500}>Fetching latest metrics...</Typography>
        </Box>
      ) : !data ? null : (
        <>
          <SectionHeader title="System health overview" icon={Zap} />
          <Grid container spacing={2} mb={8}>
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

          {/* Activity Section */}
          <Grid container spacing={4} mb={8}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                  <Typography variant="h6" fontWeight={700}>User Registrations</Typography>
                  <Calendar size={18} className="text-gray-400" />
                </Box>
                {registrationsChart && (
                  <Chart
                    options={registrationsChart.options}
                    series={registrationsChart.series}
                    type="area"
                    height={350}
                  />
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h6" fontWeight={700} mb={4}>Users by Role</Typography>
                {rolesChart && (
                  <Chart
                    options={rolesChart.options}
                    series={rolesChart.series}
                    type="bar"
                    height={350}
                  />
                )}
              </Paper>
            </Grid>
          </Grid>

          {/* Financial Insights */}
          <SectionHeader title="Financial Activity" icon={CreditCard} />
          <Grid container spacing={4} mb={8}>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider', height: '100%' }}>
                <Typography variant="h6" fontWeight={700} mb={4}>Revenue Distribution</Typography>
                {revenueChart && (
                  <Chart
                    options={revenueChart.options}
                    series={revenueChart.series}
                    type="donut"
                    height={350}
                  />
                )}
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider', height: '100%' }}>
                <Typography variant="h6" fontWeight={700} mb={4}>Transaction Performance</Typography>
                {transactionSummaryChart && (
                  <Chart
                    options={transactionSummaryChart.options}
                    series={transactionSummaryChart.series}
                    type="bar"
                    height={350}
                  />
                )}
              </Paper>
            </Grid>
            {/* Detailed System Activity Column */}
            <Grid size={{ xs: 12, lg: 4 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h6" fontWeight={700} mb={4}>Detailed System Activity</Typography>
                <Box sx={{ flex: 1, overflowY: 'auto', mb: 0, maxHeight: '350px' }}>
                  {!data?.systemLogs || data.systemLogs.length === 0 ? (
                    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" color="text.secondary">
                      <Activity size={48} strokeWidth={1} style={{ opacity: 0.2 }} />
                      <Typography mt={1}>No system activity logs</Typography>
                    </Box>
                  ) : (
                    <Box display="flex" flexDirection="column" gap={2}>
                      {data.systemLogs.map((log) => (
                        <Box
                          key={log._id}
                          sx={{
                            p: 2,
                            borderRadius: '16px',
                            border: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            gap: 2,
                            '&:hover': { bgcolor: '#F8FAFC' }
                          }}
                        >
                          <Box sx={{ mt: 0.5 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10B981' }} />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Box display="flex" justifyContent="space-between">
                              <Typography variant="body2" fontWeight={700}>{log.actionType}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                              {log.userName || 'System'} • {log.logType}
                            </Typography>
                            {log.metadata && Object.keys(log.metadata).length > 0 && (
                              <Box sx={{ mt: 0.5, p: 1, bgcolor: '#f1f5f9', borderRadius: 1, fontSize: '0.75rem', color: '#475569', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 1 }}>
                                {Object.entries(log.metadata).map(([key, value]) => {
                                  if (key === 'status' || key === 'relationship') return null;
                                  let displayKey = key;
                                  if (key === 'targetUser' || key === 'targetUserEmail') displayKey = 'Target';
                                  else displayKey = key.replace(/([A-Z])/g, ' $1').toLowerCase();

                                  return (
                                    <div key={key} style={{ wordBreak: 'break-all' }}>
                                      <strong>{displayKey}:</strong> {String(value)}
                                    </div>
                                  );
                                })}
                              </Box>
                            )}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Recent Activity Logs & Transactions */}
          <Grid container spacing={4} mb={8}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider', height: '600px', display: 'flex', flexDirection: 'column' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                  <Typography variant="h6" fontWeight={700}>Recent Transactions</Typography>
                  <Button
                    component={Link}
                    href="/all-transactions"
                    size="small"
                    endIcon={<ChevronRight size={16} />}
                    sx={{ textTransform: 'none', color: '#425586', fontWeight: 600 }}
                  >
                    View All
                  </Button>
                </Box>
                <Box sx={{ flex: 1, overflowY: 'auto' }}>
                  {topRecentTx.length === 0 ? (
                    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" color="text.secondary">
                      <Receipt size={48} strokeWidth={1} style={{ opacity: 0.2 }} />
                      <Typography mt={1}>No recent transactions</Typography>
                    </Box>
                  ) : (
                    <Box display="flex" flexDirection="column" gap={2}>
                      {topRecentTx.map((tx) => (
                        <Box
                          key={tx._id}
                          sx={{
                            p: 2,
                            borderRadius: '16px',
                            border: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            transition: 'all 0.2s',
                            '&:hover': { border: '1px solid #425586', bgcolor: '#f8fafc' }
                          }}
                        >
                          <Box sx={{ p: 1, borderRadius: '10px', bgcolor: 'rgba(66, 85, 134, 0.1)', color: '#425586' }}>
                            <Zap size={20} />
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body2" fontWeight={700} className="truncate">{tx.userName || 'Unknown'}</Typography>
                            <Typography variant="caption" color="text.secondary" className="truncate block">{tx.userEmail}</Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography fontWeight={800} color="#425586">${Number(tx.amount).toLocaleString()}</Typography>
                            <Chip
                              size="small"
                              label={tx.status}
                              sx={{
                                height: 20,
                                fontSize: '10px',
                                textTransform: 'uppercase',
                                fontWeight: 800,
                                bgcolor: tx.status === 'success' ? '#DCFCE7' : '#F1F5F9',
                                color: tx.status === 'success' ? '#166534' : '#475569'
                              }}
                            />
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
              </Paper>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <Paper elevation={0} sx={{ p: 4, borderRadius: '24px', border: '1px solid', borderColor: 'divider', height: '600px', display: 'flex', flexDirection: 'column' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                  <Typography variant="h6" fontWeight={700}>System Access Logs</Typography>
                  <TextField
                    size="small"
                    placeholder="Quick search..."
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    sx={{ width: 180, '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                    InputProps={{
                      startAdornment: <Search size={14} style={{ marginRight: 8, color: '#94A3B8' }} />
                    }}
                  />
                </Box>
                <Box sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
                  {paginatedLogs.length === 0 ? (
                    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" color="text.secondary">
                      <Activity size={48} strokeWidth={1} style={{ opacity: 0.2 }} />
                      <Typography mt={1}>No matching logs</Typography>
                    </Box>
                  ) : (
                    <Box display="flex" flexDirection="column" gap={2}>
                      {paginatedLogs.map((log) => (
                        <Box
                          key={log._id}
                          sx={{
                            p: 2,
                            borderRadius: '16px',
                            border: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            gap: 2,
                            '&:hover': { bgcolor: '#F8FAFC' }
                          }}
                        >
                          <Box sx={{ mt: 0.5 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: log.logType === 'critical' ? '#EF4444' : '#4F46E5' }} />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Box display="flex" justifyContent="space-between">
                              <Typography variant="body2" fontWeight={700}>{log.actionType}</Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                              {log.userName || 'System'} • {log.logType}
                            </Typography>

                          </Box>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Box>
                {logTotalPages > 1 && (
                  <Box display="flex" justifyContent="center" pt={2} borderTop="1px solid" borderColor="divider">
                    <Pagination
                      count={logTotalPages}
                      page={logPage}
                      onChange={(_, p) => setLogPage(p)}
                      size="small"
                      sx={{ '& .Mui-selected': { bgcolor: '#425586 !important', color: 'white' } }}
                    />
                  </Box>
                )}
              </Paper>
            </Grid>

          </Grid>

          {/* Legal Pages Table */}
          <Paper
            elevation={0}
            sx={{
              p: 4,
              borderRadius: '24px',
              border: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden'
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
              <Box>
                <Typography variant="h6" fontWeight={700}>Compliance Documents</Typography>
                <Typography variant="body2" color="text.secondary">Manage legal pages and privacy policies</Typography>
              </Box>
              <Button
                component={Link}
                href="/content-manage"
                variant="contained"
                size="small"
                sx={{ borderRadius: '10px', textTransform: 'none', bgcolor: '#425586', '&:hover': { bgcolor: '#374a6d' } }}
              >
                Manage Content
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                    <TableCell sx={{ fontWeight: 700, borderRadius: '12px 0 0 12px' }}>Document Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Slug</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Last Updated</TableCell>
                    <TableCell sx={{ fontWeight: 700, borderRadius: '0 12px 12px 0' }}>Author</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.staticCompliancePages.map((p) => (
                    <TableRow key={p._id} hover sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 600 }}>{p.title}</TableCell>
                      <TableCell>
                        <Chip
                          label={p.slug}
                          size="small"
                          sx={{ borderRadius: '6px', bgcolor: '#F1F5F9', fontWeight: 600, fontSize: '11px' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: p.isActive ? '#10B981' : '#CBD5E1' }} />
                          <Typography variant="body2" fontWeight={500}>{p.isActive ? 'Live' : 'Draft'}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary', fontSize: '13px' }}>
                        {p.lastUpdatedAt ? formatDate(p.lastUpdatedAt) : '—'}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {p.lastUpdatedBy?.name || 'Admin'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      )}
    </Box>
  );
}
