'use client'
import React from 'react'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import { Tooltip, Box, Typography, Avatar } from '@mui/material';
import { ExternalLink, Link, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';

const ListingData = ({ obituaryData, loading }: any) => {
    const router = useRouter();

    return (
        <Box sx={{
            padding: { xs: 2, md: 3 },
            backgroundColor: '#fafafa',
            minHeight: '100vh'
        }}>
            {/* Header Section */}
            {/* <Box sx={{ marginBottom: 3 }}>
                <Box sx={{
                    backgroundColor: 'white',
                    borderRadius: 3,
                    padding: 2,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    border: '1px solid #e2e8f0',
                    marginBottom: 2
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip
                            label={`${obituaryData?.length || 0} Total Users`}
                            color="primary"
                            variant="outlined"
                            sx={{
                                fontWeight: 600,
                                backgroundColor: '#eff6ff',
                                borderColor: '#3b82f6'
                            }}
                        />
                        <Chip
                            label="Active Session"
                            color="success"
                            variant="filled"
                            size="small"
                            sx={{ fontWeight: 500 }}
                        />
                    </Box>
                </Box>
            </Box> */}

            {/* Main Content */}
            <Box>
                {!loading && obituaryData?.length === 0 ? (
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
                        borderRadius: 3,
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)'
                    }}>
                        <TableContainer sx={{ maxHeight: 440 }}>
                            <Table stickyHeader aria-label="user management table">
                                <TableHead>
                                    <TableRow>
                                        {['User', 'Email', 'Obituary Type', 'Content Status', 'Created At', 'Action'].map((head, i) => (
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
                                        obituaryData.map((item: any, index: any) => (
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
                                                <TableCell align="left" sx={{ padding: '16px' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                        <strong>{index+1}.</strong>
                                                        {/* <Avatar sx={{
                                                            width: 32,
                                                            height: 32,
                                                            backgroundColor: '#3b82f6',
                                                            fontSize: '0.875rem',
                                                            fontWeight: 600
                                                        }}>
                                                            {item.user.name?.charAt(0)?.toUpperCase() || "U"}
                                                        </Avatar> */}
                                                        <Typography sx={{
                                                            fontWeight: 600,
                                                            color: '#1e293b',
                                                            textTransform: 'capitalize'
                                                        }}>
                                                            {item?.user.name || "Unnamed"}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="left" sx={{ color: '#64748b', padding: '16px' }}>
                                                        {item.user.email || "N/A"}
                                                </TableCell>
                                                <TableCell align="left" sx={{ color: '#64748b', padding: '16px' }}>
                                                    <div className={`inline-flex capitalize items-center px-3 py-1 ${item?.type === 'trifold' ? 'bg-blue-100 text-blue-800' : item?.type === 'audio' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'} text-sm font-medium rounded-full shadow-sm`}>
                                                        {item?.type}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="left" sx={{ padding: '16px' }}>
                                                    <div className="inline-flex capitalize items-center px-3 py-1 bg-gray-100 text-gray-800 text-sm font-medium rounded-full shadow-sm">
                                                        {item?.contentStatus}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="left" sx={{ padding: '16px' }}>
                                                    <div className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full shadow-sm">
                                                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A'}
                                                        {/* {item.createdAt} */}
                                                    </div>
                                                </TableCell>
                                                <TableCell align="center" sx={{ padding: '16px' }}>
                                                    <Box sx={{
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        alignItems: 'center',
                                                        gap: 1,
                                                        flexWrap: 'wrap'
                                                    }}>
                                                        <Tooltip title="Preview Profile" placement="top">
                                                            <Box
                                                                sx={{
                                                                    background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                                                                    cursor: 'pointer',
                                                                    padding: '5px 16px',
                                                                    borderRadius: 2,
                                                                    border: '1px solid #93c5fd',
                                                                    transition: 'all 0.2s ease-in-out',
                                                                    '&:hover': {
                                                                        transform: 'translateY(-2px)',
                                                                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                                                                        background: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 100%)'
                                                                    },
                                                                    display: { xs: 'none', md: 'block' }
                                                                }}
                                                                onClick={() => window.open(`/trustee-preview/${item?._id || item?.id}`, '_blank')}
                                                            >
                                                                <Typography sx={{
                                                                    fontSize: '0.75rem',
                                                                    fontWeight: 600,
                                                                    color: '#1d4ed8',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.5
                                                                }}>
                                                                    Preview <Link size={14} />
                                                                </Typography>
                                                            </Box>
                                                        </Tooltip>
                                                        <Tooltip title="User Detail" placement="top">
                                                            <Box
                                                                sx={{
                                                                    background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
                                                                    cursor: 'pointer',
                                                                    padding: '8px 16px',
                                                                    borderRadius: 2,
                                                                    border: '1px solid #86efac',
                                                                    transition: 'all 0.2s ease-in-out',
                                                                    '&:hover': {
                                                                        transform: 'translateY(-2px)',
                                                                        boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)',
                                                                        background: 'linear-gradient(135deg, #bbf7d0 0%, #86efac 100%)'
                                                                    },
                                                                    display: { xs: 'none', md: 'block' }
                                                                }}
                                                                onClick={() => router.push(`/legacy-creators/${item._id || item.id}`)}
                                                            >
                                                                <Typography sx={{
                                                                    fontSize: '0.75rem',
                                                                    fontWeight: 600,
                                                                    color: '#15803d',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.5
                                                                }}>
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

export default ListingData
