'use client';

import React, { useEffect, useState } from 'react';
import { 
    Check, 
    Loader2, 
    Star,
    Crown,
    Zap,
    Shield,
    Users,
    Calendar,
    CreditCard,
    Plus,
    ArrowRight,
    Gift,
    Sparkles,
    Target,
    Award,
    CheckCircle,
    AlertCircle,
    Info,
    X,
    Edit3,
    Trash2,
    Download,
    Settings
} from 'lucide-react';
import appServiceInstance from '@/app/services/AppServices';
import { useAppDispatch } from '@/app/store/hooks';
import { setUserPlan } from '@/app/store/reducers/life.reducer';
import { 
    Chip,
    Button,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Card,
    CardContent,
    Typography,
    Slide,
    Fade,
    CircularProgress,
    Divider,
    Avatar,
    Badge,
    Tooltip,
    Alert,
    LinearProgress
} from '@mui/material';
import { toast } from 'sonner';

interface Plan {
    _id: string;
    name: string;
    price: number;
    features: string[];
    recommended?: boolean;
    popular?: boolean;
    billingCycle?: string;
    require?: string;
    description?: string;
    maxStorage?: string;
    maxContacts?: number;
    priority?: 'basic' | 'standard' | 'premium' | 'ultimate';
    savings?: number;
}

interface UserPlan {
    activePlan?: Plan;
    subscriptionStatus?: 'active' | 'expired' | 'cancelled' | 'trial';
    nextBilling?: string;
    paymentMethod?: {
        type: 'card' | 'paypal';
        last4?: string;
        brand?: string;
        expiryMonth?: number;
        expiryYear?: number;
    };
    usageStats?: {
        storageUsed: number;
        contactsUsed: number;
        featuresUsed: number;
    };
}

