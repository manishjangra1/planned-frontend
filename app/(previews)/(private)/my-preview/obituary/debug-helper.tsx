'use client';

import { useEffect, useState } from 'react';
import appServiceInstance from '@/app/services/AppServices';

export default function DebugHelper() {
    const [debugData, setDebugData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDebugData = async () => {
            try {
                const res = await appServiceInstance.getObituaryContent('trifold');
                console.log('🔍 Debug - Full API Response:', res);
                
                if (res?.data?.data?.obituaries?.[0]) {
                    const obituary = res.data.data.obituaries[0];
                    console.log('📄 Debug - Obituary Data:', obituary);
                    console.log('📊 Debug - Content Structure:', obituary.content);
                    
                    setDebugData({
                        hasData: true,
                        id: obituary._id,
                        type: obituary.type,
                        hasContent: !!obituary.content,
                        hasPage1: !!obituary.content?.page1,
                        hasPage2: !!obituary.content?.page2,
                        name: obituary.content?.page1?.section3?.name || 'No name',
                        images: {
                            page1Section1: obituary.content?.page1?.section1?.bgImg ? '✅' : '❌',
                            page1Section3: obituary.content?.page1?.section3?.bgImg ? '✅' : '❌',
                            page2Section1Img1: obituary.content?.page2?.section1?.bgImg1 ? '✅' : '❌',
                            page2Section1Img2: obituary.content?.page2?.section1?.bgImg2 ? '✅' : '❌',
                            page2Section2: obituary.content?.page2?.section2?.bgImg ? '✅' : '❌',
                            page2Section3Img1: obituary.content?.page2?.section3?.bgImg1 ? '✅' : '❌',
                            page2Section3Img2: obituary.content?.page2?.section3?.bgImg2 ? '✅' : '❌',
                        }
                    });
                } else {
                    setDebugData({ hasData: false });
                }
            } catch (error) {
                console.error('Debug fetch error:', error);
                setDebugData({ hasData: false, error: true });
            } finally {
                setLoading(false);
            }
        };

        fetchDebugData();
    }, []);

    if (loading) return null;

    return (
        <div className="fixed bottom-4 right-4 bg-black/80 text-white p-4 rounded-lg max-w-sm text-xs z-50 no-print">
            <h3 className="font-bold mb-2">🔍 Debug Info</h3>
            {debugData?.hasData ? (
                <>
                    <p>✅ Data Found</p>
                    <p>ID: {debugData.id?.substring(0, 10)}...</p>
                    <p>Name: {debugData.name}</p>
                    <p>Content: {debugData.hasContent ? '✅' : '❌'}</p>
                    <p>Page1: {debugData.hasPage1 ? '✅' : '❌'}</p>
                    <p>Page2: {debugData.hasPage2 ? '✅' : '❌'}</p>
                    <div className="mt-2">
                        <p className="font-bold">Images:</p>
                        <p className="ml-2">P1S1: {debugData.images.page1Section1}</p>
                        <p className="ml-2">P1S3: {debugData.images.page1Section3}</p>
                        <p className="ml-2">P2S1-1: {debugData.images.page2Section1Img1}</p>
                        <p className="ml-2">P2S1-2: {debugData.images.page2Section1Img2}</p>
                        <p className="ml-2">P2S2: {debugData.images.page2Section2}</p>
                        <p className="ml-2">P2S3-1: {debugData.images.page2Section3Img1}</p>
                        <p className="ml-2">P2S3-2: {debugData.images.page2Section3Img2}</p>
                    </div>
                </>
            ) : (
                <p>❌ {debugData?.error ? 'Error fetching data' : 'No data found'}</p>
            )}
        </div>
    );
}