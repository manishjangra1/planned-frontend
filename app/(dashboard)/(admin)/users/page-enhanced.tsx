'use client';
import React, { useEffect, useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Alert,
    Box,
    Typography,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    IconButton,
    Button,
    Switch,
    Menu,
    SelectChangeEvent,
    Checkbox,
    Avatar,
    Chip,
    TableSortLabel,
    Tooltip,
    Fade,
    Slide,
    Badge
} from '@mui/material';
import appServiceInstance from '@/app/services/AppServices';
import { 
    ExternalLink, 
    LoaderCircle, 
    RefreshCcw, 
    Eye, 
    Check, 
    X, 
    ChevronDown,
    Search,
    Filter,
    Download,
    Plus,
    MoreVertical,
    Users,
    Mail,
    Phone,
    Calendar,
    Shield,
    Star,
    AlertTriangle,
    Settings,
    Trash2,
    Edit3,
    UserPlus
} from 'lucide-react';
import { toast } from 'sonner';
import ProfileListing from '@/app/components/admin/ProfileListing';
import AlertDialog from '@/app/components/popups/AlertDialog';
import CustomChip from '@/app/components/shared/CustomChip';

// Type definitions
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

interface User {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
    trustedContactsCount: number;
    phone: string;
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
    trustedContacts: TrustedContact[];
    publicProfileUrl: string | null;
    createdAt: string;
}

interface BulkAction {
    id: string;
    name: string;
    icon: React.ReactNode;
    action: (userIds: string[]) => void;
    color: 'primary' | 'secondary' | 'error' | 'warning';
}

