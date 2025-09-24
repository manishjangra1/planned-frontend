'use client';

import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Divider,
  Chip,
  Box,
  Typography,
  Alert,
  LinearProgress,
} from '@mui/material';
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
  Zap,
  Copy,
  ExternalLink,
  AlertCircle,
  Hash,
  ArrowUpRight
} from 'lucide-react';
import Button from '@/app/components/ui/Button';
import { toast } from 'sonner';

interface TransactionDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  data: any;
}

const TransactionDetailsDialog: React.FC<TransactionDetailsDialogProps> = ({
  open,
  onClose,
  data,
}) => {
  if (!data?.transaction) return null;

  const { transaction } = data;
  const {
    user,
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
        return <CheckCircle className="w-5 h-5" />;
      case 'pending':
        return <Clock className="w-5 h-5" />;
      case 'failed':
        return <XCircle className="w-5 h-5" />;
      case 'refunded':
        return <RotateCcw className="w-5 h-5" />;
      default:
        return null;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'purchase':
        return <CreditCard className="w-4 h-4" />;
      case 'upgrade':
        return <TrendingUp className="w-4 h-4" />;
      case 'maintenance':
        return <Shield className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      fullScreen={false}
      PaperProps={{
        className: "rounded-2xl overflow-hidden m-2 sm:m-4 max-h-[95vh]",
        sx: {
          maxHeight: { xs: '95vh', sm: '90vh' },
          margin: { xs: '8px', sm: '16px' }
        }
      }}
    >
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] p-4 sm:p-6 relative">
        <div className="flex justify-between items-start">
          <div className="flex-1 pr-12">
            <Typography variant="h5" className="text-white font-bold mb-2 text-lg sm:text-xl">
              Transaction Details
            </Typography>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
              <Chip
                icon={getStatusIcon(status)}
                label={status?.toUpperCase()}
                color={getStatusColor(status) as any}
                size="small"
                className="bg-white/20 text-white font-semibold text-xs"
              />
              <Chip
                icon={getTypeIcon(type)}
                label={type?.toUpperCase()}
                size="small"
                className="bg-white/20 text-white text-xs"
              />
            </div>
          </div>
          <Tooltip title="Close">
            <IconButton 
              onClick={onClose}
              className="text-white hover:bg-white/20 absolute top-4 right-4 sm:top-6 sm:right-6"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      <DialogContent className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto">
        {/* Transaction Amount Card */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 sm:p-6 border border-green-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <Typography variant="subtitle2" className="text-gray-600 mb-1 text-sm sm:text-base">
                Transaction Amount
              </Typography>
              <Typography variant="h3" className="font-bold text-green-700 text-2xl sm:text-3xl">
                ${amount}
              </Typography>
              <Typography variant="caption" className="text-gray-500 uppercase text-xs sm:text-sm">
                {currency || 'USD'}
              </Typography>
            </div>
            <DollarSign className="w-8 h-8 sm:w-12 sm:h-12 text-green-400 flex-shrink-0" />
          </div>
        </div>

        {/* Transaction IDs */}
        <div className="bg-gray-50 rounded-xl p-3 sm:p-4 space-y-3">
          <Typography variant="subtitle2" className="font-semibold text-gray-700 mb-3 flex items-center gap-2 text-sm sm:text-base">
            <Hash className="w-3 h-3 sm:w-4 sm:h-4" />
            Transaction Identifiers
          </Typography>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 sm:p-3 bg-white rounded-lg">
              <div className="flex-1 min-w-0">
                <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Transaction ID</Typography>
                <Typography variant="body2" className="font-mono text-xs sm:text-sm break-all">{_id}</Typography>
              </div>
              <IconButton size="small" onClick={() => copyToClipboard(_id, 'Transaction ID')} className="ml-2 flex-shrink-0">
                <Copy className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
              </IconButton>
            </div>

            {stripeSessionId && (
              <div className="flex items-center justify-between p-2 sm:p-3 bg-white rounded-lg">
                <div className="flex-1 min-w-0">
                  <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Stripe Session ID</Typography>
                  <Typography variant="body2" className="font-mono text-xs sm:text-sm break-all">
                    {stripeSessionId.slice(0, window.innerWidth < 640 ? 20 : 30)}...
                  </Typography>
                </div>
                <IconButton size="small" onClick={() => copyToClipboard(stripeSessionId, 'Session ID')} className="ml-2 flex-shrink-0">
                  <Copy className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
                </IconButton>
              </div>
            )}

            {stripePaymentIntentId && (
              <div className="flex items-center justify-between p-2 sm:p-3 bg-white rounded-lg">
                <div className="flex-1 min-w-0">
                  <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Payment Intent ID</Typography>
                  <Typography variant="body2" className="font-mono text-xs sm:text-sm break-all">
                    {stripePaymentIntentId.slice(0, window.innerWidth < 640 ? 20 : 30)}...
                  </Typography>
                </div>
                <IconButton size="small" onClick={() => copyToClipboard(stripePaymentIntentId, 'Payment Intent ID')} className="ml-2 flex-shrink-0">
                  <Copy className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
                </IconButton>
              </div>
            )}

            {stripeSubscriptionId && (
              <div className="flex items-center justify-between p-2 sm:p-3 bg-white rounded-lg">
                <div className="flex-1 min-w-0">
                  <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Subscription ID</Typography>
                  <Typography variant="body2" className="font-mono text-xs sm:text-sm break-all">
                    {stripeSubscriptionId.slice(0, window.innerWidth < 640 ? 20 : 30)}...
                  </Typography>
                </div>
                <IconButton size="small" onClick={() => copyToClipboard(stripeSubscriptionId, 'Subscription ID')} className="ml-2 flex-shrink-0">
                  <Copy className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
                </IconButton>
              </div>
            )}
          </div>
        </div>

        {/* Plan Information */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 sm:p-4 border border-blue-200">
          <Typography variant="subtitle2" className="font-semibold text-gray-700 mb-3 flex items-center gap-2 text-sm sm:text-base">
            <Package className="w-3 h-3 sm:w-4 sm:h-4" />
            Plan Details
          </Typography>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
            <div className="bg-white/70 backdrop-blur rounded-lg p-3">
              <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Plan Name</Typography>
              <Typography variant="body1" className="font-semibold text-[#425586] text-sm sm:text-base">
                {planSnapshot?.name}
              </Typography>
            </div>
            <div className="bg-white/70 backdrop-blur rounded-lg p-3">
              <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Base Price</Typography>
              <Typography variant="body1" className="font-semibold text-sm sm:text-base">
                ${planSnapshot?.price}
              </Typography>
            </div>
            <div className="bg-white/70 backdrop-blur rounded-lg p-3">
              <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Maintenance Fee</Typography>
              <Typography variant="body1" className="font-semibold text-sm sm:text-base">
                ${planSnapshot?.maintenanceFee}/month
              </Typography>
            </div>
            <div className="bg-white/70 backdrop-blur rounded-lg p-3">
              <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Total Cost</Typography>
              <Typography variant="body1" className="font-semibold text-green-600 text-sm sm:text-base">
                ${(planSnapshot?.price || 0) + (planSnapshot?.maintenanceFee || 0)}
              </Typography>
            </div>
          </div>

          {planSnapshot?.features && planSnapshot.features.length > 0 && (
            <div className="bg-white/70 backdrop-blur rounded-lg p-3">
              <Typography variant="caption" className="text-gray-500 mb-2 block text-xs sm:text-sm">Features Included</Typography>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {planSnapshot.features.map((feature: string, index: number) => (
                  <div key={index} className="flex items-start gap-2">
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <Typography variant="body2" className="text-gray-700 text-xs sm:text-sm">
                      {feature}
                    </Typography>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Upgrade Information */}
        {metadata?.isUpgrade && (
          <Alert 
            severity="info" 
            icon={<ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />}
            className="rounded-xl"
          >
            <Typography variant="subtitle2" className="font-semibold mb-2 text-sm sm:text-base">
              Upgrade Transaction
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-2">
              <div>
                <Typography variant="caption" className="text-gray-600 text-xs sm:text-sm">Previous Plan</Typography>
                <Typography variant="body2" className="font-semibold text-xs sm:text-sm">
                  {metadata.previousPlan?.name || 'N/A'}
                </Typography>
              </div>
              <div>
                <Typography variant="caption" className="text-gray-600 text-xs sm:text-sm">Price Difference</Typography>
                <Typography variant="body2" className="font-semibold text-green-600 text-xs sm:text-sm">
                  +${metadata.priceDifference || 0}
                </Typography>
              </div>
            </div>
          </Alert>
        )}

        {/* Timeline */}
        <div className="bg-gray-50 rounded-xl p-3 sm:p-4">
          <Typography variant="subtitle2" className="font-semibold text-gray-700 mb-3 flex items-center gap-2 text-sm sm:text-base">
            <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
            Transaction Timeline
          </Typography>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Transaction Created</Typography>
                <Typography variant="body2" className="font-medium text-xs sm:text-sm break-words">
                  {formatDate(transactionDate)}
                </Typography>
              </div>
            </div>
            
            {paidAt && (
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <Typography variant="caption" className="text-gray-500 text-xs sm:text-sm">Payment Completed</Typography>
                  <Typography variant="body2" className="font-medium text-xs sm:text-sm break-words">
                    {formatDate(paidAt)}
                  </Typography>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {description && (
          <div className="bg-amber-50 rounded-xl p-3 sm:p-4 border border-amber-200">
            <Typography variant="subtitle2" className="font-semibold text-gray-700 mb-2 flex items-center gap-2 text-sm sm:text-base">
              <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
              Transaction Description
            </Typography>
            <Typography variant="body2" className="text-gray-600 text-xs sm:text-sm break-words">
              {description}
            </Typography>
          </div>
        )}
      </DialogContent>

      <DialogActions className="p-4 sm:p-6 bg-gray-50">
        <Button 
          onClick={onClose} 
          className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg hover:shadow-lg transition-all duration-300 text-sm sm:text-base"
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TransactionDetailsDialog;