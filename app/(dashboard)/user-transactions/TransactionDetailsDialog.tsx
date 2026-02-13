'use client';

import React from 'react';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import {
    X,
    CreditCard,
    Calendar,
    DollarSign,
    Package,
    CheckCircle,
    XCircle,
    Clock,
    RotateCcw,
    TrendingUp,
    FileText,
    Shield,
    Star,
    Copy,
    Hash,
    ArrowUpRight,
} from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { toast } from 'sonner';

interface TransactionDetailsDialogProps {
    open: boolean;
    onClose: () => void;
    data: any;
}

// Pure helpers hoisted outside component
const STATUS_MAP: Record<string, { color: 'success' | 'warning' | 'error' | 'info' | 'default'; icon: React.ReactNode }> = {
    success: { color: 'success', icon: <CheckCircle className="w-4 h-4" /> },
    completed: { color: 'success', icon: <CheckCircle className="w-4 h-4" /> },
    pending: { color: 'warning', icon: <Clock className="w-4 h-4" /> },
    failed: { color: 'error', icon: <XCircle className="w-4 h-4" /> },
    refunded: { color: 'info', icon: <RotateCcw className="w-4 h-4" /> },
};

const TYPE_MAP: Record<string, React.ReactNode> = {
    purchase: <CreditCard className="w-3.5 h-3.5" />,
    upgrade: <TrendingUp className="w-3.5 h-3.5" />,
    maintenance: <Shield className="w-3.5 h-3.5" />,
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
    } catch {
        return 'Invalid Date';
    }
};

const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
};

// Reusable ID row - uses CSS truncation instead of window.innerWidth (SSR-safe)
const IdRow = ({ label, value }: { label: string; value: string }) => (
    <div className="flex items-center justify-between py-1.5 px-2.5 bg-white rounded-md">
        <div className="flex-1 min-w-0 mr-2">
            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{label}</p>
            <p className="font-mono text-xs text-gray-600 truncate">{value}</p>
        </div>
        <IconButton size="small" onClick={() => copyToClipboard(value, label)} sx={{ flexShrink: 0, color: '#9CA3AF', '&:hover': { color: '#425586' } }}>
            <Copy className="w-3 h-3" />
        </IconButton>
    </div>
);

