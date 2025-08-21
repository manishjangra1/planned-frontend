'use client';
import React from 'react';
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
    // Avatar // Not used in this component, can be removed
} from '@mui/material';
import { Trash2, ExternalLink } from 'lucide-react';
import CustomChip from '../shared/CustomChip';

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

interface ProfileListingProps {
    data: UserProfileData;
    open: boolean;
    onClose: () => void;
    onOpenAlertDialog: (contactId: string) => void; // Callback to open AlertDialog with contact ID
    isRemovingTrustee: string | null; // ID of the trustee currently being removed (for loading state)
    list: TrustedContact[];
}

const ProfileListing: React.FC<ProfileListingProps> = ({
    data,
    open,
    onClose,
    onOpenAlertDialog,
    isRemovingTrustee,
    list
}) => {
    if (!data) {
        return null; // Or render a loading state/error message if data is not available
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
                <Button onClick={onClose} color="primary" variant="outlined" className='flex items-center space-x-2 cursor-pointer !px-6 !py-2.5 !rounded-xl !font-medium transition-all duration-300 !bg-gradient-to-r !from-blue-500 !to-indigo-600 !text-white !shadow-lg'>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ProfileListing;