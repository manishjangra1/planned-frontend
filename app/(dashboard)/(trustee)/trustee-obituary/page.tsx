'use client';

import appServiceInstance from '@/app/services/AppServices';
import React, { useEffect, useState } from 'react'
import ListingData from './ListingData';
import { useTrustedContactAccess } from '@/app/hooks/useTrustedContactAccess';

const Page = () => {
    const [loading, setLoading] = useState(false);
    const [obituaryData, setObituaryData] = useState([]);
    const { hasAccess, isValidating } = useTrustedContactAccess();

    const getAllObituary = async () => {
        setLoading(true);
        try {
            const response = await appServiceInstance.getAllObituaryByTrustee();
            if (response.status === 200) {
                setObituaryData(response.data.data.obituaries);
            }
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getAllObituary();
    }, [])

    // Show loading while validating access
    if (isValidating) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto mb-4"></div>
                    <p className="text-gray-600">Verifying access...</p>
                </div>
            </div>
        );
    }

    // Don't render anything if access is denied (redirect will happen in hook)
    if (hasAccess === false) {
        return null;
    }

    if (loading) {
        return <div>Loading...</div>
    }

    return (
        <div>
            <ListingData obituaryData={obituaryData} loading={loading} />
        </div>
    )
}

export default Page