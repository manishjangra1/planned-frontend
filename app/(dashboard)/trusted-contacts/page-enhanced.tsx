'use client';

import React, { useEffect, useState } from 'react';
import Datetime from 'react-datetime';
import 'react-datetime/css/react-datetime.css';
import { z } from 'zod';
import { Button } from '@mui/material';
import InputWithLabel from '@/app/components/ui/InputWithLabel';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { 
    Dialog,
    Avatar,
    Chip,
    IconButton,
    Tooltip,
    Fade,
    Slide,
    TextField,
    InputAdornment,
    Menu,
    MenuItem,
    Badge,
    CircularProgress
} from '@mui/material';
import { 
    AlertCircle, 
    Check, 
    CheckCircle, 
    Mail, 
    MoreVertical, 
    Plus, 
    Search, 
    Send, 
    Shield, 
    Trash2, 
    User, 
    Users, 
    X,
    Clock,
    Filter,
    SortAsc,
    UserCheck,
    UserX,
    Calendar,
    Phone,
    Globe,
    Activity,
    Zap,
    RefreshCcw,
    Share2,
    Eye,
    Settings,
    Edit3,
    UserPlus
} from 'lucide-react';
import AlertDialog from '@/app/components/popups/AlertDialog';

// Schema with datetime as string
const contactsSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  datetime: z.string().min(1, 'Date and Time is required'),
});

type ContactsType = z.infer<typeof contactsSchema>;

// Enhanced contact interface
interface EnhancedTrustedContact {
    id: string;
    _id?: string;
    name: string;
    email: string;
    status: 'active' | 'pending' | 'inactive' | 'rejected';
    role: string;
    addedDate: string;
    avatar?: string;
    lastActivity?: string;
    permissions?: string[];
    phone?: string;
    notes?: string;
}

