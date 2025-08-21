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
    Chip,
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
    SelectChangeEvent
} from '@mui/material';
import appServiceInstance from '@/app/services/AppServices';
import { LoaderCircle, RefreshCcw, Eye, Search, Users, Shield, UserCheck, Calendar, Mail, Phone, Hash, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import AlertDialog from '@/app/components/popups/AlertDialog'; // Assuming this path is correct for AlertDialog
import TrusteeListing from '@/app/components/admin/TrusteeListing';

// Type definitions (can be moved to a shared types file)
interface legacyCreators {
    id: string;
    email: string;
    name: string;
    permissions: string[];
    status: 'pending' | 'accepted' | 'rejected';
}

interface User {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
    legacyCreatorsCount: number;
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
    legacyCreators: legacyCreators[];
    publicProfileUrl: string | null;
    createdAt: string;
}

const UserManagementPage = () => {
    // State for ProfileListing dialog
    const [openProfileListing, setOpenProfileListing] = useState(false);
    const [selectedUserForProfile, setSelectedUserForProfile] = useState<User | null>(null);

    // State for user table data and loading
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [updateStatusLoading, setUpdateStatusLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedUserIdForStatus, setSelectedUserIdForStatus] = useState(''); // To track which user's status is being updated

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
        role: '6835b5f2b15cc8f165d996d8' //legacy creator
    });

    // State for AlertDialog for trusted contact removal
    const [openAlertDialog, setOpenAlertDialog] = useState(false);
    const [contactIdToRemove, setContactIdToRemove] = useState<string | null>(null);
    const [isRemovingTrustee, setIsRemovingTrustee] = useState<string | null>(null); // To track which trustee is being removed

    // --- Fetch Users Function ---
    const fetchUsers = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await appServiceInstance.getAllTrusteeByAdmin(params);

            if (response?.status === 200) {
                setUsers(response.data.data.trustedContacts || []);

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
            const response = await appServiceInstance.removeLegacyCreator(selectedUserForProfile.id, contactIdToRemove);

            if (response?.status === 200) {
                toast.success('Trusted contact removed successfully!');
                // Update the selected user's trusted contacts list directly
                setSelectedUserForProfile(prevUser => {
                    if (!prevUser) return null;
                    return {
                        ...prevUser,
                        legacyCreators: prevUser.legacyCreators.filter(contact => contact.id !== contactIdToRemove),
                        legacyCreatorsCount: prevUser.legacyCreatorsCount - 1, // Decrement count
                    };
                });
                // Also refetch the main user list to update the legacyCreatorsCount in the table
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

    useEffect(() => {
        fetchUsers();
    }, [params]);

    return (
        <div className='md:py-2 pb-2 mb-5'>
            <Box className="grid">
                {/* Header */}
                <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-200">
                    <div className="flex gap-3 flex-wrap justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 mb-1">
                                Trustee Management
                            </h1>
                            <p className="text-sm text-gray-600">
                                Manage trusted contacts and legacy creators across the platform
                            </p>
                        </div>
                        <button
                            onClick={fetchUsers}
                            className="px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg transition-all duration-300"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Total Trustees</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{pagination.totalUsers}</p>
                                <p className="text-xs text-gray-400 mt-1">Registered</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#425586]/10">
                                <Users className="w-6 h-6 text-[#425586]" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Active</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    {users.filter(u => u.isActive).length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Currently active</p>
                            </div>
                            <div className="p-3 rounded-xl bg-green-50">
                                <UserCheck className="w-6 h-6 text-green-500" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Inactive</p>
                                <p className="text-3xl font-bold text-amber-600 mt-2">
                                    {users.filter(u => !u.isActive).length}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Currently inactive</p>
                            </div>
                            <div className="p-3 rounded-xl bg-amber-50">
                                <AlertCircle className="w-6 h-6 text-amber-500" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Avg. Creators</p>
                                <p className="text-3xl font-bold text-[#4A90E2] mt-2">
                                    {users.length > 0 ? Math.round(users.reduce((acc, u) => acc + u.legacyCreatorsCount, 0) / users.length) : 0}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Per trustee</p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#4A90E2]/10">
                                <Shield className="w-6 h-6 text-[#4A90E2]" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-200">
                    <div className="flex flex-wrap gap-3 items-center">
                        <TextField
                            placeholder="Search trustees..."
                            value={params.search}
                            onChange={handleSearchChange}
                            size="small"
                            InputProps={{
                                startAdornment: (
                                    <Search className="w-4 h-4 text-gray-400 mr-2" />
                                ),
                                className: "rounded-lg"
                            }}
                            sx={{ 
                                minWidth: 250,
                                '& .MuiOutlinedInput-root': {
                                    '&:hover fieldset': {
                                        borderColor: '#4A90E2',
                                    },
                                }
                            }}
                        />
                        
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                            <Select
                                value={params.limit.toString()}
                                onChange={handleRowsPerPageChange}
                                displayEmpty
                                className="rounded-lg"
                            >
                                <MenuItem value="10">10 per page</MenuItem>
                                <MenuItem value="25">25 per page</MenuItem>
                                <MenuItem value="50">50 per page</MenuItem>
                            </Select>
                        </FormControl>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} className="rounded-lg">
                        {error}
                    </Alert>
                )}

                {/* Table */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
                    <Table>
                        <TableHead>
                            <TableRow className="bg-gray-50 border-b border-gray-200">
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">#</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Trustee</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3">Contact</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Legacy Creators</TableCell>
                                <TableCell className="!font-medium !text-gray-600 !text-xs !uppercase !tracking-wider !py-3 !text-center">Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        <CircularProgress />
                                    </TableCell>
                                </TableRow>
                            ) : users?.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        No users found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((user, index) => (
                                    <TableRow 
                                        key={user.id} 
                                        className="hover:bg-blue-50/30 transition-all duration-300 border-b border-gray-100 group"
                                    >
                                        <TableCell className="!py-4">
                                            <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-semibold">
                                                {((params.page - 1) * params.limit) + index + 1}
                                            </span>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#425586] to-[#4A90E2] flex items-center justify-center text-white font-medium text-sm">
                                                    {user.name?.charAt(0) || 'T'}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-gray-800 text-sm">{user.name}</div>
                                                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                                        <Calendar className="w-3 h-3" />
                                                        Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                                                    <span className="text-xs">{user.email}</span>
                                                </div>
                                                {user.phone && (
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                                                        <span className="text-xs">{user.phone}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex justify-center">
                                                <button 
                                                    onClick={() => { setOpenProfileListing(true); setSelectedUserForProfile(user); }}
                                                    className="flex items-center gap-2 px-3 py-1.5 bg-[#425586]/10 text-[#425586] rounded-lg font-semibold text-sm hover:bg-[#425586] hover:text-white transition-all duration-200 group/btn"
                                                >
                                                    <span className="text-lg font-bold">{user.legacyCreatorsCount}</span>
                                                    <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                                </button>
                                            </div>
                                        </TableCell>
                                        <TableCell className="!py-4">
                                            <div className="flex justify-center items-center gap-3">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                                                    user.isActive ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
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
                                                            <LoaderCircle className="animate-spin text-[#425586]" size={20} />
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
                                                                    color: '#425586',
                                                                },
                                                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                                    backgroundColor: '#4A90E2',
                                                                },
                                                            }}
                                                        />
                                                    )}
                                                </div>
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
                            Showing {Math.min((pagination.currentPage - 1) * params.limit + 1, pagination.totalUsers)} - {Math.min(pagination.currentPage * params.limit, pagination.totalUsers)} of {pagination.totalUsers} trustees
                        </Typography>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handlePrevPage}
                                disabled={!pagination.hasPrevPage || loading}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                    !pagination.hasPrevPage || loading
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-white border border-[#425586]/20 text-[#425586] hover:bg-[#425586]/5'
                                }`}
                            >
                                Previous
                            </button>
                            
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Page</span>
                                <span className="px-3 py-1 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-md font-semibold text-sm">
                                    {pagination.currentPage}
                                </span>
                                <span className="text-sm text-gray-600">of {pagination.totalPages}</span>
                            </div>
                            
                            <button
                                onClick={handleNextPage}
                                disabled={!pagination.hasNextPage || loading}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                    !pagination.hasNextPage || loading
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-white border border-[#425586]/20 text-[#425586] hover:bg-[#425586]/5'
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
                <TrusteeListing
                    open={openProfileListing}
                    onClose={() => { setOpenProfileListing(false); setSelectedUserForProfile(null); }}
                    data={selectedUserForProfile}
                    onOpenAlertDialog={handleOpenRemoveTrusteeDialog}
                    isRemovingTrustee={isRemovingTrustee}
                    list={selectedUserForProfile?.legacyCreators || []}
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