const TransactionDetailsDialog: React.FC<TransactionDetailsDialogProps> = ({
    open,
    onClose,
    data,
}) => {
    if (!data?.transaction) return null;

    const { transaction } = data;
    const {
        planSnapshot,
        metadata,
        amount,
        currency,
        type,
        status,
        description,
        transactionDate,
        stripeSessionId,
        stripeSubscriptionId,
        paidAt,
        stripePaymentIntentId,
        _id,
    } = transaction;

    const statusInfo = STATUS_MAP[status] || { color: 'default' as const, icon: null };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '1rem',
                    overflow: 'hidden',
                    maxHeight: { xs: '95vh', sm: '88vh' },
                    m: { xs: 1, sm: 2 },
                },
            }}
        >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <h2 className="text-white font-semibold text-sm">Transaction Details</h2>
                    <Chip
                        icon={statusInfo.icon as React.ReactElement}
                        label={status?.toUpperCase()}
                        size="small"
                        sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600, fontSize: '0.6rem', height: 22, '& .MuiChip-icon': { color: '#fff' } }}
                    />
                    <Chip
                        icon={TYPE_MAP[type] as React.ReactElement}
                        label={type?.toUpperCase()}
                        size="small"
                        sx={{ bgcolor: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '0.6rem', height: 22, '& .MuiChip-icon': { color: '#fff' } }}
                    />
                </div>
                <IconButton onClick={onClose} size="small" sx={{ color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' } }}>
                    <X className="w-4 h-4" />
                </IconButton>
            </div>

            <DialogContent sx={{ p: 0, overflow: 'auto' }}>
                <div className="p-4 space-y-3">

                    {/* Amount */}
                    <div className="bg-green-50 border border-green-100 rounded-lg p-3 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">Amount</p>
                            <p className="text-2xl font-bold text-green-700">${amount}</p>
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider">{currency || 'USD'}</p>
                        </div>
                        <DollarSign className="w-8 h-8 text-green-300" />
                    </div>

                    {/* IDs */}
                    <div className="bg-gray-50 rounded-lg p-2.5 space-y-1.5">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-1.5 px-1 mb-1">
                            <Hash className="w-3 h-3" /> Identifiers
                        </p>
                        <IdRow label="Transaction ID" value={_id} />
                        {stripeSessionId ? <IdRow label="Session ID" value={stripeSessionId} /> : null}
                        {stripePaymentIntentId ? <IdRow label="Payment Intent" value={stripePaymentIntentId} /> : null}
                        {stripeSubscriptionId ? <IdRow label="Subscription" value={stripeSubscriptionId} /> : null}
                    </div>

                    {/* Plan */}
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-2.5">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-1.5 mb-2">
                            <Package className="w-3 h-3" /> Plan Details
                        </p>
                        <div className="grid grid-cols-2 gap-2 mb-2">
                            {[
                                { label: 'Plan', value: planSnapshot?.name },
                                { label: 'Base Price', value: `$${planSnapshot?.price}` },
                                { label: 'Maintenance', value: `$${planSnapshot?.maintenanceFee}/mo` },
                                { label: 'Total', value: `$${(planSnapshot?.price || 0) + (planSnapshot?.maintenanceFee || 0)}`, highlight: true },
                            ].map(({ label, value, highlight }) => (
                                <div key={label} className="bg-white/70 rounded-md p-2">
                                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</p>
                                    <p className={`text-xs font-semibold ${highlight ? 'text-green-600' : 'text-gray-700'}`}>{value}</p>
                                </div>
                            ))}
                        </div>

                        {planSnapshot?.features?.length > 0 ? (
                            <div className="bg-white/70 rounded-md p-2">
                                <p className="text-[10px] text-gray-400 uppercase tracking-wider mb-1.5">Features</p>
                                <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                                    {planSnapshot.features.map((f: string, i: number) => (
                                        <div key={i} className="flex items-start gap-1.5">
                                            <Star className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                                            <span className="text-[11px] text-gray-600">{f}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>

                    {/* Upgrade info */}
                    {metadata?.isUpgrade ? (
                        <Alert
                            severity="info"
                            icon={<ArrowUpRight className="w-4 h-4" />}
                            sx={{ borderRadius: '0.5rem', py: 1, '& .MuiAlert-message': { width: '100%' } }}
                        >
                            <p className="text-xs font-semibold mb-1">Upgrade Transaction</p>
                            <div className="flex gap-4 text-[11px]">
                                <span className="text-gray-600">Previous: <strong>{metadata.previousPlan?.name || 'N/A'}</strong></span>
                                <span className="text-green-600">Difference: <strong>+${metadata.priceDifference || 0}</strong></span>
                            </div>
                        </Alert>
                    ) : null}

                    {/* Timeline */}
                    <div className="bg-gray-50 rounded-lg p-2.5">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-1.5 mb-2">
                            <Calendar className="w-3 h-3" /> Timeline
                        </p>
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
                                <div>
                                    <p className="text-[10px] text-gray-400">Created</p>
                                    <p className="text-xs font-medium text-gray-600">{formatDate(transactionDate)}</p>
                                </div>
                            </div>
                            {paidAt ? (
                                <div className="flex items-center gap-2.5">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0" />
                                    <div>
                                        <p className="text-[10px] text-gray-400">Paid</p>
                                        <p className="text-xs font-medium text-gray-600">{formatDate(paidAt)}</p>
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>

                    {/* Description */}
                    {description ? (
                        <div className="bg-amber-50 border border-amber-100 rounded-lg p-2.5">
                            <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold flex items-center gap-1.5 mb-1">
                                <FileText className="w-3 h-3" /> Description
                            </p>
                            <p className="text-xs text-gray-600 leading-relaxed">{description}</p>
                        </div>
                    ) : null}
                </div>
            </DialogContent>

            <DialogActions sx={{ p: 2, pt: 0.5, bgcolor: '#F9FAFB' }}>
                <Button
                    onClick={onClose}
                    className="w-full sm:w-auto px-5 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg text-xs font-medium hover:shadow-lg transition duration-300"
                >
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default TransactionDetailsDialog;