const EnhancedTrustedContactsPage = () => {
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [contacts, setContacts] = useState<ContactsType>({
        name: '',
        email: '',
        datetime: '',
    });
    const [errors, setErrors] = useState({
        name: '',
        email: '',
        datetime: '',
        api: '',
    });
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);
    const [trustedContacts, setTrustedContacts] = useState<EnhancedTrustedContact[]>([]);
    const [resentLoading, setResentLoading] = useState<string | null>(null);
    const [selectedContactId, setSelectedContactId] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [selectedContactName, setSelectedContactName] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'date' | 'status'>('date');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [showStats, setShowStats] = useState(true);

    // Menu state
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedContactMenu, setSelectedContactMenu] = useState<string | null>(null);

    const handleBlur = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        try {
            (contactsSchema.shape as any)[id as keyof ContactsType].parse(value);
            setErrors((prev) => ({
                ...prev,
                [id]: '',
            }));
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                setErrors((prev) => ({
                    ...prev,
                    [id]: error.errors[0].message,
                }));
            }
        }
    };

    const handleClose = () => {
        setOpen(false);
        setContacts({
            name: '',
            email: '',
            datetime: '',
        });
        setErrors({
            name: '',
            email: '',
            datetime: '',
            api: '',
        });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setContacts((prev) => ({
            ...prev,
            [id]: value,
        }));
        if (errors[id as keyof typeof errors]) {
            setErrors((prev) => ({
                ...prev,
                [id]: '',
            }));
        }
    };

    const handleDateChange = (val: moment.Moment | string) => {
        if (typeof val !== 'string' && val.toISOString) {
            setContacts((prev) => ({
                ...prev,
                datetime: val.toISOString(),
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const result = contactsSchema.safeParse(contacts);
        if (!result.success) {
            setErrors((prev: any) => ({
                ...prev,
                datetime: result?.error?.format()?.datetime?._errors?.[0] || 'Invalid datetime',
            }));
            return;
        }

        setLoading(true);
        const payload = {
            name: contacts.name,
            email: contacts.email,
        };

        try {
            const response = await appServiceInstance.addTrustedContacts(payload);
            if (response?.status === 201) {
                toast.success("Trusted contact added successfully!");
                handleClose();
                getTrustedContacts();
            } else {
                toast.error(response?.data?.message || "Failed to add contact");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to add contact");
        } finally {
            setLoading(false);
        }
    };

    const getTrustedContacts = async () => {
        try {
            setLoading(true);
            const response = await appServiceInstance.getTrustedContacts();

            if (response?.status === 200) {
                const contacts = response?.data?.data?.trustedContacts || [];
                const validContacts = contacts.filter((contact: any) => contact && (contact._id || contact.id));
                
                const enhancedContacts: EnhancedTrustedContact[] = validContacts.map((contact: any) => ({
                    ...contact,
                    id: contact._id || contact.id,
                    status: contact.status || 'pending',
                    addedDate: contact.createdAt || new Date().toISOString(),
                    role: contact.role || 'Trusted Contact',
                    lastActivity: contact.lastActivity || contact.createdAt || new Date().toISOString(),
                    permissions: contact.permissions || ['view'],
                    avatar: contact.avatar || null,
                    phone: contact.phone || null,
                    notes: contact.notes || null,
                }));

                setTrustedContacts(enhancedContacts);
            } else {
                toast.error(response?.data?.message || "Failed to fetch trusted contacts");
            }
        } catch (error: any) {
            console.error("Error fetching trusted contacts:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteClose = () => {
        setDeleteOpen(false);
    };

    const hanldeDeleteConfirm = async () => {
        if (!selectedContactId) return;

        setLoading(true);
        try {
            const response = await appServiceInstance.deleteTrustedContact(selectedContactId);
            if (response?.status === 200) {
                toast.success("Trusted contact deleted successfully!");
                setDeleteOpen(false);
                setSelectedContactId('');
                getTrustedContacts();
            } else {
                toast.error(response?.data?.message || "Failed to delete trusted contact");
            }
        } catch (error: any) {
            console.error("Error deleting contact:", error);
            toast.error("An error occurred while deleting the contact");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteContact = (id: string, name: string) => {
        setSelectedContactId(id);
        setSelectedContactName(name);
        setDeleteOpen(true);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return { bg: '#dcfce7', text: '#166534', border: '#22c55e' };
            case 'pending':
                return { bg: '#fef3c7', text: '#92400e', border: '#f59e0b' };
            case 'inactive':
                return { bg: '#f3f4f6', text: '#6b7280', border: '#9ca3af' };
            case 'rejected':
                return { bg: '#fee2e2', text: '#dc2626', border: '#ef4444' };
            default:
                return { bg: '#f3f4f6', text: '#6b7280', border: '#9ca3af' };
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'active':
                return <CheckCircle className="w-4 h-4" />;
            case 'pending':
                return <Clock className="w-4 h-4" />;
            case 'inactive':
                return <UserX className="w-4 h-4" />;
            case 'rejected':
                return <X className="w-4 h-4" />;
            default:
                return <AlertCircle className="w-4 h-4" />;
        }
    };

    const handleResendInvite = async (contact: EnhancedTrustedContact) => {
        if (resentLoading === contact.id) return;

        setResentLoading(contact.id);
        try {
            const payload = {
                name: contact.name,
                email: contact.email,
            };

            const response = await appServiceInstance.addTrustedContacts(payload);
            if (response?.status === 201) {
                toast.success("Invitation resent successfully!");
                getTrustedContacts();
            } else {
                toast.error(response?.data?.message || "Failed to resend invitation");
            }
        } catch (error: any) {
            toast.error(error?.message || "Failed to resend invitation");
        } finally {
            setResentLoading(null);
        }
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>, contactId: string) => {
        setAnchorEl(event.currentTarget);
        setSelectedContactMenu(contactId);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setSelectedContactMenu(null);
    };

    const handleSort = (field: 'name' | 'date' | 'status') => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder('asc');
        }
    };

    const sortedAndFilteredContacts = React.useMemo(() => {
        let filtered = trustedContacts.filter((contact) => {
            const matchesSearch = contact.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                contact.email?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesFilter = selectedFilter === 'all' || contact.status === selectedFilter;
            return matchesSearch && matchesFilter;
        });

        filtered.sort((a, b) => {
            let aValue: string | number = '';
            let bValue: string | number = '';

            switch (sortBy) {
                case 'name':
                    aValue = a.name.toLowerCase();
                    bValue = b.name.toLowerCase();
                    break;
                case 'date':
                    aValue = new Date(a.addedDate).getTime();
                    bValue = new Date(b.addedDate).getTime();
                    break;
                case 'status':
                    aValue = a.status;
                    bValue = b.status;
                    break;
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        return filtered;
    }, [trustedContacts, searchQuery, selectedFilter, sortBy, sortOrder]);

    const getStats = () => {
        const total = trustedContacts.length;
        const active = trustedContacts.filter(c => c.status === 'active').length;
        const pending = trustedContacts.filter(c => c.status === 'pending').length;
        const inactive = trustedContacts.filter(c => c.status === 'inactive').length;

        return { total, active, pending, inactive };
    };

    const stats = getStats();

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (isMounted) {
            getTrustedContacts();
        }
    }, [isMounted]);

    const ContactCard = ({ contact, index }: { contact: EnhancedTrustedContact; index: number }) => {
        const statusColor = getStatusColor(contact.status);
        
        return (
            <Fade in timeout={300 + index * 100}>
                <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-gray-100 hover:border-blue-200 group">
                    {/* Card Header */}
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Avatar
                                    src={contact.avatar}
                                    sx={{ 
                                        width: 56, 
                                        height: 56,
                                        background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                                    }}
                                >
                                    {contact.name?.charAt(0)?.toUpperCase()}
                                </Avatar>
                                <div 
                                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white"
                                    style={{ backgroundColor: statusColor.border }}
                                >
                                    {getStatusIcon(contact.status)}
                                </div>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800 text-lg">{contact.name}</h3>
                                <p className="text-sm text-gray-500">{contact.role}</p>
                            </div>
                        </div>
                        
                        <Tooltip title="More actions">
                            <IconButton
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => handleMenuClick(e, contact.id)}
                            >
                                <MoreVertical className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                            </IconButton>
                        </Tooltip>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-3 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600 truncate">{contact.email}</span>
                        </div>

                        {contact.phone && (
                            <div className="flex items-center gap-2 text-sm">
                                <Phone className="w-4 h-4 text-gray-400" />
                                <span className="text-gray-600">{contact.phone}</span>
                            </div>
                        )}

                        <div className="flex items-center gap-2 text-sm">
                            <Activity className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">
                                Last active: {new Date(contact.lastActivity || contact.addedDate).toLocaleDateString()}
                            </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">
                                Added: {new Date(contact.addedDate).toLocaleDateString()}
                            </span>
                        </div>
                    </div>

                    {/* Status & Permissions */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-700">Status:</span>
                            <Chip
                                label={contact.status.toUpperCase()}
                                size="small"
                                sx={{
                                    backgroundColor: statusColor.bg,
                                    color: statusColor.text,
                                    border: `1px solid ${statusColor.border}`,
                                    fontSize: '11px',
                                    fontWeight: 600
                                }}
                            />
                        </div>
                        
                        {contact.permissions && contact.permissions.length > 0 && (
                            <Tooltip title={`Permissions: ${contact.permissions.join(', ')}`}>
                                <div className="flex items-center gap-1">
                                    <Shield className="w-4 h-4 text-gray-400" />
                                    <Badge badgeContent={contact.permissions.length} color="primary" />
                                </div>
                            </Tooltip>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                        {(contact.status === 'pending' || contact.status === 'rejected') && (
                            <Button
                                size="small"
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 ${
                                    resentLoading === contact.id ? 'opacity-50 cursor-not-allowed' : ''
                                } bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                                onClick={() => handleResendInvite(contact)}
                                disabled={resentLoading === contact.id}
                            >
                                {resentLoading === contact.id ? (
                                    <CircularProgress size={16} />
                                ) : (
                                    <Send className="w-4 h-4" />
                                )}
                                {resentLoading === contact.id ? 'Sending...' : 'Resend Invite'}
                            </Button>
                        )}
                        
                        <Button
                            size="small"
                            onClick={() => handleDeleteContact(contact.id, contact.name)}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading}
                        >
                            <Trash2 className="w-4 h-4" />
                            Delete
                        </Button>
                    </div>
                </div>
            </Fade>
        );
    };

    return (
        <div className="py-6 mb-5 bg-gradient-to-br from-blue-50/30 to-indigo-50/30 min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <Slide direction="down" in timeout={500}>
                    <div className="mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                            Trusted Contacts
                        </h1>
                        <p className="text-gray-600 text-lg">
                            Manage people you trust with access to your important information
                        </p>
                    </div>
                </Slide>

                {/* Stats Cards */}
                {showStats && (
                    <Slide direction="up" in timeout={700}>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <div className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-blue-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Total</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                                    </div>
                                    <Users className="w-8 h-8 text-blue-500" />
                                </div>
                            </div>
                            
                            <div className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-green-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Active</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                                    </div>
                                    <CheckCircle className="w-8 h-8 text-green-500" />
                                </div>
                            </div>
                            
                            <div className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-yellow-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Pending</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                                    </div>
                                    <Clock className="w-8 h-8 text-yellow-500" />
                                </div>
                            </div>
                            
                            <div className="bg-white p-4 rounded-xl shadow-lg border-l-4 border-gray-500">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600">Inactive</p>
                                        <p className="text-2xl font-bold text-gray-900">{stats.inactive}</p>
                                    </div>
                                    <UserX className="w-8 h-8 text-gray-500" />
                                </div>
                            </div>
                        </div>
                    </Slide>
                )}

                {/* Controls Section */}
                <Fade in timeout={900}>
                    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                        {/* Top Row */}
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                            <div className="flex-1 max-w-md">
                                <TextField
                                    fullWidth
                                    placeholder="Search contacts..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    variant="outlined"
                                    size="small"
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search className="w-5 h-5 text-gray-400" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '12px',
                                            backgroundColor: '#f8fafc',
                                            '&:hover': {
                                                backgroundColor: '#f1f5f9'
                                            }
                                        }
                                    }}
                                />
                            </div>
                            
                            <div className="flex items-center gap-3">
                                <Button
                                    onClick={() => setOpen(true)}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-md cursor-pointer"
                                >
                                    <Plus className="w-5 h-5" />
                                    Add Contact
                                </Button>
                                
                                <Tooltip title="Refresh">
                                    <IconButton
                                        onClick={getTrustedContacts}
                                        sx={{
                                            background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)',
                                            color: 'white',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #354463 0%, #6A57E0 100%)'
                                            }
                                        }}
                                    >
                                        <RefreshCcw className="w-4 h-4" />
                                    </IconButton>
                                </Tooltip>
                            </div>
                        </div>

                        {/* Filters & Sort */}
                        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex gap-2">
                                    {['all', 'active', 'pending', 'inactive', 'rejected'].map((status) => (
                                        <Button
                                            key={status}
                                            size="small"
                                            variant={selectedFilter === status ? 'contained' : 'outlined'}
                                            onClick={() => setSelectedFilter(status)}
                                            sx={{
                                                borderRadius: '20px',
                                                textTransform: 'capitalize',
                                                minWidth: 'auto',
                                                px: 3,
                                                ...(selectedFilter === status && {
                                                    background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)',
                                                    borderColor: '#425586'
                                                }),
                                                ...((selectedFilter !== status) && {
                                                    borderColor: '#425586',
                                                    color: '#425586'
                                                })
                                            }}
                                        >
                                            {status}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Sort by:</span>
                                <div className="flex gap-1">
                                    {(['name', 'date', 'status'] as const).map((field) => (
                                        <Button
                                            key={field}
                                            size="small"
                                            variant={sortBy === field ? 'contained' : 'text'}
                                            onClick={() => handleSort(field)}
                                            sx={{
                                                minWidth: 'auto',
                                                px: 2,
                                                textTransform: 'capitalize',
                                                ...(sortBy === field && {
                                                    background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                                                })
                                            }}
                                        >
                                            {field}
                                            {sortBy === field && (
                                                <SortAsc className={`w-3 h-3 ml-1 ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                                            )}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </Fade>

                {/* Content */}
                <Fade in timeout={1100}>
                    <div>
                        {loading ? (
                            <div className="text-center py-12">
                                <CircularProgress sx={{ color: '#425586' }} size={60} />
                                <p className="text-gray-600 mt-4 text-lg">Loading contacts...</p>
                            </div>
                        ) : sortedAndFilteredContacts.length === 0 ? (
                            // Empty State
                            <div className="text-center py-16">
                                <div className="max-w-md mx-auto">
                                    <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <Users className="w-12 h-12 text-blue-500" />
                                    </div>
                                    <h3 className="text-2xl font-semibold text-gray-800 mb-4">
                                        {searchQuery || selectedFilter !== 'all' 
                                            ? 'No contacts found'
                                            : 'No trusted contacts yet'
                                        }
                                    </h3>
                                    <p className="text-gray-600 mb-6">
                                        {searchQuery || selectedFilter !== 'all'
                                            ? 'Try adjusting your search or filter criteria'
                                            : 'Start building your circle of trust by adding your first contact'
                                        }
                                    </p>
                                    {!searchQuery && selectedFilter === 'all' && (
                                        <Button
                                            onClick={() => setOpen(true)}
                                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-md cursor-pointer mx-auto"
                                        >
                                            <Plus className="w-5 h-5" />
                                            Add Your First Contact
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // Contacts Grid
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                                {sortedAndFilteredContacts.map((contact, index) => (
                                    <ContactCard key={contact.id} contact={contact} index={index} />
                                ))}
                            </div>
                        )}
                    </div>
                </Fade>

                {/* Info Section */}
                <Slide direction="up" in timeout={1300}>
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
                        <div className="flex items-start gap-6">
                            <div className="flex-shrink-0">
                                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
                                    <Shield className="w-8 h-8 text-white" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <h4 className="text-2xl font-bold text-gray-800 mb-4">About Trusted Contacts</h4>
                                <p className="text-gray-700 mb-6 text-lg">
                                    Trusted contacts are individuals you authorize to access your important documents and information when needed.
                                    They will receive an invitation email and must accept it to become active.
                                </p>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                            <Check className="w-4 h-4 text-green-600" />
                                        </div>
                                        <span className="text-gray-700">Contacts can only access information you specifically share with them</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                            <Check className="w-4 h-4 text-green-600" />
                                        </div>
                                        <span className="text-gray-700">You can revoke access at any time</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                            <Check className="w-4 h-4 text-green-600" />
                                        </div>
                                        <span className="text-gray-700">All activities are logged for your security</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                                            <Check className="w-4 h-4 text-green-600" />
                                        </div>
                                        <span className="text-gray-700">Secure invitation system with email verification</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </Slide>
            </div>

            {/* Add Contact Dialog */}
            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '24px',
                        padding: 0
                    }
                }}
            >
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                                <UserPlus className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold">Add New Contact</h3>
                                <p className="text-blue-100">Send an invitation to a trusted person</p>
                            </div>
                        </div>
                        <IconButton
                            onClick={handleClose}
                            sx={{ 
                                color: 'white',
                                '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
                            }}
                        >
                            <X className="w-6 h-6" />
                        </IconButton>
                    </div>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <InputWithLabel
                        id="name"
                        label="Full Name"
                        placeholder="Enter contact's full name"
                        type="text"
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        value={contacts.name}
                        error={errors?.name}
                    />

                    <InputWithLabel
                        id="email"
                        label="Email Address"
                        placeholder="Enter contact's email address"
                        type="email"
                        onChange={handleInputChange}
                        onBlur={handleBlur}
                        value={contacts.email}
                        error={errors?.email}
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Notification Date & Time
                        </label>
                        <div className='relative'>
                            <Datetime
                                value={contacts.datetime ? new Date(contacts.datetime) : undefined}
                                onChange={handleDateChange}
                                className="custom-datetime-input"
                                inputProps={{
                                    placeholder: "Select when to notify this contact",
                                    className: "w-full border border-gray-300 rounded-xl py-3 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                }}
                            />
                            {errors?.datetime && (
                                <p className="text-red-500 text-sm mt-1">{errors?.datetime}</p>
                            )}
                        </div>
                    </div>

                    <div className='flex gap-4 mt-6 pt-4 border-t border-gray-200'>
                        <Button 
                            variant='outlined' 
                            className='flex-1' 
                            onClick={handleClose}
                        >
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            disabled={loading}
                            variant="contained"
                            className='flex-1 bg-gradient-to-r from-blue-500 to-indigo-600'
                        >
                            {loading ? <CircularProgress size={16} color="inherit" /> : <Send className="w-4 h-4 mr-2" />}
                            {loading ? 'Sending...' : 'Send Invitation'}
                        </Button>
                    </div>
                </form>
            </Dialog>

            {/* Context Menu */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{
                    sx: {
                        borderRadius: '12px',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                        minWidth: 200
                    }
                }}
            >
                <MenuItem onClick={handleMenuClose} sx={{ gap: 2 }}>
                    <Edit3 className="w-4 h-4" />
                    Edit Contact
                </MenuItem>
                <MenuItem onClick={handleMenuClose} sx={{ gap: 2 }}>
                    <Share2 className="w-4 h-4" />
                    Share Profile
                </MenuItem>
                <MenuItem onClick={handleMenuClose} sx={{ gap: 2 }}>
                    <Eye className="w-4 h-4" />
                    View Details
                </MenuItem>
                <MenuItem onClick={handleMenuClose} sx={{ gap: 2 }}>
                    <Settings className="w-4 h-4" />
                    Permissions
                </MenuItem>
                <MenuItem 
                    onClick={() => {
                        if (selectedContactMenu) {
                            const contact = trustedContacts.find(c => c.id === selectedContactMenu);
                            if (contact) {
                                handleDeleteContact(contact.id, contact.name);
                            }
                        }
                        handleMenuClose();
                    }} 
                    sx={{ gap: 2, color: '#dc2626' }}
                >
                    <Trash2 className="w-4 h-4" />
                    Delete Contact
                </MenuItem>
            </Menu>

            {/* Delete Confirmation Dialog */}
            <AlertDialog
                open={deleteOpen}
                handleClose={handleDeleteClose}
                handleConfirm={hanldeDeleteConfirm}
                confirmText="Delete Contact"
                cancelText="Cancel"
                title="Delete Trusted Contact"
                description={`Are you sure you want to delete ${selectedContactName || 'this trusted contact'}? This action cannot be undone and they will lose access to any shared information.`}
                isLoading={loading}
                icon={<Trash2 className="w-8 h-8 text-red-600" />}
            />
        </div>
    );
};

export default EnhancedTrustedContactsPage;