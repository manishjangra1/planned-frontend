"use client";

import React, { useEffect, useState } from 'react'
import Nav from '../../components/frontend/common-components/headerEnhanced'
import HeroBanner from '../../components/frontend/common-components/HeroBanner'
import Footer from '../../components/frontend/common-components/FooterEnhanced'
import ClientStories from '@/app/components/frontend/common-components/ClientStories';
import LeagacyPlans from '@/app/components/frontend/common-components/LeagacyPlans';
import AboutSectionEnhanced from '@/app/components/frontend/common-components/AboutSectionEnhanced';
import { Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';

const Page = () => {
    const [loading, setLoading] = useState(false); // Don't block page render
    const [pageData, setPageData] = useState<any>({});
  
    const getContentData = async () => {
      try {
        // Don't set loading to true - let page render immediately
        // Add timeout to prevent endless loading
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Request timeout')), 5000)
        );
        
        const fetchPromise = appServiceInstance.getContentDataBySlug('about-us');
        
        const response = await Promise.race([fetchPromise, timeoutPromise]) as any;
        
        if (response?.status === 200) {
          const fetchedContent = response.data?.data?.page?.content || {};
          setPageData(fetchedContent);
        } else {
          // Use default data if API fails
          console.log("Using default content");
          setPageData({});
        }
      } catch (err: any) {
        console.error(err.message || "Something went wrong");
        // Don't show error toast, just use default content
        setPageData({});
      } finally {
        setLoading(false);
      }
    };
  
    useEffect(() => {
      getContentData();
    }, []);
  
    // Don't show loader - render page immediately
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30">
      <Nav />
      <HeroBanner
        headline={pageData?.section1?.heading}
        subheadline={pageData?.section1?.subHeading}
        buttonText={pageData?.section1?.btnText}
        backgroundSrc={pageData?.section1?.bgImg}
      />
      <AboutSectionEnhanced data={pageData?.section2} section4={pageData?.section4} />
      <LeagacyPlans data={pageData?.section3} />
      <div className='pb-8'>
        <ClientStories />
      </div>
      <Footer />
    </div>
  )
}

export default Page
