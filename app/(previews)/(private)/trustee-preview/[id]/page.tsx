"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import NavEnhanced from "@/app/components/frontend/common-components/headerEnhanced"
import FooterEnhanced from "@/app/components/frontend/common-components/FooterEnhanced"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { 
  MoveLeft, MoveRight, X, Heart, MessageCircle, Share2, Calendar, MapPin, Users, Star, Play, Pause, Camera, Music, Clock, Quote, Sparkles, ChevronDown, Volume2, VolumeX, Film, Image as ImageIcon, Mic, BookOpen, Award, Globe, Mail, Link2, Download, Printer, QrCode, Eye,
  Home, Info, Grid3x3, PlayCircle, Headphones, Presentation, Menu, ChevronUp, Facebook, Twitter, Linkedin, Instagram, Youtube, Send, ArrowUp, Zap, TrendingUp, Target, Trophy, Briefcase, GraduationCap, Baby, Plane, Building2, Cake, Flower2, User
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import SlideShowPreview from "@/app/(previews)/(private)/my-preview/SlideShowPreview"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { memorialMessageService, type MemorialMessage } from "@/app/services/memorialMessageService"
import dynamic from 'next/dynamic'
import { urlService } from '@/app/utils/urlService'
import LazyImg from '@/app/components/shared/LazyImg'

// Dynamically import QRCode to avoid SSR issues
const QRCode = dynamic(() => import('react-qr-code'), { 
  ssr: false,
  loading: () => (
    <div className="w-[150px] h-[150px] bg-gray-100 rounded flex items-center justify-center">
      <div className="text-gray-400 text-sm">Loading QR...</div>
    </div>
  )
})

const TABS_CONFIG = [
  { id: "tab1", label: "Timeline", icon: <Clock className="w-4 h-4" />, color: "from-blue-500 to-blue-600" },
  { id: "tab2", label: "Videos", icon: <Film className="w-4 h-4" />, color: "from-red-500 to-red-600" },
  { id: "tab3", label: "Images", icon: <Camera className="w-4 h-4" />, color: "from-green-500 to-green-600" },
  { id: "tab4", label: "Audio", icon: <Headphones className="w-4 h-4" />, color: "from-purple-500 to-purple-600" },
  { id: "tab5", label: "SlideShow", icon: <Presentation className="w-4 h-4" />, color: "from-pink-500 to-pink-600" },
]

const DateInfo = ({
  icon,
  label,
  value,
  color = "#425586",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <div className="grid grid-cols-[30px_auto] sm:grid-cols-[35px_auto] md:grid-cols-[40px_auto] items-center text-sm sm:text-base mt-3 sm:mt-4 font-normal font-custom-sans gap-x-2">
    {icon}
    <span className="font-medium" style={{ color }}>
      {label} • {value}
    </span>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <div className="bg-[#E6E8EE24] border border-[#EFEFEF] rounded-lg sm:rounded-xl shadow p-3 sm:p-4 space-y-3 sm:space-y-4 hover:shadow-[lightgrey_1px_13px_27px_-5px,lightgrey_1px_8px_16px_-8px]">
    <div className="flex items-start gap-2 sm:gap-3">
      <LazyImg src={profileData?.profileImage?.downloadUrl} alt="avatar" className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover" />
      <div>
        <p className="text-sm sm:text-base text-black font-semibold [overflow-wrap:anywhere] line-clamp-2 float-left flex flex-wrap gap-1 mb-1 sm:mb-2">
          {post.name}{" "}
          <span className="text-[#424d55] font-normal line-clamp-1 float-left [overflow-wrap:anywhere]">
            {" "}
            @{profileData.name}
          </span>
        </p>
        <p className="text-xs text-[#9E9D9D]">{post.date}</p>
      </div>
    </div>

    {post.title && <h3 className="font-bold font-custom-sans text-sm sm:text-base text-black">{post.title}</h3>}
    <p className="text-[#0F1419] text-sm sm:text-base font-custom-sans whitespace-pre-line">{post.textContent}</p>

    {post.image && <LazyImg src={post.image || "/placeholder.svg"} alt="post" className="w-full h-auto rounded-lg" />}

  </div>
)

const VideoPlayer = ({ src, isMain = false, onPlay }: { src: string; isMain?: boolean; onPlay?: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const handleTogglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Play error:", err))
    } else {
      video.pause()
      setIsPlaying(false)
    }
    onPlay?.()
  }

  return (
    <div
      className={`relative rounded-lg sm:rounded-xl overflow-hidden transform transition duration-300 hover:shadow-xl ${isMain ? "w-full mb-3 sm:mb-4" : "border border-gray-300 min-h-[150px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px]"}`}
    >
      <div onClick={handleTogglePlay} className="w-full h-full group z-10 absolute cursor-pointer">

        {isPlaying ? (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-[70px] lg:h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "opacity-0 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100"}`}
          >
            <span className={`text-white text-sm sm:text-base md:text-lg lg:text-[22px] leading-tight ${isPlaying && isMain ? "" : "text-xs sm:text-sm"}`}>| |</span>
          </div>
        ) : (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-[70px] lg:h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "group-hover:opacity-100" : "group-hover:opacity-100"}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-7 lg:h-7 text-white ${isPlaying && isMain ? "" : "w-4 h-4 sm:w-5 sm:h-5"} `} viewBox="0 0 25 40" fill="none">
              <path
                d="M28.5 20L3 3V37L28.5 20Z"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>
      <video
        ref={videoRef}
        src={src}
        loop
        playsInline
        className={`w-full object-cover ${isMain ? "max-h-[400px] sm:max-h-[500px] md:max-h-[600px] lg:max-h-[680px] min-h-[200px] sm:min-h-[250px]" : "min-h-[150px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px] h-full"} rounded-lg sm:rounded-xl`}
      />
    </div >
  )
}

const AudioCard = ({ audio }: { audio: any }) => {

  return (
    <AudioPlayer item={audio} className="bg-[#425586] hover:bg-[#425586]" isDetail={false} />
  )
}

const TabButton = ({
  tab,
  isActive,
  onClick,
}: { tab: (typeof TABS_CONFIG)[0]; isActive: boolean; onClick: () => void }) => (
  <div className="relative" key={tab.id}>
    <button
      onClick={onClick}
      className={`tab-fill-animate ${isActive ? "active text-white border-[#425586]" : "text-black border-black"} 
        py-2 md:px-16 px-8 font-normal font-custom-sans h-[50px] relative cursor-pointer rounded-[10px] 
        transition-all duration-200 border z-10`}
    >
      <span className="relative z-10">{tab.label}</span>
    </button>
    <span
      className={`w-[24px] h-[24px] absolute left-1/2 bottom-[-20px] transform -translate-x-1/2 -translate-y-1/2 
        bg-[#425586] rotate-[45deg] rounded-b-[5px] transition-opacity duration-300 
        ${isActive ? "opacity-100 delay-300" : "opacity-0 delay-0"}`}
    />
  </div>
)
const MediaPopup = ({
  isOpen,
  onClose,
  mediaType,
  mediaItems,
  initialIndex,
}: {
  isOpen: boolean
  onClose: () => void
  mediaType: "video" | "image"
  mediaItems: string[]
  initialIndex: number
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % mediaItems.length)
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50 p-2 sm:p-4">
      <div className="relative bg-white rounded-xl sm:rounded-2xl shadow-2xl p-2 sm:p-4 w-full max-w-[95%] sm:max-w-[90%] md:max-w-[85%] h-[95%] sm:h-[90%] overflow-hidden">
        {/* Close Button - Responsive */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 text-xl sm:text-2xl md:text-3xl z-50 font-bold text-red-600 rounded-full bg-gray-200 p-1 sm:p-2 hover:bg-gray-300 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
        </button>

        {/* Media Container - Responsive */}
        <div className="relative w-full flex items-center justify-center h-full bg-black rounded-lg overflow-hidden">
          {mediaType === "video" ? (
            <video
              src={mediaItems[currentIndex]}
              autoPlay
              loop
              playsInline
              controls
              className="w-full h-full object-contain"
            />
          ) : (
            <LazyImg
              src={mediaItems[currentIndex]}
              alt={`Media ${currentIndex + 1}`}
              className="w-full h-full object-contain"
            />
          )}

          {/* Navigation Buttons - Responsive */}
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 sm:p-3 rounded-full hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Previous"
          >
            <MoveLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 sm:p-3 rounded-full hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Next"
          >
            <MoveRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Pagination - Responsive */}
        <div className="text-center mt-2 sm:mt-4 text-gray-600 text-xs sm:text-sm font-medium">
          {currentIndex + 1} / {mediaItems.length}
        </div>
      </div>
    </div>

  )
}

