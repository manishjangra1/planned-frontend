'use client';
import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Paper,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Chip,
    CircularProgress,
    TextField,
} from '@mui/material';
import { Trash2, ExternalLink, Download } from 'lucide-react';
import { toast } from 'sonner';
import CustomChip from '../shared/CustomChip';
import appServiceInstance from '@/app/services/AppServices';

// Define the types for clarity and better development experience
// It's highly recommended to move these to a separate types file like app/types.ts
interface TrustedContact {
    id: string;
    email: string;
    name: string;
    permissions: string[];
    status: 'pending' | 'accepted' | 'rejected';
    scheduledDateTime: string | null;
    isEmailVerified: boolean;
    invitationExpires: string | null;
}

interface UserProfileData {
    id: string;
    name: string;
    email: string;
    phone: string;
    isActive: boolean;
    profile: {
        bio: string;
        avatar: string;
        address: string;
    };
    dateOfBirth: string;
    dateOfDeath: string | null;
    quote: string;
    description: string;
    publicProfileSlug: string | null;
    isProfilePublished: boolean;
    trustedContactsCount: number;
    trustedContacts: TrustedContact[];
    publicProfileUrl: string | null;
    createdAt: string;
}

export interface SubscriptionSummary {
    downloadCount: number;
    packageDownloadLimit: number;
    downloadLimitOverride: number | null;
    downloadsRemaining: number | null;
    packageName: string;
}

interface ProfileListingProps {
    data: UserProfileData;
    open: boolean;
    onClose: () => void;
    profileDetail?: { profile?: any; subscription?: SubscriptionSummary | null } | null;
    profileDetailLoading?: boolean;
    onSaveDownloadSettings?: (userId: string) => void;
    onOpenAlertDialog: (contactId: string) => void;
    isRemovingTrustee: string | null;
    list: TrustedContact[];
}

