'use client';

import React, { useEffect, useState } from 'react';
import LeagcyListing from '@/app/components/trusted/LeagcyListing';
import appServiceInstance from '@/app/services/AppServices';
import { Users, UserCheck, Calendar, TrendingUp, Search, Filter, BarChart3, Mail } from 'lucide-react';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import { useDebounce } from '@/app/hooks/useDebounce';
import Link from 'next/link';

const Page = () => {
    const userInfo = useAppSelector(getUserInfoData);
    const [loading, setLoading] = useState(false);
    const [usersData, setUsersData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const getAllLeagcyUsers = async () => {
        setLoading(true);
        try{
            const response = await appServiceInstance.getAllLeagcyCreator();
            console.log('API Response:', response);
            if(response.status === 200) {
                console.log("Legacy creators data:", response.data.data.legacyCreators);
                const users = response.data.data.legacyCreators;
                console.log('Users array length:', users?.length);
                if (users && users.length > 0) {
                    console.log('First user structure:', users[0]);
                    console.log('User ID fields in first user:', {
                        _id: users[0]._id,
                        id: users[0].id,
                        hasValidId: !!(users[0]._id || users[0].id)
                    });
                }
                setUsersData(users);
            } else {
                console.error('API Error:', response);
            }
        }catch(err){
            console.error('API Call Error:', err);
        }finally{
            setLoading(false);
        }
    }

    useEffect(() => {
        getAllLeagcyUsers();
    },[])

    // Calculate statistics
    const stats = {
        total: usersData.length,
        active: usersData.filter((user: any) => user.invitationStatus === 'accepted').length,
        pending: usersData.filter((user: any) => user.invitationStatus === 'pending').length,
        withObituaries: usersData.filter((user: any) => user.obituaryTypes && user.obituaryTypes.length > 0).length
    };

    return (
        <div className="w-full p-3 sm:p-4 md:p-6">
            {/* Dashboard content - no additional header needed as it's handled by layout */}
            {/* Compact Statistics Overview */}
            <div className="bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] text-white rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 mb-4 sm:mb-6">
                    <div className="flex-1">
                        <div className="inline-flex items-center gap-2 px-2 sm:px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full mb-2">
                            <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span className="font-medium text-xs">Overview</span>
                        </div>
                        <h2 className="text-lg sm:text-xl md:text-2xl font-bold mb-1">
                            Creator Management
                        </h2>
                        <p className="text-white/80 text-xs sm:text-sm">
                            Manage legacy creators and their memorial content
                        </p>
                    </div>
                </div>

                {/* Compact Statistics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    {[
                        { 
                            label: 'Total', 
                            value: stats.total, 
                            icon: Users, 
                            color: 'text-blue-200'
                        },
                        { 
                            label: 'Active', 
                            value: stats.active, 
                            icon: UserCheck, 
                            color: 'text-green-200'
                        },
                        { 
                            label: 'Pending', 
                            value: stats.pending, 
                            icon: Calendar, 
                            color: 'text-yellow-200'
                        },
                        { 
                            label: 'Memorials', 
                            value: stats.withObituaries, 
                            icon: BarChart3, 
                            color: 'text-purple-200'
                        }
                    ].map((stat, index) => (
                        <div key={stat.label} className="text-center">
                            <div className="flex items-center justify-center mb-1 sm:mb-2">
                                <stat.icon className={`w-3 h-3 sm:w-4 sm:h-4 ${stat.color}`} />
                            </div>
                            <div className="text-lg sm:text-xl font-bold mb-1">{stat.value}</div>
                            <div className="text-xs text-white/70 font-medium">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Compact Search and Filter Bar */}
            <div className="bg-white rounded-lg sm:rounded-xl shadow-md border border-gray-100 p-3 sm:p-4 mb-4 sm:mb-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search creators..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 rounded-lg border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 focus:outline-none transition-all duration-300 text-sm sm:text-base"
                        />
                    </div>
                    
                    <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="flex-1 sm:flex-none px-3 py-2 sm:py-2.5 rounded-lg border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 focus:outline-none transition-all duration-300 text-sm sm:text-base"
                        >
                            <option value="all">All Status</option>
                            <option value="accepted">Active</option>
                            <option value="pending">Pending</option>
                            <option value="declined">Declined</option>
                        </select>
                        
                        <button className="flex-1 sm:flex-none px-3 py-2 sm:py-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 hover:shadow-sm transition-all duration-300 flex items-center justify-center gap-2 bg-white text-sm sm:text-base">
                            <Filter className="w-4 h-4" />
                            <span className="hidden sm:inline">More</span>
                            <span className="sm:hidden">Filters</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Legacy Listing Component */}
            <LeagcyListing 
                userData={usersData} 
                loading={loading} 
                searchTerm={debouncedSearchTerm}
                filterStatus={filterStatus}
            />

            {/* Compact Insights Section */}
            <div className="mt-6 sm:mt-8">
                <div className="bg-white rounded-lg sm:rounded-xl shadow-md border border-gray-100 p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-[#425586]/10 rounded-lg flex-shrink-0">
                                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-base sm:text-lg font-bold text-gray-900">Platform Insights</h3>
                                <p className="text-xs sm:text-sm text-gray-600">Key performance metrics</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-3 sm:gap-6">
                            <div className="text-center">
                                <div className="text-lg sm:text-xl font-bold text-blue-600 mb-1">
                                    {((stats.active / Math.max(stats.total, 1)) * 100).toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-600 font-medium">Activation</div>
                            </div>
                            <div className="text-center">
                                <div className="text-lg sm:text-xl font-bold text-green-600 mb-1">
                                    {((stats.withObituaries / Math.max(stats.active, 1)) * 100).toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-600 font-medium">Creation</div>
                            </div>
                            <div className="text-center">
                                <div className="text-lg sm:text-xl font-bold text-purple-600 mb-1">
                                    {stats.total > 0 ? (stats.withObituaries / stats.total * 2.5).toFixed(1) : '0.0'}
                                </div>
                                <div className="text-xs text-gray-600 font-medium">Avg/User</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Page