"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { MoveLeft, MoveRight, X, Heart, MessageCircle, Share2, Calendar, MapPin, Users, Star, Play, Camera, Music, Clock, Quote, Sparkles, ChevronDown, Volume2, VolumeX, Film, Image as ImageIcon, Mic, BookOpen, Award, Globe, Mail, Link2, Download, Printer, QrCode, Eye } from "lucide-react"
import SlideShowPreview from "./SlideShowPreview"
import PlatformBranding from "@/app/components/common/PlatformBranding"
// Booklet component import removed - not used in this page
import { useAppSelector } from "@/app/store/hooks"
import { getUserPlan } from "@/app/store/reducers/life.selector"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { memorialMessageService, type MemorialMessage } from "@/app/services/memorialMessageService"

const TABS_CONFIG = [
  { id: "tab1", label: "Timeline", position: "left" },
  { id: "tab2", label: "Videos", position: "left" },
  { id: "tab3", label: "Images", position: "left" },
  { id: "tab4", label: "Audio", position: "right" },
  { id: "tab5", label: "SlideShow", position: "right" },
]

export default function MemorialPage() {
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [galleryData, setGalleryData] = useState<any>([]);
  const [timelineData, setTimelineData] = useState<any>([]);
  const [slideshowData, setSlideshowData] = useState<any>([]);
  const [activeTab, setActiveTab] = useState("tab1");
  const [loading, setLoading] = useState(true);
  const [popupState, setPopupState] = useState({
    isOpen: false,
    mediaType: "",
    mediaItems: [],
    initialIndex: 0,
  });
  
  // Social sharing states
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [likeCount, setLikeCount] = useState(127);
  const [isLiked, setIsLiked] = useState(false);
  const [viewCount] = useState(3452);
  
  // Memorial messages states
  const [showAddMessage, setShowAddMessage] = useState(false);
  const [showAllMessages, setShowAllMessages] = useState(false);
  const [newMessage, setNewMessage] = useState({ name: '', message: '' });
  const [memorialMessages, setMemorialMessages] = useState<MemorialMessage[]>([]);

  const userPlan = useAppSelector(getUserPlan);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      console.log("Starting data fetch...");
      setLoading(true);
      
      // Add timestamp to prevent caching during development
      const timestamp = new Date().getTime();
      
      // Check if we have a token
      const token = typeof window !== 'undefined' ? document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1] : null;
      console.log("Token exists:", !!token);
      
      const [profileRes, mediaRes, timelineRes, contentRes] = await Promise.all([
        appServiceInstance.getUserInfo(),
        appServiceInstance.getAllMedia({}),
        appServiceInstance.getTimeline(),
        appServiceInstance.getContent(),
      ]);

      console.log("Full API Responses:");
      console.log("Profile:", profileRes);
      console.log("Media:", mediaRes);
      console.log("Timeline:", timelineRes);
      console.log("Content:", contentRes);

      // Handle profile data
      if (profileRes) {
        const userData = profileRes.data?.data || profileRes.data?.user || profileRes.data;
        setProfileData(userData);
        console.log("Set profile data to:", userData);
        
        // Fetch memorial messages for this profile
        if (userData?.id || userData?._id) {
          const profileId = userData.id || userData._id;
          const messages = await memorialMessageService.getMessages(profileId);
          // Ensure messages is always an array
          const validMessages = Array.isArray(messages) ? messages : [];
          setMemorialMessages(validMessages);
          console.log("Fetched memorial messages:", validMessages);
        }
      }
      
      // Handle media data
      if (mediaRes) {
        // Check different possible response structures
        let mediaData = [];
        
        if (mediaRes.data?.data?.files) {
          // New paginated structure with files array
          mediaData = mediaRes.data.data.files;
        } else if (mediaRes.data?.files) {
          // Direct files array
          mediaData = mediaRes.data.files;
        } else if (mediaRes.data?.data) {
          // Generic data array
          mediaData = mediaRes.data.data;
        } else if (mediaRes.data?.media) {
          // Media array
          mediaData = mediaRes.data.media;
        } else if (Array.isArray(mediaRes.data)) {
          // Direct array response
          mediaData = mediaRes.data;
        }
        
        const processedMedia = Array.isArray(mediaData) ? mediaData : [];
        
        // Log sample of each media type for debugging
        const images = processedMedia.filter(m => m?.fileType === 'image');
        const videos = processedMedia.filter(m => m?.fileType === 'video');
        const audios = processedMedia.filter(m => m?.fileType === 'audio');
        
        console.log("Media API Response:", mediaRes.data);
        console.log("Media breakdown:", {
          totalMedia: processedMedia.length,
          images: images.length,
          videos: videos.length,
          audios: audios.length,
          sampleImage: images[0],
          sampleVideo: videos[0]
        });
        
        setGalleryData(processedMedia);
      }
      
      // Handle timeline data
      if (timelineRes && timelineRes.data) {
        console.log("Timeline Response:", timelineRes);
        
        // Try different possible response structures
        let timeline = [];
        if (timelineRes.data.success && timelineRes.data.data?.moments) {
          // New paginated structure with moments array
          timeline = timelineRes.data.data.moments;
        } else if (timelineRes.data.data?.moments) {
          timeline = timelineRes.data.data.moments;
        } else if (timelineRes.data.success && timelineRes.data.data) {
          timeline = timelineRes.data.data;
        } else if (Array.isArray(timelineRes.data)) {
          timeline = timelineRes.data;
        } else if (timelineRes.data.timeline) {
          timeline = timelineRes.data.timeline;
        } else if (timelineRes.data.data) {
          timeline = timelineRes.data.data;
        }
        
        const processedTimeline = Array.isArray(timeline) ? timeline : [];
        setTimelineData(processedTimeline);
        console.log("Set timeline data to:", processedTimeline);
        console.log("Timeline count:", processedTimeline.length);
        if (processedTimeline.length > 0) {
          console.log("First timeline item:", processedTimeline[0]);
        }
      }
      
      // Handle content data
      if (contentRes && contentRes.data) {
        console.log("Content Response:", contentRes);
        
        let content = [];
        if (contentRes.data.success && contentRes.data.data?.content) {
          // API returns data.content array
          content = contentRes.data.data.content;
        } else if (contentRes.data.data?.content) {
          content = contentRes.data.data.content;
        } else if (contentRes.data.success && contentRes.data.data) {
          content = contentRes.data.data;
        } else if (Array.isArray(contentRes.data)) {
          content = contentRes.data;
        } else if (contentRes.data.content) {
          content = contentRes.data.content;
        } else if (contentRes.data.data) {
          content = contentRes.data.data;
        }
        
        const processedContent = Array.isArray(content) ? content : [content].filter(Boolean);
        setSlideshowData(processedContent);
        console.log("Set slideshow data to:", processedContent);
        if (processedContent.length > 0) {
          console.log("First content item:", processedContent[0]);
        }
      }
    } catch (error: any) {
      console.error("Error fetching data:", error);
      console.error("Error details:", {
        message: error?.message,
        response: error?.response,
        status: error?.response?.status
      });
      
      // Check if it's an auth error
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Session expired. Please login again.");
        router.push('/login');
      } else {
        toast.error("Failed to load profile data: " + (error?.message || "Unknown error"));
      }
    } finally {
      console.log("Loading complete");
      console.log("Final state:", {
        profileData,
        galleryDataLength: galleryData.length,
        timelineDataLength: timelineData.length,
        slideshowDataLength: slideshowData.length
      });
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

  const renderTabContent = () => {
    switch (activeTab) {
      case "tab1":
        console.log("Rendering timeline tab with data:", timelineData);
        return (
          <div className="mx-auto w-full">
            {timelineData.length > 0 ? (
              <div className="w-full max-w-4xl mx-auto">
                <div className="relative">
                  {/* Gradient Timeline Line */}
                  <div className="absolute left-8 md:left-1/2 md:transform md:-translate-x-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#425586] via-[#425586]/50 to-transparent"></div>
                  
                  {timelineData
                    .sort((a: any, b: any) => (a.year || 0) - (b.year || 0))
                    .map((item: any, idx: number) => (
                      <div key={item._id || idx} className={`relative flex items-start mb-12 animate-fadeIn ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                        <div className={`flex-1 ${idx % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                          <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                            <div className={`flex items-center gap-2 mb-3 ${idx % 2 === 0 ? 'justify-start md:justify-end' : 'justify-start'}`}>
                              <Calendar className="w-5 h-5 text-[#425586]" />
                              <span className="text-2xl font-bold bg-gradient-to-r from-[#425586] to-[#354468] bg-clip-text text-transparent">
                                {item.year || 'Year'}
                              </span>
                            </div>
                            <h3 className="text-xl font-semibold mb-2 text-gray-800">{item.title || 'Event'}</h3>
                            <p className="text-gray-600 leading-relaxed">{item.description || item.content || ''}</p>
                            {item.media && item.media.length > 0 && (
                              <div className="mt-3 flex gap-2">
                                <Camera className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-500">{item.media.length} attachments</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Enhanced Timeline Dot */}
                        <div className="absolute left-8 md:left-1/2 md:transform md:-translate-x-1/2 w-6 h-6 bg-[#425586] rounded-full border-4 border-white shadow-lg flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                        
                        <div className="flex-1"></div>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No timeline events yet</p>
              </div>
            )}
          </div>
        );

      case "tab2":
        const videos = galleryData.filter((item: any) => item?.fileType === "video");
        return (
          <div className="w-full">
            {videos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {videos.map((video: any, idx: number) => (
                  <div key={video._id || idx} className="relative group cursor-pointer bg-gray-100 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300" onClick={() => openPopup("video", idx)}>
                    <div className="relative h-64">
                      <video 
                        src={video.downloadUrl || video.filePath || video.location || video.url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center">
                        <Play className="w-16 h-16 text-white mb-2 drop-shadow-lg" />
                        <span className="text-white font-medium">Play Video</span>
                      </div>
                      <PlatformBranding variant="overlay" showDisclaimer={false} logoSize="small" className="absolute bottom-2 right-2" />
                    </div>
                    {(video.title || video.description) && (
                      <div className="p-4 bg-white">
                        <h4 className="font-semibold text-gray-800 truncate">{video.title || 'Video'}</h4>
                        {video.description && (
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{video.description}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Film className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No videos uploaded yet</p>
              </div>
            )}
          </div>
        );

      case "tab3":
        const images = galleryData.filter((item: any) => item?.fileType === "image");
        return (
          <div className="w-full">
            {images.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-[200px] md:auto-rows-[250px]">
                {images.map((img: any, idx: number) => {
                  let className = "relative rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer group bg-gray-100";
                  
                  // Enhanced collage pattern
                  if (idx === 0) className += " md:col-span-2 md:row-span-2";
                  else if (idx === 3) className += " md:row-span-2";
                  else if (idx === 5) className += " lg:col-span-2";
                  else if (idx === 7) className += " lg:col-span-2 lg:row-span-2";
                  
                  return (
                    <div key={img._id || idx} className={className} onClick={() => openPopup("image", idx)}>
                      <img 
                        src={img.downloadUrl || img.filePath || img.location || img.url}
                        alt={img.title || img.fileName || ""}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          console.error("Image load error:", img);
                          e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                        }}
                      />
                      {/* Enhanced hover overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="absolute bottom-4 left-4 right-4">
                          <div className="flex items-center justify-between">
                            <div className="text-white">
                              <p className="font-semibold text-lg drop-shadow-lg">{img.title || 'Photo'}</p>
                              {img.description && (
                                <p className="text-sm text-white/80 mt-1">{img.description}</p>
                              )}
                            </div>
                            <ImageIcon className="w-6 h-6 text-white/80" />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-20">
                <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No photos uploaded yet</p>
              </div>
            )}
          </div>
        );

      case "tab4":
        const audios = galleryData.filter((item: any) => item?.fileType === "audio");
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {audios.length > 0 ? (
              audios.map((audio: any, idx: number) => (
                <div key={audio._id || idx} className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 group">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#425586] to-[#354468] rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Music className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800 truncate">{audio.title || 'Audio Recording'}</h4>
                      {audio.description && (
                        <p className="text-sm text-gray-600 truncate">{audio.description}</p>
                      )}
                    </div>
                  </div>
                  <AudioPlayer item={audio} className="bg-gradient-to-r from-[#425586] to-[#354468]" isDetail={false} showBranding={true} />
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <Music className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No audio files uploaded yet</p>
              </div>
            )}
          </div>
        );

      case "tab5":
        console.log("Rendering slideshow tab with data:", slideshowData);
        const hasSlideshow = slideshowData && (Array.isArray(slideshowData) ? slideshowData.length > 0 : slideshowData.mediaIds?.length > 0);
        
        return (
          <div className="w-full">
            {!hasSlideshow ? (
              <div className="text-center py-20">
                <Play className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No slideshow available</p>
                <p className="text-gray-400 text-sm mt-2">Create a slideshow to showcase your memories</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-[#425586] to-[#354468] text-white p-6 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-semibold flex items-center gap-2">
                        <Sparkles className="w-6 h-6" />
                        Memorial Slideshow
                      </h3>
                      <p className="text-white/80 mt-1">
                        {Array.isArray(slideshowData) ? slideshowData[0]?.mediaIds?.length : slideshowData?.mediaIds?.length} memories
                      </p>
                    </div>
                    <button className="bg-white/20 backdrop-blur-sm px-6 py-2 rounded-lg hover:bg-white/30 transition-colors flex items-center gap-2">
                      <Play className="w-5 h-5" />
                      <span>Full Screen</span>
                    </button>
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading memorial...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No profile data available</p>
          <div className="text-xs text-gray-500 mb-4">
            <p>Debug Info:</p>
            <p>Loading: {loading ? 'Yes' : 'No'}</p>
            <p>Profile Data: {profileData ? 'Present' : 'Null'}</p>
            <p>Gallery Items: {galleryData.length}</p>
            <p>Timeline Items: {timelineData.length}</p>
          </div>
          <button 
            onClick={() => router.push('/dashboard')}
            className="mt-4 px-6 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468]"
          >
            Go to Dashboard
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="mt-2 ml-2 px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  const hasBackgroundImages = profileData?.backgroundImages?.length > 0;

  // Temporary debug section
  if (process.env.NODE_ENV === 'development') {
    console.log("Rendering with data:", {
      profileData,
      hasBackgroundImages,
      galleryCount: galleryData.length,
      timelineCount: timelineData.length
    });
  }

  // Social sharing functions
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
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

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied to clipboard!');
    setShowShareMenu(false);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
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
        setMemorialMessages([newMsg, ...(Array.isArray(memorialMessages) ? memorialMessages : [])]);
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
    <div className="min-h-screen bg-gray-50">
      {/* Floating Action Bar */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        {/* View Counter */}
        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
          <Eye className="w-4 h-4 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">{viewCount.toLocaleString()} views</span>
        </div>
        
        {/* Like Button */}
        <button
          onClick={handleLike}
          className={`bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2 transition-all ${
            isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
          }`}
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">{likeCount}</span>
        </button>
        
        {/* Share Button */}
        <div className="relative">
          <button
            onClick={() => setShowShareMenu(!showShareMenu)}
            className="bg-[#425586] text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 hover:bg-[#354468] transition-colors"
          >
            <Share2 className="w-5 h-5" />
            <span className="text-sm font-medium">Share</span>
          </button>
          
          {showShareMenu && (
            <div className="absolute top-12 right-0 bg-white rounded-lg shadow-xl p-2 min-w-[200px] animate-fadeIn">
              <button
                onClick={() => handleShare('facebook')}
                className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </button>
              <button
                onClick={() => handleShare('twitter')}
                className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-sky-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
                <span>Twitter</span>
              </button>
              <button
                onClick={() => handleShare('linkedin')}
                className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-blue-700" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                <span>LinkedIn</span>
              </button>
              <button
                onClick={() => handleShare('email')}
                className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Mail className="w-5 h-5 text-gray-600" />
                <span>Email</span>
              </button>
              <div className="border-t my-2"></div>
              <button
                onClick={handleCopyLink}
                className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Link2 className="w-5 h-5 text-gray-600" />
                <span>Copy Link</span>
              </button>
              <button
                onClick={() => {
                  setShowQRCode(true);
                  setShowShareMenu(false);
                }}
                className="w-full px-4 py-2 flex items-center gap-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <QrCode className="w-5 h-5 text-gray-600" />
                <span>QR Code</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Cover Photo Section */}
      <div className="relative">
        <div 
          className="relative h-[350px] md:h-[450px] w-full overflow-hidden bg-gradient-to-b from-[#425586] to-[#2a3654] cursor-pointer group"
          onClick={() => {
            if (hasBackgroundImages) {
              openFullImage(profileData.backgroundImages[0]?.downloadUrl, 'Cover Photo');
            }
          }}
        >
          {hasBackgroundImages ? (
            <>
              <img 
                src={profileData.backgroundImages[0]?.downloadUrl}
                alt="Cover"
                className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#425586] via-[#354468] to-[#2a3654]" />
          )}
          
          {/* Profile Section Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-8">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:items-end gap-6">
              {/* Profile Image */}
              <div className="relative">
                <div 
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-white cursor-pointer group"
                  onClick={() => {
                    if (profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar) {
                      openFullImage(profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar, 'Profile Photo');
                    }
                  }}
                >
                  {(profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar) ? (
                    <>
                      <img 
                        src={profileData?.profileImage?.downloadUrl || profileData?.profile?.avatar}
                        alt={profileData?.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#425586] to-[#2a3654] flex items-center justify-center">
                      <span className="text-white text-4xl font-bold">
                        {profileData?.name?.charAt(0) || 'M'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Profile Info */}
              <div className="text-center md:text-left flex-1">
                <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 drop-shadow-lg">
                  {profileData?.name || 'Memorial'}
                </h1>
                {profileData?.dateOfBirth && (
                  <div className="flex items-center gap-2 text-white/90 text-lg justify-center md:justify-start">
                    <Sparkles className="w-5 h-5" />
                    <p>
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
                )}
                {profileData?.quote && (
                  <div className="mt-3 relative">
                    <Quote className="w-6 h-6 text-white/40 absolute -top-2 -left-2" />
                    <p className="text-white/90 italic text-lg pl-6">{profileData.quote}</p>
                  </div>
                )}
                
                {/* Stats Bar */}
                <div className="flex items-center gap-6 mt-4 justify-center md:justify-start">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-white/70" />
                    <span className="text-white/90 text-sm">{galleryData.filter((i: any) => i.fileType === 'image').length} Photos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Film className="w-4 h-4 text-white/70" />
                    <span className="text-white/90 text-sm">{galleryData.filter((i: any) => i.fileType === 'video').length} Videos</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-white/70" />
                    <span className="text-white/90 text-sm">{timelineData.length} Memories</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Sidebar - Sticky */}
          <div className="lg:w-1/4">
            <div className="lg:sticky lg:top-4 bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-[#425586]">About</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {profileData?.description || 'No description available'}
              </p>
              
              {profileData?.dateOfBirth && (
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-[#425586]" />
                    <span className="text-gray-600">Born {new Date(profileData.dateOfBirth).toLocaleDateString()}</span>
                  </div>
                  {profileData?.address && (
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="w-4 h-4 text-[#425586]" />
                      <span className="text-gray-600">{profileData.address}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:w-3/4">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <div className="flex flex-wrap gap-3 justify-center">
                {TABS_CONFIG.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-[#425586] text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>

      {/* Memorial Messages Section */}
      <div className="max-w-7xl mx-auto px-4 py-8 mt-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-[#425586] flex items-center gap-2">
              <MessageCircle className="w-6 h-6" />
              Memorial Messages ({Array.isArray(memorialMessages) ? memorialMessages.length : 0})
            </h2>
            <button 
              onClick={() => setShowAddMessage(true)}
              className="px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition-colors flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Leave a Message
            </button>
          </div>
          
          <div className="space-y-4">
            {/* Display first 3 messages */}
            {(Array.isArray(memorialMessages) ? memorialMessages : []).slice(0, 3).map((msg) => (
              <div key={msg._id} className="border-l-4 border-[#425586] pl-4 py-2 hover:bg-gray-50 transition-colors rounded-r-lg">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-semibold text-gray-800">{msg.name}</p>
                  <p className="text-sm text-gray-500">{msg.formattedDate || 'Just now'}</p>
                </div>
                <p className="text-gray-600">{msg.message}</p>
              </div>
            ))}
            
            {Array.isArray(memorialMessages) && memorialMessages.length > 3 && (
              <div className="text-center py-4">
                <button 
                  onClick={() => setShowAllMessages(true)}
                  className="text-[#425586] hover:underline font-medium"
                >
                  View all {memorialMessages.length} messages →
                </button>
              </div>
            )}
            
            {(!Array.isArray(memorialMessages) || memorialMessages.length === 0) && (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No messages yet. Be the first to leave a memorial message.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Message Modal */}
      {showAddMessage && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowAddMessage(false)}>
          <div className="bg-white rounded-xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#425586]">Leave a Memorial Message</h3>
              <button onClick={() => setShowAddMessage(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                <input
                  type="text"
                  value={newMessage.name}
                  onChange={(e) => setNewMessage({ ...newMessage, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent"
                  placeholder="Enter your name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Message</label>
                <textarea
                  value={newMessage.message}
                  onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#425586] focus:border-transparent h-32 resize-none"
                  placeholder="Share your memories and thoughts..."
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddMessage(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddMessage}
                  className="flex-1 px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition-colors"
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
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowAllMessages(false)}>
          <div className="bg-white rounded-xl p-6 max-w-3xl w-full max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-[#425586]">All Memorial Messages ({Array.isArray(memorialMessages) ? memorialMessages.length : 0})</h3>
              <button onClick={() => setShowAllMessages(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <div className="space-y-4 pr-2">
                {(Array.isArray(memorialMessages) ? memorialMessages : []).map((msg) => (
                  <div key={msg._id} className="border-l-4 border-[#425586] pl-4 py-3 hover:bg-gray-50 transition-colors rounded-r-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-semibold text-gray-800">{msg.name}</p>
                      <p className="text-sm text-gray-500">{msg.formattedDate || 'Just now'}</p>
                    </div>
                    <p className="text-gray-600">{msg.message}</p>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <button
                onClick={() => {
                  setShowAllMessages(false);
                  setShowAddMessage(true);
                }}
                className="w-full px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition-colors"
              >
                Leave Your Own Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowQRCode(false)}>
          <div className="bg-white rounded-xl p-8 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Share with QR Code</h3>
              <button onClick={() => setShowQRCode(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="bg-gray-100 p-8 rounded-lg flex items-center justify-center mb-4">
              <QrCode className="w-32 h-32 text-gray-400" />
            </div>
            
            <p className="text-center text-gray-600 mb-4">Scan this QR code to view this memorial page</p>
            
            <div className="flex gap-2">
              <button className="flex-1 px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition-colors flex items-center justify-center gap-2">
                <Download className="w-5 h-5" />
                Download
              </button>
              <button className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-2">
                <Printer className="w-5 h-5" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Media Popup */}
      {popupState.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={closePopup}>
          <div className="relative w-full h-full flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-4 z-10">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="text-white">
                  <h3 className="text-xl font-semibold">
                    {popupState.mediaItems[popupState.initialIndex]?.title || 'Media Viewer'}
                  </h3>
                  {popupState.mediaItems[popupState.initialIndex]?.description && (
                    <p className="text-sm text-white/80 mt-1">
                      {popupState.mediaItems[popupState.initialIndex].description}
                    </p>
                  )}
                </div>
                <button
                  onClick={closePopup}
                  className="text-white hover:text-gray-300 bg-white/10 backdrop-blur-sm rounded-full p-2"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center px-4 py-20">
              {popupState.mediaType === "image" ? (
                <div className="relative max-w-full max-h-full">
                  <img 
                    src={popupState.mediaItems[popupState.initialIndex]?.downloadUrl || 
                         popupState.mediaItems[popupState.initialIndex]?.filePath ||
                         popupState.mediaItems[popupState.initialIndex]?.location || 
                         popupState.mediaItems[popupState.initialIndex]?.url}
                    alt={popupState.mediaItems[popupState.initialIndex]?.title || ''}
                    className="max-w-full max-h-[80vh] w-auto h-auto object-contain rounded-lg"
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
                    }}
                  />
                </div>
              ) : (
                <div className="relative">
                  <video 
                    src={popupState.mediaItems[popupState.initialIndex]?.downloadUrl || 
                         popupState.mediaItems[popupState.initialIndex]?.filePath ||
                         popupState.mediaItems[popupState.initialIndex]?.location || 
                         popupState.mediaItems[popupState.initialIndex]?.url}
                    controls
                    autoPlay
                    className="max-w-full max-h-[80vh] rounded-lg"
                  />
                  <PlatformBranding variant="overlay" showDisclaimer={false} logoSize="small" className="absolute bottom-4 right-4" />
                </div>
              )}
              
              {/* Navigation Arrows for multiple items */}
              {popupState.mediaItems.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newIndex = popupState.initialIndex > 0 ? popupState.initialIndex - 1 : popupState.mediaItems.length - 1;
                      setPopupState(prev => ({ ...prev, initialIndex: newIndex }));
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/20 transition-colors"
                  >
                    <MoveLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const newIndex = popupState.initialIndex < popupState.mediaItems.length - 1 ? popupState.initialIndex + 1 : 0;
                      setPopupState(prev => ({ ...prev, initialIndex: newIndex }));
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/20 transition-colors"
                  >
                    <MoveRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
            
            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
              <div className="max-w-7xl mx-auto">
                {popupState.mediaItems.length > 1 && (
                  <div className="flex items-center justify-center gap-2 mb-4">
                    {popupState.mediaItems.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPopupState(prev => ({ ...prev, initialIndex: idx }));
                        }}
                        className={`w-2 h-2 rounded-full transition-all ${
                          idx === popupState.initialIndex ? 'w-8 bg-white' : 'bg-white/50 hover:bg-white/70'
                        }`}
                      />
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-center gap-4">
                  <button className="text-white/80 hover:text-white flex items-center gap-2">
                    <Download className="w-5 h-5" />
                    <span className="text-sm">Download</span>
                  </button>
                  <button className="text-white/80 hover:text-white flex items-center gap-2">
                    <Share2 className="w-5 h-5" />
                    <span className="text-sm">Share</span>
                  </button>
                  <button className="text-white/80 hover:text-white flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    <span className="text-sm">Like</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}