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
import { ChevronDown, ExternalLink, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';

const LeagcyListing = ({ userData, loading }: any) => {
    const router = useRouter();
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const open = Boolean(anchorEl);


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

    return (
        <Box>
            {/* Simplified Header - Statistics will be shown in parent component */}

            {/* Main Content */}
            <Box className="grid">
                {!loading && userData?.length === 0 ? (
                    <Paper sx={{
                        padding: 6,
                        textAlign: 'center',
                        borderRadius: 3,
                        border: '2px dashed #e2e8f0',
                        backgroundColor: 'white'
                    }}>
                        <Avatar sx={{
                            width: 80,
                            height: 80,
                            backgroundColor: '#f1f5f9',
                            color: '#64748b',
                            margin: '0 auto 16px'
                        }}>
                            <Users size={40} />
                        </Avatar>
                        <Typography variant="h6" sx={{
                            fontWeight: 600,
                            color: '#1e293b',
                            marginBottom: 1
                        }}>
                            No Users Found
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#64748b' }}>
                            Start by adding users to see them listed here
                        </Typography>
                    </Paper>
                ) : (
                    <Paper sx={{
                        width: '100%',
                        overflow: 'hidden',
                        borderRadius: 4,
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)'
                    }}>
                        <TableContainer sx={{ maxHeight: 440 }}>
                            <Table stickyHeader aria-label="user management table">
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
                                                    fontSize: '0.875rem'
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
                                                    <TableCell key={i} sx={{ padding: '16px' }}>
                                                        <Skeleton variant="text" height={20} width="80%" />
                                                    </TableCell>
                                                ))}
                                                <TableCell sx={{ padding: '16px' }}>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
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
                                                <TableCell align="left" sx={{ padding: '16px',minWidth:'200px' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                        <Avatar sx={{
                                                            width: 32,
                                                            height: 32,
                                                            backgroundColor: '#3b82f6',
                                                            fontSize: '0.875rem',
                                                            fontWeight: 600
                                                        }}>
                                                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                                                        </Avatar>
                                                        <Typography sx={{
                                                            fontWeight: 600,
                                                            color: '#1e293b',
                                                            textTransform: 'capitalize'
                                                        }}>
                                                            {user.name || "Unnamed"}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="left" sx={{ color: '#64748b', padding: '16px' ,minWidth:'120px'}}>
                                                    {user.email || "N/A"}
                                                </TableCell>
                                                <TableCell align="left" sx={{ color: '#64748b', padding: '16px' ,minWidth:'120px' }}>
                                                    <div className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 text-sm font-medium rounded-full shadow-sm border border-blue-200">
                                                        {user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'N/A'}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="left" sx={{ padding: '16px' ,minWidth:'180px'}}>
                                                    <div className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-red-50 to-red-100 text-red-800 text-sm font-medium rounded-full shadow-sm border border-red-200">
                                                        {user.dateOfDeath ? new Date(user.dateOfDeath).toLocaleDateString() : 'Active'}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="left" sx={{ padding: '16px' ,minWidth:'110px'}}>
                                                    <div className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-purple-50 to-purple-100 text-purple-800 text-sm font-medium rounded-full shadow-sm border border-purple-200">
                                                        {user.dateOfBirth
                                                            ? `${new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear()} yrs`
                                                            : 'N/A'}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="center" sx={{ padding: '16px' ,minWidth:'280px'}}>
                                                    <Box
                                                        sx={{
                                                            display: 'flex',
                                                            justifyContent: 'center',
                                                            alignItems: 'center',
                                                            gap: 1,
                                                            flexWrap: 'wrap'
                                                        }}
                                                    >
                                                        {/* Dropdown Trigger */}
                                                        <Box
                                                            sx={{
                                                                background: 'linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%)',
                                                                cursor: 'pointer',
                                                                padding: '8px 16px',
                                                                borderRadius: 3,
                                                                border: '1px solid #4fc3f7',
                                                                transition: 'all 0.3s ease-in-out',
                                                                '&:hover': {
                                                                    transform: 'translateY(-3px)',
                                                                    boxShadow: '0 8px 25px rgba(79, 195, 247, 0.4)',
                                                                    background: 'linear-gradient(135deg, #b3e5fc 0%, #4fc3f7 100%)'
                                                                },
                                                                display: {  md: 'block' }
                                                            }}
                                                            onClick={(e) => {
                                                                setAnchorEl(e.currentTarget);
                                                                setSelectedUser(user._id || user.id); // Set which user's dropdown is active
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
                                                                Preview <ChevronDown />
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
                                                            <Box
                                                                sx={{
                                                                    background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
                                                                    cursor: 'pointer',
                                                                    padding: '8px 16px',
                                                                    borderRadius: 3,
                                                                    border: '1px solid #66bb6a',
                                                                    transition: 'all 0.3s ease-in-out',
                                                                    '&:hover': {
                                                                        transform: 'translateY(-3px)',
                                                                        boxShadow: '0 8px 25px rgba(102, 187, 106, 0.4)',
                                                                        background: 'linear-gradient(135deg, #c8e6c9 0%, #66bb6a 100%)'
                                                                    },
                                                                    display: {  md: 'block' }
                                                                }}
                                                                onClick={() => router.push(`/legacy-creators/${user._id || user.id}`)}
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        fontSize: '0.75rem',
                                                                        fontWeight: 600,
                                                                        color: '#15803d',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        gap: 0.5
                                                                    }}
                                                                >
                                                                    Details <ExternalLink size={14} />
                                                                </Typography>
                                                            </Box>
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