const EnhancedPricingPlans: React.FC = () => {
    const [selectedPriceRange, setSelectedPriceRange] = useState<'0-400' | '400-800' | 'all'>('all');
    const dispatch = useAppDispatch();
    const [plansData, setPlansData] = useState<Plan[]>([]);
    const [userPlan, setUserPlans] = useState<UserPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [upgradeLoading, setUpgradeLoading] = useState<string | null>(null);
    
    // UI State
    const [viewMode, setViewMode] = useState<'grid' | 'comparison'>('grid');
    const [showBillingInfo, setShowBillingInfo] = useState(false);
    const [showUsageStats, setShowUsageStats] = useState(true);
    const [selectedPlanForDetails, setSelectedPlanForDetails] = useState<Plan | null>(null);

    const fetchPlans = async () => {
        try {
            setLoading(true);
            const response = await appServiceInstance.getPlans();
            if (response?.status === 200) {
                // Enhance plans with additional UI properties
                const enhancedPlans = (response.data.data.plans || []).map((plan: Plan, index: number) => ({
                    ...plan,
                    priority: getPlanPriority(plan.name),
                    popular: plan.name === 'Tier Two',
                    recommended: plan.name === 'Tier Three',
                    savings: plan.price > 300 ? 20 : plan.price > 100 ? 10 : 0,
                    maxStorage: getStorageLimit(plan.name),
                    maxContacts: getContactsLimit(plan.name),
                    description: getPlanDescription(plan.name)
                }));
                setPlansData(enhancedPlans);
            } else {
                setPlansData([]);
            }
        } catch (err) {
            console.error(err);
            setPlansData([]);
            toast.error('Failed to load plans');
        } finally {
            setLoading(false);
        }
    };

    const fetchUserPlanDetails = async () => {
        try {
            const response = await appServiceInstance.getUserPlanDetails();
            if (response?.status === 200) {
                const planData = response.data.data;
                setUserPlans({
                    ...planData,
                    subscriptionStatus: 'active',
                    nextBilling: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                    paymentMethod: {
                        type: 'card',
                        last4: '1234',
                        brand: 'Visa',
                        expiryMonth: 12,
                        expiryYear: 2025
                    },
                    usageStats: {
                        storageUsed: 65,
                        contactsUsed: 8,
                        featuresUsed: 12
                    }
                });
                dispatch(setUserPlan(planData?.activePlan));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handlePurchasePlan = async (planId: string) => {
        if (!planId) return;
        setUpgradeLoading(planId);
        
        try {
            let response;
            const selectedPlan = plansData.find(plan => plan._id === planId);
            
            if (userPlan?.activePlan?._id && userPlan.activePlan.price < (selectedPlan?.price || 0)) {
                response = await appServiceInstance.upgradePlan({ planId });
                toast.success('Plan upgrade initiated!');
            } else {
                response = await appServiceInstance.purchasePlan({ planId });
                toast.success('Plan purchase initiated!');
            }
            
            if (response?.status === 200) {
                window.location.href = response.data.data.checkoutUrl;
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to process plan change');
        } finally {
            setUpgradeLoading(null);
        }
    };

    const getPlanPriority = (planName: string): 'basic' | 'standard' | 'premium' | 'ultimate' => {
        switch (planName) {
            case 'Basic': return 'basic';
            case 'Tier One': return 'standard';
            case 'Tier Two': return 'premium';
            case 'Tier Three':
            case 'Tier Four': return 'ultimate';
            default: return 'basic';
        }
    };

    const getPlanDescription = (planName: string): string => {
        switch (planName) {
            case 'Basic': return 'Perfect for getting started with essential features';
            case 'Tier One': return 'Great for individuals who want more storage and features';
            case 'Tier Two': return 'Most popular choice with comprehensive features';
            case 'Tier Three': return 'Premium experience with unlimited possibilities';
            case 'Tier Four': return 'Ultimate plan with all premium features included';
            default: return 'A great plan to meet your needs';
        }
    };

    const getStorageLimit = (planName: string): string => {
        switch (planName) {
            case 'Basic': return '5 GB';
            case 'Tier One': return '25 GB';
            case 'Tier Two': return '100 GB';
            case 'Tier Three': return '500 GB';
            case 'Tier Four': return 'Unlimited';
            default: return '1 GB';
        }
    };

    const getContactsLimit = (planName: string): number => {
        switch (planName) {
            case 'Basic': return 5;
            case 'Tier One': return 15;
            case 'Tier Two': return 50;
            case 'Tier Three': return 200;
            case 'Tier Four': return 9999;
            default: return 1;
        }
    };

    const getPlanIcon = (priority: string) => {
        switch (priority) {
            case 'basic': return <Shield className="w-6 h-6" />;
            case 'standard': return <Star className="w-6 h-6" />;
            case 'premium': return <Crown className="w-6 h-6" />;
            case 'ultimate': return <Sparkles className="w-6 h-6" />;
            default: return <Shield className="w-6 h-6" />;
        }
    };

    const getPlanColors = (priority: string) => {
        switch (priority) {
            case 'basic':
                return {
                    gradient: 'from-gray-400 to-gray-600',
                    bg: 'bg-gray-50',
                    border: 'border-gray-200',
                    text: 'text-gray-700'
                };
            case 'standard':
                return {
                    gradient: 'from-blue-400 to-blue-600',
                    bg: 'bg-blue-50',
                    border: 'border-blue-200',
                    text: 'text-blue-700'
                };
            case 'premium':
                return {
                    gradient: 'from-purple-400 to-purple-600',
                    bg: 'bg-purple-50',
                    border: 'border-purple-200',
                    text: 'text-purple-700'
                };
            case 'ultimate':
                return {
                    gradient: 'from-amber-400 to-amber-600',
                    bg: 'bg-amber-50',
                    border: 'border-amber-200',
                    text: 'text-amber-700'
                };
            default:
                return {
                    gradient: 'from-gray-400 to-gray-600',
                    bg: 'bg-gray-50',
                    border: 'border-gray-200',
                    text: 'text-gray-700'
                };
        }
    };

    const filteredPlans = plansData.filter((plan) => {
        const price = plan.price;
        if (selectedPriceRange === '0-400') return price >= 0 && price <= 400;
        if (selectedPriceRange === '400-800') return price > 400 && price <= 800;
        return true;
    });

    const isCurrentPlan = (planId: string) => userPlan?.activePlan?._id === planId;
    
    const canUpgrade = (planPrice: number) => {
        return !userPlan?.activePlan || userPlan.activePlan.price < planPrice;
    };

    useEffect(() => {
        fetchPlans();
        fetchUserPlanDetails();
    }, []);

    if (loading && plansData.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50/30 to-indigo-50/30">
                <div className="text-center">
                    <CircularProgress size={60} sx={{ color: '#425586' }} />
                    <Typography variant="h6" className="mt-4 text-gray-600">
                        Loading plans...
                    </Typography>
                </div>
            </div>
        );
    }

    return (
        <div className="py-6 mb-5 bg-gradient-to-br from-blue-50/30 to-indigo-50/30 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <Slide direction="down" in timeout={500}>
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full px-6 py-2 mb-6">
                            <Sparkles className="w-5 h-5 mr-2" />
                            <span className="font-semibold">Subscription Plans</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                            Choose Your Perfect Plan
                        </h1>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Unlock powerful features to preserve and share your life story. 
                            Start for free or upgrade to access premium capabilities.
                        </p>
                    </div>
                </Slide>

                {/* Current Plan Status */}
                {userPlan?.activePlan && (
                    <Slide direction="up" in timeout={700}>
                        <Card className="mb-8 overflow-hidden" sx={{ borderRadius: '20px' }}>
                            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6">
                                <div className="flex items-center justify-between text-white">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                                            {getPlanIcon(getPlanPriority(userPlan.activePlan.name))}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold">Current Plan: {userPlan.activePlan.name}</h3>
                                            <p className="text-blue-100">
                                                {userPlan.subscriptionStatus === 'active' ? 'Active Subscription' : 'Subscription Expired'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-bold">${userPlan.activePlan.price}</div>
                                        <div className="text-blue-100">per month</div>
                                    </div>
                                </div>
                            </div>
                            
                            <CardContent className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Usage Stats */}
                                    {showUsageStats && userPlan.usageStats && (
                                        <div className="space-y-4">
                                            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                                <Target className="w-5 h-5" />
                                                Usage Statistics
                                            </h4>
                                            
                                            <div className="space-y-3">
                                                <div>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span>Storage Used</span>
                                                        <span>{userPlan.usageStats.storageUsed}%</span>
                                                    </div>
                                                    <LinearProgress 
                                                        variant="determinate" 
                                                        value={userPlan.usageStats.storageUsed} 
                                                        sx={{
                                                            height: 8,
                                                            borderRadius: 4,
                                                            backgroundColor: '#e2e8f0',
                                                            '& .MuiLinearProgress-bar': {
                                                                borderRadius: 4,
                                                                backgroundColor: userPlan.usageStats.storageUsed > 80 ? '#ef4444' : '#3b82f6'
                                                            }
                                                        }}
                                                    />
                                                </div>
                                                
                                                <div>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span>Contacts</span>
                                                        <span>{userPlan.usageStats.contactsUsed}/{getContactsLimit(userPlan.activePlan.name)}</span>
                                                    </div>
                                                    <LinearProgress 
                                                        variant="determinate" 
                                                        value={(userPlan.usageStats.contactsUsed / getContactsLimit(userPlan.activePlan.name)) * 100} 
                                                        sx={{
                                                            height: 8,
                                                            borderRadius: 4,
                                                            backgroundColor: '#e2e8f0',
                                                            '& .MuiLinearProgress-bar': {
                                                                borderRadius: 4,
                                                                backgroundColor: '#10b981'
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Billing Info */}
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                            <CreditCard className="w-5 h-5" />
                                            Billing Information
                                        </h4>
                                        
                                        {userPlan.paymentMethod && (
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                    <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                                                        <CreditCard className="w-5 h-5 text-gray-500" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium">
                                                            {userPlan.paymentMethod.brand} •••• {userPlan.paymentMethod.last4}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            Expires {userPlan.paymentMethod.expiryMonth}/{userPlan.paymentMethod.expiryYear}
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                {userPlan.nextBilling && (
                                                    <div className="text-sm text-gray-600">
                                                        <Calendar className="w-4 h-4 inline mr-1" />
                                                        Next billing: {new Date(userPlan.nextBilling).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Quick Actions */}
                                    <div className="space-y-4">
                                        <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                            <Settings className="w-5 h-5" />
                                            Quick Actions
                                        </h4>
                                        
                                        <div className="space-y-2">
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                onClick={() => setShowBillingInfo(true)}
                                                sx={{
                                                    borderColor: '#425586',
                                                    color: '#425586',
                                                    borderRadius: '12px',
                                                    '&:hover': {
                                                        borderColor: '#425586',
                                                        backgroundColor: 'rgba(66, 85, 134, 0.04)'
                                                    }
                                                }}
                                            >
                                                <Edit3 className="w-4 h-4 mr-2" />
                                                Update Payment
                                            </Button>
                                            
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                sx={{
                                                    borderColor: '#7B68EE',
                                                    color: '#7B68EE',
                                                    borderRadius: '12px',
                                                    '&:hover': {
                                                        borderColor: '#7B68EE',
                                                        backgroundColor: 'rgba(123, 104, 238, 0.04)'
                                                    }
                                                }}
                                            >
                                                <Download className="w-4 h-4 mr-2" />
                                                Download Invoice
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </Slide>
                )}

                {/* Price Range Filter */}
                <Fade in timeout={900}>
                    <div className="flex justify-center mb-12">
                        <div className="bg-white p-2 rounded-2xl shadow-lg inline-flex border border-gray-200">
                            {(['all', '0-400', '400-800'] as const).map((range) => (
                                <button
                                    key={range}
                                    onClick={() => setSelectedPriceRange(range)}
                                    className={`px-8 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                                        selectedPriceRange === range
                                            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                                            : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                                    }`}
                                >
                                    {range === 'all' ? 'All Plans' : range === '0-400' ? '$0 – $400' : '$400 – $800'}
                                </button>
                            ))}
                        </div>
                    </div>
                </Fade>

                {/* Plans Grid */}
                <Fade in timeout={1100}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                        {filteredPlans.map((plan, index) => {
                            const colors = getPlanColors(plan.priority || 'basic');
                            const isUpgrade = canUpgrade(plan.price);
                            const isCurrent = isCurrentPlan(plan._id);
                            
                            return (
                                <Slide direction="up" in timeout={1200 + index * 100} key={plan._id}>
                                    <div className={`relative ${isCurrent ? 'transform scale-105' : ''}`}>
                                        {/* Plan Card */}
                                        <Card 
                                            className={`h-full overflow-hidden transition-all duration-300 hover:shadow-2xl hover:transform hover:scale-105 ${
                                                plan.popular ? 'ring-2 ring-purple-400' : ''
                                            } ${
                                                plan.recommended ? 'ring-2 ring-amber-400' : ''
                                            }`}
                                            sx={{ borderRadius: '24px' }}
                                        >
                                            {/* Popular/Recommended Badge */}
                                            {(plan.popular || plan.recommended) && (
                                                <div className="absolute top-4 right-4 z-10">
                                                    <Chip
                                                        label={plan.popular ? 'Most Popular' : 'Recommended'}
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: plan.popular ? '#8b5cf6' : '#f59e0b',
                                                            color: 'white',
                                                            fontWeight: 600,
                                                            fontSize: '11px'
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            {/* Current Plan Badge */}
                                            {isCurrent && (
                                                <div className="absolute top-4 left-4 z-10">
                                                    <Chip
                                                        label="Current Plan"
                                                        size="small"
                                                        sx={{
                                                            backgroundColor: '#10b981',
                                                            color: 'white',
                                                            fontWeight: 600,
                                                            fontSize: '11px'
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            {/* Plan Header */}
                                            <div className={`bg-gradient-to-r ${colors.gradient} text-white p-6 relative overflow-hidden`}>
                                                <div className="relative z-10">
                                                    <div className="flex items-center gap-3 mb-3">
                                                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                                                            {getPlanIcon(plan.priority || 'basic')}
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xl font-bold">{plan.name}</h3>
                                                            <p className="text-white/80 text-sm">{plan.description}</p>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex items-end gap-2">
                                                        <div className="text-4xl font-bold">
                                                            {userPlan?.activePlan && userPlan.activePlan.price < plan.price ? (
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-2xl line-through opacity-60">
                                                                        ${plan.price}
                                                                    </span>
                                                                    <span>${plan.price - userPlan.activePlan.price}</span>
                                                                </div>
                                                            ) : (
                                                                `$${plan.price}`
                                                            )}
                                                        </div>
                                                        <div className="text-white/80 pb-1">
                                                            {plan.billingCycle || 'per month'}
                                                        </div>
                                                    </div>

                                                    {plan.savings && plan.savings > 0 && (
                                                        <div className="mt-2">
                                                            <Chip
                                                                label={`Save ${plan.savings}%`}
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                                                    color: 'white',
                                                                    fontSize: '11px'
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                                
                                                {/* Decorative elements */}
                                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16"></div>
                                                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
                                            </div>

                                            {/* Plan Content */}
                                            <CardContent className="flex-1 p-6">
                                                {/* Plan Specs */}
                                                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                                                    <div className="text-center">
                                                        <div className="text-2xl font-bold text-gray-800">{plan.maxStorage}</div>
                                                        <div className="text-sm text-gray-500">Storage</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-2xl font-bold text-gray-800">
                                                            {plan.maxContacts === 9999 ? '∞' : plan.maxContacts}
                                                        </div>
                                                        <div className="text-sm text-gray-500">Contacts</div>
                                                    </div>
                                                </div>

                                                {/* Features List */}
                                                <div className="space-y-3 mb-6">
                                                    <h4 className="font-semibold text-gray-800">What's included:</h4>
                                                    <ul className="space-y-2">
                                                        {plan.features.map((feature: string, idx: number) => (
                                                            <li key={idx} className="flex items-start gap-3">
                                                                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                                                                    <Check className="w-3 h-3 text-green-600" />
                                                                </div>
                                                                <span className="text-gray-700 text-sm">{feature}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {plan.require && (
                                                    <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                                        <div className="flex items-start gap-2">
                                                            <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                                                            <p className="text-amber-800 text-sm font-medium">{plan.require}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </CardContent>

                                            {/* Plan Actions */}
                                            <div className="p-6 pt-0">
                                                <div className="space-y-3">
                                                    <Button
                                                        fullWidth
                                                        variant="contained"
                                                        size="large"
                                                        onClick={() => {
                                                            if (isCurrent) return;
                                                            if (!isUpgrade) return;
                                                            handlePurchasePlan(plan._id);
                                                        }}
                                                        disabled={isCurrent || !isUpgrade || upgradeLoading === plan._id}
                                                        sx={{
                                                            borderRadius: '16px',
                                                            py: 2,
                                                            fontSize: '16px',
                                                            fontWeight: 600,
                                                            background: isCurrent 
                                                                ? '#10b981' 
                                                                : `linear-gradient(135deg, ${colors.gradient.split(' ')[1]} 0%, ${colors.gradient.split(' ')[3]} 100%)`,
                                                            '&:hover': {
                                                                background: isCurrent 
                                                                    ? '#059669'
                                                                    : `linear-gradient(135deg, ${colors.gradient.split(' ')[1]} 0%, ${colors.gradient.split(' ')[3]} 100%)`,
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                                                            },
                                                            '&:disabled': {
                                                                background: '#e5e7eb',
                                                                color: '#9ca3af'
                                                            }
                                                        }}
                                                    >
                                                        {upgradeLoading === plan._id ? (
                                                            <CircularProgress size={24} color="inherit" />
                                                        ) : isCurrent ? (
                                                            <>
                                                                <CheckCircle className="w-5 h-5 mr-2" />
                                                                Current Plan
                                                            </>
                                                        ) : !isUpgrade ? (
                                                            'Cannot Downgrade'
                                                        ) : userPlan?.activePlan && userPlan.activePlan.price < plan.price ? (
                                                            <>
                                                                <ArrowRight className="w-5 h-5 mr-2" />
                                                                Upgrade Plan
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Plus className="w-5 h-5 mr-2" />
                                                                Select Plan
                                                            </>
                                                        )}
                                                    </Button>

                                                    <Button
                                                        fullWidth
                                                        variant="outlined"
                                                        onClick={() => setSelectedPlanForDetails(plan)}
                                                        sx={{
                                                            borderColor: colors.gradient.includes('gray') ? '#6b7280' : '#425586',
                                                            color: colors.gradient.includes('gray') ? '#6b7280' : '#425586',
                                                            borderRadius: '16px',
                                                            '&:hover': {
                                                                borderColor: colors.gradient.includes('gray') ? '#6b7280' : '#425586',
                                                                backgroundColor: 'rgba(66, 85, 134, 0.04)'
                                                            }
                                                        }}
                                                    >
                                                        View Details
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    </div>
                                </Slide>
                            );
                        })}
                    </div>
                </Fade>

                {/* Upgrade Notice */}
                <Slide direction="up" in timeout={1500}>
                    <Card className="p-6 mb-8 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200" sx={{ borderRadius: '20px' }}>
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <AlertCircle className="w-6 h-6 text-yellow-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 mb-2">
                                    Need to downgrade your plan?
                                </h3>
                                <p className="text-gray-600 mb-4">
                                    If you need to downgrade to a lower-tier plan, please create a support ticket. 
                                    Our team will help you with the process and ensure a smooth transition.
                                </p>
                                <Button
                                    variant="contained"
                                    sx={{
                                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                        borderRadius: '12px',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)'
                                        }
                                    }}
                                >
                                    Create Support Ticket
                                </Button>
                            </div>
                        </div>
                    </Card>
                </Slide>

                {/* FAQ Section */}
                <Slide direction="up" in timeout={1700}>
                    <div className="bg-white rounded-2xl p-8 shadow-lg">
                        <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
                            Frequently Asked Questions
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-2">Can I change my plan anytime?</h4>
                                    <p className="text-gray-600 text-sm">
                                        Yes, you can upgrade your plan instantly. For downgrades, please contact our support team.
                                    </p>
                                </div>
                                
                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-2">What payment methods do you accept?</h4>
                                    <p className="text-gray-600 text-sm">
                                        We accept all major credit cards, PayPal, and bank transfers for annual plans.
                                    </p>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-2">Is there a free trial?</h4>
                                    <p className="text-gray-600 text-sm">
                                        Yes, all plans come with a 14-day free trial. No credit card required to start.
                                    </p>
                                </div>
                                
                                <div>
                                    <h4 className="font-semibold text-gray-800 mb-2">Can I cancel anytime?</h4>
                                    <p className="text-gray-600 text-sm">
                                        Absolutely. You can cancel your subscription anytime with no cancellation fees.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>
            </div>

            {/* Plan Details Dialog */}
            <Dialog
                open={!!selectedPlanForDetails}
                onClose={() => setSelectedPlanForDetails(null)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '24px',
                        maxHeight: '90vh'
                    }
                }}
            >
                {selectedPlanForDetails && (
                    <>
                        <DialogTitle className="p-0">
                            <div className={`bg-gradient-to-r ${getPlanColors(selectedPlanForDetails.priority || 'basic').gradient} text-white p-6`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                                            {getPlanIcon(selectedPlanForDetails.priority || 'basic')}
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-bold">{selectedPlanForDetails.name} Plan</h3>
                                            <p className="text-white/80">{selectedPlanForDetails.description}</p>
                                        </div>
                                    </div>
                                    <IconButton
                                        onClick={() => setSelectedPlanForDetails(null)}
                                        sx={{ color: 'white' }}
                                    >
                                        <X className="w-6 h-6" />
                                    </IconButton>
                                </div>
                            </div>
                        </DialogTitle>
                        
                        <DialogContent className="p-6">
                            <div className="space-y-6">
                                {/* Plan Overview */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                                        <div className="text-2xl font-bold text-gray-800">${selectedPlanForDetails.price}</div>
                                        <div className="text-sm text-gray-500">per month</div>
                                    </div>
                                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                                        <div className="text-2xl font-bold text-gray-800">{selectedPlanForDetails.maxStorage}</div>
                                        <div className="text-sm text-gray-500">Storage</div>
                                    </div>
                                    <div className="text-center p-4 bg-gray-50 rounded-xl">
                                        <div className="text-2xl font-bold text-gray-800">
                                            {selectedPlanForDetails.maxContacts === 9999 ? '∞' : selectedPlanForDetails.maxContacts}
                                        </div>
                                        <div className="text-sm text-gray-500">Contacts</div>
                                    </div>
                                </div>

                                {/* Detailed Features */}
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Complete Feature List</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {selectedPlanForDetails.features.map((feature, idx) => (
                                            <div key={idx} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                                                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                                                <span className="text-gray-700">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-4 border-t border-gray-200">
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        onClick={() => setSelectedPlanForDetails(null)}
                                        sx={{
                                            borderRadius: '12px',
                                            borderColor: '#6b7280',
                                            color: '#6b7280'
                                        }}
                                    >
                                        Close
                                    </Button>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={() => {
                                            setSelectedPlanForDetails(null);
                                            if (!isCurrentPlan(selectedPlanForDetails._id) && canUpgrade(selectedPlanForDetails.price)) {
                                                handlePurchasePlan(selectedPlanForDetails._id);
                                            }
                                        }}
                                        disabled={isCurrentPlan(selectedPlanForDetails._id) || !canUpgrade(selectedPlanForDetails.price)}
                                        sx={{
                                            borderRadius: '12px',
                                            background: `linear-gradient(135deg, ${getPlanColors(selectedPlanForDetails.priority || 'basic').gradient.split(' ')[1]} 0%, ${getPlanColors(selectedPlanForDetails.priority || 'basic').gradient.split(' ')[3]} 100%)`
                                        }}
                                    >
                                        {isCurrentPlan(selectedPlanForDetails._id) ? 'Current Plan' : 'Select This Plan'}
                                    </Button>
                                </div>
                            </div>
                        </DialogContent>
                    </>
                )}
            </Dialog>
        </div>
    );
};

export default EnhancedPricingPlans;