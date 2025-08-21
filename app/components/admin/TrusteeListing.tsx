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
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Chip,
    CircularProgress, // Re-import CircularProgress
} from '@mui/material';
import { Trash2, ExternalLink } from 'lucide-react'; // Re-import Trash2

// Define the types for clarity and better development experience
interface Trustee {
    id: string;
    name: string;
    email: string;
    publicProfileSlug: string | null;
    isProfilePublished: boolean;
    publicProfileUrl: string | null;
}

// Interface for the component's props
interface TrusteeListingProps {
    list: Trustee[] | any; // This will be the list of trustees to display
    open: boolean;
    onClose: () => void;
    onOpenAlertDialog: (trusteeId: string) => void; // Callback to open AlertDialog with trustee ID
    isRemovingTrustee: string | null; // ID of the trustee currently being removed (for loading state)
    data: any;
}

const TrusteeListing: React.FC<TrusteeListingProps> = ({
    list,
    open,
    onClose,
    onOpenAlertDialog,
    isRemovingTrustee,
}) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Typography variant="h6" component="div" className='font-semibold'>
                    List of Trustees
                </Typography>
            </DialogTitle>
            <DialogContent dividers>
                <Box>
                    <Typography variant="h6" gutterBottom className='font-medium'>
                        All Trustees ({list.length})
                    </Typography>
                    {list?.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">No trustees found.</Typography>
                    ) : (
                        <List component={Paper} elevation={1}>
                            {list.map((trustee) => (
                                <ListItem key={trustee.id} divider>
                                    <ListItemText
                                        primary={
                                            <Box display="flex" alignItems="center">
                                                <Typography variant="subtitle1" component="span" className='font-semibold'>{trustee.name}</Typography>
                                                <Chip
                                                    label={trustee.isProfilePublished ? 'Published' : 'Not Published'}
                                                    color={trustee.isProfilePublished ? 'info' : 'default'}
                                                    size="small"
                                                    sx={{ ml: 1 }}
                                                />
                                            </Box>
                                        }
                                        secondary={
                                            <Typography variant="body2" color="text.secondary">
                                                Email: {trustee.email}
                                                {trustee.publicProfileSlug && <><br />Slug: {trustee.publicProfileSlug}</>}
                                            </Typography>
                                        }
                                    />
                                    <ListItemSecondaryAction>
                                        {/* {trustee.publicProfileUrl && (
                                            <IconButton
                                                edge="end"
                                                aria-label="view public profile"
                                                onClick={() => window.open(trustee.publicProfileUrl || '', '_blank')}
                                                color="primary"
                                                sx={{ mr: 1 }} // Add some margin if both buttons are present
                                            >
                                                <ExternalLink size={20} />
                                            </IconButton>
                                        )} */}
                                        <IconButton
                                            edge="end"
                                            aria-label="view public profile"
                                            onClick={() => window.open('/admin-preview/' + trustee.id || '', '_blank')}
                                            color="primary"
                                            sx={{ mr: 1 }} // Add some margin if both buttons are present
                                        >
                                            <ExternalLink size={20} />
                                        </IconButton>
                                        <IconButton
                                            edge="end"
                                            aria-label="remove"
                                            onClick={() => onOpenAlertDialog(trustee.id)} // Call parent's handler
                                            disabled={isRemovingTrustee === trustee.id}
                                            color="error"
                                        >
                                            {isRemovingTrustee === trustee.id ? (
                                                <CircularProgress size={20} color="inherit" />
                                            ) : (
                                                <Trash2 size={20} />
                                            )}
                                        </IconButton>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary" variant="outlined">Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default TrusteeListing;