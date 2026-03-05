'use client';
import React, { useEffect, useState, useCallback } from 'react';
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
    InputAdornment
} from '@mui/material';
import appServiceInstance from '@/app/services/AppServices';
import { ExternalLink, LoaderCircle, RefreshCcw, Eye, Check, X, ChevronDown, Users, UserCheck, Calendar, Mail, Phone, CreditCard, AlertCircle, CheckCircle, Package, TrendingUp, Filter, Search, Shield, Hash, Download } from 'lucide-react';
import { toast } from 'sonner';
import ProfileListing from '@/app/components/admin/ProfileListing';
import AlertDialog from '@/app/components/popups/AlertDialog'; // Assuming this path is correct for AlertDialog
import CustomChip from '@/app/components/shared/CustomChip';

// Type definitions (can be moved to a shared types file)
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

interface SubscriptionSummary {
    downloadCount: number;
    effectiveLimit: number;
    downloadsRemaining: number | null;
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
    subscriptionSummary?: SubscriptionSummary | null;
}

const UserManagementPage = () => {
    // State for ProfileListing dialog
    const [openProfileListing, setOpenProfileListing] = useState(false);
    const [selectedUserForProfile, setSelectedUserForProfile] = useState<User | null>(null);
    const [profileDetail, setProfileDetail] = useState<{
        profile?: any;
        subscription?: {
            downloadCount: number;
            packageDownloadLimit: number;
            downloadLimitOverride: number | null;
            downloadsRemaining: number | null;
            packageName: string;
        } | null;
    } | null>(null);
    const [profileDetailLoading, setProfileDetailLoading] = useState(false);

    // State for user table data and loading
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [updateStatusLoading, setUpdateStatusLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedUserIdForStatus, setSelectedUserIdForStatus] = useState(''); // To track which user's status is being updated
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const open = Boolean(anchorEl);

    // State for pagination
    const [pagination, setPagination] = useState({
        currentPage: 1,
        hasNextPage: false,
        hasPrevPage: false,
        totalPages: 0,
        totalUsers: 0,
    });

    // State for table parameters (search, limit, sortBy, role)
    const [params, setParams] = useState({
        page: 1,
        limit: 10,
        search: '',
        sortBy: 'createdAt',
        from: '',
        to: '',
        planType: '',
        role: 'legacy_creator'
    });

    // State for AlertDialog for trusted contact removal
    const [openAlertDialog, setOpenAlertDialog] = useState(false);
    const [contactIdToRemove, setContactIdToRemove] = useState<string | null>(null);
    const [isRemovingTrustee, setIsRemovingTrustee] = useState<string | null>(null);

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleMenuItemClick = (userId: string, type: string) => {
        window.open(`/admin-preview/obituary?userId=${userId}&type=${type}`, '_blank');
        handleClose();
    };

    const fetchProfileDetail = useCallback(async (userId: string) => {
        setProfileDetailLoading(true);
        setProfileDetail(null);
        try {
            const response = await appServiceInstance.getLegacyProfileAdmin(userId);
            if (response?.status === 200 && response.data?.data) {
                setProfileDetail({
                    profile: response.data.data.profile,
                    subscription: response.data.data.subscription ?? null,
                });
            }
        } catch {
            setProfileDetail(null);
        } finally {
            setProfileDetailLoading(false);
        }
    }, []);

    // --- Fetch Users Function ---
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

    // --- Handle User Status Update ---
    const handleUpdateUserStatus = async (userId: string, isActive: boolean) => {
        // Optimistically update the UI
        const previousUsers = [...users];
        setUsers(previousUsers.map(user =>
            user.id === userId ? { ...user, isActive } : user
        ));
        setUpdateStatusLoading(true);
        setSelectedUserIdForStatus(userId); // Set the ID of the user being updated

        try {
            const response = await appServiceInstance.updateUserStatus(userId, { isActive });
            if (response?.status === 200) {
                toast.success('User status updated successfully');
            } else {
                throw new Error('Failed to update user status');
            }
        } catch (err: any) {
            // Revert optimistic update on failure
            setUsers(previousUsers);
            console.error('Error updating user status:', err);
            toast.error(err.message || 'Failed to update user status');
        } finally {
            setUpdateStatusLoading(false);
            setSelectedUserIdForStatus(''); // Clear the ID after update attempt
        }
    };

    // --- Handle Trusted Contact Removal ---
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
        setOpenAlertDialog(false); // Close the alert dialog immediately

        try {
            const response = await appServiceInstance.removeTrustee(selectedUserForProfile.id, contactIdToRemove);

            if (response?.status === 200) {
                toast.success('Trusted contact removed successfully!');
                // Update the selected user's trusted contacts list directly
                setSelectedUserForProfile(prevUser => {
                    if (!prevUser) return null;
                    return {
                        ...prevUser,
                        trustedContacts: prevUser.trustedContacts.filter(contact => contact.id !== contactIdToRemove),
                        trustedContactsCount: prevUser.trustedContactsCount - 1, // Decrement count
                    };
                });
                // Also refetch the main user list to update the trustedContactsCount in the table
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

    // --- Pagination and Search Handlers ---
    const handleRowsPerPageChange = (event: SelectChangeEvent<string>) => {
        const value = parseInt(event.target.value, 10); // safely convert to number
        setParams((prev) => ({ ...prev, limit: value }));
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setParams(prev => ({ ...prev, search: event.target.value, page: 1 })); // Reset to first page on search
    };

    const handlePrevPage = () => {
        setParams(prev => ({ ...prev, page: prev.page - 1 }));
    };

    const handleNextPage = () => {
        setParams(prev => ({ ...prev, page: prev.page + 1 }));
    };

    // --- Effect Hook for Fetching Users ---
    useEffect(() => {
        fetchUsers();
    }, [params]); // Depend on `params` to re-fetch when page, limit, or search changes

    return (
        <div className='md:py-2 pb-2 mb-5'>
            <Box className="grid">
                {/* Enhanced Header */}
                <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-200">
                    <div className="flex gap-3 flex-wrap justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 mb-1">
                                Legacy Creator Management
                            </h1>
                            <p className="text-sm text-gray-600">
                                Manage all legacy creators, their plans and trusted contacts
                            </p>
                        </div>
                        <button
                            onClick={fetchUsers}
                            className="px-4 py-2 bg-gradient-to-r from-[#5B4C9C] to-[#7B6BA8] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition duration-300"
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
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Users</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{pagination.totalUsers}</p>
                                <p className="text-xs text-gray-400 mt-1">All creators</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#5B4C9C]/10">
                                <Users className="w-6 h-6 text-[#5B4C9C]" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Active</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    {users.filter(u => u.isActive).length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Active users</p>
                            </div>
                            <div className="p-3 rounded-xl bg-green-50">
                                <UserCheck className="w-6 h-6 text-green-500" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Published</p>
                                <p className="text-3xl font-bold text-[#5B4C9C] mt-2">
                                    {users.filter(u => u.isProfilePublished).length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Public profiles</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#5B4C9C]/10">
                                <Eye className="w-6 h-6 text-[#5B4C9C]" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">With Trustees</p>
                                <p className="text-3xl font-bold text-amber-600 mt-2">
                                    {users.filter(u => u.trustedContactsCount > 0).length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Have contacts</p>
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50">
                                <Shield className="w-6 h-6 text-amber-500" />
                            </div>
                        </div>
                    </div>
                </div>
                {/* Enhanced Filters */}
                <Paper className="!p-4 mb-6 !shadow-sm !rounded-xl !border !border-gray-200">
                    <Typography variant="subtitle2" className="mb-3 !font-semibold !text-gray-700 flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Filter Users
                    </Typography>
                    {/* Filters */}
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                        <TextField
                            placeholder="Search users..."
                            value={params.search}
                            onChange={handleSearchChange}
                            size="small"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search className="w-4 h-4 text-gray-400" />
                                    </InputAdornment>
                                ),
                                className: "rounded-lg"
                            }}
                            sx={{
                                minWidth: 250,
                                '& .MuiOutlinedInput-root': {
                                    '&:hover fieldset': {
                                        borderColor: '#5B4C9C',
                                    },
                                }
                            }}
                        />

                        {/* Date From Filter */}
                        <TextField
                            label="From Date"
                            type="date"
                            value={params.from}
                            onChange={(e) => setParams(prev => ({ ...prev, from: e.target.value, page: 1 }))}
                            size="small"
                            InputLabelProps={{ shrink: true }}
                            sx={{ minWidth: 150 }}
                        />

                        {/* Date To Filter */}
                        <TextField
                            label="To Date"
                            type="date"
                            value={params.to || new Date().toISOString().split('T')[0]}
                            onChange={(e) => setParams(prev => ({ ...prev, to: e.target.value, page: 1 }))}
                            size="small"
                            InputLabelProps={{ shrink: true }}
                            sx={{ minWidth: 150 }}
                        />

                        {/* Plan Type Filter */}
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>Plan Type</InputLabel>
                            <Select
                                value={params.planType}
                                onChange={(e) => setParams(prev => ({ ...prev, planType: e.target.value, page: 1 }))}
                                label="Plan Type"
                            >
                                <MenuItem value="">All Plans</MenuItem>
                                <MenuItem value="No Plan">No Plan</MenuItem>
                                <MenuItem value="Basic">Basic</MenuItem>
                                <MenuItem value="Tier One">Tier One</MenuItem>
                                <MenuItem value="Tier Two">Tier Two</MenuItem>
                                <MenuItem value="Tier Three">Tier Three</MenuItem>
                                <MenuItem value="Tier Four">Tier Four</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl size="small" sx={{ minWidth: 120 }}>
                            <InputLabel>Rows per page</InputLabel>
                            <Select
                                value={params.limit.toString()}
                                onChange={handleRowsPerPageChange}
                                label="Rows per page"
                            >
                                <MenuItem value={'10'}>10</MenuItem>
                                <MenuItem value={'25'}>25</MenuItem>
                                <MenuItem value={'50'}>50</MenuItem>
                            </Select>
                        </FormControl>

                        {/* Clear Filters Button */}
                        {(params.search || params.from || params.to || params.planType) && (
                            <button
                                onClick={() => setParams(prev => ({
                                    ...prev,
                                    from: '',
                                    to: '',
                                    planType: '',
                                    search: '',
                                    page: 1
                                }))}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition duration-300 flex items-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                Clear
                            </button>
                        )}
                    </Box>
                </Paper>

                {/* Error Display */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {/* Enhanced Table */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                    <Table>
                        <TableHead>
                            <TableRow className="bg-gray-50 border-b border-gray-200">
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">#</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">User Information</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Plan</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Profile</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Status</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Downloads</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : users?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        No users found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((user: any, index) => (
                                    <TableRow
                                        key={user.id}
                                        className="hover:bg-purple-50/30 transition duration-300 border-b border-gray-100 group"
                                    >
                                        <TableCell className="!py-4">
                                            <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-semibold">
                                                {((params.page - 1) * params.limit) + index + 1}
                                            </span>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#5B4C9C] to-[#7B6BA8] flex items-center justify-center text-white font-medium text-sm">
                                                    {user.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'LC'}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-800 text-sm">{user.name}</div>
                                                    <div className="text-xs text-gray-500">{user.email}</div>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <button
                                                            onClick={() => { setSelectedUserForProfile(user); setOpenProfileListing(true); fetchProfileDetail(user.id); }}
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#5B4C9C]/10 text-[#5B4C9C] rounded-md text-xs font-semibold hover:bg-[#5B4C9C] hover:text-white transition duration-200"
                                                        >
                                                            <Shield className="w-3 h-3" />
                                                            <span>{user.trustedContactsCount} Trustees</span>
                                                            <Eye className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${user?.plan?.activePlan?.name === 'Tier Four' ? 'bg-purple-100 text-purple-700' :
                                                    user?.plan?.activePlan?.name === 'Tier Three' ? 'bg-amber-100 text-amber-700' :
                                                        user?.plan?.activePlan?.name === 'Tier Two' ? 'bg-purple-100 text-purple-700' :
                                                            user?.plan?.activePlan?.name === 'Tier One' ? 'bg-pink-100 text-pink-700' :
                                                                user?.plan?.activePlan?.name === 'Basic' ? 'bg-gray-100 text-gray-700' :
                                                                    'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    <Package className="w-3 h-3" />
                                                    {user?.plan?.activePlan?.name || 'No Plan'}
                                                </span>
                                                {user?.plan?.activePlan?.price && (
                                                    <span className="text-xs font-bold text-green-600">
                                                        ${user?.plan?.activePlan?.price}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex justify-center">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${user.isProfilePublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    {user.isProfilePublished ? (
                                                        <>
                                                            <CheckCircle className="w-3.5 h-3.5" />
                                                            Published
                                                        </>
                                                    ) : (
                                                        <>
                                                            <X className="w-3.5 h-3.5" />
                                                            Unpublished
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex justify-center items-center gap-2">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${user.isActive ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                    {user.isActive ? (
                                                        <>
                                                            <CheckCircle className="w-3.5 h-3.5" />
                                                            Active
                                                        </>
                                                    ) : (
                                                        <>
                                                            <AlertCircle className="w-3.5 h-3.5" />
                                                            Inactive
                                                        </>
                                                    )}
                                                </div>
                                                <div className="flex items-center">
                                                    {updateStatusLoading && selectedUserIdForStatus === user.id ? (
                                                        <span className="inline-flex items-center w-10 h-9">
                                                            <LoaderCircle className="animate-spin text-[#5B4C9C]" size={20} />
                                                        </span>
                                                    ) : (
                                                        <Switch
                                                            checked={user.isActive}
                                                            onChange={(e) => {
                                                                if (updateStatusLoading) return;
                                                                handleUpdateUserStatus(user.id, e.target.checked);
                                                            }}
                                                            inputProps={{ 'aria-label': 'controlled' }}
                                                            sx={{
                                                                '& .MuiSwitch-switchBase.Mui-checked': {
                                                                    color: '#5B4C9C',
                                                                },
                                                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                                    backgroundColor: '#7B6BA8',
                                                                },
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4 !text-center">
                                            {user?.subscriptionSummary != null ? (
                                                <div className="flex flex-col items-center gap-1">
                                                    <span className="text-xs font-medium text-gray-700">
                                                        {user.subscriptionSummary.downloadsRemaining === null
                                                            ? 'Unlimited'
                                                            : `${user.subscriptionSummary.downloadCount} / ${user.subscriptionSummary.effectiveLimit === -1 ? '∞' : user.subscriptionSummary.effectiveLimit}`}
                                                    </span>
                                                    {user.subscriptionSummary.downloadsRemaining !== null && (
                                                        <span className="text-xs text-gray-500">
                                                            {user.subscriptionSummary.downloadsRemaining} left
                                                        </span>
                                                    )}
                                                    <button
                                                        onClick={() => { setSelectedUserForProfile(user); setOpenProfileListing(true); fetchProfileDetail(user.id); }}
                                                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#5B4C9C] hover:bg-[#5B4C9C]/10 rounded transition"
                                                        title="Edit download settings"
                                                    >
                                                        <Download className="w-3 h-3" />
                                                        Edit
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell className='min-w-[200px] !text-center'>
                                            <div className='flex gap-2 justify-center items-center'>

                                                <div className='flex justify-center items-center'>
                                                    {user?.obituaryTypes?.length > 0 ? (
                                                        <Box
                                                            sx={{
                                                                background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                                                cursor: 'pointer',
                                                                padding: '4px 8px',
                                                                borderRadius: 3,
                                                                border: '1px solid #93c5fd',
                                                                transition: 'all 0.2s ease-in-out',
                                                                '&:hover': {
                                                                    transform: 'translateY(-2px)',
                                                                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                                                                    background: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 100%)'
                                                                },
                                                                display: { xs: 'none', md: 'block' }
                                                            }}
                                                            onClick={(e) => {
                                                                setAnchorEl(e.currentTarget);
                                                                setSelectedUser(user.id); // Set which user's dropdown is active
                                                            }}
                                                        >
                                                            <Typography
                                                                sx={{
                                                                    fontSize: '0.75rem',
                                                                    fontWeight: 600,
                                                                    color: '#1d4ed8',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.5
                                                                }}
                                                            >
                                                                Obituaries <ChevronDown />
                                                            </Typography>
                                                        </Box>) : <div className='bg-gray-200 rounded-3xl px-4 py-2'>no obituary</div>}

                                                    {/* Dropdown Menu */}
                                                    <Menu
                                                        anchorEl={anchorEl}
                                                        open={open && selectedUser === (user.id)} // Only open if it's the selected user
                                                        onClose={handleClose}
                                                        anchorOrigin={{
                                                            vertical: 'bottom',
                                                            horizontal: 'right'
                                                        }}
                                                        transformOrigin={{
                                                            vertical: 'top',
                                                            horizontal: 'right'
                                                        }}
                                                    >
                                                        {user?.obituaryTypes?.map((item: any) => (
                                                            <MenuItem
                                                                key={item}
                                                                onClick={() => handleMenuItemClick(user.id, item)}
                                                                sx={{ textTransform: 'capitalize' }}
                                                            >
                                                                {item}
                                                            </MenuItem>
                                                        ))}
                                                    </Menu>
                                                </div>
                                                <button
                                                    className="px-3 py-1.5 bg-gradient-to-r from-[#5B4C9C] to-[#7B6BA8] text-white rounded-lg text-xs font-medium flex items-center gap-1.5 hover:shadow-lg transition duration-200"
                                                    onClick={() => window.open(`/admin-preview/${user.id}`, '_blank')}
                                                >
                                                    View Profile <ExternalLink size={12} />
                                                </button>
                                            </div>

                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="flex justify-between items-center mt-4 bg-white rounded-lg p-3 border border-gray-200">
                        <Typography variant="body2" className="text-gray-600 font-medium">
                            Showing {Math.min((pagination.currentPage - 1) * params.limit + 1, pagination.totalUsers)} - {Math.min(pagination.currentPage * params.limit, pagination.totalUsers)} of {pagination.totalUsers} users
                        </Typography>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handlePrevPage}
                                disabled={!pagination.hasPrevPage || loading}
                                className={`px-4 py-2 rounded-lg font-medium transition ${!pagination.hasPrevPage || loading
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-white border border-[#5B4C9C]/20 text-[#5B4C9C] hover:bg-[#5B4C9C]/5'
                                    }`}
                            >
                                Previous
                            </button>

                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Page</span>
                                <span className="px-3 py-1 bg-gradient-to-r from-[#5B4C9C] to-[#7B6BA8] text-white rounded-md font-semibold text-sm">
                                    {pagination.currentPage}
                                </span>
                                <span className="text-sm text-gray-600">of {pagination.totalPages}</span>
                            </div>

                            <button
                                onClick={handleNextPage}
                                disabled={!pagination.hasNextPage || loading}
                                className={`px-4 py-2 rounded-lg font-medium transition ${!pagination.hasNextPage || loading
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-white border border-[#5B4C9C]/20 text-[#5B4C9C] hover:bg-[#5B4C9C]/5'
                                    }`}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </Box>

            {/* Profile Listing Dialog */}
            {selectedUserForProfile && (
                <ProfileListing
                    open={openProfileListing}
                    onClose={() => { setOpenProfileListing(false); setSelectedUserForProfile(null); setProfileDetail(null); }}
                    data={selectedUserForProfile}
                    profileDetail={profileDetail}
                    profileDetailLoading={profileDetailLoading}
                    onSaveDownloadSettings={fetchProfileDetail}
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

export default UserManagementPage;