const ProfileListing: React.FC<ProfileListingProps> = ({
    data,
    open,
    onClose,
    profileDetail,
    profileDetailLoading,
    onSaveDownloadSettings,
    onOpenAlertDialog,
    isRemovingTrustee,
    list
}) => {
    const sub = profileDetail?.subscription;
    const [overrideLimit, setOverrideLimit] = useState<string>(() =>
        sub?.downloadLimitOverride != null ? String(sub.downloadLimitOverride) : ''
    );
    const [usedCountInput, setUsedCountInput] = useState<string>(() =>
        sub?.downloadCount != null ? String(sub.downloadCount) : '0'
    );
    const [savingDownloads, setSavingDownloads] = useState(false);

    useEffect(() => {
        if (sub?.downloadLimitOverride != null) setOverrideLimit(String(sub.downloadLimitOverride));
        else setOverrideLimit('');
    }, [sub?.downloadLimitOverride]);

    useEffect(() => {
        if (sub?.downloadCount != null) setUsedCountInput(String(sub.downloadCount));
        else setUsedCountInput('0');
    }, [sub?.downloadCount]);

    const handleSaveDownloadSettings = async () => {
        if (!data?.id || !onSaveDownloadSettings) return;
        const limitRaw = overrideLimit.trim();
        const downloadLimitOverride =
            limitRaw === '' ? null : limitRaw === '-1' ? -1 : parseInt(limitRaw, 10);
        if (limitRaw !== '' && (Number.isNaN(downloadLimitOverride) || downloadLimitOverride < -1)) {
            toast.error('Override must be empty (use package default), -1 (unlimited), or a non-negative number.');
            return;
        }
        setSavingDownloads(true);
        try {
            const response = await appServiceInstance.updateUserDownloadSettings(data.id, {
                downloadLimitOverride: limitRaw === '' ? null : downloadLimitOverride as number,
            });
            if (response?.status === 200) {
                toast.success('Download settings updated.');
                onSaveDownloadSettings(data.id);
            } else {
                toast.error(response?.data?.message || 'Failed to update download settings.');
            }
        } catch (e) {
            toast.error('Failed to update download settings.');
        } finally {
            setSavingDownloads(false);
        }
    };

    const handleResetDownloadCount = async () => {
        if (!data?.id || !onSaveDownloadSettings) return;
        setSavingDownloads(true);
        try {
            const response = await appServiceInstance.updateUserDownloadSettings(data.id, {
                downloadCount: 0,
            });
            if (response?.status === 200) {
                toast.success('Download count reset to 0.');
                onSaveDownloadSettings(data.id);
            } else {
                toast.error(response?.data?.message || 'Failed to reset download count.');
            }
        } catch (e) {
            toast.error('Failed to reset download count.');
        } finally {
            setSavingDownloads(false);
        }
    };

    const handleSetUsedCount = async () => {
        if (!data?.id || !onSaveDownloadSettings) return;
        const raw = usedCountInput.trim();
        const parsed = raw === '' ? NaN : parseInt(raw, 10);
        if (Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 0) {
            toast.error('Used count must be a non-negative integer.');
            return;
        }
        setSavingDownloads(true);
        try {
            const response = await appServiceInstance.updateUserDownloadSettings(data.id, {
                downloadCount: parsed,
            });
            if (response?.status === 200) {
                toast.success(`Used count set to ${parsed}.`);
                onSaveDownloadSettings(data.id);
            } else {
                toast.error(response?.data?.message || 'Failed to update used count.');
            }
        } catch (e) {
            toast.error('Failed to update used count.');
        } finally {
            setSavingDownloads(false);
        }
    };

    if (!data) {
        return null;
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Typography variant="h4" component="div" className='!text-[24px] !md:text-[28px] !font-[inherit] !font-semibold text-gray-800'>
                    Profile Details for {data.name}
                </Typography>
            </DialogTitle>
            <DialogContent dividers>
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom className='!text-[18px] !md:text-[22px] !font-[inherit] !font-medium text-gray-800'>General Information</Typography>
                    <Paper elevation={1} sx={{ p: 2 }} className='!bg-white/90 !backdrop-blur-sm !rounded-[10px] !p-4 !border !border-blue-100 !mt-2 !space-y-1.5 !shadow-[none]'>
                        <Typography variant="body1"><strong>Name:</strong> {data.name}</Typography>
                        <Typography variant="body1"><strong>Email:</strong> {data.email}</Typography>
                        <Typography variant="body1"><strong>Phone:</strong> {data.phone}</Typography>
                        <Typography variant="body1">
                            <strong>Status:</strong> <CustomChip label={data.isActive ? 'Active' : 'Inactive'} status={data.isActive ? 'success' : 'error'} size="small" />
                        </Typography>
                        <Typography variant="body1"><strong>DOB:</strong> {new Date(data.dateOfBirth).toLocaleDateString()}</Typography>
                        {data.dateOfDeath && <Typography variant="body1"><strong>DOD:</strong> {new Date(data.dateOfDeath).toLocaleDateString()}</Typography>}
                        <Typography variant="body1"><strong>Quote:</strong> {data.quote}</Typography>
                        <Typography variant="body1">
                            <strong>Profile Published:</strong> <CustomChip label={data.isProfilePublished ? 'Yes' : 'No'} status={data.isProfilePublished ? 'info' : 'default'} size="small" />
                        </Typography>
                        {data.publicProfileUrl && (
                            <Box sx={{ mt: 1 }}>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    startIcon={<ExternalLink size={16} />}
                                    onClick={() => window.open(data.publicProfileUrl || '', '_blank')}
                                >
                                    View Public Profile
                                </Button>
                            </Box>
                        )}
                    </Paper>
                </Box>

                <Divider sx={{ my: 3 }} />

                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom className="!text-[18px] !md:text-[22px] !font-[inherit] !font-medium text-gray-800 flex items-center gap-2">
                        <Download className="w-5 h-5" />
                        PDF download settings
                    </Typography>
                    {profileDetailLoading ? (
                        <Paper elevation={1} sx={{ p: 2 }} className="!bg-white/90 !rounded-[10px] !p-4 !border !border-gray-200">
                            <Box display="flex" alignItems="center" gap={1}>
                                <CircularProgress size={20} />
                                <Typography variant="body2" color="text.secondary">Loading subscription…</Typography>
                            </Box>
                        </Paper>
                    ) : sub ? (
                        <Paper elevation={1} sx={{ p: 2 }} className="!bg-white/90 !rounded-[10px] !p-4 !border !border-blue-100">
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                Package: <strong>{sub.packageName}</strong> (default limit: {sub.packageDownloadLimit === -1 ? 'Unlimited' : sub.packageDownloadLimit})
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                                Used: <strong>{sub.downloadCount}</strong>
                                {sub.downloadsRemaining !== null
                                    ? ` · Remaining: ${sub.downloadsRemaining}`
                                    : ' · Remaining: Unlimited'}
                            </Typography>
                            {sub.downloadLimitOverride != null && (
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Per-user override: {sub.downloadLimitOverride === -1 ? 'Unlimited' : sub.downloadLimitOverride}
                                </Typography>
                            )}
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mt: 2 }}>
                                <TextField
                                    size="small"
                                    label="Override limit"
                                    placeholder="Package default"
                                    helperText="-1 = unlimited; leave empty for package default"
                                    value={overrideLimit}
                                    onChange={(e) => setOverrideLimit(e.target.value)}
                                    sx={{ minWidth: 140 }}
                                    inputProps={{ type: 'text' }}
                                />
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={handleSaveDownloadSettings}
                                    disabled={savingDownloads}
                                    startIcon={savingDownloads ? <CircularProgress size={16} /> : null}
                                >
                                    {savingDownloads ? 'Saving…' : 'Save limit'}
                                </Button>
                                <Button
                                    variant="outlined"
                                    size="small"
                                    color="secondary"
                                    onClick={handleResetDownloadCount}
                                    disabled={savingDownloads}
                                >
                                    Reset count to 0
                                </Button>
                            </Box>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mt: 2 }}>
                                <TextField
                                    size="small"
                                    label="Set used count to"
                                    placeholder="0"
                                    helperText="Non-negative integer (applies the used-downloads value)"
                                    value={usedCountInput}
                                    onChange={(e) => setUsedCountInput(e.target.value)}
                                    sx={{ minWidth: 140 }}
                                    inputProps={{ type: 'number', min: 0, step: 1 }}
                                />
                                <Button
                                    variant="outlined"
                                    size="small"
                                    onClick={handleSetUsedCount}
                                    disabled={savingDownloads}
                                    startIcon={savingDownloads ? <CircularProgress size={16} /> : null}
                                >
                                    Apply
                                </Button>
                            </Box>
                        </Paper>
                    ) : (
                        <Typography variant="body2" color="text.secondary">No active subscription for this user.</Typography>
                    )}
                </Box>

                <Divider sx={{ my: 3 }} />

                <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" gutterBottom className='!text-[18px] !md:text-[22px] !font-[inherit] !font-medium text-gray-800'>Trusted Contacts ({data.trustedContactsCount})</Typography>
                    {list?.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">No trusted contacts found for this user.</Typography>
                    ) : (
                        <List component={Paper} elevation={1}>
                            {list.map((contact) => (
                                <ListItem key={contact.id} divider>
                                    <ListItemText
                                        primary={
                                            <Box display="flex" alignItems="center">
                                                <Typography variant="subtitle1" component="span" className='!text-[18px] !md:text-[20px] !font-[inherit] !font-medium'>{contact.name}</Typography>
                                                <Chip
                                                    label={contact.status.charAt(0).toUpperCase() + contact.status.slice(1)}
                                                    color={
                                                        contact.status === 'accepted' ? 'success' :
                                                            contact.status === 'pending' ? 'warning' :
                                                                'error'
                                                    }
                                                    size="small"
                                                    sx={{ ml: 1 }}
                                                />
                                            </Box>
                                        }
                                        secondary={
                                            <Typography variant="body2" color="text.secondary" className='!text-[15px] !md:text-[16px] !font-[inherit] !font-normal text-gray-600'>
                                                Email: {contact.email}
                                                {contact.scheduledDateTime && `Scheduled: ${new Date(contact.scheduledDateTime).toLocaleString()}`}
                                                {contact.invitationExpires && ` | Expires: ${new Date(contact.invitationExpires).toLocaleDateString()}`}
                                            </Typography>
                                        }
                                    />
                                    <ListItemSecondaryAction>
                                        <IconButton
                                            edge="end"
                                            aria-label="remove"
                                            onClick={() => onOpenAlertDialog(contact.id)} // Call parent's handler
                                            disabled={isRemovingTrustee === contact.id}
                                            color="error"
                                        >
                                            {isRemovingTrustee === contact.id ? (
                                                <CircularProgress size={18} color="inherit" />
                                            ) : (
                                                <Trash2 size={18} />
                                            )}
                                        </IconButton>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Box>
            </DialogContent>
            <DialogActions className='!p-[10px_24px]'>
                <Button onClick={onClose} color="primary" variant="outlined" className='flex items-center space-x-2 cursor-pointer !px-6 !py-2.5 !rounded-xl !font-medium transition duration-300 !bg-gradient-to-r !from-blue-500 !to-indigo-600 !text-white !shadow-lg'>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ProfileListing;