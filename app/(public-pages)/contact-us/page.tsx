"use client";

import React, { useEffect, useState } from 'react'
import Nav from '../../components/frontend/common-components/headerEnhanced'
import HeroBanner from '../../components/frontend/common-components/HeroBanner'
import Footer from '../../components/frontend/common-components/FooterEnhanced'
import dynamic from 'next/dynamic';
const ClientStories = dynamic(() => import('@/app/components/frontend/common-components/ClientStories'), { ssr: false });
import ContactUsEnhanced from '@/app/components/frontend/common-components/ContactUsEnhanced';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';


const Page = () => {
   const [loading, setLoading] = useState(false);
   const [pageData, setPageData] = useState<any>({});

   const getContentData = async () => {
      try {
         // Don't set loading to true - let page render immediately
         const response = await appServiceInstance.getContentDataBySlug("contact-us");
         if (response.status === 200 && response.data?.data?.page?.content) {
            setPageData(response.data?.data?.page?.content || {});
         } else {
            toast.error("Failed to fetch content or content is empty.");
            setPageData({}); // Ensure pageData is empty object if content is not found
         }
      } catch (err: any) {
         console.error(err.message || "Something went wrong");
         toast.error("Error fetching page content.");
         setPageData({}); // Ensure pageData is empty object on error
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      getContentData();
   }, []);

   // Don't block page render with loading screen
   // if (loading) {
   //    return (
   //       <div className="flex justify-center items-center h-screen">
   //          <Loader2 color="blue" size={50} className="animate-spin text-gray-500" />
   //       </div>
   //    );
   // }


   return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30">
         <Nav />
         <HeroBanner
            headline={pageData?.section1?.heading || "Contact Us"}
            subheadline={pageData?.section1?.subHeading || "We're here to help"}
            buttonText={pageData?.section1?.btnText || "Get Started"}
            backgroundSrc={pageData?.section1?.bgImg || "/img/memorial.avif"} // Fallback image
         />
         <ContactUsEnhanced />

         <div className='pb-16 md:pb-20'>
            <ClientStories />
         </div>
         <Footer />
      </div>
   )
}

export default Page