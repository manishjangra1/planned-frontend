"use client";

import React, { useEffect, useState } from 'react'
import Nav from '../../components/frontend/common-components/headerEnhanced'
import HeroBannerEnhanced from '../../components/frontend/common-components/HeroBannerEnhanced'
import FooterEnhanced from '../../components/frontend/common-components/FooterEnhanced'
import ClientStoriesEnhanced from '@/app/components/frontend/common-components/ClientStoriesEnhanced';
import LeagacyPlansEnhanced from '@/app/components/frontend/common-components/LeagacyPlansEnhanced';
import AboutSectionEnhanced from '@/app/components/frontend/common-components/AboutSectionEnhanced';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';

const PageEnhanced = () => {
    const [loading, setLoading] = useState(true);
    const [pageData, setPageData] = useState<any>({});
  
    const getContentData = async () => {
      try {
        setLoading(true);
        const response = await appServiceInstance.getContentDataBySlug('about-us');
        if (response.status === 200) {
          const fetchedContent = response.data?.data?.page?.content || {};
          setPageData(fetchedContent);
        } else {
          toast.error("Failed to fetch content");
        }
      } catch (err: any) {
        console.error(err.message || "Something went wrong");
        toast.error("Error fetching page content.");
      } finally {
        setLoading(false);
      }
    };
  
    useEffect(() => {
      getContentData();
    }, []);
  
    if (loading) {
      return (
        <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-50 to-white">
          <div className="flex flex-col items-center gap-4">
            <Loader2 color='#425586' size={40} className="animate-spin" />
            <div className="text-gray-600 text-sm">Loading your story...</div>
          </div>
        </div>
      );
    }
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30">
      <Nav />
      <HeroBannerEnhanced
        headline={pageData?.section1?.heading}
        subheadline={pageData?.section1?.subHeading}
        buttonText={pageData?.section1?.btnText}
        backgroundSrc={pageData?.section1?.bgImg}
      />
      <AboutSectionEnhanced data={pageData?.section2} section4={pageData?.section4} />
      <LeagacyPlansEnhanced data={pageData?.section3} />
      <div className='pb-8'>
        <ClientStoriesEnhanced />
      </div>
      <FooterEnhanced />
    </div>
  )
}

export default PageEnhanced