export default function MemorialPage() {
  const params = useParams()
  const router = useRouter()
  const [isMounted, setIsMounted] = useState(false)
  const [profileData, setProfileData] = useState<any>({})
  const [timelineData, setTimelineData] = useState([])
  const [galleryData, setGalleryData] = useState([])
  const [slideshowData, setSlideshowData] = useState<any>([]);
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("tab1")
  const [scrolled, setScrolled] = useState(false)
  const [viewCount, setViewCount] = useState(0)
  const [likeCount, setLikeCount] = useState(0)
  const [isLiked, setIsLiked] = useState(false)
  const [showShareMenu, setShowShareMenu] = useState(false)
  const [memorialMessages, setMemorialMessages] = useState<MemorialMessage[]>([])
  const [showAddMessage, setShowAddMessage] = useState(false)
  const [newMessage, setNewMessage] = useState({ name: '', message: '' })
  const [popupState, setPopupState] = useState<{
    isOpen: boolean
    mediaType: "video" | "image" | null
    mediaItems: string[]
    initialIndex: number
  }>({
    isOpen: false,
    mediaType: null,
    mediaItems: [],
    initialIndex: 0,
  })
  
  // Handle scroll event
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  
  // Load view count and like status
  useEffect(() => {
    const profileId = profileData?.id || profileData?._id || params.id
    if (profileId) {
      // Increment view count
      const viewKey = `viewCount_${profileId}`
      const currentViews = parseInt(localStorage.getItem(viewKey) || '0')
      const newViews = currentViews + 1
      localStorage.setItem(viewKey, newViews.toString())
      setViewCount(newViews)
      
      // Load like count and status
      const likeKey = `likeCount_${profileId}`
      const savedLikes = parseInt(localStorage.getItem(likeKey) || '0')
      setLikeCount(savedLikes || profileData?.likeCount || 0)
      
      const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}')
      setIsLiked(!!likedProfiles[profileId])
      
      // Load memorial messages
      const loadMessages = async () => {
        const messages = await memorialMessageService.getMessages(profileId)
        setMemorialMessages(messages?.messages)
      }
      loadMessages()
    }
  }, [profileData, params.id])

  const loadMockData = () => {
    console.log("Loading mock data for trustee preview");
    const mockProfile = {
      _id: params.id || 'demo123',
      name: 'Margaret Thompson',
      email: 'margaret.thompson@example.com',
      dateOfBirth: '1945-06-20',
      dateOfDeath: '2024-01-15',
      location: 'Boston, MA',
      bio: 'A beloved grandmother, community volunteer, and retired nurse who dedicated her life to caring for others. Margaret spent 35 years in pediatric nursing and touched countless lives with her compassion and warmth.',
      quote: 'The best way to find yourself is to lose yourself in the service of others.',
      profileImage: {
        downloadUrl: '/img/profile.jpg'
      },
      viewCount: 567,
      likeCount: 134
    };
    
    setProfileData(mockProfile);
    
    // Mock timeline data with nursing/healthcare theme
    const mockTimeline = [
      { _id: '1', year: 1945, title: 'Born in Boston', description: 'Beginning of a life dedicated to service' },
      { _id: '2', year: 1967, title: 'Nursing School Graduation', description: 'Graduated from Boston College School of Nursing' },
      { _id: '3', year: 1968, title: 'Married Robert', description: 'United in marriage with her soulmate' },
      { _id: '4', year: 1970, title: 'First Child Born', description: 'Welcomed son Michael into the world' },
      { _id: '5', year: 1975, title: 'Pediatric Ward Head Nurse', description: 'Promoted to lead the pediatric unit' },
      { _id: '6', year: 1990, title: 'Community Service Award', description: 'Recognized for volunteer work at local shelters' },
      { _id: '7', year: 2002, title: 'Retirement Celebration', description: 'Retired after 35 years of dedicated service' },
      { _id: '8', year: 2024, title: 'Peaceful Rest', description: 'Passed peacefully surrounded by family' }
    ];
    setTimelineData(mockTimeline);
    
    // Mock gallery data
    const mockGallery = [
      { _id: '1', fileType: 'image', downloadUrl: '/img/gallery-1.png', title: 'Nursing Graduation' },
      { _id: '2', fileType: 'image', downloadUrl: '/img/gallery-2.png', title: 'Family Portrait' },
      { _id: '3', fileType: 'image', downloadUrl: '/img/gallery-3.png', title: 'Community Service' },
      { _id: '4', fileType: 'image', downloadUrl: '/img/gallery-4.png', title: 'Retirement Party' },
      { _id: '5', fileType: 'video', downloadUrl: '/img/5962205-hd_2048_1080_25fps.mp4', title: 'Memorial Video' }
    ];
    setGalleryData(mockGallery);
    
    // Mock slideshow
    setSlideshowData({
      title: 'Life Memories',
      description: 'A celebration of life',
      mediaIds: mockGallery.filter(g => g.fileType === 'image').slice(0, 3),
      slideshowMetaData: {}
    });
  };

  const fetchAllData = async () => {
    setLoading(true)
    try {
      const response = await appServiceInstance.getCreatorDetail(params.id as string)

      if (response?.status === 200 && response.data?.data?.profile) {
        const profile = response.data?.data?.profile;
        
        // Check if we have valid profile data
        if (profile && profile.name) {
          setProfileData(profile);
          setTimelineData(response.data?.data?.timeline || []);
          setGalleryData(response.data?.data?.gallery || []);

          const slideshow = response?.data?.data?.content?.find((e: any) => e.type === 'slideshow');
          console.log("Slideshow object:", slideshow);
          if (slideshow) {
            setSlideshowData({
              title: slideshow.title || '',
              description: slideshow.description || '',
              mediaIds: slideshow.mediaIds || [],
              slideshowMetaData: slideshow.slideshowMetaData || {},
            });
          }
        } else {
          // No valid profile data, use mock
          loadMockData();
        }
      } else {
        // API didn't return valid data, use mock
        loadMockData();
      }

    } catch (err: any) {
      console.error("Error fetching data:", err.message)
      // Load mock data on error
      loadMockData();
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAllData()
  }, [])

  useEffect(() => {
    if (profileData) {
      setIsMounted(true)
    }
  }, [profileData])

  const openPopup = (mediaType: "video" | "image", index: number) => {
    const mediaItems =
      mediaType === "video"
        ? galleryData
          .filter((item: any) => item?.fileType === "video")
          .map((item: any) => item.downloadUrl)
        : galleryData
          .filter((item: any) => item?.fileType === "image")
          .map((item: any) => item.downloadUrl || "/placeholder.svg")
    setPopupState({
      isOpen: true,
      mediaType,
      mediaItems,
      initialIndex: index,
    })
  }

  const closePopup = () => {
    setPopupState({ isOpen: false, mediaType: null, mediaItems: [], initialIndex: 0 })
  }

  // Generate consistent URL for sharing and QR code
  const generateShareUrl = () => {
    if (profileData?.publicProfileSlug) {
      return urlService.getProfileUrl(profileData.publicProfileSlug)
    }
    // Fallback for preview mode
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || ''
    return `${baseUrl}/memorial/${profileData?._id || 'preview'}`
  }
  
  const handleShare = (platform: string) => {
    const shareUrl = generateShareUrl()
    const shareTitle = `Remembering ${profileData?.name || 'Memorial'}`
    const shareText = profileData?.bio || 'View this beautiful memorial tribute'
    
    const urls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      email: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText + '\n\n' + shareUrl)}`,
    }
    
    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400')
    }
    setShowShareMenu(false)
  }

  const handleCopyLink = async () => {
    try {
      const shareUrl = generateShareUrl()
      await urlService.copyToClipboard(shareUrl)
      toast.success('Link copied to clipboard!')
      setShowShareMenu(false)
    } catch (error) {
      console.error('Copy failed:', error)
      toast.error('Failed to copy link')
    }
  }

  const handleLike = async () => {
    const newLikedState = !isLiked
    const profileId = profileData?.id || profileData?._id || params.id
    
    // Optimistic update
    setIsLiked(newLikedState)
    setLikeCount(prev => {
      const newCount = newLikedState ? prev + 1 : prev - 1
      // Store updated count in localStorage
      if (profileId) {
        localStorage.setItem(`likeCount_${profileId}`, newCount.toString())
      }
      return newCount
    })
    
    try {
      // Store in localStorage as fallback for now
      if (profileId) {
        const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}')
        if (newLikedState) {
          likedProfiles[profileId] = true
        } else {
          delete likedProfiles[profileId]
        }
        localStorage.setItem('likedProfiles', JSON.stringify(likedProfiles))
      }
    } catch (error) {
      // Revert on error
      console.error('Failed to update like status:', error)
      setIsLiked(!newLikedState)
      setLikeCount(prev => newLikedState ? prev - 1 : prev + 1)
      toast.error('Failed to update like status')
    }
  }

  const handleAddMessage = async () => {
    if (newMessage.name.trim() && newMessage.message.trim()) {
      const profileId = profileData?.id || profileData?._id || params.id
      if (!profileId) {
        toast.error('Unable to add message: Profile not found')
        return
      }
      
      const newMsg = await memorialMessageService.createMessage({
        profileId: profileId as string,
        name: newMessage.name.trim(),
        message: newMessage.message.trim()
      })
      
      if (newMsg) {
        setMemorialMessages([newMsg, ...(Array.isArray(memorialMessages) ? memorialMessages : [])])
        setNewMessage({ name: '', message: '' })
        setShowAddMessage(false)
        toast.success('Your message has been added')
      } else {
        toast.error('Failed to add message. Please try again.')
      }
    } else {
      toast.error('Please fill in both name and message')
    }
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "tab1":
        // Memorial-focused event icons based on life milestones
        const getEventIcon = (title: string, description: string = '') => {
          const text = (title + ' ' + description).toLowerCase();
          if (text.includes('birth') || text.includes('born') || text.includes('beginning')) return <Baby className="w-5 h-5" />;
          if (text.includes('graduat') || text.includes('school') || text.includes('education') || text.includes('university')) return <GraduationCap className="w-5 h-5" />;
          if (text.includes('work') || text.includes('job') || text.includes('career') || text.includes('retire')) return <Briefcase className="w-5 h-5" />;
          if (text.includes('wedding') || text.includes('married') || text.includes('marriage') || text.includes('love')) return <Heart className="w-5 h-5" />;
          if (text.includes('family') || text.includes('child') || text.includes('parent') || text.includes('grand')) return <Users className="w-5 h-5" />;
          if (text.includes('travel') || text.includes('trip') || text.includes('vacation') || text.includes('adventure')) return <Plane className="w-5 h-5" />;
          if (text.includes('home') || text.includes('house') || text.includes('moved') || text.includes('settle')) return <Home className="w-5 h-5" />;
          if (text.includes('award') || text.includes('achievement') || text.includes('honor') || text.includes('recognition')) return <Award className="w-5 h-5" />;
          if (text.includes('hobby') || text.includes('passion') || text.includes('art') || text.includes('music')) return <Sparkles className="w-5 h-5" />;
          if (text.includes('health') || text.includes('medical') || text.includes('recovery')) return <Heart className="w-5 h-5" />;
          if (text.includes('faith') || text.includes('spiritual') || text.includes('church')) return <Star className="w-5 h-5" />;
          if (text.includes('memory') || text.includes('remember') || text.includes('legacy')) return <BookOpen className="w-5 h-5" />;
          return <Flower2 className="w-5 h-5" />; // Default memorial flower icon
        };

        const getEventColor = (title: string, description: string = '') => {
          // Use consistent theme colors for all events
          return 'from-[#425586] to-[#7B68EE]';
        };

        return (
          <div className="mx-auto w-full">
            {timelineData.length > 0 ? (
              <div className="w-full">
                {/* Timeline Header with Stats - Responsive */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, type: "spring" }}
                  className="mb-6 sm:mb-8 text-center"
                >
                  <div className="inline-block">
                    {/* Memorial Header Design - Responsive */}
                    <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '60px' }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="h-0.5 bg-gradient-to-r from-transparent via-[#425586]/30 to-[#425586] sm:w-[80px] md:w-[100px]"
                      />
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.6, type: "spring" }}
                        className="relative"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-[#425586] to-[#7B68EE] blur-2xl opacity-20 rounded-full"></div>
                        <div className="relative bg-white p-2 sm:p-3 md:p-4 rounded-full shadow-lg">
                          <Heart className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-[#425586]" />
                        </div>
                      </motion.div>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '60px' }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="h-0.5 bg-gradient-to-l from-transparent via-[#425586]/30 to-[#425586] sm:w-[80px] md:w-[100px]"
                      />
                    </div>
                    
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                      A Life Worth Remembering
                    </h2>
                    <p className="text-sm sm:text-base text-gray-600 font-light italic mb-3 px-4">
                      Celebrating {timelineData.length} cherished moments
                      {timelineData.length > 0 && (() => {
                        const years = timelineData.map((t: any) => t.year || new Date().getFullYear());
                        const maxYear = Math.max(...years);
                        const minYear = Math.min(...years);
                        const yearSpan = maxYear - minYear;
                        return yearSpan > 0 ? ` spanning ${yearSpan} beautiful years` : '';
                      })()}
                    </p>
                    
                    {/* Memorial Quote - Responsive */}
                    <div className="max-w-2xl mx-auto mt-4 sm:mt-6 px-4 sm:px-6 md:px-8">
                      <p className="text-xs sm:text-sm text-gray-500 text-center italic">
                        "Every moment captured here represents a chapter in a remarkable journey, 
                        a legacy of love, laughter, and memories that will forever inspire those who follow."
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Clean Infographic Timeline - Responsive */}
                <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                  {/* Timeline Events */}
                  <div className="relative">
                    {timelineData
                      .sort((a: any, b: any) => (a.year || 0) - (b.year || 0))
                      .map((item: any, idx: number) => {
                        const eventColor = getEventColor(item.title || '', item.description || '');
                        const eventIcon = getEventIcon(item.title || '', item.description || '');
                        
                        // Use theme colors for connectors
                        const connectorGradient = { from: '#425586', to: '#7B68EE' };
                        
                        return (
                          <motion.div
                            key={item._id || idx}
                            initial={{ opacity: 0, scale: 0.5 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true, margin: "-50px" }}
                            transition={{ 
                              duration: 0.6, 
                              delay: idx * 0.15,
                              type: "spring",
                              stiffness: 100
                            }}
                            className={`relative flex flex-col lg:flex-row items-center ${idx === timelineData.length - 1 ? 'mb-6' : 'mb-8 lg:mb-12'}`}
                          >
                            {/* Content Card - Mobile: Full width, Desktop: 5/12 */}
                            <motion.div 
                              className="w-full lg:w-5/12 text-center lg:text-left mb-4 lg:mb-0"
                              whileHover={{ x: 0, y: -5 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <motion.div
                                initial={{ x: 0, y: 20, opacity: 0 }}
                                whileInView={{ x: 0, y: 0, opacity: 1 }}
                                transition={{ delay: idx * 0.1 + 0.2 }}
                              >
                                {/* Memorial Card Content - Responsive */}
                                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-3 sm:p-4 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300 max-w-sm mx-auto lg:mx-0">
                                  {/* Year Badge */}
                                  <div className={`inline-flex items-center gap-2 px-2 sm:px-3 py-1 rounded-full bg-gradient-to-r ${eventColor} bg-opacity-10 mb-2 sm:mb-3`}>
                                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                                      {item.year || 'Timeless'}
                                    </span>
                                  </div>
                                  
                                  {/* Title */}
                                  <h3 className="text-sm sm:text-base font-bold text-gray-800 mb-1 sm:mb-1.5">
                                    {item.title || 'A Cherished Memory'}
                                  </h3>
                                  
                                  {/* Description */}
                                  <p className="text-gray-600 text-xs sm:text-sm leading-relaxed italic">
                                    {item.description || item.content || 'A beautiful moment that touched hearts and created lasting memories'}
                                  </p>
                                  
                                  {/* Memorial Tags - Responsive */}
                                  <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-2 sm:mt-3 justify-center lg:justify-start">
                                    {item.location && (
                                      <span className="text-[10px] sm:text-xs text-gray-500 flex items-center gap-0.5 bg-gray-50 px-1 sm:px-1.5 py-0.5 rounded-full">
                                        <MapPin className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                        <span className="hidden sm:inline">{item.location}</span>
                                        <span className="sm:hidden">Location</span>
                                      </span>
                                    )}
                                    {item.media?.length > 0 && (
                                      <span className="text-[10px] sm:text-xs text-gray-500 flex items-center gap-0.5 bg-gray-50 px-1 sm:px-1.5 py-0.5 rounded-full">
                                        <Camera className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                        {item.media.length}
                                      </span>
                                    )}
                                    {/* Legacy Tag */}
                                    <span className="text-[10px] sm:text-xs text-[#425586] flex items-center gap-0.5 bg-[#425586]/5 px-1 sm:px-1.5 py-0.5 rounded-full">
                                      <Heart className="w-2 h-2 sm:w-2.5 sm:h-2.5" fill="currentColor" />
                                      Remembered
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            </motion.div>

                            {/* Center Column - Connector and Circle - Responsive */}
                            <div className="w-full lg:w-2/12 relative flex justify-center lg:justify-center">
                              {/* Connector Shape - Hidden on mobile, visible on desktop */}
                              {idx < timelineData.length - 1 && (
                                <motion.div
                                  initial={{ opacity: 0, scaleY: 0 }}
                                  whileInView={{ opacity: 1, scaleY: 1 }}
                                  viewport={{ once: true }}
                                  transition={{ delay: idx * 0.15 + 0.3, duration: 0.8, ease: "easeInOut" }}
                                  className="hidden lg:block absolute top-full left-1/2 transform -translate-x-1/2 w-0.5 h-12"
                                  style={{ 
                                    background: `linear-gradient(180deg, ${connectorGradient.from} 0%, ${connectorGradient.to} 100%)`,
                                    zIndex: 0,
                                    transformOrigin: 'top'
                                  }}
                                />
                              )}

                              {/* Circle Node - Responsive */}
                              <motion.div
                                whileHover={{ scale: 1.1 }}
                                className="relative z-10"
                              >
                                {/* Outer dashed circle - Smaller on mobile */}
                                <div 
                                  className="absolute -inset-2 sm:-inset-3 lg:-inset-4 rounded-full border-2 border-dashed border-[#7B68EE]/30"
                                  style={{
                                    animation: 'rotate 20s linear infinite'
                                  }}
                                />
                                
                                {/* Main circle - Responsive sizing */}
                                <motion.div
                                  initial={{ scale: 0 }}
                                  whileInView={{ scale: 1 }}
                                  viewport={{ once: true }}
                                  transition={{ 
                                    delay: idx * 0.15 + 0.1,
                                    type: "spring",
                                    stiffness: 200
                                  }}
                                  className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white rounded-full shadow-lg border-2 border-gray-100 flex items-center justify-center relative overflow-hidden group cursor-pointer"
                                >
                                  {/* Background gradient on hover */}
                                  <div className={`absolute inset-0 bg-gradient-to-br ${eventColor} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                                  
                                  {/* Icon - Responsive sizing */}
                                  <motion.div
                                    whileHover={{ rotate: 360 }}
                                    transition={{ duration: 0.6 }}
                                    className="relative z-10"
                                  >
                                    <div className="text-[#425586] w-4 h-4 sm:w-5 sm:h-5 lg:w-5 lg:h-5">
                                      {eventIcon}
                                    </div>
                                  </motion.div>
                                </motion.div>
                              </motion.div>
                            </div>

                            {/* Empty space for opposite side - Hidden on mobile */}
                            <div className="hidden lg:block w-5/12" />
                          </motion.div>
                        );
                      })}
                    
                    {/* End Node */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: timelineData.length * 0.15 }}
                      className="flex justify-center mt-8"
                    >
                      <div className="relative">
                        {/* Eternal Light Effect */}
                        <motion.div
                          animate={{ 
                            scale: [1, 1.15, 1],
                            rotate: [0, 180, 360]
                          }}
                          transition={{ 
                            duration: 8,
                            repeat: Infinity,
                            ease: "linear"
                          }}
                          className="absolute -inset-8 bg-gradient-to-r from-[#425586]/20 via-[#7B68EE]/20 to-[#425586]/20 rounded-full blur-2xl"
                        />
                        
                        {/* Memorial Circle */}
                        <motion.div
                          animate={{ 
                            scale: [1, 1.05, 1],
                          }}
                          transition={{ 
                            duration: 3,
                            repeat: Infinity,
                            repeatType: "reverse"
                          }}
                          className="w-32 h-32 bg-gradient-to-br from-[#425586] to-[#7B68EE] rounded-full shadow-2xl flex items-center justify-center relative"
                        >
                          <div className="absolute inset-2 bg-white rounded-full flex flex-col items-center justify-center">
                            <Star className="w-10 h-10 text-[#425586]" fill="currentColor" />
                            <span className="text-[8px] uppercase tracking-wider text-[#425586] mt-1 font-bold">Eternal</span>
                          </div>
                        </motion.div>
                      </div>
                      
                      {/* Memorial Message */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                        className="text-center mt-8 max-w-2xl"
                      >
                        <h3 className="text-2xl font-bold text-gray-800 mb-3">
                          A Legacy That Lives On
                        </h3>
                        <p className="text-gray-600 italic text-sm leading-relaxed px-4">
                          Though this timeline has reached its end, the impact of this beautiful life continues 
                          to ripple through time, touching hearts and inspiring generations to come.
                        </p>
                        <div className="flex items-center justify-center gap-2 mt-4">
                          <Heart className="w-4 h-4 text-[#425586]" fill="currentColor" />
                          <span className="text-xs text-[#425586] font-medium uppercase tracking-wider">
                            Forever in Our Hearts
                          </span>
                          <Heart className="w-4 h-4 text-[#425586]" fill="currentColor" />
                        </div>
                      </motion.div>
                    </motion.div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No timeline events available</p>
              </div>
            )}

            {/* Posts/Stories Section - Responsive */}
            {galleryData.filter((item: any) => item?.fileType === "text").length > 0 && (
              <div className="mt-12 sm:mt-16 lg:mt-20">
                <div className="text-center mb-8 sm:mb-10 lg:mb-12">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2 sm:mb-4">Shared Stories</h3>
                  <p className="text-sm sm:text-base text-gray-600 px-4">Personal thoughts and memories shared over time</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {galleryData
                    .filter((item: any) => item?.fileType === "text")
                    .map((post, index) => (
                      <div key={index} className="transform hover:scale-105 transition-all duration-300">
                        <div className="bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg border border-white/40 hover:shadow-xl">
                          <div className="flex items-start gap-3 mb-3 sm:mb-4">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-r from-[#425586] to-[#7B68EE] flex items-center justify-center">
                              <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 text-sm sm:text-base">{post.name || profileData?.name}</p>
                              <p className="text-xs text-gray-500">{post.date}</p>
                            </div>
                          </div>
                          
                          {post.title && (
                            <h4 className="font-bold text-gray-800 mb-2 sm:mb-3 text-sm sm:text-base">{post.title}</h4>
                          )}
                          
                          <p className="text-gray-700 leading-relaxed text-xs sm:text-sm">
                            {post.textContent}
                          </p>
                          
                          {post.image && (
                            <img 
                              src={post.image} 
                              alt="Story" 
                              className="w-full h-32 sm:h-40 md:h-48 object-cover rounded-lg sm:rounded-xl mt-3 sm:mt-4" 
                            />
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )
      case "tab2":
        return (
          <div className="w-full">
            <div onDoubleClick={() => openPopup("video", 0)}>
              <VideoPlayer
                src={galleryData.filter((item: any) => item?.fileType === "video")[0]?.downloadUrl}
                isMain
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 mt-4">
              {galleryData
                .filter((item: any) => item?.fileType === "video")
                .slice(1)
                .map((src: any, index) => (
                  <div key={index} onDoubleClick={() => openPopup("video", index + 1)}>
                    <VideoPlayer src={src.downloadUrl} />
                  </div>
                ))}
            </div>
          </div>
        )
      case "tab3":
        return (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="w-full" onDoubleClick={() => openPopup("image", 0)}>
                <LazyImg
                  src={
                    galleryData.filter((item: any) => item?.fileType === "image")[0]?.downloadUrl ||
                    "/placeholder.svg"
                  }
                  alt="Gallery Image 1"
                  className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover rounded-lg sm:rounded-xl shadow-lg transform transition duration-300 hover:scale-105 hover:shadow-xl"
                />
              </div>
              <div className="grid w-full grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
                {galleryData
                  .filter((item: any) => item?.fileType === "image")
                  .slice(1, 7)
                  .map((item, idx) => (
                    <div key={`gallery-top-${idx + 1}`} onDoubleClick={() => openPopup("image", idx + 1)}>
                      <LazyImg
                        src={item?.downloadUrl}
                        alt={`Gallery Image ${idx + 2}`}
                        className="w-full h-24 sm:h-32 md:h-40 lg:h-48 object-cover rounded-lg sm:rounded-xl shadow-lg transform transition duration-300 hover:scale-105 hover:shadow-xl"
                      />
                    </div>
                  ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 md:gap-4">
              {galleryData
                .filter((item: any) => item?.fileType === "image")
                .slice(7)
                .map((src, idx) => (
                  <div key={`gallery-bottom-${idx + 7}`} onDoubleClick={() => openPopup("image", idx + 7)}>
                    <LazyImg
                      src={src.downloadUrl || "/placeholder.svg"}
                      alt={`Gallery Image ${idx + 8}`}
                      className="w-full h-24 sm:h-32 md:h-40 lg:h-48 xl:h-56 object-cover rounded-lg sm:rounded-xl shadow-lg transform transition duration-300 hover:scale-105 hover:shadow-xl"
                    />
                  </div>
                ))}
            </div>
          </>
        )
      case "tab4":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {galleryData
              ?.filter((item: any) => item?.fileType === "audio")
              .map((audio) => (
                <AudioCard key={audio._id} audio={audio} />
              ))}
          </div>
        )

      case "tab5":
        return (
          <div className="grid grid-cols-1 gap-4">
            {!slideshowData || !slideshowData.mediaIds || slideshowData.mediaIds.length === 0 ? (
              <p>No slideshow data available.</p>
            ) : (
              <SlideShowPreview
                slideshowData={slideshowData}
                currentSlides={slideshowData.mediaIds || []}
                backgroundMusic={slideshowData.slideshowMetaData?.backgroundMusic || []}
              />
            )}
          </div>
        )

      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-[#425586] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-lg text-gray-600 font-medium">Loading memorial...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center">
        <div className="text-center bg-white rounded-2xl shadow-xl p-8">
          <Info className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-6 text-lg">No profile data available</p>
          <div className="flex gap-3 justify-center">
            <button 
              onClick={() => router.push('/dashboard')}
              className="px-6 py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl hover:shadow-lg transition-all"
            >
              Go to Dashboard
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasBackgroundImages = profileData?.backgroundImages?.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      {/* Enhanced Navigation */}
      <NavEnhanced className="bg-white shadow-sm" menuColorClass="!text-[#0F1419]" />
      
      {/* Floating Action Bar - Responsive */}
      <div className={`fixed top-20 sm:top-24 right-2 sm:right-4 lg:right-6 z-40 flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-3 transition-all duration-500 ${scrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        {/* View Counter */}
        <div className="bg-white/95 backdrop-blur-sm px-3 sm:px-5 py-2 sm:py-3 rounded-full shadow-xl flex items-center gap-1 sm:gap-2 border border-gray-100">
          <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
          <span className="text-xs sm:text-sm font-semibold text-gray-700">{viewCount.toLocaleString()} views</span>
        </div>
        
        {/* Like Button */}
        <button
          onClick={handleLike}
          className={`bg-white/95 backdrop-blur-sm px-3 sm:px-5 py-2 sm:py-3 rounded-full shadow-xl flex items-center gap-1 sm:gap-2 transition-all border border-gray-100 hover:scale-105 ${
            isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${isLiked ? 'fill-current' : ''}`} />
          <span className="text-xs sm:text-sm font-semibold">{likeCount}</span>
        </button>
        
        {/* Share Button */}
        <div className="relative">
          <button
            onClick={() => setShowShareMenu(!showShareMenu)}
            className="bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white px-3 sm:px-5 py-2 sm:py-3 rounded-full shadow-xl flex items-center gap-1 sm:gap-2 hover:shadow-2xl transition-all hover:scale-105"
          >
            <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-xs sm:text-sm font-semibold hidden sm:inline">Share</span>
          </button>
          
          {showShareMenu && (
            <div className="absolute top-12 sm:top-14 right-0 bg-white rounded-xl shadow-2xl p-2 min-w-[200px] sm:min-w-[220px] animate-fadeIn border border-gray-100">
              <button
                onClick={() => handleShare('facebook')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Facebook className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                <span className="text-sm sm:text-base font-medium">Facebook</span>
              </button>
              <button
                onClick={() => handleShare('twitter')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-sky-50 rounded-lg transition-colors"
              >
                <Twitter className="w-4 h-4 sm:w-5 sm:h-5 text-sky-500" />
                <span className="text-sm sm:text-base font-medium">Twitter</span>
              </button>
              <button
                onClick={() => handleShare('linkedin')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Linkedin className="w-4 h-4 sm:w-5 sm:h-5 text-blue-700" />
                <span className="text-sm sm:text-base font-medium">LinkedIn</span>
              </button>
              <div className="border-t my-2"></div>
              <button
                onClick={handleCopyLink}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                <span className="text-sm sm:text-base font-medium">Copy Link</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Hero Section with Parallax Effect - Responsive */}
      <div className="relative pt-16 sm:pt-20">
        <div 
          className="relative h-[400px] sm:h-[450px] md:h-[500px] lg:h-[550px] w-full overflow-hidden bg-gradient-to-b from-[#425586] to-[#2a3654]"
          style={{ transform: `translateY(${scrolled ? '0' : '0'}px)` }}
        >
          {hasBackgroundImages ? (
            <>
              <img 
                src={profileData.backgroundImages[0]?.downloadUrl}
                alt="Cover"
                className="w-full h-full object-cover opacity-90"
                style={{ transform: `scale(${scrolled ? 1.05 : 1})`, transition: 'transform 0.5s ease-out' }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#425586] via-[#354468] to-[#2a3654]">
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                }}></div>
              </div>
            </div>
          )}
          
          {/* Profile Section Overlay - Responsive */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6">
                {/* Profile Image - Responsive */}
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                  <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-44 lg:h-44 rounded-full border-2 sm:border-4 border-white shadow-2xl overflow-hidden bg-white">
                    {(profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar) ? (
                      <LazyImg 
                        src={profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar}
                        alt={profileData?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#425586] to-[#2a3654] flex items-center justify-center">
                        <span className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold">
                          {profileData?.name?.charAt(0) || 'M'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Profile Info - Responsive */}
                <div className="text-center sm:text-left flex-1">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-2 sm:mb-3 drop-shadow-2xl">
                    {profileData?.name || 'Memorial'}
                  </h1>
                  {profileData?.dateOfBirth && (
                    <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-white/95 text-sm sm:text-base md:text-lg lg:text-xl justify-center sm:justify-start mb-2 sm:mb-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                        <p className="text-center sm:text-left">
                          {new Date(profileData.dateOfBirth).toLocaleDateString('en-US', { 
                            month: 'long', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })} - {profileData?.dateOfDeath ? new Date(profileData.dateOfDeath).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric'
                          }) : 'Present'}
                        </p>
                      </div>
                    </div>
                  )}
                  {profileData?.quote && (
                    <div className="mt-3 sm:mt-4 relative max-w-2xl">
                      <Quote className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-white/50 absolute -top-1 sm:-top-2 -left-2 sm:-left-3" />
                      <p className="text-white/95 italic text-sm sm:text-base md:text-lg lg:text-xl pl-6 sm:pl-8">{profileData.quote}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Stats Bar - Responsive */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4 md:gap-6 mt-4 sm:mt-6 justify-center sm:justify-start">
                <div className="flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm px-2 sm:px-3 md:px-4 py-1 sm:py-2 rounded-full">
                  <Camera className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                  <span className="text-white font-semibold text-xs sm:text-sm md:text-base">{galleryData.filter((i: any) => i.fileType === 'image').length} Photos</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm px-2 sm:px-3 md:px-4 py-1 sm:py-2 rounded-full">
                  <Film className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                  <span className="text-white font-semibold text-xs sm:text-sm md:text-base">{galleryData.filter((i: any) => i.fileType === 'video').length} Videos</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm px-2 sm:px-3 md:px-4 py-1 sm:py-2 rounded-full">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                  <span className="text-white font-semibold text-xs sm:text-sm md:text-base">{timelineData.length} Memories</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Responsive */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col xl:flex-row gap-6 lg:gap-8">
          {/* Left Sidebar - Responsive */}
          <div className="xl:w-1/4 order-2 xl:order-1">
            <div className="xl:sticky xl:top-24 space-y-4 sm:space-y-6">
              {/* About Card - Responsive */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-[#425586] flex items-center gap-2">
                  <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                  About
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  {profileData?.bio || profileData?.description || profileData?.profile?.bio || 'No description available'}
                </p>
                
                {profileData?.dateOfBirth && (
                  <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586] flex-shrink-0" />
                      <span className="text-gray-600 text-sm sm:text-base">Born {new Date(profileData.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                    {(profileData?.address || profileData?.location) && (
                      <div className="flex items-center gap-2 sm:gap-3">
                        <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586] flex-shrink-0" />
                        <span className="text-gray-600 text-sm sm:text-base">{profileData.address || profileData.location}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* QR Code Section - Responsive */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-[#425586] flex items-center gap-2">
                  <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />
                  Share This Profile
                </h3>
                <div className="text-center">
                  <div className="inline-block p-3 sm:p-4 bg-gray-50 rounded-lg sm:rounded-xl">
                    <QRCode 
                      value={generateShareUrl()}
                      size={150}
                      level="H"
                      fgColor="#425586"
                      bgColor="#ffffff"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 mt-2 sm:mt-3">
                    Scan to view this memorial profile
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area - Responsive */}
          <div className="xl:w-3/4 order-1 xl:order-2">
            {/* Enhanced Tabs - Responsive */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl p-4 sm:p-6 mb-6 sm:mb-8">
              <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
                {TABS_CONFIG.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm md:text-base ${
                      activeTab === tab.id
                        ? `bg-gradient-to-r ${tab.color} text-white shadow-lg scale-105`
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
                    }`}
                  >
                    <span className={`transition-transform duration-300 ${activeTab === tab.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                      {tab.icon}
                    </span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content - Responsive */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl p-4 sm:p-6 lg:p-8 min-h-[400px] sm:min-h-[500px] lg:min-h-[600px]">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>

      {/* Memorial Messages Section - Responsive */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-[#425586] flex items-center gap-2 sm:gap-3">
              <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
              Memorial Messages
            </h2>
            <button
              onClick={() => setShowAddMessage(true)}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl hover:shadow-lg transition-all flex items-center gap-2 text-sm sm:text-base"
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Add Message</span>
              <span className="sm:hidden">Add</span>
            </button>
          </div>

          {/* Messages Grid - Responsive */}
          {memorialMessages && memorialMessages.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {memorialMessages.map((msg) => (
                <motion.div
                  key={msg._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-lg sm:rounded-xl border border-gray-100 hover:shadow-lg transition-all"
                >
                  <div className="flex items-start gap-3 mb-3 sm:mb-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">
                      {msg.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm sm:text-base">{msg.name}</h4>
                      <p className="text-xs text-gray-500">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">{msg.message}</p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <MessageCircle className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
              <p className="text-gray-500 mb-4 text-sm sm:text-base">No messages yet. Be the first to leave a memorial message.</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Message Modal - Responsive */}
      {showAddMessage && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-2 sm:p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 md:p-8 max-w-sm sm:max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-[#425586] mb-4 sm:mb-6">Leave a Memorial Message</h3>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Your Name</label>
                <input
                  type="text"
                  value={newMessage.name}
                  onChange={(e) => setNewMessage({ ...newMessage, name: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition-all text-sm sm:text-base"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">Your Message</label>
                <textarea
                  value={newMessage.message}
                  onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition-all h-24 sm:h-32 resize-none text-sm sm:text-base"
                  placeholder="Share your memories and condolences..."
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-4 sm:mt-6">
              <button
                onClick={handleAddMessage}
                className="flex-1 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl hover:shadow-lg transition-all text-sm sm:text-base"
              >
                Submit Message
              </button>
              <button
                onClick={() => {
                  setShowAddMessage(false);
                  setNewMessage({ name: '', message: '' });
                }}
                className="px-4 sm:px-6 py-2 sm:py-3 bg-gray-200 text-gray-700 rounded-lg sm:rounded-xl hover:bg-gray-300 transition-all text-sm sm:text-base"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
      <MediaPopup
        isOpen={popupState.isOpen}
        onClose={closePopup}
        mediaType={popupState.mediaType}
        mediaItems={popupState.mediaItems}
        initialIndex={popupState.initialIndex}
      />
      
      {/* Enhanced Footer */}
      <FooterEnhanced useEnhancedDesign={true} />
    </div>
  )
}