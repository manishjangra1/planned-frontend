"use client"
import { useState, useEffect, useMemo, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import appServiceInstance from "@/app/services/AppServices"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { memorialMessageService } from "@/app/services/memorialMessageService"
import PreviewBar from "@/app/components/memorial/PreviewBar"
import MemorialView from "@/app/components/memorial/MemorialView"
import {
  adaptProfileData,
  adaptMediaData,
  adaptTimelineData,
  adaptSlideshowData,
  adaptObituaryData,
  adaptMemorialMessages,
} from "@/app/utils/memorialDataAdapter"
import type { MemorialMessage } from "@/app/components/memorial/types"
import SlideShowPreview from "./SlideShowPreview"

function MemorialPageContent() {
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [galleryData, setGalleryData] = useState<any>([]);
  const [timelineData, setTimelineData] = useState<any>([]);
  const [slideshowData, setSlideshowData] = useState<any>(null);
  const [obituariesData, setObituariesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const previewOption = searchParams.get('option');

  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [memorialMessages, setMemorialMessages] = useState<MemorialMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      const [profileRes, mediaRes, timelineRes, contentRes, obituaryRes] = await Promise.allSettled([
        appServiceInstance.getUserInfo(),
        appServiceInstance.getAllMedia({}),
        appServiceInstance.getTimeline(),
        appServiceInstance.getContent(),
        appServiceInstance.getUserAllObituaries(),
      ]);

      const profileResult = profileRes.status === 'fulfilled' ? profileRes.value : null;
      const mediaResult = mediaRes.status === 'fulfilled' ? mediaRes.value : null;
      const timelineResult = timelineRes.status === 'fulfilled' ? timelineRes.value : null;
      const contentResult = contentRes.status === 'fulfilled' ? contentRes.value : null;
      const obituaryResult = obituaryRes.status === 'fulfilled' ? obituaryRes.value : null;

      // Adapt profile data
      let hasValidUserData = false;
      if (profileResult && profileResult.status === 200) {
        const userData = adaptProfileData(profileResult);
        if (userData && Object.keys(userData).length > 0 && userData.name) {
          setProfileData(userData);
          hasValidUserData = true;

          // Set like data from profile
          const profileId = userData.id || userData._id;
          if (userData.likeCount !== undefined) {
            setLikeCount(userData.likeCount);
          }
          if (profileId) {
            const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
            setIsLiked(!!likedProfiles[profileId]);
          }

          // Fetch memorial messages
          if (profileId) {
            setLoadingMessages(true);
            try {
              const messagesRes = await memorialMessageService.getMessages(profileId);
              setMemorialMessages(adaptMemorialMessages(messagesRes, profileId));
            } catch {
              // Ignore message fetch errors
            } finally {
              setLoadingMessages(false);
            }
          }
        }
      }

      // If user has a public profile slug, fetch data from the same endpoint
      // the public page uses so stats and content match exactly.
      const slug = hasValidUserData
        ? (profileResult?.data?.data?.publicProfileSlug || profileResult?.data?.publicProfileSlug)
        : null;

      if (slug) {
        try {
          const publicRes = await appServiceInstance.handleFetchFromSlug(slug);
          if (publicRes?.status === 200) {
            const pubData = publicRes.data?.data;
            setGalleryData(pubData?.gallery || []);
            setTimelineData(pubData?.timeline || []);
            const slideshow = pubData?.content?.find((e: any) => e.type === 'slideshow');
            if (slideshow) {
              setSlideshowData({
                title: slideshow.title || '',
                description: slideshow.description || '',
                mediaIds: slideshow.mediaIds || [],
                slideShowMetaData: slideshow.slideShowMetaData || slideshow.slideshowMetaData || {},
              });
            } else {
              setSlideshowData(adaptSlideshowData(contentResult));
            }
            // Fetch obituaries from slug endpoint too
            try {
              const obituariesRes = await appServiceInstance.getObituariesByProfileSlug(slug);
              if (obituariesRes?.status === 200) {
                setObituariesData(obituariesRes.data?.data?.obituaries || []);
              } else {
                const { obituaries } = adaptObituaryData(obituaryResult);
                setObituariesData(obituaries);
              }
            } catch {
              const { obituaries } = adaptObituaryData(obituaryResult);
              setObituariesData(obituaries);
            }
          } else {
            // Slug endpoint failed, fall back to authenticated endpoints
            setGalleryData(adaptMediaData(mediaResult));
            setTimelineData(adaptTimelineData(timelineResult));
            setSlideshowData(adaptSlideshowData(contentResult));
            const { obituaries } = adaptObituaryData(obituaryResult);
            setObituariesData(obituaries);
          }
        } catch {
          // Slug endpoint failed, fall back to authenticated endpoints
          setGalleryData(adaptMediaData(mediaResult));
          setTimelineData(adaptTimelineData(timelineResult));
          setSlideshowData(adaptSlideshowData(contentResult));
          const { obituaries } = adaptObituaryData(obituaryResult);
          setObituariesData(obituaries);
        }
      } else {
        // No slug available, use authenticated endpoints
        setGalleryData(adaptMediaData(mediaResult));
        setTimelineData(adaptTimelineData(timelineResult));
        setSlideshowData(adaptSlideshowData(contentResult));
        const { obituaries } = adaptObituaryData(obituaryResult);
        setObituariesData(obituaries);
      }

      // Fallback to mock data if no valid user data
      if (!hasValidUserData) {
        loadMockData();
      }
    } catch (error: any) {
      console.error("Error fetching data:", error);
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    setProfileData({
      _id: 'demo123',
      name: 'John Anderson',
      dateOfBirth: '1950-03-15',
      dateOfDeath: '2023-12-20',
      description: 'A devoted father, loving husband, and passionate educator who touched countless lives through 40 years of teaching.',
      quote: 'Education is not the filling of a pail, but the lighting of a fire.',
      profileImage: { downloadUrl: '/img/profile.jpg' },
    });
    setTimelineData([
      { _id: '1', year: 1950, title: 'Born in San Francisco', description: 'Started a journey that would touch many lives' },
      { _id: '2', year: 1972, title: 'Graduated from Stanford', description: 'Earned degree in Education with honors' },
      { _id: '3', year: 1974, title: 'Married Sarah', description: 'Found the love of his life and best friend' },
      { _id: '4', year: 2023, title: 'Peaceful Passing', description: 'Surrounded by loved ones, left a lasting legacy' },
    ]);
    setGalleryData([]);
    setSlideshowData(null);
    setObituariesData([]);
  };

  const handleLike = () => {
    const profileId = profileData?.id || profileData?._id;
    if (!profileId) return;

    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    setLikeCount(prev => newLikedState ? prev + 1 : Math.max(0, prev - 1));

    const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
    if (newLikedState) {
      likedProfiles[profileId] = true;
    } else {
      delete likedProfiles[profileId];
    }
    localStorage.setItem('likedProfiles', JSON.stringify(likedProfiles));
  };

  const handleTributeModalSubmit = async (data: { name: string; message: string }) => {
    const profileId = profileData?.id || profileData?._id;
    if (!profileId) {
      toast.error('Unable to add message: Profile not found');
      return;
    }

    const newMsg = await memorialMessageService.createMessage({
      profileId,
      name: data.name,
      message: data.message
    });

    if (newMsg) {
      const messageToAdd = {
        _id: newMsg._id || Date.now().toString(),
        profileId: newMsg.profileId || profileId,
        name: newMsg.name || data.name,
        message: newMsg.message || data.message,
        isApproved: newMsg.isApproved,
        isVisible: newMsg.isVisible,
        createdAt: newMsg.createdAt,
        formattedDate: newMsg.formattedDate || 'Just now'
      };
      setMemorialMessages(prev => [messageToAdd, ...prev]);
      toast.success('Your message has been added');
    } else {
      toast.error('Failed to add message. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6">
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-[#425586] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-sm sm:text-base text-gray-600 font-medium">Loading memorial...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center p-4">
        <div className="text-center bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-md w-full">
          <p className="text-gray-600 mb-6 text-sm sm:text-base">No profile data available</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl hover:shadow-lg transition text-sm sm:text-base"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition text-sm sm:text-base"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (previewOption === 'slideshow' && slideshowData) {
    return (
      <div className="min-h-screen bg-black flex flex-col">
        <PreviewBar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-6xl mx-auto">
            <SlideShowPreview
              slideshowData={slideshowData}
              currentSlides={slideshowData.mediaIds || []}
              backgroundMusic={slideshowData.slideShowMetaData?.backgroundMusic || []}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PreviewBar />

      <MemorialView
        profileData={profileData}
        timelineData={timelineData}
        galleryData={galleryData}
        slideshowData={slideshowData}
        obituariesData={obituariesData}
        memorialMessages={memorialMessages}
        loading={false}
        loadingMessages={loadingMessages}
        enableLikes={false}
        enableTributes={false}
        showQRCode={true}
        likeCount={likeCount}
        isLiked={isLiked}
        onTributeModalSubmit={handleTributeModalSubmit}
      />
    </div>
  );
}

export default function EnhancedMemorialPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6">
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-[#425586] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-sm sm:text-base text-gray-600 font-medium">Loading preview...</p>
        </div>
      </div>
    }>
      <MemorialPageContent />
    </Suspense>
  );
}
