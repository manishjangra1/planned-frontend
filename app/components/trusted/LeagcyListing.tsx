'use client'
import React, { useState } from 'react'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import { Tooltip, Box, Typography, Avatar, Menu, MenuItem } from '@mui/material';
import { ChevronDown, ExternalLink, Users, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';

const LeagcyListing = ({ userData, loading }: any) => {
    const router = useRouter();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [emailCheckLoading, setEmailCheckLoading] = useState<string | null>(null);
    const open = Boolean(anchorEl);

    // Debug logging
    React.useEffect(() => {
        console.log('LeagcyListing received userData:', userData);
        if (userData && userData.length > 0) {
            console.log('First user data structure:', userData[0]);
            console.log('User ID fields:', {
                _id: userData[0]._id,
                id: userData[0].id,
                hasId: !!(userData[0]._id || userData[0].id)
            });
        }
    }, [userData]);

    // Robust navigation function
    const handleNavigateToDetails = (user: any) => {
        console.log('handleNavigateToDetails called with user:', user);
        const userId = user._id || user.id;
        
        if (!userId) {
            console.error('No user ID found for user:', user);
            alert('Error: User ID not found');
            return;
        }
        
        const targetPath = `/legacy-creators/${userId}`;
        console.log('Attempting to navigate to:', targetPath);
        
        // Try multiple navigation methods
        try {
            // Method 1: Next.js router
            router.push(targetPath);
            console.log('Router.push called successfully');
        } catch (error) {
            console.error('Router.push failed:', error);
            
            try {
                // Method 2: Window location
                console.log('Trying window.location.href');
                window.location.href = targetPath;
            } catch (windowError) {
                console.error('Window.location.href failed:', windowError);
                
                // Method 3: Window open
                console.log('Trying window.open');
                window.open(targetPath, '_self');
            }
        }
    };


    // const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    //     setAnchorEl(event.currentTarget);
    // };

    const handleClose = () => {
        setAnchorEl(null);
    };


    const handleMenuItemClick = (userId: string, type: string) => {
        window.open(`/trustee-preview/obituary?userId=${userId}&type=${type}`, '_blank');
        handleClose();
    };

    const handleEmailClick = async (email: string) => {
        if (emailCheckLoading) return; // Prevent multiple clicks while loading
        
        setEmailCheckLoading(email);
        
        try {
            const response = await appServiceInstance.checkEmailRegistration(email);
            
            if (response?.status === 200) {
                const isRegistered = response.data?.data?.isRegistered;
                
                if (isRegistered) {
                    // Email is registered, redirect to login
                    toast.info(`Redirecting to login for ${email}...`);
                    // Store email for pre-filling login form
                    localStorage.setItem('prefillEmail', email);
                    window.location.href = '/login';
                } else {
                    // Email is not registered, redirect to signup as legacy_creator
                    toast.info(`Redirecting to signup for ${email} as legacy creator...`);
                    // Store email and role for pre-filling signup form
                    localStorage.setItem('prefillEmail', email);
                    localStorage.setItem('prefillRole', 'legacy_creator');
                    window.location.href = '/signup';
                }
            } else {
                toast.error('Unable to check email registration status');
            }
        } catch (error: any) {
            console.error('Error checking email registration:', error);
            toast.error('Unable to check email registration status');
        } finally {
            setEmailCheckLoading(null);
        }
    };

    return (
        <Box>
            {/* Simplified Header - Statistics will be shown in parent component */}

            {/* Main Content */}
            <Box className="grid">
                {!loading && userData?.length === 0 ? (
                    <Paper sx={{
                        padding: { xs: 4, sm: 6 },
                        textAlign: 'center',
                        borderRadius: 3,
                        border: '2px dashed #e2e8f0',
                        backgroundColor: 'white'
                    }}>
                        <Avatar sx={{
                            width: { xs: 60, sm: 80 },
                            height: { xs: 60, sm: 80 },
                            backgroundColor: '#f1f5f9',
                            color: '#64748b',
                            margin: '0 auto 16px'
                        }}>
                            <Users size={40} />
                        </Avatar>
                        <Typography variant="h6" sx={{
                            fontWeight: 600,
                            color: '#1e293b',
                            marginBottom: 1,
                            fontSize: { xs: '1rem', sm: '1.25rem' }
                        }}>
                            No Users Found
                        </Typography>
                        <Typography variant="body2" sx={{ 
                            color: '#64748b',
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                        }}>
                            Start by adding users to see them listed here
                        </Typography>
                    </Paper>
                ) : (
                    <Paper sx={{
                        width: '100%',
                        overflow: 'hidden',
                        borderRadius: { xs: 2, sm: 4 },
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)'
                    }}>
                        <TableContainer sx={{ 
                            maxHeight: { xs: 300, sm: 440 },
                            overflowX: 'auto'
                        }}>
                            <Table stickyHeader aria-label="user management table" sx={{
                                minWidth: { xs: 600, sm: 'auto' }
                            }}>
                                <TableHead>
                                    <TableRow>
                                        {['Full Name', 'Email', 'Date of Birth', 'Date of Death', 'Age', 'Action'].map((head, i) => (
                                            <TableCell
                                                key={i}
                                                align={head === 'Action' ? 'center' : 'left'}
                                                sx={{
                                                    fontWeight: 700,
                                                    backgroundColor: '#f8fafc',
                                                    borderBottom: '2px solid #e2e8f0',
                                                    color: '#1e293b',
                                                    fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: head === 'Full Name' ? '120px' : head === 'Email' ? '100px' : head === 'Action' ? '200px' : '80px', sm: 'auto' }
                                                }}
                                            >
                                                {head}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {loading ? (
                                        [...Array(10)].map((_, index) => (
                                            <TableRow
                                                key={`skeleton-${index}`}
                                                sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}
                                            >
                                                {[...Array(5)].map((__, i) => (
                                                    <TableCell key={i} sx={{ padding: { xs: '8px 4px', sm: '16px' } }}>
                                                        <Skeleton variant="text" height={20} width="80%" />
                                                    </TableCell>
                                                ))}
                                                <TableCell sx={{ padding: { xs: '8px 4px', sm: '16px' } }}>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                                                        <Skeleton variant="rounded" height={32} width={100} />
                                                        <Skeleton variant="rounded" height={32} width={100} />
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        userData.filter((user: any) => user.invitationStatus === 'accepted').map((user: any, index: any) => (
                                            <TableRow
                                                key={index}
                                                sx={{
                                                    '&:hover': {
                                                        backgroundColor: '#f8fafc',
                                                        transform: 'scale(1.001)',
                                                        transition: 'all 0.2s ease-in-out'
                                                    },
                                                    '&:nth-of-type(even)': { backgroundColor: '#fafbfc' },
                                                    borderBottom: '1px solid #f1f5f9'
                                                }}
                                            >
                                                <TableCell align="left" sx={{ 
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: '120px', sm: '200px' }
                                                }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                                                        <Avatar sx={{
                                                            width: { xs: 24, sm: 32 },
                                                            height: { xs: 24, sm: 32 },
                                                            backgroundColor: '#3b82f6',
                                                            fontSize: { xs: '0.75rem', sm: '0.875rem' },
                                                            fontWeight: 600
                                                        }}>
                                                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                                                        </Avatar>
                                                        <Typography sx={{
                                                            fontWeight: 600,
                                                            color: '#1e293b',
                                                            textTransform: 'capitalize',
                                                            fontSize: { xs: '0.75rem', sm: '0.875rem' }
                                                        }}>
                                                            {user.name || "Unnamed"}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="left" sx={{ 
                                                    color: '#64748b', 
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: '100px', sm: '120px' }
                                                }}>
                                                    {user.email ? (
                                                        <button
                                                            onClick={() => handleEmailClick(user.email)}
                                                            disabled={emailCheckLoading === user.email}
                                                            className={`flex items-center gap-1 text-[#64748b] hover:text-[#425586] hover:underline transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                                                emailCheckLoading === user.email ? 'animate-pulse' : ''
                                                            }`}
                                                            title="Click to check registration status and redirect to login/signup"
                                                        >
                                                            <Mail size={12} />
                                                            <span className="hidden sm:inline">
                                                                {emailCheckLoading === user.email ? 'Checking...' : user.email}
                                                            </span>
                                                            <span className="sm:hidden">
                                                                {emailCheckLoading === user.email ? 'Checking...' : user.email?.split('@')[0]}
                                                            </span>
                                                        </button>
                                                    ) : (
                                                        "N/A"
                                                    )}
                                                </TableCell>
                                                <TableCell align="left" sx={{ 
                                                    color: '#64748b', 
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: '80px', sm: '120px' }
                                                }}>
                                                    <div className="inline-flex items-center px-2 sm:px-3 py-1 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 text-xs sm:text-sm font-medium rounded-full shadow-sm border border-blue-200">
                                                        {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'N/A'}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="left" sx={{ 
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: '80px', sm: '180px' }
                                                }}>
                                                    <div className="inline-flex items-center px-2 sm:px-3 py-1 bg-gradient-to-r from-red-50 to-red-100 text-red-800 text-xs sm:text-sm font-medium rounded-full shadow-sm border border-red-200">
                                                        {user.dateOfDeath ? new Date(user.dateOfDeath).toLocaleDateString() : 'Active'}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="left" sx={{ 
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: '60px', sm: '110px' }
                                                }}>
                                                    <div className="inline-flex items-center px-2 sm:px-3 py-1 bg-gradient-to-r from-purple-50 to-purple-100 text-purple-800 text-xs sm:text-sm font-medium rounded-full shadow-sm border border-purple-200">
                                                        {user.dateOfBirth
                                                            ? `${new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear()} yrs`
                                                            : 'N/A'}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="center" sx={{ 
                                                    padding: { xs: '8px 4px', sm: '16px' },
                                                    minWidth: { xs: '200px', sm: '280px' }
                                                }}>
                                                    <Box
                                                        sx={{
                                                            display: 'flex',
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                            gap: { xs: 0.5, sm: 1 },
                                                            flexWrap: 'wrap'
                                                        }}
                                                    >
                                                        {/* Dropdown Trigger */}
                                                        <Box
                                                            sx={{
                                                                background: 'linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%)',
                                                                cursor: 'pointer',
                                                                padding: { xs: '6px 12px', sm: '8px 16px' },
                                                                borderRadius: 3,
                                                                border: '1px solid #4fc3f7',
                                                                transition: 'all 0.3s ease-in-out',
                                                                '&:hover': {
                                                                    transform: 'translateY(-3px)',
                                                                    boxShadow: '0 8px 25px rgba(79, 195, 247, 0.4)',
                                                                    background: 'linear-gradient(135deg, #b3e5fc 0%, #4fc3f7 100%)'
                                                                },
                                                                display: { xs: 'block', md: 'block' }
                                                            }}
                                                            onClick={(e) => {
                                                                setAnchorEl(e.currentTarget);
                                                                setSelectedUser(user._id || user.id); // Set which user's dropdown is active
                                                            }}
                                                        >
                                                            <Typography
                                                                sx={{
                                                                    fontSize: { xs: '0.65rem', sm: '0.75rem' },
                                                                    fontWeight: 600,
                                                                    color: '#1d4ed8',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.5
                                                                }}
                                                            >
                                                                <span className="hidden sm:inline">Preview</span>
                                                                <span className="sm:hidden">View</span>
                                                                <ChevronDown size={12} />
                                                            </Typography>
                                                        </Box>

                                                        {/* Dropdown Menu */}
                                                        <Menu
                                                            anchorEl={anchorEl}
                                                            open={open && selectedUser === (user._id || user.id)} // Only open if it's the selected user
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
                                                            {user.obituaryTypes?.map((item: any) => (
                                                                <MenuItem
                                                                    key={item}
                                                                    onClick={() => handleMenuItemClick(user._id || user.id, item)}
                                                                    sx={{ textTransform: 'capitalize' }}
                                                                >
                                                                    {item}
                                                                </MenuItem>
                                                            ))}
                                                            <MenuItem onClick={() => window.open(`/trustee-preview/${user._id || user.id}`, '_blank')}>Profile</MenuItem>
                                                        </Menu>

                                                        {/* Detail Button */}
                                                        <Tooltip title="User Detail" placement="top">
                                                            <Link 
                                                                href={`/legacy-creators/${user._id || user.id}`}
                                                                style={{ textDecoration: 'none' }}
                                                            >
                                                                <Box
                                                                    sx={{
                                                                        background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
                                                                        cursor: 'pointer',
                                                                        padding: { xs: '6px 12px', sm: '8px 16px' },
                                                                        borderRadius: 3,
                                                                        border: '1px solid #66bb6a',
                                                                        transition: 'all 0.3s ease-in-out',
                                                                        '&:hover': {
                                                                            transform: 'translateY(-3px)',
                                                                            boxShadow: '0 8px 25px rgba(102, 187, 106, 0.4)',
                                                                            background: 'linear-gradient(135deg, #c8e6c9 0%, #66bb6a 100%)'
                                                                        },
                                                                        display: { xs: 'block', md: 'block' }
                                                                    }}
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        handleNavigateToDetails(user);
                                                                    }}
                                                                >
                                                                    <Typography
                                                                        sx={{
                                                                            fontSize: { xs: '0.65rem', sm: '0.75rem' },
                                                                            fontWeight: 600,
                                                                            color: '#15803d',
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            gap: 0.5
                                                                        }}
                                                                    >
                                                                        <span className="hidden sm:inline">Details</span>
                                                                        <span className="sm:hidden">Info</span>
                                                                        <ExternalLink size={12} />
                                                                    </Typography>
                                                                </Box>
                                                            </Link>
                                                        </Tooltip>
                                                    </Box>
                                                </TableCell>

                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                )}
            </Box>
        </Box>
    )
}

export default LeagcyListing
