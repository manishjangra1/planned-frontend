'use client';

import React, { useEffect, useState } from 'react';
import Nav from '@/app/components/frontend/common-components/header';
import Footer from '@/app/components/frontend/common-components/Footer';
import appServiceInstance from '@/app/services/AppServices';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';

const TriFoldObituary = dynamic(() => import('@/app/components/obituary/TrifoldObituary'), { ssr: false });
const VideoObituary = dynamic(() => import('@/app/components/obituary/VideoObituary'), { ssr: false });
const VoiceObituary = dynamic(() => import('@/app/components/obituary/VoiceObituary'), { ssr: false });
const BookletObituary = dynamic(() => import('@/app/components/obituary/BookletObituary'), { ssr: false });

const Page = () => {
  const [loading, setLoading] = useState(false);
  const [obituaries, setObituaries] = useState([]);
  const params = useSearchParams();

  const userId = params.get('userId');
  const type = params.get('type'); // Ensure ?type=trifold or ?type=video or ?type=audio is passed in URL

  const fetchData = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await appServiceInstance.getObituaryContentByAdmin(userId);
      if (response.status === 200) {
        setObituaries(response.data.data.obituaries || []);
      }
    } catch (error: any) {
      console.log(error?.message || 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  const matchedObituary = obituaries.find((item: any) => item.type === type);
  console.log('Admin preview obituaries:', obituaries);
  console.log('Matched obituary:', matchedObituary);

  if (loading || !userId) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#00AFE5]"></div>
      </div>
    );
  }
 
  return (
    <div>
      <Nav  className='bg-[#4255860D]' menuColorClass='!text-[#0F1419]'/>
      
      <div className='md:h-[180px] h-[110px]' />
      <div className="">
        {type === 'trifold' && matchedObituary && (
          <TriFoldObituary data={matchedObituary} loading={loading} />
        )}
        {type === 'video' && matchedObituary && (
          <VideoObituary data={matchedObituary} loading={loading} />
        )}
        {type === 'audio' && matchedObituary && (
          <VoiceObituary data={matchedObituary} loading={loading} />
        )}
        {type === 'booklet' && matchedObituary && (
          <BookletObituary data={matchedObituary} loading={loading} />
        )}
        {/* {!matchedObituary && !loading && (
          <div className="text-center text-gray-700 font-medium py-12">
            No matching obituary found.
          </div>
        )} */}
      </div>
      <Footer />
    </div>
  );
};

export default Page;
