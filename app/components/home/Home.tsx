'use client';
import React, { useEffect, useState } from 'react'
import Nav from '../frontend/common-components/headerEnhanced'
import HeroSection from '../frontend/common-components/HeroSectionModern'
import MyLifeMyStorySection from '../frontend/common-components/MyLifeMyStorySectionEnhanced'
import WhyChooseUsSection from '../frontend/common-components/WhyChooseUsEnhanced'
import TimelineSection from '../frontend/common-components/TimelineSectionEnhanced'
import Community from '../frontend/common-components/CommunityEnhanced'
import Services from '../frontend/common-components/ServicesEnhanced'
import dynamic from 'next/dynamic';
const ClientStories = dynamic(() => import('../frontend/common-components/ClientStoriesEnhanced'), { ssr: false })
import LeagacyPlans from '../frontend/common-components/LeagacyPlansEnhanced'
import ScrollToTop from '../frontend/ScrollToTop'
import Footer from '../frontend/common-components/FooterEnhanced'
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const Home = () => {
  const [loading, setLoading] = useState(false); // Start with false to show content immediately
  const [pageData, setPageData] = useState<any>({});
  const [error, setError] = useState<string | null>(null);

  const getContentData = async () => {
    try {
      // Don't set loading to true - let content show immediately
      // Add timeout to prevent endless loading
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 5000)
      );
      
      const fetchPromise = appServiceInstance.getContentDataBySlug('home-page');
      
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
      console.error("Error fetching content:", err.message || "Something went wrong");
      // Don't show error, just use default content
      setPageData({});
    }
  };

  useEffect(() => {
    getContentData();
  }, []);

  // Render the components immediately with pageData (empty object initially)
  return (
    <div>
      
      <ScrollToTop />
      {/* Original Navigation */}
      <Nav />
      
      {/* Wrap components in try-catch for safer rendering */}
      {(() => {
        try {
          return (
            <>
              {/* Hero Section */}
              <HeroSection data={pageData?.section1 || {}} />
              {/* My Life My Story Section */}
              <MyLifeMyStorySection data={pageData?.section2 || {}} />
              <WhyChooseUsSection data={pageData?.section3 || {}} />
              <TimelineSection data={pageData?.section4 || {}} />
              <Services data={pageData?.section5 || {}} />
              <LeagacyPlans data={pageData?.section6 || {}} />
              <ClientStories data={pageData?.section7 || {}} />
              <Community data={pageData || {}} />
              <Footer />
            </>
          );
        } catch (renderError) {
          console.error("Error rendering components:", renderError);
          return (
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Oops! Something went wrong</h2>
                <p className="text-gray-600 mb-4">We're having trouble loading the page content.</p>
                <button 
                  onClick={() => window.location.reload()} 
                  className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          );
        }
      })()}
    </div>
  )
}

export default Home;
