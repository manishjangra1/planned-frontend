'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress,
    Box,
    Typography,
    TextField,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Checkbox,
    FormControlLabel,
    FormGroup,
    Tooltip,
    Avatar,
    Chip,
    InputAdornment,
    Fade,
} from '@mui/material';
import {
    Users,
    UserPlus,
    Shield,
    Trash2,
    Edit3,
    RefreshCcw,
    Search,
    X,
    Lock,
    Mail,
    CheckCircle2,
    Calendar,
    Eye,
    EyeOff,
    SearchX,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminItems } from '@/app/config/sidebar.config';
import AlertDialog from '@/app/components/popups/AlertDialog';
import appServiceInstance from '@/app/services/AppServices';
import { useDebounce } from '@/app/hooks/useDebounce';

// --- Types ---
interface Permission {
    _id: string;
    name: string;
    description: string;
}

interface SubAdmin {
    _id: string;
    name: string;
    email: string;
    permissions: (string | Permission)[];
    createdAt: string;
    isActive: boolean;
}

// --- Colors to match dashboard ---
const PRIMARY_NAVY = '#425586';
const SECONDARY_BLUE = '#4A90E2';

const ManageSubAdminsPage = () => {
    const [subAdmins, setSubAdmins] = useState<SubAdmin[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Dialog states
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState<'create' | 'edit' | 'view'>('create');
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedSubAdmin, setSelectedSubAdmin] = useState<SubAdmin | null>(null);

    // Form states
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        permissions: [] as string[]
    });
    const [showPassword, setShowPassword] = useState(false);

    const availableModules = useMemo(() => {
        return adminItems
            .filter(item => !['settings', 'manage_subadmins', 'manage-subadmins', 'dashboard'].includes(item.id))
            .map(item => ({
                id: item.id,
                label: item.label
            }));
    }, []);

    const fetchSubAdmins = async () => {
        setLoading(true);
        try {
            const response = await appServiceInstance.getSubAdmins();
            if (response.status === 200) {
                const data = response.data?.data?.subAdmins;
                setSubAdmins(Array.isArray(data) ? data : []);
            } else {
                toast.error('Could not load sub-admins');
            }
        } catch (err) {
            toast.error('Network error while refreshing');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubAdmins();
    }, []);

    const handlePermissionToggle = (moduleId: string) => {
        if (dialogMode === 'view') return;
        setFormData(prev => {
            const isSelected = prev.permissions.includes(moduleId);
            return {
                ...prev,
                permissions: isSelected
                    ? prev.permissions.filter(id => id !== moduleId)
                    : [...prev.permissions, moduleId]
            };
        });
    };

    const handleOpenDialog = (mode: 'create' | 'edit' | 'view', admin?: SubAdmin) => {
        setDialogMode(mode);
        setSelectedSubAdmin(admin || null);

        if (admin) {
            const permIds = admin.permissions.map(p => typeof p === 'string' ? p : p.name);
            setFormData({
                name: admin.name,
                email: admin.email,
                password: '',
                permissions: permIds
            });
        } else {
            setFormData({ name: '', email: '', password: '', permissions: [] });
        }
        setShowPassword(false);
        setOpenDialog(true);
    };

    const handleSave = async () => {
        if (!formData.name || !formData.email) {
            toast.error('Required fields missing');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error('Please enter a valid email address');
            return;
        }

        if (dialogMode === 'create') {
            if (!formData.password) {
                toast.error('Temporary password is required');
                return;
            }
            if (formData.password.length < 6) {
                toast.error('Password must be at least 6 characters');
                return;
            }
        }

        setLoading(true);
        try {
            let response;
            if (dialogMode === 'edit' && selectedSubAdmin) {
                const payload = { ...formData };
                if (!payload.password) delete (payload as any).password;
                response = await appServiceInstance.updateSubAdmin(selectedSubAdmin._id, payload);
            } else {
                response = await appServiceInstance.createSubAdmin(formData);
            }

            if (response.status === 201 || response.status === 200) {
                toast.success(`Success`);
                setOpenDialog(false);
                fetchSubAdmins();
            } else {
                toast.error(response.data?.message || 'Operation failed');
            }
        } catch (err) {
            toast.error('An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (!selectedSubAdmin) return;
        try {
            const response = await appServiceInstance.deleteSubAdmin(selectedSubAdmin._id);
            if (response.status === 200) {
                toast.success('Removed successfully');
                setOpenDeleteDialog(false);
                fetchSubAdmins();
            } else {
                toast.error(response.data?.message || 'Delete failed');
            }
        } catch (err) {
            toast.error('Action could not be completed');
        }
    };

    const debouncedSearchTerm = useDebounce(searchTerm, 400);

    const filteredAdmins = useMemo(() => {
        return subAdmins.filter(sa =>
            sa.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
            sa.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
        );
    }, [subAdmins, debouncedSearchTerm]);

    const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Header / Actions section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="p-2 bg-blue-50 rounded-xl">
                        <Users className="text-[#425586] w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Sub-Admin Directory</h2>
                        <p className="text-sm text-gray-500">Manage team roles and system access</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Button
                        variant="contained"
                        onClick={() => handleOpenDialog('create')}
                        startIcon={<UserPlus size={18} />}
                        className="!bg-[#425586] !normal-case !rounded-xl !px-6 !py-2 !font-semibold !shadow-none hover:!bg-[#354670]"
                    >
                        Add New Admin
                    </Button>
                    <IconButton onClick={fetchSubAdmins} disabled={loading} className="!bg-[#F8FAFC] border border-gray-100">
                        <RefreshCcw className={`w-4 h-4 text-gray-500 ${loading && 'animate-spin'}`} />
                    </IconButton>
                </div>
            </div>

            {/* Stats & Search section */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Single Relevant Stat */}
                <Box className="md:col-span-3 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Admins</p>
                        <p className="text-2xl font-bold text-gray-800 mt-1">{subAdmins.length}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-50">
                        <Users size={22} className="text-[#425586]" />
                    </div>
                </Box>

                {/* Prominent Search Bar */}
                <Box className="md:col-span-9 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center">
                    <TextField
                        fullWidth
                        placeholder="Search by name or email address..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start" className="!mr-3">
                                        <Search className="text-[#425586] w-5 h-5" />
                                    </InputAdornment>
                                ),
                            }
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                backgroundColor: '#F8FAFC',
                                borderRadius: '12px',
                                transition: 'all 0.2s',
                                '& fieldset': { borderColor: '#E2E8F0' },
                                '&:hover fieldset': { borderColor: PRIMARY_NAVY },
                                '&.Mui-focused': {
                                    backgroundColor: '#fff',
                                    '& fieldset': { borderWidth: '2px' }
                                }
                            }
                        }}
                    />
                </Box>
            </div>
            <Paper className="!rounded-2xl !shadow-none !border !border-gray-100 overflow-hidden">
                <div className="bg-[#F8FAFC] p-4 border-b border-gray-100 flex items-center justify-between">
                    <Typography className="!font-bold !text-gray-700">Team Members</Typography>
                    <div className="flex items-center gap-2">
                        {searchTerm !== debouncedSearchTerm && (
                            <span className="text-[10px] font-bold text-blue-500 animate-pulse uppercase tracking-wider mr-2">
                                Searching...
                            </span>
                        )}
                        <span className="text-xs font-medium text-gray-500 bg-white border border-gray-200 px-2 py-1 rounded-md">
                            {filteredAdmins.length} Results
                        </span>
                    </div>
                </div>
                <TableContainer>
                    <Table>
                        <TableHead className="bg-[#F8FAFC]">
                            <TableRow>
                                <TableCell className="!font-bold !text-gray-500 !text-xs !uppercase !py-4">Administrator</TableCell>
                                <TableCell className="!font-bold !text-gray-500 !text-xs !uppercase">Permissions</TableCell>
                                <TableCell className="!font-bold !text-gray-500 !text-xs !uppercase">Joining Date</TableCell>
                                <TableCell className="!font-bold !text-gray-500 !text-xs !uppercase !text-center">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading && subAdmins.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" className="!py-20">
                                        <CircularProgress size={24} sx={{ color: PRIMARY_NAVY }} />
                                    </TableCell>
                                </TableRow>
                            ) : filteredAdmins.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" className="!py-20 text-gray-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <SearchX size={40} />
                                            <span className="font-medium">No sub-admins found</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAdmins.map((admin) => (
                                    <TableRow key={admin._id} className="hover:bg-[#F8FAFC]/50 transition-colors">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="!w-10 !h-10 !bg-[#425586] !text-white !text-sm !font-bold">
                                                    {getInitials(admin.name)}
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-gray-800">{admin.name}</span>
                                                    <span className="text-xs text-gray-500 flex items-center gap-1"><Mail size={12} /> {admin.email}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {admin.permissions.length > 0 ? (
                                                    admin.permissions.slice(0, 2).map((p, idx) => {
                                                        const name = typeof p === 'string' ? p : p.name;
                                                        const label = availableModules.find(m => m.id === name)?.label || name;
                                                        return (
                                                            <Chip
                                                                key={idx}
                                                                label={label}
                                                                size="small"
                                                                className="!bg-blue-50 !text-[#425586] !text-[10px] !font-bold"
                                                            />
                                                        )
                                                    })
                                                ) : (
                                                    <span className="text-gray-300 text-xs italic">No access</span>
                                                )}
                                                {admin.permissions.length > 2 && (
                                                    <Chip label={`+${admin.permissions.length - 2}`} size="small" className="!bg-gray-100 !text-gray-500 !text-[10px]" />
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm text-gray-600 flex items-center gap-2">
                                                <Calendar size={14} className="text-gray-400" />
                                                {new Date(admin.createdAt).toLocaleDateString()}
                                            </div>
                                        </TableCell>
                                        <TableCell align="center">
                                            <div className="flex justify-center gap-1">
                                                <IconButton size="small" onClick={() => handleOpenDialog('view', admin)} className="!text-gray-400 hover:!text-[#425586]">
                                                    <Eye size={18} />
                                                </IconButton>
                                                <IconButton size="small" onClick={() => handleOpenDialog('edit', admin)} className="!text-gray-400 hover:!text-[#4A90E2]">
                                                    <Edit3 size={18} />
                                                </IconButton>
                                                <IconButton size="small" onClick={() => { setSelectedSubAdmin(admin); setOpenDeleteDialog(true); }} className="!text-gray-400 hover:!text-red-500">
                                                    <Trash2 size={18} />
                                                </IconButton>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Standard Dialog */}
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{ className: "!rounded-2xl" }}
            >
                <DialogTitle className="!p-6 border-b border-gray-100">
                    <div className="flex justify-between items-center">
                        <Typography className="!font-bold !text-lg !text-gray-800">
                            {dialogMode === 'create' ? 'Create Sub-Admin' : dialogMode === 'edit' ? 'Edit Sub-Admin' : 'Sub-Admin Details'}
                        </Typography>
                        <IconButton onClick={() => setOpenDialog(false)} size="small" className="!bg-gray-50"><X size={18} /></IconButton>
                    </div>
                </DialogTitle>
                <DialogContent className="!p-6">
                    <div className="space-y-6 pt-2">
                        {/* Form Fields in Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                            <Box className="md:col-span-1">
                                <Typography className="!text-[11px] !font-bold !text-gray-500 !mb-1.5 !ml-1 !tracking-wider">
                                    FULL NAME
                                </Typography>
                                <TextField
                                    fullWidth
                                    placeholder="e.g. John Doe"
                                    size="small"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    disabled={dialogMode === 'view'}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Users className="text-gray-400 w-4 h-4" />
                                                </InputAdornment>
                                            ),
                                        }
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#F8FAFC',
                                            borderRadius: '12px',
                                            '& fieldset': { borderColor: '#E2E8F0' },
                                            '&:hover fieldset': { borderColor: PRIMARY_NAVY },
                                            '&.Mui-focused fieldset': { borderColor: PRIMARY_NAVY }
                                        }
                                    }}
                                />
                            </Box>
                            <Box className="md:col-span-1">
                                <Typography className="!text-[11px] !font-bold !text-gray-500 !mb-1.5 !ml-1 !tracking-wider">
                                    EMAIL ADDRESS
                                </Typography>
                                <TextField
                                    fullWidth
                                    placeholder="john@example.com"
                                    size="small"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    disabled={dialogMode === 'view'}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Mail className="text-gray-400 w-4 h-4" />
                                                </InputAdornment>
                                            ),
                                        }
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#F8FAFC',
                                            borderRadius: '12px',
                                            '& fieldset': { borderColor: '#E2E8F0' },
                                            '&:hover fieldset': { borderColor: PRIMARY_NAVY },
                                            '&.Mui-focused fieldset': { borderColor: PRIMARY_NAVY }
                                        }
                                    }}
                                />
                            </Box>
                            {dialogMode !== 'view' && (
                                <Box className="md:col-span-2">
                                    <Typography className="!text-[11px] !font-bold !text-gray-500 !mb-1.5 !ml-1 !tracking-wider">
                                        {dialogMode === 'edit' ? "NEW TEMPORARY PASSWORD (OPTIONAL)" : "TEMPORARY PASSWORD"}
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        placeholder="••••••••"
                                        type={showPassword ? 'text' : 'password'}
                                        size="small"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        slotProps={{
                                            input: {
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Lock className="text-gray-400 w-4 h-4" />
                                                    </InputAdornment>
                                                ),
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            edge="end"
                                                            size="small"
                                                            className="!text-gray-400"
                                                        >
                                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#F8FAFC',
                                                borderRadius: '12px',
                                                '& fieldset': { borderColor: '#E2E8F0' },
                                                '&:hover fieldset': { borderColor: PRIMARY_NAVY },
                                                '&.Mui-focused fieldset': { borderColor: PRIMARY_NAVY }
                                            }
                                        }}
                                    />
                                </Box>
                            )}
                        </div>

                        <div>
                            <Typography className="!text-[11px] !font-bold !text-gray-500 !uppercase !tracking-wider !mb-3 !ml-1">
                                Assign Permissions
                            </Typography>
                            <Box className="bg-[#F8FAFC] p-4 rounded-xl border border-gray-100 max-h-[220px] overflow-y-auto custom-scrollbar">
                                <FormGroup className="grid grid-cols-1 md:grid-cols-2">
                                    {availableModules.map((module) => (
                                        <FormControlLabel
                                            key={module.id}
                                            control={
                                                <Checkbox
                                                    size="small"
                                                    checked={formData.permissions.includes(module.id)}
                                                    onChange={() => handlePermissionToggle(module.id)}
                                                    disabled={dialogMode === 'view'}
                                                    sx={{
                                                        '&.Mui-checked': { color: PRIMARY_NAVY },
                                                        '& .MuiSvgIcon-root': { borderRadius: '4px' }
                                                    }}
                                                />
                                            }
                                            label={<span className="text-sm font-medium text-gray-700">{module.label}</span>}
                                            className="!mb-1 hover:bg-white/50 rounded-lg transition-colors !mr-0"
                                        />
                                    ))}
                                </FormGroup>
                            </Box>
                        </div>
                    </div>
                </DialogContent>
                <DialogActions className="!p-6 !bg-[#F8FAFC] border-t border-gray-100">
                    <Button onClick={() => setOpenDialog(false)} className="!text-gray-500 !normal-case !font-semibold">
                        {dialogMode === 'view' ? 'Close' : 'Cancel'}
                    </Button>
                    {dialogMode !== 'view' && (
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            disabled={loading}
                            className="!bg-[#425586] !rounded-xl !px-6 !py-2 !font-bold !normal-case !shadow-none"
                        >
                            {loading ? <CircularProgress size={20} color="inherit" /> : 'Save Admin'}
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            <AlertDialog
                open={openDeleteDialog}
                handleClose={() => setOpenDeleteDialog(false)}
                handleConfirm={confirmDelete}
                title="Remove Access"
                description={`Are you sure you want to remove all access for ${selectedSubAdmin?.name}? This action cannot be undone.`}
                confirmText="Confirm Delete"
                cancelText="Keep Admin"
            />
        </div>
    );
};

export default ManageSubAdminsPage;