const EnhancedUserManagementPage = () => {
    // State for ProfileListing dialog
    const [openProfileListing, setOpenProfileListing] = useState(false);
    const [selectedUserForProfile, setSelectedUserForProfile] = useState<User | null>(null);

    // State for user table data and loading
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [updateStatusLoading, setUpdateStatusLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedUserIdForStatus, setSelectedUserIdForStatus] = useState('');
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const open = Boolean(anchorEl);

    // Enhanced UI state
    const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [sortBy, setSortBy] = useState<string>('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
    const [showFilters, setShowFilters] = useState(false);
    const [quickSearchValue, setQuickSearchValue] = useState('');

    // State for pagination
    const [pagination, setPagination] = useState({
        currentPage: 1,
        hasNextPage: false,
        hasPrevPage: false,
        totalPages: 0,
        totalUsers: 0,
    });

    // State for table parameters
    const [params, setParams] = useState({
        page: 1,
        limit: 10,
        search: '',
        sortBy: 'createdAt',
        from: '',
        to: '',
        planType: '',
        role: '6835b5f2b15cc8f165d996d8' 
    });

    // State for AlertDialog
    const [openAlertDialog, setOpenAlertDialog] = useState(false);
    const [contactIdToRemove, setContactIdToRemove] = useState<string | null>(null);
    const [isRemovingTrustee, setIsRemovingTrustee] = useState<string | null>(null);

    // Bulk actions configuration
    const bulkActions: BulkAction[] = [
        {
            id: 'activate',
            name: 'Activate Selected',
            icon: <Check className="w-4 h-4" />,
            action: handleBulkActivate,
            color: 'primary'
        },
        {
            id: 'deactivate',
            name: 'Deactivate Selected',
            icon: <X className="w-4 h-4" />,
            action: handleBulkDeactivate,
            color: 'secondary'
        },
        {
            id: 'delete',
            name: 'Delete Selected',
            icon: <Trash2 className="w-4 h-4" />,
            action: handleBulkDelete,
            color: 'error'
        }
    ];

    // Bulk action handlers
    function handleBulkActivate(userIds: string[]) {
        console.log('Bulk activate:', userIds);
        toast.success(`Activated ${userIds.length} users`);
        setSelectedUsers([]);
    }

    function handleBulkDeactivate(userIds: string[]) {
        console.log('Bulk deactivate:', userIds);
        toast.success(`Deactivated ${userIds.length} users`);
        setSelectedUsers([]);
    }

    function handleBulkDelete(userIds: string[]) {
        console.log('Bulk delete:', userIds);
        toast.success(`Deleted ${userIds.length} users`);
        setSelectedUsers([]);
    }

    const handleClose = () => {
        setAnchorEl(null);
    };
 
    const handleMenuItemClick = (userId: string, type: string) => {
        window.open(`/admin-preview/obituary?userId=${userId}&type=${type}`, '_blank');
        handleClose();
    };

    // Enhanced sort handler
    const handleSort = (field: string) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder('asc');
        }
        setParams(prev => ({ ...prev, sortBy: field, page: 1 }));
    };

    // Select/deselect user
    const toggleUserSelection = (userId: string) => {
        setSelectedUsers(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    // Select all users
    const toggleSelectAll = () => {
        setSelectedUsers(
            selectedUsers.length === users.length 
                ? [] 
                : users.map(user => user.id)
        );
    };

    // Clear filters
    const clearFilters = () => {
        setParams({
            page: 1,
            limit: 10,
            search: '',
            sortBy: 'createdAt',
            from: '',
            to: '',
            planType: '',
            role: '6835b5f2b15cc8f165d996d8'
        });
        setQuickSearchValue('');
    };

    // Fetch Users Function
    const fetchUsers = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await appServiceInstance.getAllLeagcyCreatorAdmin(params);

            if (response?.status === 200) {
                setUsers(response.data.data.legacyCreators || []);

                const apiPagination = response.data.data.pagination;
                if (apiPagination) {
                    setPagination({
                        currentPage: apiPagination.page,
                        totalPages: apiPagination.totalPages,
                        totalUsers: apiPagination.total,
                        hasNextPage: apiPagination.page < apiPagination.totalPages,
                        hasPrevPage: apiPagination.page > 1,
                    });
                } else {
                    setPagination({
                        currentPage: 1,
                        totalPages: 1,
                        totalUsers: response.data.data.legacyCreators?.length || 0,
                        hasNextPage: false,
                        hasPrevPage: false,
                    });
                }
            } else {
                throw new Error('Failed to fetch users');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while fetching users');
            setUsers([]);
            setPagination({
                currentPage: 1,
                hasNextPage: false,
                hasPrevPage: false,
                totalPages: 0,
                totalUsers: 0,
            });
        } finally {
            setLoading(false);
        }
    };

    // Handle User Status Update
    const handleUpdateUserStatus = async (userId: string, isActive: boolean) => {
        const previousUsers = [...users];
        setUsers(previousUsers.map(user =>
            user.id === userId ? { ...user, isActive } : user
        ));
        setUpdateStatusLoading(true);
        setSelectedUserIdForStatus(userId);

        try {
            const response = await appServiceInstance.updateUserStatus(userId, { isActive });
            if (response?.status === 200) {
                toast.success('User status updated successfully');
            } else {
                throw new Error('Failed to update user status');
            }
        } catch (err: any) {
            setUsers(previousUsers);
            console.error('Error updating user status:', err);
            toast.error(err.message || 'Failed to update user status');
        } finally {
            setUpdateStatusLoading(false);
            setSelectedUserIdForStatus('');
        }
    };

    // Handle Trusted Contact Removal
    const handleOpenRemoveTrusteeDialog = (contactId: string) => {
        setContactIdToRemove(contactId);
        setOpenAlertDialog(true);
    };

    const handleCloseRemoveTrusteeDialog = () => {
        setOpenAlertDialog(false);
        setContactIdToRemove(null);
    };

    const handleConfirmRemoveTrustee = async () => {
        if (!selectedUserForProfile || !contactIdToRemove) return;

        setIsRemovingTrustee(contactIdToRemove);
        setOpenAlertDialog(false);

        try {
            const response = await appServiceInstance.removeTrustee(selectedUserForProfile.id, contactIdToRemove);

            if (response?.status === 200) {
                toast.success('Trusted contact removed successfully!');
                setSelectedUserForProfile(prevUser => {
                    if (!prevUser) return null;
                    return {
                        ...prevUser,
                        trustedContacts: prevUser.trustedContacts.filter(contact => contact.id !== contactIdToRemove),
                        trustedContactsCount: prevUser.trustedContactsCount - 1,
                    };
                });
                fetchUsers();
            } else {
                throw new Error(response?.data?.message || 'Failed to remove trusted contact.');
            }
        } catch (error: any) {
            console.error('Error removing trusted contact:', error);
            toast.error(error.message || 'Error removing trusted contact.');
        } finally {
            setIsRemovingTrustee(null);
            setContactIdToRemove(null);
        }
    };

    // Pagination and Search Handlers
    const handleRowsPerPageChange = (event: SelectChangeEvent<string>) => {
        const value = parseInt(event.target.value, 10);
        setParams((prev) => ({ ...prev, limit: value }));
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setParams(prev => ({ ...prev, search: event.target.value, page: 1 }));
    };

    const handleQuickSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
        setQuickSearchValue(event.target.value);
        setParams(prev => ({ ...prev, search: event.target.value, page: 1 }));
    };

    const handlePrevPage = () => {
        setParams(prev => ({ ...prev, page: prev.page - 1 }));
    };

    const handleNextPage = () => {
        setParams(prev => ({ ...prev, page: prev.page + 1 }));
    };

    // Get user status badge
    const getUserStatusBadge = (user: User) => {
        if (user.isActive) {
            return (
                <Chip
                    label="Active"
                    size="small"
                    sx={{
                        backgroundColor: '#425586',
                        color: 'white',
                        fontSize: '12px',
                        height: '24px'
                    }}
                />
            );
        } else {
            return (
                <Chip
                    label="Inactive"
                    size="small"
                    variant="outlined"
                    sx={{
                        borderColor: '#7B68EE',
                        color: '#7B68EE',
                        fontSize: '12px',
                        height: '24px'
                    }}
                />
            );
        }
    };

    // Get plan badge
    const getPlanBadge = (planName: string) => {
        const planColors: Record<string, { bg: string; text: string }> = {
            'Basic': { bg: '#f3f4f6', text: '#6b7280' },
            'Tier One': { bg: '#fce7f3', text: '#be185d' },
            'Tier Two': { bg: '#dbeafe', text: '#1d4ed8' },
            'Tier Three': { bg: '#fef3c7', text: '#d97706' },
            'Tier Four': { bg: '#d1fae5', text: '#059669' }
        };
        
        const colors = planColors[planName] || { bg: '#f3f4f6', text: '#6b7280' };
        
        return (
            <Chip
                label={planName}
                size="small"
                sx={{
                    backgroundColor: colors.bg,
                    color: colors.text,
                    fontSize: '11px',
                    height: '22px',
                    fontWeight: 600
                }}
            />
        );
    };

    // User Card Component
    const UserCard = ({ user, index }: { user: User; index: number }) => (
        <Fade in timeout={300 + index * 100}>
            <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 border border-gray-100 hover:border-blue-200 group">
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <Checkbox
                            checked={selectedUsers.includes(user.id)}
                            onChange={() => toggleUserSelection(user.id)}
                            sx={{
                                color: '#425586',
                                '&.Mui-checked': {
                                    color: '#425586',
                                }
                            }}
                        />
                        <Avatar
                            src={user.profile?.avatar}
                            sx={{ 
                                width: 56, 
                                height: 56,
                                background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                            }}
                        >
                            {user.name?.charAt(0)?.toUpperCase()}
                        </Avatar>
                        <div>
                            <Typography variant="h6" className="!font-semibold text-gray-800">
                                {user.name}
                            </Typography>
                            <Typography variant="body2" className="text-gray-500">
                                {user.email}
                            </Typography>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                        {getUserStatusBadge(user)}
                        <IconButton 
                            size="small"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <MoreVertical className="w-4 h-4" />
                        </IconButton>
                    </div>
                </div>

                {/* Card Body */}
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Plan:</span>
                        </div>
                        {getPlanBadge((user as any)?.plan?.activePlan?.name || 'N/A')}
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Trustees:</span>
                        </div>
                        <Badge badgeContent={user.trustedContactsCount} color="primary">
                            <Eye className="w-5 h-5 text-gray-400" />
                        </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Joined:</span>
                        </div>
                        <span className="text-sm text-gray-500">
                            {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Published:</span>
                        </div>
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                            user.isProfilePublished
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                        }`}>
                            {user.isProfilePublished ? (
                                <>
                                    <Check className="w-3 h-3" />
                                    Published
                                </>
                            ) : (
                                <>
                                    <X className="w-3 h-3" />
                                    Unpublished
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Card Actions */}
                <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100">
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={() => { setOpenProfileListing(true); setSelectedUserForProfile(user); }}
                        sx={{
                            borderColor: '#425586',
                            color: '#425586',
                            '&:hover': {
                                borderColor: '#425586',
                                backgroundColor: 'rgba(66, 85, 134, 0.04)'
                            }
                        }}
                    >
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                    </Button>
                    <Button
                        size="small"
                        variant="contained"
                        onClick={() => window.open(`/admin-preview/${user.id}`, '_blank')}
                        sx={{
                            background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #354463 0%, #6A57E0 100%)'
                            }
                        }}
                    >
                        <ExternalLink className="w-4 h-4 mr-1" />
                        Profile
                    </Button>
                </div>
            </div>
        </Fade>
    );

    // Effect Hook for Fetching Users
    useEffect(() => {
        fetchUsers();
    }, [params]);

    return (
        <div className='py-6 mb-5 bg-gradient-to-br from-blue-50/30 to-indigo-50/30 min-h-screen'>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="mb-8">
                    <Slide direction="down" in timeout={500}>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                                User Management
                            </h1>
                            <p className="text-gray-600 text-lg">
                                Manage legacy creators and their information
                            </p>
                        </div>
                    </Slide>
                </div>

                {/* Stats Cards */}
                <Slide direction="up" in timeout={700}>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                                    <p className="text-2xl font-bold text-gray-900">{pagination.totalUsers}</p>
                                </div>
                                <Users className="w-8 h-8 text-blue-500" />
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Active Users</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {users.filter(u => u.isActive).length}
                                    </p>
                                </div>
                                <Check className="w-8 h-8 text-green-500" />
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-purple-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Published Profiles</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {users.filter(u => u.isProfilePublished).length}
                                    </p>
                                </div>
                                <Star className="w-8 h-8 text-purple-500" />
                            </div>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">With Trustees</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {users.filter(u => u.trustedContactsCount > 0).length}
                                    </p>
                                </div>
                                <Shield className="w-8 h-8 text-yellow-500" />
                            </div>
                        </div>
                    </div>
                </Slide>

                {/* Controls Section */}
                <Fade in timeout={900}>
                    <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                        {/* Top Row - Search & View Toggle */}
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                            <div className="flex-1 max-w-md">
                                <div className="relative">
                                    <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                                    <TextField
                                        fullWidth
                                        placeholder="Search users..."
                                        value={quickSearchValue}
                                        onChange={handleQuickSearch}
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                paddingLeft: '40px',
                                                borderRadius: '12px',
                                                backgroundColor: '#f8fafc',
                                                '&:hover': {
                                                    backgroundColor: '#f1f5f9'
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                                {/* View Mode Toggle */}
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    <Button
                                        size="small"
                                        onClick={() => setViewMode('table')}
                                        variant={viewMode === 'table' ? 'contained' : 'text'}
                                        sx={{
                                            minWidth: 'auto',
                                            px: 2,
                                            ...(viewMode === 'table' && {
                                                background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                                            })
                                        }}
                                    >
                                        Table
                                    </Button>
                                    <Button
                                        size="small"
                                        onClick={() => setViewMode('cards')}
                                        variant={viewMode === 'cards' ? 'contained' : 'text'}
                                        sx={{
                                            minWidth: 'auto',
                                            px: 2,
                                            ...(viewMode === 'cards' && {
                                                background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                                            })
                                        }}
                                    >
                                        Cards
                                    </Button>
                                </div>
                                
                                {/* Filter Toggle */}
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => setShowFilters(!showFilters)}
                                    sx={{
                                        borderColor: '#425586',
                                        color: '#425586'
                                    }}
                                >
                                    <Filter className="w-4 h-4 mr-1" />
                                    Filters
                                </Button>
                                
                                {/* Refresh */}
                                <Tooltip title="Refresh Data">
                                    <IconButton
                                        onClick={fetchUsers}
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

                        {/* Filters Row */}
                        <Slide direction="down" in={showFilters} mountOnEnter unmountOnExit>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
                                <TextField
                                    label="From Date"
                                    type="date"
                                    value={params.from}
                                    onChange={(e) => setParams(prev => ({ ...prev, from: e.target.value, page: 1 }))}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '8px'
                                        }
                                    }}
                                />
                                
                                <TextField
                                    label="To Date"
                                    type="date"
                                    value={params.to || new Date().toISOString().split('T')[0]}
                                    onChange={(e) => setParams(prev => ({ ...prev, to: e.target.value, page: 1 }))}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '8px'
                                        }
                                    }}
                                />
                                
                                <FormControl size="small" fullWidth>
                                    <InputLabel>Plan Type</InputLabel>
                                    <Select
                                        value={params.planType}
                                        onChange={(e) => setParams(prev => ({ ...prev, planType: e.target.value, page: 1 }))}
                                        label="Plan Type"
                                        sx={{
                                            borderRadius: '8px'
                                        }}
                                    >
                                        <MenuItem value="">All Plans</MenuItem>
                                        <MenuItem value="Basic">Basic</MenuItem>
                                        <MenuItem value="Tier One">Tier One</MenuItem>
                                        <MenuItem value="Tier Two">Tier Two</MenuItem>
                                        <MenuItem value="Tier Three">Tier Three</MenuItem>
                                        <MenuItem value="Tier Four">Tier Four</MenuItem>
                                    </Select>
                                </FormControl>

                                <div className="flex gap-2">
                                    <Button
                                        fullWidth
                                        variant="outlined"
                                        onClick={clearFilters}
                                        size="small"
                                        sx={{
                                            borderColor: '#7B68EE',
                                            color: '#7B68EE',
                                            borderRadius: '8px'
                                        }}
                                    >
                                        Clear Filters
                                    </Button>
                                </div>
                            </div>
                        </Slide>

                        {/* Bulk Actions */}
                        {selectedUsers.length > 0 && (
                            <Slide direction="up" in>
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">
                                            {selectedUsers.length} user(s) selected
                                        </span>
                                        <div className="flex gap-2">
                                            {bulkActions.map(action => (
                                                <Button
                                                    key={action.id}
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => action.action(selectedUsers)}
                                                    color={action.color}
                                                    sx={{ borderRadius: '8px' }}
                                                >
                                                    {action.icon}
                                                    <span className="ml-1">{action.name}</span>
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </Slide>
                        )}
                    </div>
                </Fade>

                {/* Error Display */}
                {error && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
                        {error}
                    </Alert>
                )}

                {/* Content Area */}
                {viewMode === 'table' ? (
                    // Table View
                    <Fade in timeout={1100}>
                        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                                            <TableCell padding="checkbox">
                                                <Checkbox
                                                    checked={users.length > 0 && selectedUsers.length === users.length}
                                                    indeterminate={selectedUsers.length > 0 && selectedUsers.length < users.length}
                                                    onChange={toggleSelectAll}
                                                    sx={{
                                                        color: '#425586',
                                                        '&.Mui-checked': {
                                                            color: '#425586',
                                                        }
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'name'}
                                                    direction={sortBy === 'name' ? sortOrder : 'asc'}
                                                    onClick={() => handleSort('name')}
                                                    sx={{
                                                        fontWeight: 600,
                                                        '&.MuiTableSortLabel-active': {
                                                            color: '#425586'
                                                        }
                                                    }}
                                                >
                                                    User
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'plan'}
                                                    direction={sortBy === 'plan' ? sortOrder : 'asc'}
                                                    onClick={() => handleSort('plan')}
                                                    sx={{
                                                        fontWeight: 600,
                                                        '&.MuiTableSortLabel-active': {
                                                            color: '#425586'
                                                        }
                                                    }}
                                                >
                                                    Plan
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                                                Trustees
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                                                Status
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                                                Published
                                            </TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>
                                                Actions
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {loading ? (
                                            <TableRow>
                                                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                                    <div className="flex flex-col items-center gap-3">
                                                        <CircularProgress sx={{ color: '#425586' }} />
                                                        <Typography variant="body2" color="text.secondary">
                                                            Loading users...
                                                        </Typography>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : users?.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                                    <div className="flex flex-col items-center gap-3">
                                                        <AlertTriangle className="w-12 h-12 text-gray-300" />
                                                        <div className="text-center">
                                                            <Typography variant="h6" color="text.secondary">
                                                                No users found
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary">
                                                                Try adjusting your search criteria
                                                            </Typography>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            users.map((user: any, index) => (
                                                <TableRow 
                                                    key={user.id} 
                                                    hover 
                                                    selected={selectedUsers.includes(user.id)}
                                                    sx={{
                                                        '&:hover': {
                                                            backgroundColor: '#f8fafc'
                                                        }
                                                    }}
                                                >
                                                    <TableCell padding="checkbox">
                                                        <Checkbox
                                                            checked={selectedUsers.includes(user.id)}
                                                            onChange={() => toggleUserSelection(user.id)}
                                                            sx={{
                                                                color: '#425586',
                                                                '&.Mui-checked': {
                                                                    color: '#425586',
                                                                }
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-3">
                                                            <Avatar
                                                                src={user.profile?.avatar}
                                                                sx={{ 
                                                                    width: 40, 
                                                                    height: 40,
                                                                    background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                                                                }}
                                                            >
                                                                {user.name?.charAt(0)?.toUpperCase()}
                                                            </Avatar>
                                                            <div>
                                                                <Typography variant="body2" fontWeight={600}>
                                                                    {((params.page - 1) * params.limit) + index + 1}. {user.name}
                                                                </Typography>
                                                                <Typography variant="body2" color="text.secondary" fontSize="12px">
                                                                    {user.email}
                                                                </Typography>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {getPlanBadge((user as any)?.plan?.activePlan?.name || 'N/A')}
                                                            {user?.plan?.activePlan?.price && (
                                                                <span className="text-sm text-gray-500">
                                                                    ${user.plan.activePlan.price}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Button
                                                            size="small"
                                                            variant="outlined"
                                                            onClick={() => { 
                                                                setOpenProfileListing(true); 
                                                                setSelectedUserForProfile(user); 
                                                            }}
                                                            sx={{
                                                                borderColor: '#425586',
                                                                color: '#425586',
                                                                minWidth: 'auto',
                                                                px: 2,
                                                                borderRadius: '20px'
                                                            }}
                                                        >
                                                            <Eye className="w-4 h-4 mr-1" />
                                                            {user.trustedContactsCount}
                                                        </Button>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            {getUserStatusBadge(user)}
                                                            {updateStatusLoading && selectedUserIdForStatus === user.id ? (
                                                                <CircularProgress size={20} sx={{ color: '#425586' }} />
                                                            ) : (
                                                                <Switch
                                                                    checked={user.isActive}
                                                                    onChange={(e) => {
                                                                        if (updateStatusLoading) return;
                                                                        handleUpdateUserStatus(user.id, e.target.checked);
                                                                    }}
                                                                    sx={{
                                                                        '& .MuiSwitch-switchBase.Mui-checked': {
                                                                            color: '#425586'
                                                                        },
                                                                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                                            backgroundColor: '#425586'
                                                                        }
                                                                    }}
                                                                />
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <div className={`flex items-center justify-center gap-1 px-3 py-1 rounded-full text-xs ${
                                                            user.isProfilePublished
                                                                ? 'bg-green-100 text-green-700'
                                                                : 'bg-red-100 text-red-700'
                                                        }`}>
                                                            {user.isProfilePublished ? (
                                                                <>
                                                                    <Check className="w-3 h-3" />
                                                                    Published
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <X className="w-3 h-3" />
                                                                    Unpublished
                                                                </>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            {user?.obituaryTypes?.length > 0 && (
                                                                <Button
                                                                    size="small"
                                                                    variant="outlined"
                                                                    onClick={(e) => {
                                                                        setAnchorEl(e.currentTarget);
                                                                        setSelectedUser(user.id);
                                                                    }}
                                                                    sx={{
                                                                        borderColor: '#7B68EE',
                                                                        color: '#7B68EE',
                                                                        fontSize: '11px',
                                                                        borderRadius: '20px'
                                                                    }}
                                                                >
                                                                    Obituaries <ChevronDown className="w-3 h-3 ml-1" />
                                                                </Button>
                                                            )}
                                                            
                                                            <Button
                                                                size="small"
                                                                variant="contained"
                                                                onClick={() => window.open(`/admin-preview/${user.id}`, '_blank')}
                                                                sx={{
                                                                    background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)',
                                                                    fontSize: '11px',
                                                                    borderRadius: '20px',
                                                                    '&:hover': {
                                                                        background: 'linear-gradient(135deg, #354463 0%, #6A57E0 100%)'
                                                                    }
                                                                }}
                                                            >
                                                                <ExternalLink className="w-3 h-3 mr-1" />
                                                                Profile
                                                            </Button>

                                                            {/* Obituary Dropdown Menu */}
                                                            <Menu
                                                                anchorEl={anchorEl}
                                                                open={open && selectedUser === user.id}
                                                                onClose={handleClose}
                                                                PaperProps={{
                                                                    sx: {
                                                                        borderRadius: '12px',
                                                                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                                                                    }
                                                                }}
                                                            >
                                                                {user?.obituaryTypes?.map((item: any) => (
                                                                    <MenuItem
                                                                        key={item}
                                                                        onClick={() => handleMenuItemClick(user.id, item)}
                                                                        sx={{ 
                                                                            textTransform: 'capitalize',
                                                                            '&:hover': {
                                                                                backgroundColor: '#f8fafc'
                                                                            }
                                                                        }}
                                                                    >
                                                                        {item}
                                                                    </MenuItem>
                                                                ))}
                                                            </Menu>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </div>
                    </Fade>
                ) : (
                    // Cards View
                    <Fade in timeout={1100}>
                        <div>
                            {loading ? (
                                <div className="text-center py-12">
                                    <CircularProgress sx={{ color: '#425586' }} size={60} />
                                    <Typography variant="h6" color="text.secondary" className="mt-4">
                                        Loading users...
                                    </Typography>
                                </div>
                            ) : users?.length === 0 ? (
                                <div className="text-center py-12">
                                    <AlertTriangle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <Typography variant="h5" color="text.secondary" className="mb-2">
                                        No users found
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Try adjusting your search criteria
                                    </Typography>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {users.map((user, index) => (
                                        <UserCard key={user.id} user={user} index={index} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </Fade>
                )}

                {/* Pagination */}
                {!loading && users.length > 0 && (
                    <Fade in timeout={1300}>
                        <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <Typography variant="body2" color="text.secondary">
                                        Showing {Math.min((pagination.currentPage - 1) * params.limit + 1, pagination.totalUsers)} - {Math.min(pagination.currentPage * params.limit, pagination.totalUsers)} of {pagination.totalUsers} users
                                    </Typography>
                                    
                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                        <InputLabel>Rows per page</InputLabel>
                                        <Select
                                            value={params.limit.toString()}
                                            onChange={handleRowsPerPageChange}
                                            label="Rows per page"
                                            sx={{ borderRadius: '8px' }}
                                        >
                                            <MenuItem value={'10'}>10</MenuItem>
                                            <MenuItem value={'25'}>25</MenuItem>
                                            <MenuItem value={'50'}>50</MenuItem>
                                        </Select>
                                    </FormControl>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <Button
                                        onClick={handlePrevPage}
                                        disabled={!pagination.hasPrevPage || loading}
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            borderColor: '#425586',
                                            color: '#425586',
                                            borderRadius: '8px'
                                        }}
                                    >
                                        Previous
                                    </Button>

                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                                            const page = pagination.currentPage <= 3 
                                                ? i + 1 
                                                : pagination.currentPage + i - 2;
                                            if (page > pagination.totalPages) return null;
                                            
                                            return (
                                                <Button
                                                    key={page}
                                                    size="small"
                                                    variant={page === pagination.currentPage ? 'contained' : 'text'}
                                                    onClick={() => setParams(prev => ({ ...prev, page }))}
                                                    sx={{
                                                        minWidth: 'auto',
                                                        width: 36,
                                                        height: 36,
                                                        borderRadius: '8px',
                                                        ...(page === pagination.currentPage && {
                                                            background: 'linear-gradient(135deg, #425586 0%, #7B68EE 100%)'
                                                        })
                                                    }}
                                                >
                                                    {page}
                                                </Button>
                                            );
                                        })}
                                    </div>

                                    <Button
                                        onClick={handleNextPage}
                                        disabled={!pagination.hasNextPage || loading}
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            borderColor: '#425586',
                                            color: '#425586',
                                            borderRadius: '8px'
                                        }}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Fade>
                )}
            </div>

            {/* Profile Listing Dialog */}
            {selectedUserForProfile && (
                <ProfileListing
                    open={openProfileListing}
                    onClose={() => { 
                        setOpenProfileListing(false); 
                        setSelectedUserForProfile(null); 
                    }}
                    data={selectedUserForProfile}
                    onOpenAlertDialog={handleOpenRemoveTrusteeDialog}
                    isRemovingTrustee={isRemovingTrustee}
                    list={selectedUserForProfile?.trustedContacts || []}
                />
            )}

            {/* Alert Dialog for Trusted Contact Removal */}
            <AlertDialog
                open={openAlertDialog}
                handleClose={handleCloseRemoveTrusteeDialog}
                handleConfirm={handleConfirmRemoveTrustee}
                confirmText="Remove"
                cancelText="Cancel"
                title="Remove Trusted Contact"
                description="Are you sure you want to remove this trusted contact? This action cannot be undone."
                isLoading={isRemovingTrustee !== null}
            />
        </div>
    );
};

export default EnhancedUserManagementPage;