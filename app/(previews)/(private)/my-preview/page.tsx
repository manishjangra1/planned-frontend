"use client"
import React, { useState, useRef, useEffect, useMemo } from "react"
import Image from "next/image"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { 
  MoveLeft, MoveRight, X, Heart, MessageCircle, Share2, Calendar, MapPin, Users, Star, Play, Pause, Camera, Music, Clock, Quote, Sparkles, ChevronDown, Volume2, VolumeX, Film, Image as ImageIcon, Mic, BookOpen, Award, Globe, Mail, Link2, Download, Printer, QrCode, Eye,
  Home, Info, Grid3x3, PlayCircle, Headphones, Presentation, Menu, ChevronUp, Facebook, Twitter, Linkedin, Instagram, Youtube, Send, ArrowUp, Zap, TrendingUp, Target, Trophy, Briefcase, GraduationCap, Baby, Plane, Building2, Cake, Flower2, FileText, Video, AudioLines, Book
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import SlideShowPreview from "./SlideShowPreview"
import PlatformBranding from "@/app/components/common/PlatformBranding"
import { useAppSelector } from "@/app/store/hooks"
import { getUserPlan } from "@/app/store/reducers/life.selector"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { memorialMessageService, type MemorialMessage } from "@/app/services/memorialMessageService"
import NavEnhanced from '@/app/components/frontend/common-components/headerEnhanced';
import FooterEnhanced from '@/app/components/frontend/common-components/FooterEnhanced';
import QRCode from 'react-qr-code';
import { urlService } from '@/app/utils/urlService';

// const ALL_TABS = [
//   { id: "tab1", label: "Timeline", icon: <Clock className="w-4 h-4" />, color: "from-blue-500 to-blue-600", requiresFeature: null },
//   { id: "tab2", label: "Videos", icon: <Film className="w-4 h-4" />, color: "from-red-500 to-red-600", requiresFeature: 'videoRecording' },
//   { id: "tab3", label: "Images", icon: <Camera className="w-4 h-4" />, color: "from-green-500 to-green-600", requiresFeature: null },
//   { id: "tab4", label: "Audio", icon: <Headphones className="w-4 h-4" />, color: "from-purple-500 to-purple-600", requiresFeature: 'voiceRecording' },
//   { id: "tab5", label: "SlideShow", icon: <Presentation className="w-4 h-4" />, color: "from-pink-500 to-pink-600", requiresFeature: 'photoSlideshow' },
// ]

const ALL_TABS = [
  { id: "tab1", label: "Timeline", icon: <Clock className="w-4 h-4" />, color: "from-blue-500 to-blue-600", requiresFeature: null },
  { id: "tab2", label: "Videos", icon: <Film className="w-4 h-4" />, color: "from-red-500 to-red-600", requiresFeature: null },
  { id: "tab3", label: "Images", icon: <Camera className="w-4 h-4" />, color: "from-green-500 to-green-600", requiresFeature: null },
  { id: "tab4", label: "Audio", icon: <Headphones className="w-4 h-4" />, color: "from-purple-500 to-purple-600", requiresFeature: null },
  { id: "tab5", label: "SlideShow", icon: <Presentation className="w-4 h-4" />, color: "from-pink-500 to-pink-600", requiresFeature: null },
]

const FORMAT_CONFIG: Record<string, any> = {
  trifold: {
    label: "Trifold",
    description: "Classic tri-fold design",
    icon: FileText,
    href: "/my-preview/obituary?type=trifold",
    color: "from-blue-500 to-indigo-600",
    hover: "hover:from-blue-50 hover:to-indigo-50",
  },
  booklet: {
    label: "Booklet",
    description: "Multi-page format",
    icon: Book,
    href: "/my-preview/obituary?type=booklet",
    color: "from-green-500 to-teal-600",
    hover: "hover:from-green-50 hover:to-teal-50",
  },
  video: {
    label: "Video",
    description: "Video tribute",
    icon: Video,
    href: "/my-preview/obituary?type=video",
    color: "from-red-500 to-pink-600",
    hover: "hover:from-red-50 hover:to-pink-50",
    requiresFeature: "videoRecording",
  },
  audio: {
    label: "Audio",
    description: "Voice memorial",
    icon: AudioLines,
    href: "/my-preview/obituary?type=audio",
    color: "from-purple-500 to-violet-600",
    hover: "hover:from-purple-50 hover:to-violet-50",
    requiresFeature: "voiceRecording",
  },
};

// Audio Card Component (separate to avoid hooks issue)
const AudioCard: React.FC<{ audio: any; index: number }> = ({ audio, index }) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  
  // Different audio card styles for variety
  const getAudioStyle = (idx: number) => {
    const styles = [
      { bg: 'from-purple-500 to-pink-500', icon: 'from-purple-600 to-pink-600', height: 'h-40 sm:h-48' },
      { bg: 'from-blue-500 to-cyan-500', icon: 'from-blue-600 to-cyan-600', height: 'h-44 sm:h-56' },
      { bg: 'from-green-500 to-teal-500', icon: 'from-green-600 to-teal-600', height: 'h-36 sm:h-52' },
      { bg: 'from-orange-500 to-red-500', icon: 'from-orange-600 to-red-600', height: 'h-48 sm:h-64' },
      { bg: 'from-indigo-500 to-purple-500', icon: 'from-indigo-600 to-purple-600', height: 'h-32 sm:h-44' },
      { bg: 'from-pink-500 to-rose-500', icon: 'from-pink-600 to-rose-600', height: 'h-40 sm:h-60' },
    ];
    return styles[idx % styles.length];
  };
  
  const style = getAudioStyle(index);
  
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  // Generate static waveform bars
  const waveformBars = Array.from({ length: 20 }, (_, i) => ({
    x: i * 5,
    y: 50 - Math.random() * 30,
    height: Math.random() * 60,
    delay: i * 0.05
  }));
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="break-inside-avoid"
    >
      <div className={`group relative ${style.height} bg-gradient-to-br ${style.bg} rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] cursor-pointer`}>
        {/* Waveform Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {waveformBars.map((bar, i) => (
              <rect
                key={i}
                x={bar.x}
                y={bar.y}
                width="3"
                height={bar.height}
                fill="white"
                opacity={0.6}
                className={isPlaying ? 'animate-pulse' : ''}
                style={{ animationDelay: `${bar.delay}s` }}
              />
            ))}
          </svg>
        </div>
        
        {/* Content */}
        <div className="relative h-full flex flex-col justify-between p-3 sm:p-4 lg:p-6">
          {/* Top Section */}
          <div>
            {/* Duration Badge */}
            {audio.duration && (
              <div className="inline-block bg-white/20 backdrop-blur-sm px-2 sm:px-3 py-0.5 sm:py-1 rounded-full mb-2 sm:mb-3">
                <span className="text-white text-xs font-medium flex items-center gap-1">
                  <Clock className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                  {audio.duration || '0:00'}
                </span>
              </div>
            )}
            
            {/* Title and Description */}
            <h4 className="text-white font-bold text-sm sm:text-base lg:text-lg mb-1 sm:mb-2 line-clamp-2">
              {audio.title || 'Audio Memory'}
            </h4>
            {audio.description && (
              <p className="text-white/80 text-xs sm:text-sm line-clamp-2">
                {audio.description}
              </p>
            )}
          </div>
          
          {/* Center Play Button */}
          <div className="flex-1 flex items-center justify-center">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={togglePlay}
              className={`w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-xl transition-all ${isPlaying ? 'animate-pulse' : ''}`}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-gray-900" />
              ) : (
                <Play className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-gray-900 ml-1" />
              )}
            </motion.button>
          </div>
          
          {/* Bottom Section */}
          <div className="flex items-center justify-between">
            {/* Audio Icon */}
            <div className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br ${style.icon} rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg`}>
              <Music className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
            </div>
            
            {/* Date */}
            {audio.date && (
              <span className="text-white/70 text-xs flex items-center gap-1">
                <Calendar className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                <span className="hidden sm:inline">{new Date(audio.date).toLocaleDateString()}</span>
                <span className="sm:hidden">{new Date(audio.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </span>
            )}
          </div>
        </div>
        
        {/* Hidden Audio Element */}
        <audio
          ref={audioRef}
          src={audio.downloadUrl || audio.filePath || audio.location || audio.url}
          onEnded={() => setIsPlaying(false)}
        />
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
    </motion.div>
  );
};

export default function EnhancedMemorialPage() {
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [galleryData, setGalleryData] = useState<any>([]);
  const [timelineData, setTimelineData] = useState<any>([]);
  const [slideshowData, setSlideshowData] = useState<any>([]);
  const [obituaries, setObituaries] = useState<any[]>([]);
  const [obituaryTypes, setObituaryTypes] = useState<string[]>([]);
  const [obituaryTypeCounts, setObituaryTypeCounts] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState("tab1");
  const [loading, setLoading] = useState(true);
  const [popupState, setPopupState] = useState({
    isOpen: false,
    mediaType: "",
    mediaItems: [],
    initialIndex: 0,
  });

  // Enhanced states
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  
  // Social sharing states
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [viewCount, setViewCount] = useState(0);
  
  // Memorial messages states
  const [showAddMessage, setShowAddMessage] = useState(false);
  const [showAllMessages, setShowAllMessages] = useState(false);
  const [newMessage, setNewMessage] = useState({ name: '', message: '' });
  const [memorialMessages, setMemorialMessages] = useState<MemorialMessage[]>([]);

  const userPlan = useAppSelector(getUserPlan);
  
  // Generate share URL using centralized service
  const shareUrl = useMemo(() => {
    if (typeof window !== 'undefined') {
      
      // Try to use public profile URL if available
      if (profileData?.publicProfileSlug) {
        return urlService.getProfileUrl(profileData.publicProfileSlug);
      }
      // Fallback to current URL for preview mode
      return window.location.href;
    }
    return '';
  }, [profileData]);
  
  // Filter tabs based on user's plan features
  const TABS_CONFIG = React.useMemo(() => {
    return ALL_TABS.filter(tab => {
      if (!tab.requiresFeature) return true; // Always show tabs without feature requirements
      if (!userPlan?.features) return false; // Hide feature tabs if no plan
      return userPlan.features[tab.requiresFeature] === true;
    });
  }, [userPlan]);
  
  // Update activeTab if current tab is not available
  useEffect(() => {
    const validTabIds = TABS_CONFIG.map(tab => tab.id);
    if (!validTabIds.includes(activeTab)) {
      setActiveTab(validTabIds[0] || "tab1");
    }
  }, [TABS_CONFIG, activeTab]);

  useEffect(() => {
    fetchUserData();
    
    // Scroll listener for effects
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
      setShowBackToTop(window.scrollY > 500);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const loadMockData = () => {
    console.log("Loading mock data for demo");
    const mockData = {
      _id: 'demo123',
      name: 'John Anderson',
      email: 'john.anderson@example.com',
      dateOfBirth: '1950-03-15',
      dateOfDeath: '2023-12-20',
      location: 'San Francisco, CA',
      bio: 'A devoted father, loving husband, and passionate educator who touched countless lives through 40 years of teaching. John believed in the power of knowledge and kindness, leaving behind a legacy of wisdom and compassion.',
      quote: 'Education is not the filling of a pail, but the lighting of a fire.',
      profileImage: {
        downloadUrl: '/img/profile.jpg'
      },
      viewCount: 342,
      likeCount: 89
    };
    
    setProfileData(mockData);
    setViewCount(mockData.viewCount);
    setLikeCount(mockData.likeCount);
    
    // Mock timeline data
    const mockTimeline = [
      { _id: '1', year: 1950, title: 'Born in San Francisco', description: 'Started a journey that would touch many lives' },
      { _id: '2', year: 1972, title: 'Graduated from Stanford', description: 'Earned degree in Education with honors' },
      { _id: '3', year: 1974, title: 'Married Sarah', description: 'Found the love of his life and best friend' },
      { _id: '4', year: 1976, title: 'First Teaching Position', description: 'Started career at Lincoln High School' },
      { _id: '5', year: 1980, title: 'Birth of First Child', description: 'Welcomed daughter Emily into the world' },
      { _id: '6', year: 1995, title: 'Teacher of the Year', description: 'Recognized for exceptional dedication to students' },
      { _id: '7', year: 2015, title: 'Retirement', description: 'Concluded 40 years of inspiring young minds' },
      { _id: '8', year: 2023, title: 'Peaceful Passing', description: 'Surrounded by loved ones, left a lasting legacy' }
    ];
    setTimelineData(mockTimeline);
    
    // Mock gallery data
    const mockGallery = [
      { _id: '1', fileType: 'image', downloadUrl: '/img/gallery-1.png', title: 'Family Gathering' },
      { _id: '2', fileType: 'image', downloadUrl: '/img/gallery-2.png', title: 'Teaching Award' },
      { _id: '3', fileType: 'image', downloadUrl: '/img/gallery-3.png', title: 'Graduation Day' },
      { _id: '4', fileType: 'image', downloadUrl: '/img/gallery-4.png', title: 'Wedding Anniversary' },
      { _id: '5', fileType: 'video', downloadUrl: '/img/5962205-hd_2048_1080_25fps.mp4', title: 'Memorial Video' },
      { _id: '6', fileType: 'audio', downloadUrl: '/music/sample.mp3', title: 'Favorite Song', name: 'Amazing Grace' }
    ];
    setGalleryData(mockGallery);
    
    // Mock slideshow data
    const mockSlideshow = [{
      _id: 'slide1',
      type: 'slideshow',
      title: 'Life Memories',
      mediaIds: mockGallery.filter(g => g.fileType === 'image').slice(0, 3)
    }];
    setSlideshowData(mockSlideshow);
  };

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      const timestamp = new Date().getTime();
      
      const [profileRes, mediaRes, timelineRes, contentRes, obetuaryRes] = await Promise.allSettled([
        appServiceInstance.getUserInfo(),
        appServiceInstance.getAllMedia({}),
        appServiceInstance.getTimeline(),
        appServiceInstance.getContent(),
        appServiceInstance.getUserAllObituaries(),
      ]);

      // Extract results from Promise.allSettled
      const profileResult = profileRes.status === 'fulfilled' ? profileRes.value : null;
      const mediaResult = mediaRes.status === 'fulfilled' ? mediaRes.value : null;
      const timelineResult = timelineRes.status === 'fulfilled' ? timelineRes.value : null;
      const contentResult = contentRes.status === 'fulfilled' ? contentRes.value : null;
      const obetuaryResult = obetuaryRes.status === 'fulfilled' ? obetuaryRes.value : null;


      // console.log('Profile Response:', profileResult);
      // console.log('Media Response:', mediaResult);
      // console.log('Timeline Response:', timelineResult);
      // console.log('Content Response:', contentResult);


      // Handle profile data
      let hasValidUserData = false;
      if (profileResult && profileResult.status === 200) {
        const userData = profileResult.data?.data || profileResult.data?.user || profileResult.data;
        console.log('User Data:', userData);
        
        // Check if userData is valid
        if (userData && Object.keys(userData).length > 0 && userData.name) {
          setProfileData(userData);
          hasValidUserData = true;
        } else {
          console.warn('No valid user data found in response');
        }
      } else if (profileResult) {
        console.warn('Profile API returned non-200 status:', profileResult?.status);
      } else {
        console.warn('Profile API request failed or returned no response');
      }
      
      // Continue with userData even if it's null
      const userData = profileData || profileResult?.data?.data || profileResult?.data?.user || profileResult?.data;
      
      if (userData) {
        
        // Set view count and like data from profile
        if (userData?.viewCount !== undefined) {
          setViewCount(userData.viewCount);
        } else {
          // Initialize with 0 or fetch from localStorage
          const storedViews = localStorage.getItem(`viewCount_${userData?.id || userData?._id}`);
          setViewCount(storedViews ? parseInt(storedViews) : 0);
        }
        
        if (userData?.likeCount !== undefined) {
          setLikeCount(userData.likeCount);
        } else {
          // Initialize with 0 or fetch from localStorage
          const storedLikes = localStorage.getItem(`likeCount_${userData?.id || userData?._id}`);
          setLikeCount(storedLikes ? parseInt(storedLikes) : 0);
        }
        
        // Check if current user has liked this profile
        const profileId = userData?.id || userData?._id;
        if (userData?.isLikedByCurrentUser !== undefined) {
          setIsLiked(userData.isLikedByCurrentUser);
        } else if (profileId) {
          // Check localStorage for like status
          const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
          setIsLiked(!!likedProfiles[profileId]);
        }
        
        // Track view on profile load (increment view count)
        if (userData?.id || userData?._id) {
          const profileId = userData.id || userData._id;
          
          // Track page view (could be an API call to increment view count)
          try {
            // Check if this view was already counted in this session
            const viewedProfiles = JSON.parse(sessionStorage.getItem('viewedProfiles') || '{}');
            if (!viewedProfiles[profileId]) {
              // Increment view count in database
              // await appServiceInstance.trackProfileView(profileId);
              
              // Update view count
              setViewCount(prev => {
                const newCount = prev + 1;
                // Store in localStorage
                localStorage.setItem(`viewCount_${profileId}`, newCount.toString());
                return newCount;
              });
              
              // Mark as viewed in this session
              viewedProfiles[profileId] = true;
              sessionStorage.setItem('viewedProfiles', JSON.stringify(viewedProfiles));
            }
          } catch (error) {
            console.error('Failed to track view:', error);
          }
          
          // Fetch memorial messages for this profile
          const messagesRes = await memorialMessageService.getMessages(profileId);
          
          // Ensure each message has the correct structure
          const validMessages = Array.isArray(messagesRes) ? messagesRes.map(msg => ({
            _id: msg._id || Math.random().toString(),
            profileId: msg.profileId || profileId,
            name: msg.name || 'Anonymous',
            message: msg.message || '',
            isApproved: msg.isApproved,
            isVisible: msg.isVisible,
            createdAt: msg.createdAt,
            formattedDate: msg.formattedDate || (msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'Unknown date')
          })) : [];
          setMemorialMessages(validMessages);
        }
      }
      
      // Handle media data
      if (mediaResult) {
        let mediaData = [];
        
        if (mediaResult.data?.data?.files) {
          mediaData = mediaResult.data.data.files;
        } else if (mediaResult.data?.files) {
          mediaData = mediaResult.data.files;
        } else if (mediaResult.data?.data) {
          mediaData = mediaResult.data.data;
        } else if (mediaResult.data?.media) {
          mediaData = mediaResult.data.media;
        } else if (Array.isArray(mediaResult.data)) {
          mediaData = mediaResult.data;
        }
        
        const processedMedia = Array.isArray(mediaData) ? mediaData : [];
        setGalleryData(processedMedia);
      }
      
      // Handle timeline data
      if (timelineResult && timelineResult.data) {
        let timeline = [];
        if (timelineResult.data.success && timelineResult.data.data?.moments) {
          timeline = timelineResult.data.data.moments;
        } else if (timelineResult.data.data?.moments) {
          timeline = timelineResult.data.data.moments;
        } else if (timelineResult.data.success && timelineResult.data.data) {
          timeline = timelineResult.data.data;
        } else if (Array.isArray(timelineResult.data)) {
          timeline = timelineResult.data;
        } else if (timelineResult.data.timeline) {
          timeline = timelineResult.data.timeline;
        } else if (timelineResult.data.data) {
          timeline = timelineResult.data.data;
        }
        
        const processedTimeline = Array.isArray(timeline) ? timeline : [];
        setTimelineData(processedTimeline);
      }
      
      // Handle content data
      if (contentResult && contentResult.data) {
        let content = [];
        if (contentResult.data.success && contentResult.data.data?.content) {
          content = contentResult.data.data.content;
        } else if (contentResult.data.data?.content) {
          content = contentResult.data.data.content;
        } else if (contentResult.data.success && contentResult.data.data) {
          content = contentResult.data.data;
        } else if (Array.isArray(contentResult.data)) {
          content = contentResult.data;
        } else if (contentResult.data.content) {
          content = contentResult.data.content;
        } else if (contentResult.data.data) {
          content = contentResult.data.data;
        }
        
        const processedContent = Array.isArray(content) ? content : [content].filter(Boolean);
        setSlideshowData(processedContent);
      }

      // Handle obituary data
      if (obetuaryResult && obetuaryResult.data) {
        let obituaryList: any[] = [];
        let uniqueTypes: string[] = [];
        let typeCounts: Record<string, number> = {};

        if (obetuaryResult.data.success && obetuaryResult.data.data) {
          // If your backend follows { success, data: { obituaries, uniqueTypes, typeCounts } }
          obituaryList = obetuaryResult.data.data.obituaries || [];
          uniqueTypes = obetuaryResult.data.data.uniqueTypes || [];
          typeCounts = obetuaryResult.data.data.typeCounts || {};
        } else if (obetuaryResult.data.obituaries) {
          // Alternate structure
          obituaryList = obetuaryResult.data.obituaries;
          uniqueTypes = obetuaryResult.data.uniqueTypes || [];
          typeCounts = obetuaryResult.data.typeCounts || {};
        } else if (Array.isArray(obetuaryResult.data)) {
          // In case API just returns an array
          obituaryList = obetuaryResult.data;
          uniqueTypes = [...new Set((obetuaryResult.data as any[]).map((o: any) => o.type))];
          typeCounts = obituaryList.reduce((acc: Record<string, number>, o: any) => {
            acc[o.type] = (acc[o.type] || 0) + 1;
            return acc;
          }, {});
        }

        setObituaries(obituaryList);
        setObituaryTypes(uniqueTypes);
        setObituaryTypeCounts(typeCounts);
      }

      // Load mock data if no valid user data was found
      if (!hasValidUserData) {
        console.log("No valid profile data found, loading mock data");
        loadMockData();
      }
    } catch (error: any) {
      console.error("Error fetching data:", error);
      
      // Always use mock data as fallback instead of redirecting
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const openPopup = (mediaType: string, initialIndex: number) => {
    const mediaItems = galleryData.filter((item: any) => 
      item?.fileType === (mediaType === "image" ? "image" : "video")
    );
    setPopupState({
      isOpen: true,
      mediaType,
      mediaItems,
      initialIndex,
    });
  };

  const openFullImage = (imageUrl: string, title: string) => {
    const singleImageItem = [{
      downloadUrl: imageUrl,
      title: title,
      fileType: 'image'
    }];
    setPopupState({
      isOpen: true,
      mediaType: 'image',
      mediaItems: singleImageItem,
      initialIndex: 0,
    });
  };

  const closePopup = () => {
    setPopupState({
      isOpen: false,
      mediaType: "",
      mediaItems: [],
      initialIndex: 0,
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
                {/* Timeline Header with Stats */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, type: "spring" }}
                  className="mb-6 sm:mb-8 text-center"
                >
                  <div className="inline-block">
                    {/* Memorial Header Design */}
                    <div className="flex items-center justify-center gap-3 sm:gap-6 mb-4 sm:mb-6">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '60px' }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="h-0.5 bg-gradient-to-r from-transparent via-[#425586]/30 to-[#425586] sm:w-[100px]"
                      />
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.6, type: "spring" }}
                        className="relative"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-[#425586] to-[#7B68EE] blur-2xl opacity-20 rounded-full"></div>
                        <div className="relative bg-white p-2 sm:p-4 rounded-full shadow-lg">
                          <Heart className="w-5 h-5 sm:w-8 sm:h-8 text-[#425586]" />
                        </div>
                      </motion.div>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '60px' }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="h-0.5 bg-gradient-to-l from-transparent via-[#425586]/30 to-[#425586] sm:w-[100px]"
                      />
                    </div>
                    
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-playfair font-bold text-gray-800 mb-2">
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
                    
                    {/* Memorial Quote */}
                    <div className="max-w-2xl mx-auto mt-4 sm:mt-6 px-4 sm:px-8">
                      <p className="text-xs sm:text-sm text-gray-500 text-center italic">
                        "Every moment captured here represents a chapter in a remarkable journey, 
                        a legacy of love, laughter, and memories that will forever inspire those who follow."
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Clean Infographic Timeline */}
                <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                  {/* Timeline Events */}
                  <div className="relative">
                    {timelineData
                      .sort((a: any, b: any) => (a.year || 0) - (b.year || 0))
                      .map((item: any, idx: number) => {
                        const isEven = idx % 2 === 0;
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
                            className={`relative flex flex-col sm:flex-row items-center ${idx === timelineData.length - 1 ? 'mb-6' : 'mb-8 sm:mb-12'} ${isEven ? 'sm:flex-row' : 'sm:flex-row-reverse'}`}
                          >
                            {/* Content Card */}
                            <motion.div 
                              className={`w-full sm:w-5/12 ${isEven ? 'sm:text-right sm:pr-4 lg:pr-8' : 'sm:text-left sm:pl-4 lg:pl-8'}`}
                              whileHover={{ x: isEven ? -10 : 10 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <motion.div
                                initial={{ x: isEven ? -50 : 50, opacity: 0 }}
                                whileInView={{ x: 0, opacity: 1 }}
                                transition={{ delay: idx * 0.1 + 0.2 }}
                              >
                                {/* Year Label - Positioned at the edge of card */}
                                <div className={`flex justify-center sm:${isEven ? 'justify-end' : 'justify-start'} mb-2`}>
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.15, duration: 0.4 }}
                                    className={`${isEven ? 'sm:mr-4' : 'sm:ml-4'}`}
                                  >
                                    <div className="bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white px-3 sm:px-4 py-1 sm:py-2 rounded-full font-bold text-xs sm:text-sm shadow-lg">
                                      {item.year || 'Year'}
                                    </div>
                                  </motion.div>
                                </div>
                                
                                {/* Memorial Card Content - Compact */}
                                <div className={`bg-white/80 backdrop-blur-sm rounded-lg p-3 sm:p-4 shadow-md border border-gray-100 hover:shadow-lg transition-all duration-300 ${isEven ? 'sm:ml-auto' : 'sm:mr-auto'} max-w-sm mx-auto sm:mx-0`}>
                                  
                                  {/* Title */}
                                  <h3 className="text-sm sm:text-base font-bold text-gray-800 mb-1 sm:mb-1.5 font-playfair text-center sm:text-left">
                                    {item.title || 'A Cherished Memory'}
                                  </h3>
                                  
                                  {/* Description */}
                                  <p className="text-gray-600 text-xs leading-relaxed italic text-center sm:text-left">
                                    {item.description || item.content || 'A beautiful moment that touched hearts and created lasting memories'}
                                  </p>
                                  
                                  {/* Memorial Tags - Compact */}
                                  <div className={`flex flex-wrap gap-1 sm:gap-1.5 mt-2 sm:mt-3 justify-center sm:${isEven ? 'justify-end' : 'justify-start'}`}>
                                    {item.location && (
                                      <span className="text-[10px] text-gray-500 flex items-center gap-0.5 bg-gray-50 px-1 sm:px-1.5 py-0.5 rounded-full">
                                        <MapPin className="w-2 sm:w-2.5 h-2 sm:h-2.5" />
                                        <span className="hidden sm:inline">{item.location}</span>
                                        <span className="sm:hidden">{item.location.split(',')[0]}</span>
                                      </span>
                                    )}
                                    {item.media?.length > 0 && (
                                      <span className="text-[10px] text-gray-500 flex items-center gap-0.5 bg-gray-50 px-1 sm:px-1.5 py-0.5 rounded-full">
                                        <Camera className="w-2 sm:w-2.5 h-2 sm:h-2.5" />
                                        {item.media.length}
                                      </span>
                                    )}
                                    {/* Legacy Tag */}
                                    <span className="text-[10px] text-[#425586] flex items-center gap-0.5 bg-[#425586]/5 px-1 sm:px-1.5 py-0.5 rounded-full">
                                      <Heart className="w-2 sm:w-2.5 h-2 sm:h-2.5" fill="currentColor" />
                                      Remembered
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            </motion.div>

                            {/* Center Column - Connector and Circle */}
                            <div className="w-full sm:w-2/12 relative flex justify-center my-4 sm:my-0">
                              {/* Connector Shape (like in the image) */}
                              {idx < timelineData.length - 1 && (
                                <motion.div
                                  initial={{ opacity: 0, scaleY: 0 }}
                                  whileInView={{ opacity: 1, scaleY: 1 }}
                                  viewport={{ once: true }}
                                  transition={{ delay: idx * 0.15 + 0.3, duration: 0.8, ease: "easeInOut" }}
                                  className="absolute top-full left-1/2 transform -translate-x-1/2 w-0.5 h-8 sm:h-12"
                                  style={{ 
                                    background: `linear-gradient(180deg, ${connectorGradient.from} 0%, ${connectorGradient.to} 100%)`,
                                    zIndex: 0,
                                    transformOrigin: 'top'
                                  }}
                                />
                              )}

                              {/* Circle Node */}
                              <motion.div
                                whileHover={{ scale: 1.2 }}
                                className="relative z-10"
                              >
                                {/* Outer dashed circle */}
                                <div 
                                  className="absolute -inset-2 sm:-inset-4 rounded-full border-2 border-dashed border-[#7B68EE]/30"
                                  style={{
                                    animation: 'rotate 20s linear infinite'
                                  }}
                                />
                                
                                {/* Main circle */}
                                <motion.div
                                  initial={{ scale: 0 }}
                                  whileInView={{ scale: 1 }}
                                  viewport={{ once: true }}
                                  transition={{ 
                                    delay: idx * 0.15 + 0.1,
                                    type: "spring",
                                    stiffness: 200
                                  }}
                                  className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-full shadow-lg border-2 border-gray-100 flex items-center justify-center relative overflow-visible group cursor-pointer"
                                >
                                  {/* Background gradient on hover */}
                                  <div className={`absolute inset-0 bg-gradient-to-br ${eventColor} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-full`} />
                                  
                                  {/* Icon */}
                                  <motion.div
                                    whileHover={{ rotate: 360 }}
                                    transition={{ duration: 0.6 }}
                                    className="relative z-10"
                                  >
                                    <div className="text-[#425586]">
                                      {eventIcon}
                                    </div>
                                  </motion.div>

                                  {/* Highlight Star */}
                                  {item.isHighlight && (
                                    <motion.div
                                      animate={{ scale: [1, 1.2, 1] }}
                                      transition={{ duration: 2, repeat: Infinity }}
                                      className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-yellow-400 rounded-full p-0.5 sm:p-1 shadow-lg z-20"
                                    >
                                      <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 text-white fill-white" />
                                    </motion.div>
                                  )}
                                </motion.div>
                              </motion.div>
                            </div>

                            {/* Empty space for opposite side */}
                            <div className="w-full sm:w-5/12 hidden sm:block" />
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
                        <h3 className="text-2xl font-playfair font-bold text-gray-800 mb-3">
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

                  {/* CSS for rotating dashed border */}
                  <style jsx>{`
                    @keyframes rotate {
                      from {
                        transform: rotate(0deg);
                      }
                      to {
                        transform: rotate(360deg);
                      }
                    }
                  `}</style>
                </div>

                {/* Timeline Summary Stats */}
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="mt-12 sm:mt-16 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6"
                >
                  {[
                    { icon: TrendingUp, color: 'from-[#425586] to-[#7B68EE]', bgColor: 'from-[#425586]/5 to-[#7B68EE]/5', value: timelineData.length, label: 'Life Events' },
                    { icon: Zap, color: 'from-[#425586] to-[#7B68EE]', bgColor: 'from-[#425586]/5 to-[#7B68EE]/5', value: (() => {
                      if (timelineData.length === 0) return 0;
                      const years = timelineData.map((t: any) => t.year || new Date().getFullYear());
                      return Math.max(...years) - Math.min(...years);
                    })(), label: 'Years Covered' },
                    { icon: Target, color: 'from-[#425586] to-[#7B68EE]', bgColor: 'from-[#425586]/5 to-[#7B68EE]/5', value: timelineData.filter((t: any) => t.media && t.media.length > 0).length, label: 'With Media' },
                    { icon: Trophy, color: 'from-[#425586] to-[#7B68EE]', bgColor: 'from-[#425586]/5 to-[#7B68EE]/5', value: (() => {
                      if (timelineData.length === 0) return new Date().getFullYear();
                      const years = timelineData.map((t: any) => t.year || new Date().getFullYear());
                      return Math.min(...years);
                    })(), label: 'Journey Start' }
                  ].map((stat, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.05, y: -5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                      className={`bg-gradient-to-br ${stat.bgColor} rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-6 text-center cursor-pointer group relative overflow-hidden`}
                    >
                      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                      <motion.div
                        initial={{ rotate: 0 }}
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                        className="relative z-10"
                      >
                        <div className={`w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-gradient-to-r ${stat.color} rounded-lg sm:rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3 shadow-lg`}>
                          <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-white" />
                        </div>
                      </motion.div>
                      <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800 relative z-10">{stat.value}</p>
                      <p className="text-xs sm:text-sm text-gray-600 font-medium mt-1 relative z-10">{stat.label}</p>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="text-center py-24"
              >
                <div className="inline-block p-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-full mb-6">
                  <Calendar className="w-24 h-24 text-gray-400" />
                </div>
                <h3 className="text-3xl font-bold text-gray-700 mb-3">No Timeline Events Yet</h3>
                <p className="text-lg text-gray-500">Timeline memories will appear here</p>
              </motion.div>
            )}
          </div>
        );

      case "tab2":
        const videos = galleryData.filter((item: any) => item?.fileType === "video");
        
        // Assign random heights for masonry effect
        const getVideoHeight = (idx: number) => {
          const heights = ['h-64', 'h-72', 'h-80', 'h-96', 'h-56'];
          return heights[idx % heights.length];
        };
        
        return (
          <div className="w-full">
            {videos.length > 0 ? (
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-2 sm:gap-3 lg:gap-4 space-y-2 sm:space-y-3 lg:space-y-4">
                {videos.map((video: any, idx: number) => (
                  <motion.div 
                    key={video._id || idx}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: idx * 0.05 }}
                    className="break-inside-avoid"
                  >
                    <div 
                      className="group relative cursor-pointer bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
                      onClick={() => openPopup("video", idx)}
                    >
                      <div className={`relative ${getVideoHeight(idx)} bg-gradient-to-br from-gray-100 to-gray-200`}>
                        <video 
                          src={video.downloadUrl || video.filePath || video.location || video.url}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                          onMouseEnter={(e) => {
                            e.currentTarget.play().catch(() => {});
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.pause();
                            e.currentTarget.currentTime = 0;
                          }}
                        />
                        
                        {/* Overlay on hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <motion.div
                              whileHover={{ scale: 1.1 }}
                              className="w-12 h-12 sm:w-16 sm:h-16 bg-white/90 rounded-full flex items-center justify-center shadow-xl"
                            >
                              <Play className="w-5 h-5 sm:w-7 sm:h-7 text-gray-900 ml-1" />
                            </motion.div>
                          </div>
                          
                          {/* Bottom info */}
                          <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-4">
                            <h4 className="text-white font-bold text-xs sm:text-sm truncate">
                              {video.title || 'Video Memory'}
                            </h4>
                            {video.duration && (
                              <p className="text-white/80 text-xs mt-1">
                                {video.duration}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        {/* Duration badge */}
                        {video.duration && (
                          <div className="absolute top-1 sm:top-2 right-1 sm:right-2 bg-black/60 backdrop-blur-sm px-1 sm:px-2 py-0.5 sm:py-1 rounded-md">
                            <span className="text-white text-xs font-medium">{video.duration || '0:00'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 sm:py-16 lg:py-24">
                <div className="inline-block p-4 sm:p-6 bg-gray-100 rounded-full mb-4 sm:mb-6">
                  <Film className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-700 mb-2">No Videos Yet</h3>
                <p className="text-sm sm:text-base text-gray-500">Video memories will appear here</p>
              </div>
            )}
          </div>
        );

      case "tab3":
        const images = galleryData.filter((item: any) => item?.fileType === "image");
        
        // Assign random heights for masonry effect
        const getImageHeight = (idx: number) => {
          const heights = ['h-48', 'h-64', 'h-72', 'h-56', 'h-80', 'h-60', 'h-96'];
          return heights[idx % heights.length];
        };
        
        return (
          <div className="w-full">
            {images.length > 0 ? (
              <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-2 sm:gap-3 lg:gap-4 space-y-2 sm:space-y-3 lg:space-y-4">
                {images.map((img: any, idx: number) => (
                  <motion.div 
                    key={img._id || idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.03 }}
                    className="break-inside-avoid"
                  >
                    <div 
                      className="group relative cursor-pointer rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
                      onClick={() => openPopup("image", idx)}
                    >
                      <div className={`relative ${getImageHeight(idx)} bg-gray-100`}>
                        <img 
                          src={img.downloadUrl || img.filePath || img.location || img.url}
                          alt={img.title || img.fileName || ""}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                          }}
                        />
                        
                        {/* Hover overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                          {/* Top actions */}
                          <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex gap-1 sm:gap-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              className="w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg"
                              onClick={(e) => {
                                e.stopPropagation();
                                // Handle favorite action
                              }}
                            >
                              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                            </motion.button>
                          </div>
                          
                          {/* Bottom info */}
                          <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-4">
                            <p className="text-white font-bold text-xs sm:text-sm truncate drop-shadow-lg">
                              {img.title || 'Memory'}
                            </p>
                            {img.description && (
                              <p className="text-white/90 text-xs mt-1 line-clamp-2">
                                {img.description}
                              </p>
                            )}
                            {img.date && (
                              <p className="text-white/70 text-xs mt-1 sm:mt-2 flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(img.date).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 sm:py-16 lg:py-24">
                <div className="inline-block p-4 sm:p-6 bg-gray-100 rounded-full mb-4 sm:mb-6">
                  <Camera className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-700 mb-2">No Photos Yet</h3>
                <p className="text-sm sm:text-base text-gray-500">Photo memories will appear here</p>
              </div>
            )}
          </div>
        );

      case "tab4":
        const audios = galleryData.filter((item: any) => item?.fileType === "audio");
        
        return (
          <div className="w-full">
            {audios.length > 0 ? (
              <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-2 sm:gap-3 lg:gap-4 space-y-2 sm:space-y-3 lg:space-y-4">
                {audios.map((audio: any, idx: number) => (
                  <AudioCard key={audio._id || idx} audio={audio} index={idx} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 sm:py-16 lg:py-24">
                <div className="inline-block p-4 sm:p-6 bg-gray-100 rounded-full mb-4 sm:mb-6">
                  <Music className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-700 mb-2">No Audio Files</h3>
                <p className="text-sm sm:text-base text-gray-500">Audio memories will appear here</p>
              </div>
            )}
          </div>
        );

      case "tab5":
        const hasSlideshow = slideshowData && (Array.isArray(slideshowData) ? slideshowData.length > 0 : slideshowData.mediaIds?.length > 0);
        
        return (
          <div className="w-full">
            {!hasSlideshow ? (
              <div className="text-center py-12 sm:py-16 lg:py-24">
                <div className="inline-block p-4 sm:p-6 bg-gray-100 rounded-full mb-4 sm:mb-6">
                  <Play className="w-12 h-12 sm:w-16 sm:h-16 lg:w-20 lg:h-20 text-gray-400" />
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-700 mb-2">No Slideshow Available</h3>
                <p className="text-sm sm:text-base text-gray-500">Create a slideshow to showcase memories</p>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white p-4 sm:p-6 lg:p-8 rounded-xl sm:rounded-2xl shadow-xl">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold flex items-center gap-2 sm:gap-3 mb-2">
                        <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
                        Memorial Slideshow
                      </h3>
                      <p className="text-white/90 text-sm sm:text-base lg:text-lg">
                        {Array.isArray(slideshowData) ? slideshowData[0]?.mediaIds?.length : slideshowData?.mediaIds?.length} beautiful memories
                      </p>
                    </div>
                    <button className="group bg-white/20 backdrop-blur-sm px-4 sm:px-6 lg:px-8 py-2 sm:py-3 lg:py-4 rounded-lg sm:rounded-xl hover:bg-white/30 transition-all duration-300 flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 group-hover:scale-110 transition-transform" />
                      <span className="font-semibold text-sm sm:text-base">Full Screen</span>
                    </button>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden">
                  <SlideShowPreview
                    slideshowData={Array.isArray(slideshowData) ? slideshowData[0] : slideshowData}
                    currentSlides={Array.isArray(slideshowData) ? slideshowData[0]?.mediaIds || [] : slideshowData?.mediaIds || []}
                    backgroundMusic={Array.isArray(slideshowData) ? slideshowData[0]?.slideshowMetaData?.backgroundMusic || [] : slideshowData?.slideshowMetaData?.backgroundMusic || []}
                  />
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 sm:mb-6">
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-[#425586] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600 font-medium">Loading memorial...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center p-4">
        <div className="text-center bg-white rounded-xl sm:rounded-2xl shadow-xl p-6 sm:p-8 max-w-md w-full">
          <Info className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base lg:text-lg">No profile data available</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => router.push('/dashboard')}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl hover:shadow-lg transition-all text-sm sm:text-base"
            >
              Go to Dashboard
            </button>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-gray-200 text-gray-700 rounded-lg sm:rounded-xl hover:bg-gray-300 transition-all text-sm sm:text-base"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasBackgroundImages = profileData?.backgroundImages?.length > 0;
  const shareTitle = `Remembering ${profileData?.name || 'Memorial'}`;
  const shareText = profileData?.description || 'View this beautiful memorial tribute';

  const handleShare = (platform: string) => {
    const urls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      email: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText + '\n\n' + shareUrl)}`,
    };
    
    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
    }
    setShowShareMenu(false);
  };

  const handleCopyLink = async () => {
    try {
      await urlService.copyToClipboard(shareUrl);
      toast.success('Link copied to clipboard!');
      setShowShareMenu(false);
    } catch (error) {
      console.error('Copy failed:', error);
      toast.error('Failed to copy link');
    }
  };

  const handleLike = async () => {
    const newLikedState = !isLiked;
    const profileId = profileData?.id || profileData?._id;
    
    // Optimistic update
    setIsLiked(newLikedState);
    setLikeCount(prev => {
      const newCount = newLikedState ? prev + 1 : prev - 1;
      // Store updated count in localStorage
      if (profileId) {
        localStorage.setItem(`likeCount_${profileId}`, newCount.toString());
      }
      return newCount;
    });
    
    try {
      // Save like/unlike to database
      // This would be an API call to toggle like status
      // await appServiceInstance.toggleProfileLike(profileId, newLikedState);
      
      // Store in localStorage as fallback for now
      if (profileId) {
        const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
        if (newLikedState) {
          likedProfiles[profileId] = true;
        } else {
          delete likedProfiles[profileId];
        }
        localStorage.setItem('likedProfiles', JSON.stringify(likedProfiles));
      }
    } catch (error) {
      // Revert on error
      console.error('Failed to update like status:', error);
      setIsLiked(!newLikedState);
      setLikeCount(prev => newLikedState ? prev - 1 : prev + 1);
      toast.error('Failed to update like status');
    }
  };

  const handleAddMessage = async () => {
    if (newMessage.name.trim() && newMessage.message.trim()) {
      const profileId = profileData?.id || profileData?._id;
      if (!profileId) {
        toast.error('Unable to add message: Profile not found');
        return;
      }
      
      const newMsg = await memorialMessageService.createMessage({
        profileId,
        name: newMessage.name.trim(),
        message: newMessage.message.trim()
      });
      
      if (newMsg) {
        // Ensure we have the correct message format
        const messageToAdd = {
          _id: newMsg._id || Date.now().toString(),
          profileId: newMsg.profileId || profileId,
          name: newMsg.name || newMessage.name.trim(),
          message: newMsg.message || newMessage.message.trim(),
          isApproved: newMsg.isApproved,
          isVisible: newMsg.isVisible,
          createdAt: newMsg.createdAt,
          formattedDate: newMsg.formattedDate || 'Just now'
        };
        
        setMemorialMessages([messageToAdd, ...(Array.isArray(memorialMessages) ? memorialMessages : [])]);
        setNewMessage({ name: '', message: '' });
        setShowAddMessage(false);
        toast.success('Your message has been added');
      } else {
        toast.error('Failed to add message. Please try again.');
      }
    } else {
      toast.error('Please fill in both name and message');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      {/* Enhanced Navigation */}
      <NavEnhanced className="bg-white shadow-sm" menuColorClass="!text-[#0F1419]" />
      
      {/* Floating Action Bar */}
      <div className={`fixed top-20 sm:top-24 right-2 sm:right-4 lg:right-6 z-40 flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-3 transition-all duration-500 ${scrolled ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        {/* View Counter - Hidden on mobile, shown on tablet+ */}
        <div className="hidden sm:flex bg-white/95 backdrop-blur-sm px-3 lg:px-5 py-2 lg:py-3 rounded-full shadow-xl items-center gap-2 border border-gray-100">
          <Eye className="w-4 lg:w-5 h-4 lg:h-5 text-gray-600" />
          <span className="text-xs lg:text-sm font-semibold text-gray-700">{viewCount.toLocaleString()} views</span>
        </div>
        
        {/* Like Button */}
        <button
          onClick={handleLike}
          className={`hidden bg-white/95 backdrop-blur-sm px-3 lg:px-5 py-2 lg:py-3 rounded-full shadow-xl items-center gap-1 sm:gap-2 transition-all border border-gray-100 hover:scale-105 ${
            isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 lg:w-5 h-4 lg:h-5 ${isLiked ? 'fill-current' : ''}`} />
          <span className="text-xs lg:text-sm font-semibold hidden sm:inline">{likeCount}</span>
          <span className="text-xs font-semibold sm:hidden">{likeCount}</span>
        </button>
        
        {/* Share Button */}
        <div className="relative">
          <button
            onClick={() => setShowShareMenu(!showShareMenu)}
            className="bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white px-3 lg:px-5 py-2 lg:py-3 rounded-full shadow-xl flex items-center gap-1 sm:gap-2 hover:shadow-2xl transition-all hover:scale-105"
          >
            <Share2 className="w-4 lg:w-5 h-4 lg:h-5" />
            <span className="text-xs lg:text-sm font-semibold hidden sm:inline">Share</span>
          </button>
          
          {showShareMenu && (
            <div className="absolute top-12 sm:top-14 right-0 bg-white rounded-xl shadow-2xl p-2 min-w-[200px] sm:min-w-[220px] animate-fadeIn border border-gray-100">
              <button
                onClick={() => handleShare('facebook')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Facebook className="w-4 sm:w-5 h-4 sm:h-5 text-blue-600" />
                <span className="font-medium text-sm sm:text-base">Facebook</span>
              </button>
              <button
                onClick={() => handleShare('twitter')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-sky-50 rounded-lg transition-colors"
              >
                <Twitter className="w-4 sm:w-5 h-4 sm:h-5 text-sky-500" />
                <span className="font-medium text-sm sm:text-base">Twitter</span>
              </button>
              <button
                onClick={() => handleShare('linkedin')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Linkedin className="w-4 sm:w-5 h-4 sm:h-5 text-blue-700" />
                <span className="font-medium text-sm sm:text-base">LinkedIn</span>
              </button>
              <div className="border-t my-2"></div>
              <button
                onClick={handleCopyLink}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Link2 className="w-4 sm:w-5 h-4 sm:h-5 text-gray-600" />
                <span className="font-medium text-sm sm:text-base">Copy Link</span>
              </button>
              <button
                onClick={() => setShowQRCode(true)}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 flex items-center gap-2 sm:gap-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <QrCode className="w-4 sm:w-5 h-4 sm:h-5 text-gray-600" />
                <span className="font-medium text-sm sm:text-base">QR Code</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Hero Section with Parallax Effect */}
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
          
          {/* Profile Section Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6">
                {/* Profile Image */}
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                  <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-36 md:h-36 lg:w-44 lg:h-44 rounded-full border-2 sm:border-4 border-white shadow-2xl overflow-hidden bg-white">
                    {(profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar) ? (
                      <img 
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
                
                {/* Profile Info */}
                <div className="text-center sm:text-left flex-1">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-2 sm:mb-3 drop-shadow-2xl">
                    {profileData?.name || 'Memorial'}
                  </h1>
                  {profileData?.dateOfBirth && (
                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-3 text-white/95 text-sm sm:text-base md:text-lg lg:text-xl justify-center sm:justify-start mb-2 sm:mb-3">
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
                    <div className="mt-2 sm:mt-4 relative max-w-2xl">
                      <Quote className="w-4 h-4 sm:w-6 sm:h-6 md:w-8 md:h-8 text-white/50 absolute -top-1 sm:-top-2 -left-2 sm:-left-3" />
                      <p className="text-white/95 italic text-sm sm:text-base md:text-lg lg:text-xl pl-4 sm:pl-6 md:pl-8">{profileData.quote}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Stats Bar */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-4 lg:gap-6 mt-4 sm:mt-6 justify-center sm:justify-start">
                <div className="flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm px-2 sm:px-3 lg:px-4 py-1 sm:py-2 rounded-full">
                  <Camera className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                  <span className="text-white font-semibold text-xs sm:text-sm md:text-base">{galleryData.filter((i: any) => i.fileType === 'image').length} Photos</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm px-2 sm:px-3 lg:px-4 py-1 sm:py-2 rounded-full">
                  <Film className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                  <span className="text-white font-semibold text-xs sm:text-sm md:text-base">{galleryData.filter((i: any) => i.fileType === 'video').length} Videos</span>
                </div>
                <div className="flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm px-2 sm:px-3 lg:px-4 py-1 sm:py-2 rounded-full">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white" />
                  <span className="text-white font-semibold text-xs sm:text-sm md:text-base">{timelineData.length} Memories</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-6 sm:py-8 lg:py-12">
        <div className="flex flex-col xl:flex-row gap-6 lg:gap-8">
          {/* Left Sidebar */}
          <div className="xl:w-1/4 order-2 xl:order-1">
            <div className="xl:sticky xl:top-24 space-y-4 sm:space-y-6">
              {/* About Card */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-[#425586] flex items-center gap-2">
                  <Info className="w-4 sm:w-5 h-4 sm:h-5" />
                  About
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">
                  {profileData?.description || profileData?.profile?.bio || 'No description available'}
                </p>
                
                {profileData?.dateOfBirth && (
                  <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <Calendar className="w-4 sm:w-5 h-4 sm:h-5 text-[#425586]" />
                      <span className="text-gray-600 text-sm sm:text-base">Born {new Date(profileData.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                    {profileData?.address && (
                      <div className="flex items-center gap-2 sm:gap-3">
                        <MapPin className="w-4 sm:w-5 h-4 sm:h-5 text-[#425586]" />
                        <span className="text-gray-600 text-sm sm:text-base">{profileData.address}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Memorial & Obituary Formats Card */}
              {/* <div className="bg-white rounded-2xl shadow-xl p-6"> */}
                {/* <h3 className="text-xl font-bold mb-4 text-[#425586] flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Memorial Formats
                </h3> */}
                {/* <p className="text-gray-600 text-sm mb-4">Choose a format to view your memorial</p> */}
                {/* <div className="space-y-3"> */}
                  {/* Trifold */}
                  {/* <a
                    href="/my-preview/obituary?type=trifold"
                    className="group flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 hover:shadow-md"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">Trifold</p>
                      <p className="text-xs text-gray-500">Classic tri-fold design</p>
                    </div>
                    <MoveRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </a> */}
                  
                  {/* Booklet */}
                  {/* <a
                    href="/my-preview/obituary?type=booklet"
                    className="group flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gradient-to-r hover:from-green-50 hover:to-teal-50 transition-all duration-300 hover:shadow-md"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Book className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 group-hover:text-green-600 transition-colors">Booklet</p>
                      <p className="text-xs text-gray-500">Multi-page format</p>
                    </div>
                    <MoveRight className="w-4 h-4 text-gray-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all" />
                  </a> */}
                  
                  {/* Video - Show only if user has video recording feature */}
                  {/* {userPlan?.features?.videoRecording && (
                    <a
                      href="/my-preview/obituary?type=video"
                      className="group flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 transition-all duration-300 hover:shadow-md"
                    >
                      <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Video className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800 group-hover:text-red-600 transition-colors">Video</p>
                        <p className="text-xs text-gray-500">Video tribute</p>
                      </div>
                      <MoveRight className="w-4 h-4 text-gray-400 group-hover:text-red-600 group-hover:translate-x-1 transition-all" />
                    </a>
                  )} */}
                  
                  {/* Audio - Show only if user has voice recording feature */}
                  {/* {userPlan?.features?.voiceRecording && (
                    <a
                      href="/my-preview/obituary?type=audio"
                      className="group flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gradient-to-r hover:from-purple-50 hover:to-violet-50 transition-all duration-300 hover:shadow-md"
                    >
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <AudioLines className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-800 group-hover:text-purple-600 transition-colors">Audio</p>
                      <p className="text-xs text-gray-500">Voice memorial</p>
                    </div>
                    <MoveRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                  </a>
                  )} */}
                {/* </div> */}
              {/* </div> */}

              <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-[#425586] flex items-center gap-2">
                  <FileText className="w-4 sm:w-5 h-4 sm:h-5" />
                  Memorial Formats
                </h3>
                <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4">
                  Choose a format to view your memorial
                </p>

                <div className="space-y-2 sm:space-y-3">
                  {obituaryTypes.length === 0 && (
                    <p className="text-xs sm:text-sm text-gray-500">No obituaries created yet.</p>
                  )}

                  {obituaryTypes.map((type) => {
                    const format = FORMAT_CONFIG[type];
                    if (!format) return null;

                    // Skip locked features
                    if (format.requiresFeature && !userPlan?.features?.[format.requiresFeature]) {
                      return null;
                    }

                    const Icon = format.icon;

                    return (
                      <a
                        key={type}
                        href={format.href}
                        className={`group flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-gray-50 transition-all duration-300 hover:shadow-md hover:bg-gradient-to-r ${format.hover}`}
                      >
                        <div
                          className={`w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br ${format.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}
                        >
                          <Icon className="w-4 sm:w-5 h-4 sm:h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm sm:text-base truncate">{format.label}</p>
                          <p className="text-xs text-gray-500 truncate">{format.description}</p>
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-gray-600">
                          {obituaryTypeCounts[type] || 0}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* QR Code Section */}
              <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-[#425586] flex items-center gap-2">
                  <QrCode className="w-4 sm:w-5 h-4 sm:h-5" />
                  Share This Profile
                </h3>
                
                <div className="flex flex-col items-center space-y-3 sm:space-y-4">
                  <div className="bg-gray-100 p-3 sm:p-4 rounded-lg">
                    <div className="qr-code">
                      <QRCode 
                        value={shareUrl}
                        size={100}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        viewBox={`0 0 256 256`}
                        fgColor="#425586"
                        bgColor="#FFFFFF"
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2 w-full">
                    <button 
                      onClick={() => {
                        // Create a temporary canvas to download the QR code
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        const qrElement = document.querySelector('.qr-code svg');
                        if (qrElement && ctx) {
                          const svgData = new XMLSerializer().serializeToString(qrElement);
                          const canvasImg = new window.Image();
                          canvasImg.onload = () => {
                            canvas.width = canvasImg.width;
                            canvas.height = canvasImg.height;
                            ctx.drawImage(canvasImg, 0, 0);
                            const link = document.createElement('a');
                            link.download = 'memorial-qr-code.png';
                            link.href = canvas.toDataURL();
                            link.click();
                          };
                          canvasImg.src = 'data:image/svg+xml;base64,' + btoa(svgData);
                        }
                      }}
                      className="flex-1 px-3 sm:px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition-colors flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm"
                    >
                      <Download className="w-3 sm:w-4 h-3 sm:h-4" />
                      Download
                    </button>
                  </div>
                  
                  <p className="text-xs text-gray-500 text-center">
                    Share this QR code to let others easily access this profile page
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="xl:w-3/4 order-1 xl:order-2">
            {/* Enhanced Tabs */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 mb-6 sm:mb-8">
              <div className="flex flex-wrap gap-2 sm:gap-3 justify-center">
                {TABS_CONFIG.length > 0 ? (
                  TABS_CONFIG.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`group px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl font-semibold transition-all duration-300 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm ${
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
                  ))
                ) : (
                  <div className="text-center text-gray-500 px-4 py-6 sm:py-8">
                    <p className="text-sm sm:text-base">Your plan doesn't include media features.</p>
                    <a href="/plans" className="text-blue-500 hover:underline font-semibold text-sm sm:text-base">Upgrade your plan</a> to access more features.
                  </div>
                )}
              </div>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 min-h-[400px] sm:min-h-[600px]">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>

      {/* Memorial Messages Section */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-6 sm:py-8 lg:py-12">
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#425586] flex items-center gap-2 sm:gap-3">
              <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
              Memorial Messages
              <span className="text-sm sm:text-base lg:text-lg font-normal text-gray-600">({Array.isArray(memorialMessages) ? memorialMessages.length : 0})</span>
            </h2>
            <button 
              onClick={() => setShowAddMessage(true)}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl hover:shadow-lg transition-all flex items-center gap-2 text-sm sm:text-base"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              Leave a Message
            </button>
          </div>
          
          <div className="space-y-3 sm:space-y-4">
            {(Array.isArray(memorialMessages) ? memorialMessages : []).slice(0, 3).map((msg) => (
              <div key={msg._id} className="border-l-4 border-[#425586] pl-4 sm:pl-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors rounded-r-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-1 sm:gap-0">
                  <p className="font-bold text-gray-800 text-base sm:text-lg">{msg.name}</p>
                  <p className="text-xs sm:text-sm text-gray-500">{msg.formattedDate || 'Just now'}</p>
                </div>
                <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{msg.message}</p>
              </div>
            ))}
            
            {Array.isArray(memorialMessages) && memorialMessages.length > 3 && (
              <div className="text-center py-4 sm:py-6">
                <button 
                  onClick={() => setShowAllMessages(true)}
                  className="text-[#425586] hover:text-[#7B68EE] font-semibold text-base sm:text-lg transition-colors"
                >
                  View all {memorialMessages.length} messages →
                </button>
              </div>
            )}
            
            {(!Array.isArray(memorialMessages) || memorialMessages.length === 0) && (
              <div className="text-center py-8 sm:py-12 text-gray-500">
                <MessageCircle className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 text-gray-300" />
                <p className="text-sm sm:text-base lg:text-lg">No messages yet. Be the first to leave a memorial message.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 z-40 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white p-3 sm:p-4 rounded-full shadow-xl hover:shadow-2xl transition-all hover:scale-110 animate-fadeIn"
        >
          <ArrowUp className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      )}

      {/* Enhanced Footer */}
      <FooterEnhanced />

      {/* Modals remain the same but with enhanced styling */}
      {/* Add Message Modal */}
      {showAddMessage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn" onClick={() => setShowAddMessage(false)}>
          <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 max-w-md w-full animate-slideUp shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#425586]">Leave a Memorial Message</h3>
              <button onClick={() => setShowAddMessage(false)} className="text-gray-500 hover:text-gray-700 p-1 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
            
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
                <input
                  type="text"
                  value={newMessage.name}
                  onChange={(e) => setNewMessage({ ...newMessage, name: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#425586] focus:border-transparent transition-all text-sm sm:text-base"
                  placeholder="Enter your name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Your Message</label>
                <textarea
                  value={newMessage.message}
                  onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-[#425586] focus:border-transparent h-24 sm:h-32 lg:h-36 resize-none transition-all text-sm sm:text-base"
                  placeholder="Share your memories and thoughts..."
                />
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <button
                  onClick={() => setShowAddMessage(false)}
                  className="flex-1 px-4 sm:px-6 py-2 sm:py-3 bg-gray-200 text-gray-700 rounded-lg sm:rounded-xl hover:bg-gray-300 transition-colors font-semibold text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddMessage}
                  className="flex-1 px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl hover:shadow-lg transition-all font-semibold text-sm sm:text-base"
                >
                  Submit Message
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View All Messages Modal */}
      {showAllMessages && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn" onClick={() => setShowAllMessages(false)}>
          <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 lg:p-8 max-w-3xl w-full max-h-[80vh] flex flex-col animate-slideUp shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-[#425586]">All Memorial Messages ({Array.isArray(memorialMessages) ? memorialMessages.length : 0})</h3>
              <button onClick={() => setShowAllMessages(false)} className="text-gray-500 hover:text-gray-700 p-1 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <div className="space-y-3 sm:space-y-4 pr-1 sm:pr-2">
                {(Array.isArray(memorialMessages) ? memorialMessages : []).map((msg) => (
                  <div key={msg._id} className="border-l-4 border-[#425586] pl-4 sm:pl-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors rounded-r-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-1 sm:gap-0">
                      <p className="font-bold text-gray-800 text-base sm:text-lg">{msg.name}</p>
                      <p className="text-xs sm:text-sm text-gray-500">{msg.formattedDate || 'Just now'}</p>
                    </div>
                    <p className="text-gray-600 leading-relaxed text-sm sm:text-base">{msg.message}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t">
              <button
                onClick={() => {
                  setShowAllMessages(false);
                  setShowAddMessage(true);
                }}
                className="w-full px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl hover:shadow-lg transition-all font-semibold text-sm sm:text-base"
              >
                Leave Your Own Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Media Popup */}
      {popupState.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center animate-fadeIn" onClick={closePopup}>
          <div className="relative w-full h-full flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/80 to-transparent p-3 sm:p-4 lg:p-6 z-10">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="text-white flex-1 min-w-0">
                  <h3 className="text-lg sm:text-xl lg:text-2xl font-bold truncate">
                    {popupState.mediaItems[popupState.initialIndex]?.title || 'Media Viewer'}
                  </h3>
                  {popupState.mediaItems[popupState.initialIndex]?.description && (
                    <p className="text-white/80 mt-1 text-sm sm:text-base line-clamp-2">
                      {popupState.mediaItems[popupState.initialIndex].description}
                    </p>
                  )}
                </div>
                <button
                  onClick={closePopup}
                  className="text-white hover:text-gray-300 bg-white/10 backdrop-blur-sm rounded-full p-2 sm:p-3 hover:bg-white/20 transition-all ml-2 sm:ml-4"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>
            
            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center px-2 sm:px-4 py-16 sm:py-20 lg:py-24">
              {popupState.mediaType === "image" ? (
                <div className="relative max-w-full max-h-full">
                  <img 
                    src={popupState.mediaItems[popupState.initialIndex]?.downloadUrl || 
                         popupState.mediaItems[popupState.initialIndex]?.filePath ||
                         popupState.mediaItems[popupState.initialIndex]?.location || 
                         popupState.mediaItems[popupState.initialIndex]?.url}
                    alt={popupState.mediaItems[popupState.initialIndex]?.title || ''}
                    className="max-w-full max-h-[70vh] sm:max-h-[80vh] w-auto h-auto object-contain rounded-xl sm:rounded-2xl"
                  />
                </div>
              ) : (
                <div className="relative w-full max-w-4xl">
                  <video 
                    src={popupState.mediaItems[popupState.initialIndex]?.downloadUrl || 
                         popupState.mediaItems[popupState.initialIndex]?.filePath ||
                         popupState.mediaItems[popupState.initialIndex]?.location || 
                         popupState.mediaItems[popupState.initialIndex]?.url}
                    controls
                    autoPlay
                    className="w-full max-h-[70vh] sm:max-h-[80vh] rounded-xl sm:rounded-2xl"
                  />
                </div>
              )}
              
              {/* Navigation Arrows */}
              {popupState.mediaItems.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newIndex = popupState.initialIndex > 0 ? popupState.initialIndex - 1 : popupState.mediaItems.length - 1;
                      setPopupState(prev => ({ ...prev, initialIndex: newIndex }));
                    }}
                    className="absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white p-2 sm:p-3 lg:p-4 rounded-full hover:bg-white/20 transition-all hover:scale-110"
                  >
                    <MoveLeft className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newIndex = popupState.initialIndex < popupState.mediaItems.length - 1 ? popupState.initialIndex + 1 : 0;
                      setPopupState(prev => ({ ...prev, initialIndex: newIndex }));
                    }}
                    className="absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white p-2 sm:p-3 lg:p-4 rounded-full hover:bg-white/20 transition-all hover:scale-110"
                  >
                    <MoveRight className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                  </button>
                </>
              )}
            </div>
            
            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 sm:p-4 lg:p-6">
              <div className="max-w-7xl mx-auto">
                {popupState.mediaItems.length > 1 && (
                  <div className="flex items-center justify-center gap-1 sm:gap-2 mb-4 sm:mb-6">
                    {popupState.mediaItems.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPopupState(prev => ({ ...prev, initialIndex: idx }));
                        }}
                        className={`transition-all ${
                          idx === popupState.initialIndex ? 'w-6 sm:w-8 lg:w-10 h-1 sm:h-1.5 lg:h-2 bg-white' : 'w-1.5 sm:w-2 h-1 sm:h-1.5 lg:h-2 bg-white/50 hover:bg-white/70'
                        } rounded-full`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4" onClick={() => setShowQRCode(false)}>
          <div className="bg-white rounded-xl p-4 sm:p-6 lg:p-8 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-lg sm:text-xl font-semibold">Share with QR Code</h3>
              <button onClick={() => setShowQRCode(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
            
            <div className="bg-gray-100 p-4 sm:p-6 lg:p-8 rounded-lg flex items-center justify-center mb-3 sm:mb-4">
              <div className="qr-code">
                <QRCode 
                  value={shareUrl}
                  size={100}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  viewBox={`0 0 256 256`}
                  fgColor="#425586"
                  bgColor="#FFFFFF"
                />
              </div>
            </div>
            
            <p className="text-center text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">Scan this QR code to view your profile</p>
            
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  // Create a temporary canvas to download the QR code
                  const canvas = document.createElement('canvas');
                  const ctx = canvas.getContext('2d');
                  const qrElement = document.querySelector('.qr-code svg');
                  if (qrElement && ctx) {
                    const svgData = new XMLSerializer().serializeToString(qrElement);
                    const canvasImg = new window.Image();
                    canvasImg.onload = () => {
                      canvas.width = canvasImg.width;
                      canvas.height = canvasImg.height;
                      ctx.drawImage(canvasImg, 0, 0);
                      const link = document.createElement('a');
                      link.download = 'memorial-qr-code.png';
                      link.href = canvas.toDataURL();
                      link.click();
                    };
                    canvasImg.src = 'data:image/svg+xml;base64,' + btoa(svgData);
                  }
                }}
                className="flex-1 px-3 sm:px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition-colors flex items-center justify-center gap-1 sm:gap-2 text-sm sm:text-base"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}