'use client';

import React, { useEffect, useState } from 'react';
import LeagcyListing from '@/app/components/trusted/LeagcyListing';
import appServiceInstance from '@/app/services/AppServices';
import { Users, UserCheck, Calendar, TrendingUp, Search, Filter, BarChart3, Mail } from 'lucide-react';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData } from '@/app/store/reducers/life.selector';
import Link from 'next/link';

const Page = () => {
    const userInfo = useAppSelector(getUserInfoData);
    const [loading, setLoading] = useState(false);
    const [usersData, setUsersData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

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
        <div className="w-full">
            {/* Dashboard content - no additional header needed as it's handled by layout */}
            {/* Compact Statistics Overview */}
            <div className="bg-gradient-to-r from-[#425586] via-[#4A90E2] to-[#7B68EE] text-white rounded-2xl p-6 mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-6">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full mb-2">
                            <Users className="w-4 h-4" />
                            <span className="font-medium text-xs">Overview</span>
                        </div>
                        <h2 className="text-2xl font-bold mb-1">
                            Creator Management
                        </h2>
                        <p className="text-white/80 text-sm">
                            Manage legacy creators and their memorial content
                        </p>
                    </div>

                </div>

                {/* Compact Statistics Grid */}
                <div className="grid grid-cols-4 gap-3">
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
                            <div className="flex items-center justify-center mb-2">
                                <stat.icon className={`w-4 h-4 ${stat.color}`} />
                            </div>
                            <div className="text-xl font-bold mb-1">{stat.value}</div>
                            <div className="text-xs text-white/70 font-medium">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Compact Search and Filter Bar */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-4 mb-6">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                    <div className="flex-1 min-w-[280px] relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search creators..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 focus:outline-none transition-all duration-300 text-sm"
                        />
                    </div>
                    
                    <div className="flex gap-2 items-center">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-3 py-2.5 rounded-lg border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 focus:outline-none transition-all duration-300 text-sm"
                        >
                            <option value="all">All Status</option>
                            <option value="accepted">Active</option>
                            <option value="pending">Pending</option>
                            <option value="declined">Declined</option>
                        </select>
                        
                        <button className="px-3 py-2.5 rounded-lg border border-gray-200 hover:bg-gray-50 hover:shadow-sm transition-all duration-300 flex items-center gap-2 bg-white text-sm">
                            <Filter className="w-4 h-4" />
                            More
                        </button>
                    </div>
                </div>
            </div>

            {/* Legacy Listing Component */}
            <LeagcyListing userData={usersData} loading={loading} />

            {/* Compact Insights Section */}
            <div className="mt-8">
                <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-[#425586]/10 rounded-lg">
                                <TrendingUp className="w-5 h-5 text-[#425586]" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Platform Insights</h3>
                                <p className="text-sm text-gray-600">Key performance metrics</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-6">
                            <div className="text-center">
                                <div className="text-xl font-bold text-blue-600 mb-1">
                                    {((stats.active / Math.max(stats.total, 1)) * 100).toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-600 font-medium">Activation</div>
                            </div>
                            <div className="text-center">
                                <div className="text-xl font-bold text-green-600 mb-1">
                                    {((stats.withObituaries / Math.max(stats.active, 1)) * 100).toFixed(1)}%
                                </div>
                                <div className="text-xs text-gray-600 font-medium">Creation</div>
                            </div>
                            <div className="text-center">
                                <div className="text-xl font-bold text-purple-600 mb-1">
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