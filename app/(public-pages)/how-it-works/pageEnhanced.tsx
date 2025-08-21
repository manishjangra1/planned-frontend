"use client";
import React, { useEffect, useState } from 'react'
import Nav from "../../components/frontend/common-components/headerEnhanced";
import HeroBanner from "../../components/frontend/common-components/HeroBanner";
import Footer from "../../components/frontend/common-components/FooterEnhanced";
import ClientStories from "@/app/components/frontend/common-components/ClientStoriesEnhanced";
import LeagacyPlans from "@/app/components/frontend/common-components/LeagacyPlans";
import HowItsWorkEnhanced from "@/app/components/frontend/common-components/HowItsWorkEnhanced";
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

// Default content for better UX
const defaultContent = {
  section1: {
    heading: "How It Works",
    subHeading: "Create and preserve your digital legacy in 4 simple steps",
    btnText: "Get Started",
    bgImg: "/img/hero-background.png"
  },
  section2: {
    heading: "Create a memory legacy that lasts forever",
    description: "Preserve joy, reflect your journey, and share what matters most.",
    features: [
      {
        title: "Sign Up & Create",
        description: "Start your journey with a free account. Set up your profile and begin crafting your digital legacy."
      },
      {
        title: "Upload Memories",
        description: "Add photos, videos, audio recordings, and written stories. Build a rich tapestry of your life experiences."
      },
      {
        title: "Share & Preserve",
        description: "Choose trusted contacts and set conditions for sharing. Your legacy is securely preserved for generations."
      }
    ]
  },
  section3: {
    heading: "See It In Action",
    description: "Watch how easy it is to create and preserve your digital legacy",
    bgImg: "/img/hero-background.png",
    items: [
      {
        title: "Create Beautiful Memory Cards",
        description: "Design stunning digital memory cards with photos, videos, and stories that capture your life's most precious moments.",
        imageUrl: "/img/gallery-13.png"
      },
      {
        title: "Record Your Voice",
        description: "Leave personal audio messages for your loved ones. Your voice carries emotion and authenticity that text cannot capture.",
        imageUrl: "/img/gallery-14.png"
      },
      {
        title: "Build Your Timeline",
        description: "Create an interactive timeline of your life events, milestones, and achievements that tells your complete story.",
        imageUrl: "/img/gallery-15.png"
      }
    ]
  }
};

const Page = () => {
  const [loading, setLoading] = useState(true);
  const [pageData, setPageData] = useState<any>(defaultContent);

  const getContentData = async () => {
    try {
      setLoading(true);
      
      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 5000)
      );
      
      // Create the fetch promise
      const fetchPromise = appServiceInstance.getContentDataBySlug('how-it-works');
      
      // Race between timeout and fetch
      const response = await Promise.race([fetchPromise, timeoutPromise]) as any;
      
      if (response.status === 200) {
        const fetchedContent = response.data?.data?.page?.content || {};
        // Merge fetched content with defaults
        setPageData({
          section1: { ...defaultContent.section1, ...fetchedContent.section1 },
          section2: { ...defaultContent.section2, ...fetchedContent.section2 },
          section3: { ...defaultContent.section3, ...fetchedContent.section3 }
        });
      } else {
        console.log("Using default content");
      }
    } catch (err: any) {
      console.log("Using default content due to:", err.message);
      // Keep default content
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getContentData();
  }, []);

  // Quick loader with smooth transition
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Nav />
        <div className="flex flex-col justify-center items-center h-[70vh]">
          <Loader2 size={50} className="animate-spin text-[#425586] mb-4" />
          <p className="text-gray-600 animate-pulse">Loading your experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Nav />
      
      {/* Enhanced Hero Banner */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10" />
        <HeroBanner
          headline={pageData?.section1?.heading}
          subheadline={pageData?.section1?.subHeading}
          buttonText={pageData?.section1?.btnText}
          backgroundSrc={pageData?.section1?.bgImg}
        />
      </div>
      
      {/* Enhanced How It Works Section */}
      <HowItsWorkEnhanced data={pageData} />
      
      {/* Plans Section with Background */}
      <div className="relative py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="absolute inset-0 bg-[url('/img/pattern.png')] opacity-5" />
        <div className="relative z-10">
          <LeagacyPlans />
        </div>
      </div>
      
      {/* Client Stories Section */}
      <div className="pb-20 bg-white">
        <ClientStories />
      </div>
      
      <Footer />
    </div>
  )
}

export default Page