'use client';

import React, { useEffect, useState } from 'react';
import { formatDateTime as formatDate } from '@/app/utils/helpers';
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
import { RefreshCcw, Pencil, Info, DollarSign, Users, Package, TrendingUp, Tag, Plus, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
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

    const [promoCodes, setPromoCodes] = useState<any[]>([]);
    const [promoLoading, setPromoLoading] = useState(false);
    const [promoCreateOpen, setPromoCreateOpen] = useState(false);
    const [promoForm, setPromoForm] = useState({
        code: '',
        discountType: 'percentage' as 'percentage' | 'flat',
        discountValue: 10,
        expiryDate: '',
        usageLimit: 1,
        applicableTo: 'both' as 'one_time' | 'subscription' | 'both',
        subscriptionDiscountMonths: '' as number | '',
    });
    const PROMO_PAGE_SIZE = 10;
    const [promoPage, setPromoPage] = useState(1);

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


    const fetchPromoCodes = async () => {
        setPromoLoading(true);
        try {
            const res = await appServiceInstance.getPromoCodesAdmin();
            if (res?.data?.data?.promoCodes) setPromoCodes(res.data.data.promoCodes);
        } catch {
            setPromoCodes([]);
        } finally {
            setPromoLoading(false);
        }
    };

    const handleCreatePromo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!promoForm.code.trim() || !promoForm.expiryDate) {
            toast.error('Code and expiry date required');
            return;
        }
        try {
            const payload: Parameters<typeof appServiceInstance.createPromoCodeAdmin>[0] = {
                code: promoForm.code.trim().toUpperCase(),
                discountType: promoForm.discountType,
                discountValue: Number(promoForm.discountValue),
                expiryDate: new Date(promoForm.expiryDate).toISOString(),
                usageLimit: Math.max(1, Number(promoForm.usageLimit) || 1),
                applicableTo: promoForm.applicableTo,
            };
            const months = promoForm.subscriptionDiscountMonths === '' ? undefined : Number(promoForm.subscriptionDiscountMonths);
            if (months != null && !isNaN(months) && months >= 1) payload.subscriptionDiscountMonths = months;
            const res = await appServiceInstance.createPromoCodeAdmin(payload);
            if (res?.status === 201) {
                toast.success('Promo code created');
                setPromoCreateOpen(false);
                setPromoForm({
                    code: '',
                    discountType: 'percentage',
                    discountValue: 10,
                    expiryDate: '',
                    usageLimit: 1,
                    applicableTo: 'both',
                    subscriptionDiscountMonths: '',
                });
                setPromoPage(1);
                fetchPromoCodes();
            } else {
                toast.error(res?.data?.message || 'Failed to create promo code');
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || err?.message || 'Failed to create');
        }
    };

    const handleTogglePromo = async (id: string) => {
        try {
            const res = await appServiceInstance.togglePromoCodeAdmin(id);
            if (res?.status === 200) {
                toast.success('Promo code updated');
                fetchPromoCodes();
            } else {
                toast.error(res?.data?.message || 'Failed to update');
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to update');
        }
    };

    useEffect(() => {
        fetchAllPlans();
    }, []);

    useEffect(() => {
        fetchPromoCodes();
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
                            className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition duration-300"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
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
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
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
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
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
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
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

                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200 mb-8">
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
                                        className="hover:bg-blue-50/30 transition duration-300 border-b border-gray-100 group"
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
                                                        className="p-2 rounded-lg hover:bg-[#4A90E2]/10 transition duration-200 text-[#4A90E2]"
                                                    >
                                                        <Info size={16} />
                                                    </button>
                                                </Tooltip>
                                                <Tooltip title="Edit Plan">
                                                    <button
                                                        onClick={() => handleOpenModal(plan)}
                                                        className="p-2 rounded-lg hover:bg-[#425586]/10 transition duration-200 text-[#425586]"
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
                {/* Promo Codes – prominent section for admins */}
                

                <div className="bg-gradient-to-br from-green-50 to-emerald-50/60 rounded-xl border-2 border-green-200/80 shadow-md mb-6 overflow-hidden">
                    <div className="px-5 py-4 border-b border-green-200/60 bg-white/60 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-green-100">
                                <Tag className="w-6 h-6 text-green-700" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Promo Codes</h2>
                                <p className="text-sm text-gray-600 mt-0.5">Create and manage discount codes for plans. Users enter these on the plans page.</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setPromoCreateOpen(true)}
                            className="px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-green-700 shadow-sm transition-colors"
                        >
                            <Plus className="w-4 h-4" /> Create promo code
                        </button>
                    </div>
                    <div className="p-4 sm:p-5">
                        {promoLoading ? (
                            <div className="flex justify-center py-10"><CircularProgress size={32} /></div>
                        ) : promoCodes.length === 0 ? (
                            <div className="text-center py-10 px-4 bg-white/60 rounded-lg border border-green-200/50">
                                <Tag className="w-12 h-12 text-green-400 mx-auto mb-3" />
                                <p className="text-base font-medium text-gray-700">No promo codes yet</p>
                                <p className="text-sm text-gray-500 mt-1">Create one to offer percentage or flat discounts to users.</p>
                                <button
                                    type="button"
                                    onClick={() => setPromoCreateOpen(true)}
                                    className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
                                >
                                    Create your first promo code
                                </button>
                            </div>
                        ) : (() => {
                            const totalPromoPages = Math.max(1, Math.ceil(promoCodes.length / PROMO_PAGE_SIZE));
                            const currentPromoPage = Math.max(1, Math.min(promoPage, totalPromoPages));
                            const startIdx = (currentPromoPage - 1) * PROMO_PAGE_SIZE;
                            const endIdx = Math.min(currentPromoPage * PROMO_PAGE_SIZE, promoCodes.length);
                            const paginatedPromos = promoCodes.slice(startIdx, endIdx);
                            return (
                            <>
                            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                <Table size="medium">
                                    <TableHead>
                                        <TableRow className="bg-gray-50">
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Code</TableCell>
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Type</TableCell>
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Value</TableCell>
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Expiry</TableCell>
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Used</TableCell>
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Status</TableCell>
                                            <TableCell className="!font-semibold !text-gray-700 !py-3">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {paginatedPromos.map((p: any) => (
                                            <TableRow key={p._id} className="hover:bg-green-50/50">
                                                <TableCell className="!py-3"><span className="font-mono !font-bold text-gray-800">{p.code}</span></TableCell>
                                                <TableCell className="!py-3 capitalize">{p.discountType}</TableCell>
                                                <TableCell className="!py-3 font-medium">{p.discountType === 'percentage' ? `${p.discountValue}%` : `$${p.discountValue}`}</TableCell>
                                                <TableCell className="!py-3 text-sm">{new Date(p.expiryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</TableCell>
                                                <TableCell className="!py-3"><span className="font-medium">{p.usedCount}</span> / {p.usageLimit}</TableCell>
                                                <TableCell className="!py-3">
                                                    <Chip size="small" label={p.isActive ? 'Active' : 'Disabled'} className={p.isActive ? '!bg-green-100 !text-green-800 !font-medium' : '!bg-gray-200 !text-gray-600'} />
                                                </TableCell>
                                                <TableCell className="!py-3">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleTogglePromo(p._id)}
                                                        className="text-xs px-3 py-1.5 rounded-lg font-medium bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                                                    >
                                                        {p.isActive ? 'Disable' : 'Enable'}
                                                    </button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            {totalPromoPages > 1 && (
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-4">
                                    <p className="text-sm text-gray-600">
                                        Showing <span className="font-medium">{startIdx + 1}</span>–<span className="font-medium">{endIdx}</span> of <span className="font-medium">{promoCodes.length}</span> promo codes
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setPromoPage((prev) => Math.max(1, prev - 1))}
                                            disabled={currentPromoPage <= 1}
                                            className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                                            aria-label="Previous page"
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </button>
                                        <span className="text-sm font-medium text-gray-700 min-w-[6rem] text-center">
                                            Page {currentPromoPage} of {totalPromoPages}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setPromoPage((prev) => Math.min(totalPromoPages, prev + 1))}
                                            disabled={currentPromoPage >= totalPromoPages}
                                            className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                                            aria-label="Next page"
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                            </>
                            );
                        })()}
                    </div>
                </div>
                <Dialog
                    open={promoCreateOpen}
                    onClose={() => setPromoCreateOpen(false)}
                    maxWidth="xs"
                    fullWidth
                    PaperProps={{ className: 'rounded-xl shadow-lg' }}
                >
                    <DialogTitle className="!bg-white !border-b !border-gray-200 !font-bold !text-gray-900 !text-lg !py-4 !px-6">
                        Create Promo Code
                    </DialogTitle>
                    <form onSubmit={handleCreatePromo}>
                        <DialogContent className="!pt-6 !px-6 !pb-2 !bg-white">
                            <div className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                                    <input
                                        type="text"
                                        value={promoForm.code}
                                        onChange={(e) => setPromoForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                                        // placeholder="SAVE20"
                                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                        <select
                                            value={promoForm.discountType}
                                            onChange={(e) => setPromoForm((f) => ({ ...f, discountType: e.target.value as 'percentage' | 'flat' }))}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                                            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.25rem', paddingRight: '2rem' }}
                                        >
                                            <option value="percentage">Percentage</option>
                                            <option value="flat">Flat ($)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">{promoForm.discountType === 'percentage' ? 'Percent' : 'Amount ($)'}</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={promoForm.discountType === 'percentage' ? 100 : undefined}
                                            value={promoForm.discountValue}
                                            onChange={(e) => setPromoForm((f) => ({ ...f, discountValue: Number(e.target.value) || 0 }))}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Applicable to</label>
                                    <select
                                        value={promoForm.applicableTo}
                                        onChange={(e) => setPromoForm((f) => ({ ...f, applicableTo: e.target.value as 'one_time' | 'subscription' | 'both' }))}
                                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                                        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1.25rem', paddingRight: '2rem' }}
                                    >
                                        <option value="one_time">One-time only</option>
                                        <option value="subscription">Subscription only</option>
                                        <option value="both">Both</option>
                                    </select>
                                </div>
                                {(promoForm.applicableTo === 'subscription' || promoForm.applicableTo === 'both') && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Subscription discount duration (months)</label>
                                        <input
                                            type="number"
                                            min={1}
                                            placeholder="e.g. 6 — discount for first N months, then full price"
                                            value={promoForm.subscriptionDiscountMonths === '' ? '' : promoForm.subscriptionDiscountMonths}
                                            onChange={(e) => {
                                                const v = e.target.value;
                                                setPromoForm((f) => ({ ...f, subscriptionDiscountMonths: v === '' ? '' : Number(v) || 0 }));
                                            }}
                                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry date</label>
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={promoForm.expiryDate}
                                            onChange={(e) => setPromoForm((f) => ({ ...f, expiryDate: e.target.value }))}
                                            min={new Date().toISOString().slice(0, 10)}
                                            className="w-full px-3 py-2.5 pr-10 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        />
                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                            <Calendar className="w-5 h-5" />
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Usage limit</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={promoForm.usageLimit}
                                        onChange={(e) => setPromoForm((f) => ({ ...f, usageLimit: Number(e.target.value) || 1 }))}
                                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                        </DialogContent>
                        <DialogActions className="!p-4 !pt-3 !bg-gray-50 !border-t !border-gray-200 !flex !justify-end !gap-2">
                            <button
                                type="button"
                                onClick={() => setPromoCreateOpen(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-600 bg-white hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg font-medium text-white bg-[#2563eb] hover:bg-[#1d4ed8] transition-colors"
                            >
                                Create
                            </button>
                        </DialogActions>
                    </form>
                </Dialog>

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
                                                className="px-3 py-1 bg-[#4A90E2]/10 text-[#4A90E2] rounded-md font-medium text-xs hover:bg-[#4A90E2]/20 transition duration-200"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteFeature(index)}
                                                className="px-3 py-1 bg-red-100 text-red-600 rounded-md font-medium text-xs hover:bg-red-200 transition duration-200"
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
                                    className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap text-sm"
                                >
                                    Add Feature
                                </button>
                            </div>
                        </DialogContent>
                        <DialogActions className="!p-4 !bg-gray-50">
                            <button 
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-100 transition duration-200"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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
                            className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition duration-300"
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
