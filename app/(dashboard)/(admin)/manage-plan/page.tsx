'use client';

import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    CircularProgress,
    Chip,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Tooltip,
    InputAdornment
} from '@mui/material';
import { RefreshCcw, Pencil, Info, DollarSign, Users, Package, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { useForm } from 'react-hook-form';

interface Plan {
    _id: string;
    name: string;
    price: number;
    stripePriceId: string;
    maintenanceFee: number;
    stripeMaintenancePriceId: string;
    features: string[];
    isActive: boolean;
    createdAt: string;
    stats: {
        activeUsers: number;
        totalPurchases: number;
        totalRevenue: number;
    };
}

const PlansAdminPage = () => {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [editPlan, setEditPlan] = useState<Plan | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [analyticsPlan, setAnalyticsPlan] = useState<any | null>(null);
    const [analyticsOpen, setAnalyticsOpen] = useState(false);

    const [features, setFeatures] = useState<string[]>([]);
    const [newFeature, setNewFeature] = useState('');
    const [editedFeature, setEditedFeature] = useState('');
    const [editingFeatureIndex, setEditingFeatureIndex] = useState<number | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { isSubmitting },
    } = useForm();

    const fetchAllPlans = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await appServiceInstance.getAllPlansAdmin();
            if (response.status === 200) {
                setPlans(response.data.data.plans);
            } else {
                throw new Error('Failed to fetch plans');
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong while fetching plans');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (plan: Plan) => {
        setEditPlan(plan);
        reset({
            name: plan.name,
            price: plan.price,
            maintenanceFee: plan.maintenanceFee,
        });
        setFeatures(plan.features);
        setNewFeature('');
        setEditingFeatureIndex(null);
        setIsModalOpen(true);
    };

    const handleOpenAnalytics = async (plan: Plan) => {
        try {
            const response = await appServiceInstance.getPlanAnalytic(plan._id);
            if (response.status === 200) {
                // Structure the data according to your API response format
                const analyticsData = {
                    ...plan,
                    stats: {
                        activeUsers: response.data.data.analytics.activeUsers,
                        totalTransactions: response.data.data.analytics.totalTransactions,
                        totalRevenue: response.data.data.analytics.totalRevenue,
                        monthlyRevenue: response.data.data.analytics.monthlyRevenue,
                        recentTransactions: response.data.data.analytics.recentTransactions,
                        sampleUsers: response.data.data.analytics.sampleUsers
                    }
                };
                setAnalyticsPlan(analyticsData);
                setAnalyticsOpen(true);
            } else {
                throw new Error('Failed to load analytics');
            }
        } catch (err: any) {
            toast.error(err.message || 'Analytics fetch failed');
        }
    };

    const handleAddFeature = () => {
        if (newFeature.trim()) {
            setFeatures((prev) => [...prev, newFeature.trim()]);
            setNewFeature('');
        }
    };

    const handleDeleteFeature = (index: number) => {
        setFeatures((prev) => prev.filter((_, i) => i !== index));
    };

    const handleEditFeature = (index: number) => {
        setEditedFeature(features[index]);
        setEditingFeatureIndex(index);
    };

    const handleSaveEditedFeature = (index: number) => {
        const updated = [...features];
        updated[index] = editedFeature.trim();
        setFeatures(updated);
        setEditingFeatureIndex(null);
        setEditedFeature('');
    };

    const onUpdatePlan = async (data: any) => {
        if (!editPlan) return;
        try {
            const updated = {
                ...editPlan,
                name: data.name,
                price: Number(data.price),
                maintenanceFee: Number(data.maintenanceFee),
                features,
            };

            const response = await appServiceInstance.updatePlan(editPlan._id, updated);

            if (response.status === 200) {
                toast.success('Plan updated successfully');
                setIsModalOpen(false);
                fetchAllPlans();
            } else {
                throw new Error('Failed to update plan');
            }
        } catch (err: any) {
            toast.error(err.message || 'Update failed');
        }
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

    useEffect(() => {
        fetchAllPlans();
    }, []);

    return (
        <div className="md:py-2 pb-2 mb-5">
            <Box className="grid">
                {/* Clean Header */}
                <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-200">
                    <div className="flex gap-3 flex-wrap justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 mb-1">
                                Manage Subscription Plans
                            </h1>
                            <p className="text-sm text-gray-600">
                                Configure pricing, features, and monitor plan analytics
                            </p>
                        </div>
                        <button
                            onClick={fetchAllPlans}
                            className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition-all duration-300"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Plans</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{plans.length}</p>
                                <p className="text-xs text-gray-400 mt-1">Available plans</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#425586]/10">
                                <Package className="w-6 h-6 text-[#425586]" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Active Plans</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    {plans.filter(p => p.isActive).length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Currently active</p>
                            </div>
                            <div className="p-3 rounded-xl bg-green-50">
                                <TrendingUp className="w-6 h-6 text-green-500" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Users</p>
                                <p className="text-3xl font-bold text-[#4A90E2] mt-2">
                                    {plans.reduce((acc, p) => acc + (p.stats?.activeUsers || 0), 0)}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Across all plans</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#4A90E2]/10">
                                <Users className="w-6 h-6 text-[#4A90E2]" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Revenue</p>
                                <p className="text-3xl font-bold text-amber-600 mt-2">
                                    ${plans.reduce((acc, p) => acc + (p.stats?.totalRevenue || 0), 0).toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">All time</p>
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50">
                                <DollarSign className="w-6 h-6 text-amber-500" />
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                    <Table>
                        <TableHead>
                            <TableRow className="bg-gray-50 border-b border-gray-200">
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Plan Name</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Price</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Maintenance</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Status</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Features</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Active Users</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Revenue</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Created</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : plans.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={9} align="center">
                                        No plans found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                plans.map((plan) => (
                                    <TableRow 
                                        key={plan._id} 
                                        className="hover:bg-blue-50/30 transition-all duration-300 border-b border-gray-100 group"
                                    >
                                        <TableCell className="!py-4">
                                            <div className="font-semibold text-gray-800 text-sm">{plan.name}</div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-100 text-green-700 rounded-md text-xs font-semibold">
                                                ${plan.price}
                                            </span>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-semibold">
                                                ${plan.maintenanceFee}
                                            </span>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                                                plan.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {plan.isActive ? 'Active' : 'Inactive'}
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <ul className="space-y-1">
                                                {plan.features.slice(0, 2).map((f, i) => (
                                                    <li key={i} className="text-xs text-gray-600 flex items-center gap-1">
                                                        <span className="w-1 h-1 bg-[#425586] rounded-full"></span>
                                                        <span className="truncate max-w-[150px]">{f}</span>
                                                    </li>
                                                ))}
                                                {plan.features.length > 2 && (
                                                    <li className="text-xs text-[#4A90E2] font-medium">+{plan.features.length - 2} more</li>
                                                )}
                                            </ul>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="text-center">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-100 text-purple-700 rounded-md text-xs font-semibold">
                                                    {plan.stats?.activeUsers || 0}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="text-center">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-700 rounded-md text-xs font-semibold">
                                                    ${plan.stats?.totalRevenue || 0}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="text-xs text-gray-600">
                                                {new Date(plan.createdAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex gap-2 items-center justify-center">
                                                <Tooltip title="View Analytics">
                                                    <button 
                                                        onClick={() => handleOpenAnalytics(plan)}
                                                        className="p-2 rounded-lg hover:bg-[#4A90E2]/10 transition-all duration-200 text-[#4A90E2]"
                                                    >
                                                        <Info size={16} />
                                                    </button>
                                                </Tooltip>
                                                <Tooltip title="Edit Plan">
                                                    <button
                                                        onClick={() => handleOpenModal(plan)}
                                                        className="p-2 rounded-lg hover:bg-[#425586]/10 transition-all duration-200 text-[#425586]"
                                                    >
                                                        <Pencil size={16} />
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

                {/* Update Modal */}
                <Dialog open={isModalOpen} onClose={() => setIsModalOpen(false)} maxWidth="sm" fullWidth>
                    <DialogTitle className="!bg-white !border-b !border-gray-200 !font-semibold !text-gray-800">
                        Update Subscription Plan
                    </DialogTitle>
                    <form onSubmit={handleSubmit(onUpdatePlan)}>
                        <DialogContent dividers>
                            <TextField fullWidth label="Name" margin="dense" {...register('name')} />
                            <TextField fullWidth label="Price" slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                                },
                            }} type="number" margin="dense" {...register('price')} />
                            <TextField
                                fullWidth
                                label="Maintenance Fee"
                                type="number"
                                slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                                },}}
                                margin="dense"
                                {...register('maintenanceFee')}
                            />
                            <Typography className="mt-4 mb-2 font-semibold"><div className='font-semibold'>Features</div></Typography>
                            {features.map((feature, index) => (
                                <div key={index} className="flex items-center gap-2 mb-2">
                                    {editingFeatureIndex === index ? (
                                        <>
                                            <TextField
                                                value={editedFeature}
                                                onChange={(e) => setEditedFeature(e.target.value)}
                                                size="small"
                                                fullWidth
                                            />
                                            <Button
                                                variant="contained"
                                                size="small"
                                                onClick={() => handleSaveEditedFeature(index)}
                                            >
                                                Save
                                            </Button>
                                        </>
                                    ) : (
                                        <>
                                            <Typography className="flex-1 text-sm">{feature}</Typography>
                                            <button 
                                                type="button"
                                                onClick={() => handleEditFeature(index)}
                                                className="px-3 py-1 bg-[#4A90E2]/10 text-[#4A90E2] rounded-md font-medium text-xs hover:bg-[#4A90E2]/20 transition-all duration-200"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteFeature(index)}
                                                className="px-3 py-1 bg-red-100 text-red-600 rounded-md font-medium text-xs hover:bg-red-200 transition-all duration-200"
                                            >
                                                Delete
                                            </button>
                                        </>
                                    )}
                                </div>
                            ))}
                            <div className="flex items-center gap-2 mt-3">
                                <TextField
                                    label="New Feature"
                                    value={newFeature}
                                    onChange={(e) => setNewFeature(e.target.value)}
                                    size="small"
                                    fullWidth
                                />
                                <button
                                    type="button"
                                    onClick={handleAddFeature}
                                    disabled={!newFeature.trim()}
                                    className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-sm"
                                >
                                    Add Feature
                                </button>
                            </div>
                        </DialogContent>
                        <DialogActions className="!p-4 !bg-gray-50">
                            <button 
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-100 transition-all duration-200"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? 'Updating...' : 'Update Plan'}
                            </button>
                        </DialogActions>
                    </form>
                </Dialog>

                {/* Analytics Dialog */}
                <Dialog open={analyticsOpen} onClose={() => setAnalyticsOpen(false)} maxWidth="md" fullWidth>
                    <DialogTitle className="!bg-white !border-b !border-gray-200 !font-semibold !text-gray-800">
                        <div className="flex items-center justify-between">
                            <span>Plan Analytics - {analyticsPlan?.name}</span>
                            <Chip 
                                label={analyticsPlan?.isActive ? 'Active' : 'Inactive'} 
                                className={analyticsPlan?.isActive ? '!bg-green-400 !text-white' : '!bg-gray-300 !text-gray-700'}
                            />
                        </div>
                    </DialogTitle>
                    <DialogContent dividers>
                        {analyticsPlan && (
                            <div className="space-y-6">
                                {/* Plan Basic Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <Typography variant="subtitle2" color="textSecondary">Plan Name</Typography>
                                        <Typography variant="h6">{analyticsPlan.name}</Typography>
                                    </div>
                                    <div>
                                        <Typography variant="subtitle2" color="textSecondary">Price</Typography>
                                        <Typography variant="h6">${analyticsPlan.price}</Typography>
                                    </div>
                                    <div>
                                        <Typography variant="subtitle2" color="textSecondary">Maintenance Fee</Typography>
                                        <Typography variant="h6">${analyticsPlan.maintenanceFee}</Typography>
                                    </div>
                                    <div>
                                        <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                                        <Chip
                                            label={analyticsPlan.isActive ? 'Active' : 'Inactive'}
                                            color={analyticsPlan.isActive ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </div>
                                </div>

                                {/* Analytics Stats */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                                        <Typography variant="h3" className="!font-bold !text-[#425586]">
                                            {analyticsPlan.stats?.activeUsers || 0}
                                        </Typography>
                                        <Typography variant="body2" className="!text-gray-600 !text-xs !uppercase !tracking-wider !mt-1">Active Users</Typography>
                                    </div>
                                    <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                                        <Typography variant="h3" className="!font-bold !text-green-600">
                                            {analyticsPlan.stats?.totalTransactions || 0}
                                        </Typography>
                                        <Typography variant="body2" className="!text-gray-600 !text-xs !uppercase !tracking-wider !mt-1">Transactions</Typography>
                                    </div>
                                    <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                                        <Typography variant="h3" className="!font-bold !text-[#4A90E2]">
                                            ${analyticsPlan.stats?.totalRevenue || 0}
                                        </Typography>
                                        <Typography variant="body2" className="!text-gray-600 !text-xs !uppercase !tracking-wider !mt-1">Total Revenue</Typography>
                                    </div>
                                    <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
                                        <Typography variant="h3" className="!font-bold !text-amber-600">
                                            ${analyticsPlan.stats?.monthlyRevenue || 0}
                                        </Typography>
                                        <Typography variant="body2" className="!text-gray-600 !text-xs !uppercase !tracking-wider !mt-1">Monthly Revenue</Typography>
                                    </div>
                                </div>

                                {/* Plan Features */}
                                <div>
                                    <Typography variant="h6" className="mb-3 font-semibold">Plan Features</Typography>
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <ul className="list-disc list-inside text-sm space-y-2">
                                            {analyticsPlan.features?.map((feature, i) => (
                                                <li key={i} className="text-gray-700">{feature}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                {/* Sample Users */}
                                <div>
                                    <Typography variant="h6" className="mb-3 font-semibold">
                                        Sample Users ({analyticsPlan.stats?.sampleUsers?.length || 0})
                                    </Typography>
                                    {analyticsPlan.stats?.sampleUsers?.length > 0 ? (
                                        <div className="bg-gray-50 p-4 rounded-lg max-h-48 overflow-y-auto">
                                            {analyticsPlan.stats.sampleUsers.map((user, i) => (
                                                <div key={i} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                                                    <div>
                                                        <Typography variant="body2" className="font-medium">{user.name}</Typography>
                                                        <Typography variant="caption" color="textSecondary">{user.email}</Typography>
                                                    </div>
                                                    <Typography variant="caption" color="textSecondary">
                                                        {formatDate(user.createdAt)}
                                                    </Typography>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <Alert severity="info" className="bg-blue-50">
                                            No sample users available for this plan.
                                        </Alert>
                                    )}
                                </div>

                                {/* Recent Transactions */}
                                <div>
                                    <Typography variant="h6" className="mb-3 font-semibold">
                                        Recent Transactions ({analyticsPlan.stats?.recentTransactions?.length || 0})
                                    </Typography>
                                    {analyticsPlan.stats?.recentTransactions?.length > 0 ? (
                                        <div className="bg-gray-50 p-4 rounded-lg max-h-48 overflow-y-auto">
                                            {analyticsPlan.stats.recentTransactions.map((txn, i) => (
                                                <div key={i} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-b-0">
                                                    <Typography variant="body2">Transaction #{i + 1}</Typography>
                                                    {/* Add more transaction details when available in the API response */}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <Alert severity="info" className="bg-blue-50">
                                            No recent transactions available for this plan.
                                        </Alert>
                                    )}
                                </div>

                                {/* Creation Date */}
                                <div className="pt-4 border-t border-gray-200">
                                    <Typography variant="body2" color="textSecondary">
                                        <strong>Plan Created:</strong> {formatDate(analyticsPlan.createdAt)}
                                    </Typography>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                    <DialogActions className="!p-4 !bg-gray-50">
                        <button 
                            onClick={() => setAnalyticsOpen(false)}
                            className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300"
                        >
                            Close
                        </button>
                    </DialogActions>
                </Dialog>

            </Box>
        </div>
    );
};

export default PlansAdminPage;
