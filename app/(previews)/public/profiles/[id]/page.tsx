"use client"
import { useState, useEffect } from "react"
import PublicBar from "@/app/components/memorial/PublicBar"
import appServiceInstance from "@/app/services/AppServices"
import { ExternalLink } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { memorialMessageService, type MemorialMessage } from "@/app/services/memorialMessageService"
import MemorialView from "@/app/components/memorial/MemorialView"

export default function MemorialPage() {
  const params = useParams();
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>({})
  const [timelineData, setTimelineData] = useState([])
  const [galleryData, setGalleryData] = useState([])
  const [slideshowData, setSlideshowData] = useState<any>(null);
  const [obituariesData, setObituariesData] = useState([]);
  const [showNotPublishedPopup, setShowNotPublishedPopup] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [memorialMessages, setMemorialMessages] = useState<MemorialMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [loading, setLoading] = useState({
    profile: false,
    timeline: false,
    gallery: false,
    obituaries: false,
  })

  const fetchMemorialMessages = async (profileId: string) => {
    setLoadingMessages(true);
    try {
      const messagesRes: any = await memorialMessageService.getMessages(profileId);
      const validMessages = Array.isArray(messagesRes) ? messagesRes : (messagesRes.messages || []);
      setMemorialMessages(validMessages);
    } catch (error) {
      console.error('Error fetching memorial messages:', error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleLike = () => {
    const profileId = profileData?._id || profileData?.id;
    if (!profileId) return;

    const newLikedState = !isLiked;
    setIsLiked(newLikedState);

    const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
    if (newLikedState) {
      likedProfiles[profileId] = true;
      setLikeCount(prev => prev + 1);
      toast.success('Memorial profile liked');
    } else {
      delete likedProfiles[profileId];
      setLikeCount(prev => Math.max(0, prev - 1));
    }
    localStorage.setItem('likedProfiles', JSON.stringify(likedProfiles));
  };

  const handleTributeModalSubmit = async (data: { name: string; message: string }) => {
    const profileId = profileData?.id || profileData?._id;
    if (!profileId) {
      toast.error('Unable to add tribute: Profile not found');
      return;
    }

    const newMsg = await memorialMessageService.createMessage({
      profileId,
      name: data.name,
      message: data.message
    });

    if (newMsg) {
      setMemorialMessages(prev => [newMsg, ...prev]);
      toast.success('Your tribute has been added');
    } else {
      toast.error('Failed to add tribute. Please try again.');
    }
  };

  const fetchAllData = async () => {
    setLoading({ profile: true, timeline: true, gallery: true, obituaries: true });
    try {
      const response = await appServiceInstance.handleFetchFromSlug(params.id as string);

      if (response?.status === 200) {
        const profile = response.data?.data?.profile;
        const timeline = response.data?.data?.timeline || [];
        const gallery = response.data?.data?.gallery || [];
        const slideshow = response?.data?.data?.content?.find((e: any) => e.type === 'slideshow');

        setProfileData(profile);
        setTimelineData(timeline);
        setGalleryData(gallery);
        if (slideshow) {
          setSlideshowData({
            title: slideshow.title || '',
            description: slideshow.description || '',
            mediaIds: slideshow.mediaIds || [],
            slideshowMetaData: slideshow.slideshowMetaData || {},
          });
        }

        // Fetch obituaries
        try {
          const obituariesResponse = await appServiceInstance.getObituariesByProfileSlug(params.id as string);
          if (obituariesResponse?.status === 200) {
            setObituariesData(obituariesResponse.data?.data?.obituaries || []);
          }
        } catch {
          setObituariesData([]);
        }

        // Fetch messages and likes
        if (profile?._id || profile?.id) {
          fetchMemorialMessages(profile._id || profile.id);

          const profileId = profile._id || profile.id;
          const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
          const isPreviouslyLiked = !!likedProfiles[profileId];
          setIsLiked(isPreviouslyLiked);

          const serverLikeCount = profile.likeCount || 0;
          setLikeCount(isPreviouslyLiked ? serverLikeCount + 1 : serverLikeCount);
        }
      } else if (response?.status === 404) {
        setShowNotPublishedPopup(true);
      }
    } catch (err: any) {
      console.error("Error fetching data:", err.message);
    } finally {
      setLoading({ profile: false, timeline: false, gallery: false, obituaries: false });
    }
  };

  useEffect(() => {
    fetchAllData()
  }, [])

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PublicBar />

      <MemorialView
        profileData={profileData}
        timelineData={timelineData}
        galleryData={galleryData}
        slideshowData={slideshowData}
        obituariesData={obituariesData}
        memorialMessages={memorialMessages}
        loading={loading.profile}
        loadingMessages={loadingMessages}
        enableLikes={true}
        enableTributes={true}
        showQRCode={true}
        likeCount={likeCount}
        isLiked={isLiked}
        onLike={handleLike}
        onTributeModalSubmit={handleTributeModalSubmit}
      />

      {/* Not Published Popup */}
      {showNotPublishedPopup && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg sm:rounded-[10px] shadow-2xl p-6 sm:p-8 w-full max-w-sm sm:max-w-md text-center animate-fade-in">
            <div className="flex justify-center mb-3 sm:mb-4">
              <svg
                className="w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] md:w-[150px] md:h-[150px] text-[#425586]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-.01-12a9 9 0 100 18 9 9 0 000-18z"
                />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#425586] mb-3 sm:mb-4">Page Not Published</h2>
            <p className="text-gray-700 my-4 sm:my-6 text-sm sm:text-base">
              This memorial page is not yet published. It may still be under review or being updated by the family. Please check back later.
            </p>
            <button
              onClick={() => router.push('/')}
              className="bg-[#425586] text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg inline-flex items-center justify-center gap-2 hover:bg-[#2f3f5a] transition-colors text-sm sm:text-base w-full sm:w-auto"
            >
              Go to Homepage <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
