'use client';

import appServiceInstance from '@/app/services/AppServices';
import React, { useEffect, useState } from 'react'
import ListingData from './ListingData';

const Page = () => {
    const [loading, setLoading] = useState(false);
    const [obituaryData, setObituaryData] = useState([]);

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