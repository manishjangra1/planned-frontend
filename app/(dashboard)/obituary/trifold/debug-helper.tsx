'use client';

import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/app/store/store';
import Cookies from 'js-cookie';

export default function DebugHelper() {
    const [authToken, setAuthToken] = useState<string | null>(null);
    const user = useSelector((state: RootState) => state.lifeReducer);
    
    useEffect(() => {
        // Check for auth token in cookies (correct location)
        const token = Cookies.get('token');
        setAuthToken(token || null);
        
        // Log current user state
        console.log('=== DEBUG INFO ===');
        console.log('User from Redux:', user);
        console.log('Auth Token exists:', !!token);
        console.log('Token preview:', token ? token.substring(0, 20) + '...' : 'No token');
        
        // Check if user has correct role
        if (user?.userinfo?.role) {
            console.log('User Role:', user.userinfo.role);
            console.log('Is Legacy Creator:', user.userinfo.role.name === 'legacy_creator');
        } else {
            console.log('No role information found');
        }
        
        // Test API connection
        testAPIConnection();
    }, [user]);
    
    const testAPIConnection = async () => {
        try {
            const token = Cookies.get('token');
            console.log('Testing API with token:', token ? 'Token exists' : 'No token found');
            
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/profile`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('API Connection Test - SUCCESS');
                console.log('Profile data:', data);
            } else {
                console.error('API Connection Test - FAILED');
                console.error('Status:', response.status);
                const text = await response.text();
                console.error('Response:', text);
            }
        } catch (error) {
            console.error('API Connection Test - ERROR:', error);
        }
    };
    
    const testObituaryCreate = async () => {
        console.log('Testing obituary creation...');
        
        const testData = {
            type: 'trifold',
            content: {
                page1: {
                    section1: { bgImg: '', tagQuote: 'Test Quote' },
                    section2: { 
                        heading: 'Test Service', 
                        date: 'Jan 1, 2025', 
                        visitation: '10:00 AM', 
                        service: '11:00 AM', 
                        location: 'Test Location', 
                        eventList: [{ label: 'Test Event', description: 'Test Description' }] 
                    },
                    section3: { 
                        name: 'Test Name', 
                        description: 'Test Description', 
                        bgImg: '', 
                        DOB: 'Jan 1, 1950', 
                        DOD: 'Dec 31, 2024' 
                    },
                },
                page2: {
                    section1: { bgImg1: '', bgImg2: '', heading: 'Test Heading', description: 'Test Description' },
                    section2: { heading: 'Test Heading 2', bgImg: '', description: 'Test Description 2' },
                    section3: { heading: 'Test Heading 3', description: 'Test Description 3', bgImg1: '', bgImg2: '' },
                },
            }
        };
        
        try {
            const token = Cookies.get('token');
            console.log('Creating obituary with token:', token ? 'Token exists' : 'No token found');
            
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/obituaries`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(testData)
            });
            
            console.log('Response status:', response.status);
            const result = await response.json();
            console.log('Response data:', result);
            
            if (response.ok) {
                console.log('✅ Obituary created successfully!');
                console.log('Obituary ID:', result.data?.obituary?._id);
            } else {
                console.error('❌ Failed to create obituary:', result.message);
            }
        } catch (error) {
            console.error('❌ Error creating obituary:', error);
        }
    };
    
    return (
        <div className="fixed bottom-4 right-4 bg-white border-2 border-blue-500 rounded-lg p-4 shadow-lg z-50 max-w-sm">
            <h3 className="font-bold text-sm mb-2">Debug Helper</h3>
            <div className="text-xs space-y-1">
                <p>Auth Token: {authToken ? '✅ Present' : '❌ Missing'}</p>
                <p>User ID: {user?.userinfo?._id || 'Not loaded'}</p>
                <p>Role: {user?.userinfo?.role?.name || 'No role'}</p>
                <p className={user?.userinfo?.role?.name === 'legacy_creator' ? 'text-green-600' : 'text-red-600'}>
                    Is Legacy Creator: {user?.userinfo?.role?.name === 'legacy_creator' ? 'Yes ✅' : 'No ❌'}
                </p>
            </div>
            <button 
                onClick={testObituaryCreate}
                className="mt-2 px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
            >
                Test Create Obituary
            </button>
            <p className="text-xs mt-2 text-gray-500">Check console for details</p>
        </div>
    );
}