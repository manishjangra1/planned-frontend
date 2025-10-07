"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import Header from "@/app/components/frontend/header"
import Footer from "@/app/components/frontend/footer"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { 
  MoveLeft, 
  MoveRight, 
  X, 
  Calendar, 
  Clock, 
  User, 
  Video, 
  Camera, 
  Music, 
  FileImage, 
  Heart,
  Share2,
  Download,
  Printer,
  Eye,
  Play,
  Pause,
  Volume2,
  ChevronDown,
  ChevronUp,
  Quote,
  MapPin,
  Mail,
  Phone,
  Globe,
  Award,
  BookOpen,
  Users,
  Sparkles,
  QrCode
} from "lucide-react"
import SlideShowPreview from "@/app/(previews)/(private)/my-preview/SlideShowPreview"
import { useParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import dynamic from 'next/dynamic'
import { urlService } from '@/app/utils/urlService'
import { toast } from "sonner"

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
  { id: "tab1", label: "Timeline", position: "left", icon: Clock },
  { id: "tab2", label: "Videos", position: "left", icon: Video },
  { id: "tab3", label: "Gallery", position: "left", icon: Camera },
  { id: "tab4", label: "Audio", position: "right", icon: Music },
  { id: "tab5", label: "Slideshow", position: "right", icon: FileImage },
  { id: "tab6", label: "Tributes", position: "right", icon: Heart },
]

const DateInfo = ({
  icon,
  label,
  value,
  color = "#425586",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5 }}
    className="flex items-center gap-3 p-3 bg-white/80 backdrop-blur rounded-lg shadow-sm hover:shadow-md transition-all"
  >
    <div className="p-2 bg-gradient-to-br from-[#425586]/10 to-[#425586]/5 rounded-lg">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-xs text-gray-500 uppercase tracking-wider">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  </motion.div>
)

const StatCard = ({ icon: Icon, label, value, color = "#425586" }: { 
  icon: any; 
  label: string; 
  value: number | string; 
  color?: string 
}) => (
  <motion.div 
    whileHover={{ scale: 1.05 }}
    className="bg-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-all"
  >
    <div className="flex items-center justify-between mb-2">
      <div className={`p-2 rounded-lg`} style={{ backgroundColor: `${color}20` }}>
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      <span className="text-2xl font-bold" style={{ color }}>{value}</span>
    </div>
    <p className="text-sm text-gray-600">{label}</p>
  </motion.div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -5 }}
    className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all p-6 border border-gray-100"
  >
    <div className="flex items-start gap-4 mb-4">
      <div className="relative">
        <img 
          src={profileData?.profileImage?.downloadUrl} 
          alt="avatar" 
          className="w-12 h-12 rounded-full object-cover ring-2 ring-[#425586]/20" 
        />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
      </div>
      <div className="flex-1">
        <p className="font-semibold text-gray-900 flex items-center gap-2">
          {post.name}
          <span className="text-sm text-gray-500 font-normal">@{profileData.name}</span>
        </p>
        <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
          <Clock className="w-3 h-3" />
          {post.date}
        </p>
      </div>
    </div>

    {post.title && (
      <h3 className="font-bold text-lg text-gray-900 mb-3">{post.title}</h3>
    )}
    
    <p className="text-gray-700 leading-relaxed whitespace-pre-line mb-4">
      {post.textContent}
    </p>

    {post.image && (
      <div className="rounded-xl overflow-hidden">
        <img 
          src={post.image || "/placeholder.svg"} 
          alt="post" 
          className="w-full h-auto hover:scale-105 transition-transform duration-300" 
        />
      </div>
    )}

    <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100">
      <button className="flex items-center gap-2 text-gray-500 hover:text-[#425586] transition-colors">
        <Heart className="w-4 h-4" />
        <span className="text-sm">Like</span>
      </button>
      <button className="flex items-center gap-2 text-gray-500 hover:text-[#425586] transition-colors">
        <Share2 className="w-4 h-4" />
        <span className="text-sm">Share</span>
      </button>
    </div>
  </motion.div>
)

const VideoPlayer = ({ src, isMain = false, onPlay }: { 
  src: string; 
  isMain?: boolean; 
  onPlay?: () => void 
}) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleTogglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (video.paused) {
      video.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Play error:", err))
    } else {
      video.pause()
      setIsPlaying(false)
    }
    onPlay?.()
  }

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const updateProgress = () => {
      setProgress((video.currentTime / video.duration) * 100)
    }

    video.addEventListener('timeupdate', updateProgress)
    return () => video.removeEventListener('timeupdate', updateProgress)
  }, [])

  return (
    <motion.div
      whileHover={{ scale: isMain ? 1 : 1.02 }}
      className={`relative rounded-2xl overflow-hidden bg-black group ${
        isMain ? "w-full aspect-video" : "aspect-video"
      }`}
    >
      <div 
        onClick={handleTogglePlay} 
        className="absolute inset-0 z-10 cursor-pointer flex items-center justify-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`${
            isPlaying ? "opacity-0 group-hover:opacity-100" : "opacity-100"
          } transition-opacity duration-300`}
        >
          <div className="w-16 h-16 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg">
            {isPlaying ? (
              <Pause className="w-6 h-6 text-gray-900" />
            ) : (
              <Play className="w-6 h-6 text-gray-900 ml-1" />
            )}
          </div>
        </motion.div>
      </div>

      <video
        ref={videoRef}
        src={src}
        loop
        playsInline
        className="w-full h-full object-cover"
      />

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
        <div 
          className="h-full bg-gradient-to-r from-[#425586] to-[#6B7AA1] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </motion.div>
  )
}

const AudioCard = ({ audio }: { audio: any }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="bg-gradient-to-br from-[#425586] to-[#6B7AA1] rounded-2xl p-1"
    >
      <div className="bg-white rounded-2xl p-4">
        <AudioPlayer 
          item={audio} 
          className="bg-gradient-to-r from-[#425586] to-[#6B7AA1] hover:shadow-lg" 
          isDetail={false} 
        />
      </div>
    </motion.div>
  )
}

const TabButton = ({
  tab,
  isActive,
  onClick,
}: { 
  tab: (typeof TABS_CONFIG)[0]; 
  isActive: boolean; 
  onClick: () => void 
}) => {
  const Icon = tab.icon
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`relative px-6 py-3 rounded-xl font-medium transition-all ${
        isActive 
          ? "bg-gradient-to-r from-[#425586] to-[#6B7AA1] text-white shadow-lg" 
          : "bg-white text-gray-700 hover:bg-gray-50 shadow-md"
      }`}
    >
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4" />
        <span>{tab.label}</span>
      </div>
      {isActive && (
        <motion.div
          layoutId="activeTab"
          className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-[#425586] rotate-45"
        />
      )}
    </motion.button>
  )
}

const MediaPopup = ({
  isOpen,
  onClose,
  mediaType,
  mediaItems,
  initialIndex,
}: {
  isOpen: boolean
  onClose: () => void
  mediaType: "video" | "image" | null
  mediaItems: string[]
  initialIndex: number
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  useEffect(() => {
    setCurrentIndex(initialIndex)
  }, [initialIndex])

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % mediaItems.length)
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center bg-black/90 backdrop-blur z-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.9 }}
          className="relative bg-white rounded-3xl shadow-2xl p-6 w-full max-w-6xl h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">
              {mediaType === "video" ? "Video Gallery" : "Photo Gallery"}
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Media Container */}
          <div className="flex-1 relative bg-black rounded-2xl overflow-hidden">
            {mediaType === "video" ? (
              <video
                src={mediaItems[currentIndex]}
                autoPlay
                loop
                controls
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={mediaItems[currentIndex]}
                alt={`Media ${currentIndex + 1}`}
                className="w-full h-full object-contain"
              />
            )}

            {/* Navigation */}
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 rounded-full shadow-lg hover:bg-white transition-colors"
            >
              <MoveLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/90 rounded-full shadow-lg hover:bg-white transition-colors"
            >
              <MoveRight className="w-5 h-5" />
            </button>
          </div>

          {/* Thumbnails */}
          <div className="flex gap-2 mt-4 overflow-x-auto py-2">
            {mediaItems.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden ${
                  idx === currentIndex ? "ring-2 ring-[#425586]" : ""
                }`}
              >
                {mediaType === "video" ? (
                  <video src={item} className="w-full h-full object-cover" />
                ) : (
                  <img src={item} alt="" className="w-full h-full object-cover" />
                )}
                {idx === currentIndex && (
                  <div className="absolute inset-0 bg-[#425586]/20" />
                )}
              </button>
            ))}
          </div>

          {/* Counter */}
          <div className="text-center mt-2 text-sm text-gray-500">
            {currentIndex + 1} of {mediaItems.length}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// Generate share URL for the current profile
const generateShareUrl = (profileData: any) => {
  if (typeof window !== 'undefined' && profileData?.publicProfileSlug) {
    return urlService.getProfileUrl(profileData.publicProfileSlug);
  }
  // Fallback to current URL if no public slug available
  if (typeof window !== 'undefined') {
    return window.location.href;
  }
  return '';
}

export default function MemorialPage() {
  const params = useParams()
  const [isMounted, setIsMounted] = useState(false)
  const [profileData, setProfileData] = useState<any>({})
  const [timelineData, setTimelineData] = useState([])
  const [galleryData, setGalleryData] = useState([])
  const [slideshowData, setSlideshowData] = useState<any>([])
  const [loading, setLoading] = useState({
    profile: false,
    timeline: false,
    gallery: false,
  })
  const [activeTab, setActiveTab] = useState("tab1")
  const [showActions, setShowActions] = useState(false)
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
  const [showQRCode, setShowQRCode] = useState(false)

  const fetchAllData = async () => {
    if(!params?.id) return
    setLoading({ profile: true, timeline: true, gallery: true })
    try {
      const response = await appServiceInstance.getLegacyProfileAdmin(params?.id as string)

      if (response?.status === 200) {
        setProfileData(response.data?.data?.profile)
        setTimelineData(response.data?.data?.timeline || [])
        setGalleryData(response.data?.data?.gallery || [])

        const slideshow = response?.data?.data?.content?.find((e: any) => e.type === 'slideshow')
        if (slideshow) {
          setSlideshowData({
            title: slideshow.title || '',
            description: slideshow.description || '',
            mediaIds: slideshow.mediaIds || [],
            slideshowMetaData: slideshow.slideshowMetaData || {},
          })
        }
      }
    } catch (err: any) {
      console.error("Error fetching data:", err.message)
    } finally {
      setLoading({ profile: false, timeline: false, gallery: false })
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

  const leftTabs = TABS_CONFIG.filter((tab) => tab.position === "left")
  const rightTabs = TABS_CONFIG.filter((tab) => tab.position === "right")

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

  // Calculate statistics
  const stats = {
    photos: galleryData.filter((item: any) => item?.fileType === "image").length,
    videos: galleryData.filter((item: any) => item?.fileType === "video").length,
    audio: galleryData.filter((item: any) => item?.fileType === "audio").length,
    memories: timelineData.length,
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "tab1": // Timeline
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-12"
          >
            {/* Timeline Header */}
            <div className="text-center mb-8">
              <motion.h2 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold text-gray-900 mb-3"
              >
                Life Journey
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-gray-600 max-w-2xl mx-auto"
              >
                A chronological journey through the memorable moments and milestones
              </motion.p>
            </div>

            {/* Enhanced Timeline */}
            <div className="relative">
              {/* Center Line - Desktop Only */}
              <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-[#425586] via-[#6B7AA1] to-[#8B95B1] rounded-full" />
              
              {/* Mobile Line */}
              <div className="md:hidden absolute left-8 w-0.5 h-full bg-gradient-to-b from-[#425586] via-[#6B7AA1] to-[#8B95B1] rounded-full" />              
              {timelineData.sort((a: any, b: any) => a.year - b.year).map((item: any, idx) => {
                const isLeft = idx % 2 === 0;
                const yearColor = idx % 3 === 0 ? '#425586' : idx % 3 === 1 ? '#6B7AA1' : '#8B95B1';
                const monthLabel = item.month ? item.month : "";
                
                // Extract month and day if available from the description or title
                const getTimeDetails = () => {
                  // This is a placeholder - you might want to add actual date fields to your data
                  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                  return months[idx % 12]; // Placeholder month
                };

                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ 
                      delay: idx * 0.15,
                      type: "spring",
                      stiffness: 100
                    }}
                    className="relative mb-12 md:mb-16"
                  >
                    {/* Desktop Layout */}
                    <div className="hidden md:flex items-center justify-center">
                      {/* Left Content */}
                      <motion.div 
                        className={`w-5/12 ${isLeft ? 'text-right pr-8' : 'opacity-0 pointer-events-none'}`}
                        whileHover={isLeft ? { x: -5 } : {}}
                      >
                        {isLeft && (
                          <div className="space-y-4">
                            {/* Date Badge */}
                            <div className="flex justify-end items-center gap-3">
                              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                                {/* {getTimeDetails()} */}
                                {monthLabel}
                              </span>
                              <div 
                                className="px-4 py-2 rounded-full text-white font-bold shadow-lg"
                                style={{ backgroundColor: yearColor }}
                              >
                                {item.year}
                              </div>
                            </div>
                            
                            {/* Content Card */}
                            <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all p-6 border-l-4" 
                                 style={{ borderColor: yearColor }}>
                              <h4 className="text-xl font-bold mb-2" style={{ color: yearColor }}>
                                {item.heading}
                              </h4>
                              {item.title && (
                                <h5 className="text-lg font-semibold text-gray-800 mb-3">
                                  {item.title}
                                </h5>
                              )}
                              <p className="text-gray-600 leading-relaxed">
                                {item.description}
                              </p>
                              
                              {/* Decorative Element */}
                              <div className="mt-4 flex justify-end gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: yearColor }} />
                                <div className="w-2 h-2 rounded-full opacity-60" style={{ backgroundColor: yearColor }} />
                                <div className="w-2 h-2 rounded-full opacity-30" style={{ backgroundColor: yearColor }} />
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>

                      {/* Center Node */}
                      <div className="w-2/12 flex justify-center">
                        <motion.div 
                          whileHover={{ scale: 1.3, rotate: 180 }}
                          className="relative z-10"
                        >
                          <div 
                            className="w-12 h-12 rounded-full shadow-lg flex items-center justify-center"
                            style={{ backgroundColor: yearColor }}
                          >
                            <div className="w-6 h-6 bg-white rounded-full" />
                          </div>
                          
                          {/* Pulse Effect */}
                          <div 
                            className="absolute inset-0 rounded-full animate-ping"
                            style={{ backgroundColor: yearColor, opacity: 0.3 }}
                          />
                        </motion.div>
                      </div>

                      {/* Right Content */}
                      <motion.div 
                        className={`w-5/12 ${!isLeft ? 'pl-8' : 'opacity-0 pointer-events-none'}`}
                        whileHover={!isLeft ? { x: 5 } : {}}
                      >
                        {!isLeft && (
                          <div className="space-y-4">
                            {/* Date Badge */}
                            <div className="flex items-center gap-3">
                              <div 
                                className="px-4 py-2 rounded-full text-white font-bold shadow-lg"
                                style={{ backgroundColor: yearColor }}
                              >
                                {item.year}
                              </div>
                              <span className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                                {/* {getTimeDetails()} */}
                                {monthLabel}
                              </span>
                            </div>
                            
                            {/* Content Card */}
                            <div className="bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all p-6 border-r-4" 
                                 style={{ borderColor: yearColor }}>
                              <h4 className="text-xl font-bold mb-2" style={{ color: yearColor }}>
                                {item.heading}
                              </h4>
                              {item.title && (
                                <h5 className="text-lg font-semibold text-gray-800 mb-3">
                                  {item.title}
                                </h5>
                              )}
                              <p className="text-gray-600 leading-relaxed">
                                {item.description}
                              </p>
                              
                              {/* Decorative Element */}
                              <div className="mt-4 flex gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: yearColor }} />
                                <div className="w-2 h-2 rounded-full opacity-60" style={{ backgroundColor: yearColor }} />
                                <div className="w-2 h-2 rounded-full opacity-30" style={{ backgroundColor: yearColor }} />
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    </div>

                    {/* Mobile Layout */}
                    <div className="md:hidden flex items-start gap-4 ml-2">
                      {/* Timeline Node */}
                      <motion.div 
                        whileHover={{ scale: 1.2 }}
                        className="relative z-10 flex-shrink-0"
                      >
                        <div 
                          className="w-10 h-10 rounded-full shadow-lg flex items-center justify-center"
                          style={{ backgroundColor: yearColor }}
                        >
                          <div className="w-5 h-5 bg-white rounded-full" />
                        </div>
                      </motion.div>

                      {/* Content */}
                      <motion.div 
                        className="flex-1"
                        whileHover={{ x: 3 }}
                      >
                        <div className="space-y-3">
                          {/* Year Badge */}
                          <div className="flex items-center gap-3">
                            <div 
                              className="px-3 py-1 rounded-full text-white text-sm font-bold shadow"
                              style={{ backgroundColor: yearColor }}
                            >
                              {item.year}
                            </div>
                            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                              {/* {getTimeDetails()} */}
                              {monthLabel}
                            </span>
                          </div>
                          
                          {/* Content Card */}
                          <div className="bg-white rounded-xl shadow-lg p-5 border-l-4" 
                               style={{ borderColor: yearColor }}>
                            <h4 className="text-lg font-bold mb-2" style={{ color: yearColor }}>
                              {item.heading}
                            </h4>
                            {item.title && (
                              <h5 className="text-base font-semibold text-gray-800 mb-2">
                                {item.title}
                              </h5>
                            )}
                            <p className="text-sm text-gray-600 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Timeline End Marker */}
              <motion.div 
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: timelineData.length * 0.15 }}
                className="flex justify-center mt-8"
              >
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#425586] to-[#8B95B1] rounded-full flex items-center justify-center shadow-xl">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#425586] to-[#8B95B1] animate-ping opacity-30" />
                </div>
              </motion.div>
            </div>

            {/* Timeline Stats */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12"
            >
              <div className="bg-gradient-to-br from-[#425586]/10 to-[#425586]/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#425586]">{timelineData.length}</div>
                <div className="text-sm text-gray-600 mt-1">Life Events</div>
              </div>
              <div className="bg-gradient-to-br from-[#6B7AA1]/10 to-[#6B7AA1]/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#6B7AA1]">
                  {timelineData.length > 0 ? Math.max(...timelineData.map((d: any) => d.year)) - Math.min(...timelineData.map((d: any) => d.year)) : 0}
                </div>
                <div className="text-sm text-gray-600 mt-1">Years Covered</div>
              </div>
              <div className="bg-gradient-to-br from-[#8B95B1]/10 to-[#8B95B1]/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#8B95B1]">
                  {galleryData.filter((item: any) => item?.fileType === "text").length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Memories</div>
              </div>
              <div className="bg-gradient-to-br from-[#425586]/10 to-[#425586]/5 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-[#425586]">∞</div>
                <div className="text-sm text-gray-600 mt-1">Legacy</div>
              </div>
            </motion.div>

            {/* Text Posts Section */}
            {galleryData.filter((item: any) => item?.fileType === "text").length > 0 && (
              <>
                <div className="mt-16 mb-8 text-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Memories & Stories</h3>
                  <p className="text-gray-600">Personal reflections and cherished moments</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {galleryData
                    .filter((item: any) => item?.fileType === "text")
                    .map((post, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <PostCard post={post} profileData={profileData} />
                      </motion.div>
                    ))}
                </div>
              </>
            )}
          </motion.div>
        )

      case "tab2": // Videos
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {galleryData.filter((item: any) => item?.fileType === "video").length > 0 && (
              <>
                <div onDoubleClick={() => openPopup("video", 0)}>
                  <VideoPlayer
                    src={galleryData.filter((item: any) => item?.fileType === "video")[0]?.downloadUrl}
                    isMain
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {galleryData
                    .filter((item: any) => item?.fileType === "video")
                    .slice(1)
                    .map((src: any, index) => (
                      <div key={index} onDoubleClick={() => openPopup("video", index + 1)}>
                        <VideoPlayer src={src.downloadUrl} />
                      </div>
                    ))}
                </div>
              </>
            )}
          </motion.div>
        )

      case "tab3": // Gallery
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {galleryData
              .filter((item: any) => item?.fileType === "image")
              .map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  className="relative group cursor-pointer rounded-2xl overflow-hidden shadow-lg"
                  onDoubleClick={() => openPopup("image", idx)}
                >
                  <img
                    src={item?.downloadUrl || "/placeholder.svg"}
                    alt={`Gallery ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <button className="bg-white/90 backdrop-blur rounded-full p-2">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
          </motion.div>
        )

      case "tab4": // Audio
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {galleryData
              ?.filter((item: any) => item?.fileType === "audio")
              .map((audio, idx) => (
                <motion.div
                  key={audio._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <AudioCard audio={audio} />
                </motion.div>
              ))}
          </motion.div>
        )

      case "tab5": // Slideshow
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {slideshowData.length === 0 ? (
              <div className="text-center py-12">
                <FileImage className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No slideshow available</p>
              </div>
            ) : (
              <SlideShowPreview
                slideshowData={slideshowData}
                currentSlides={slideshowData?.mediaIds || []}
                backgroundMusic={slideshowData?.slideshowMetaData?.backgroundMusic || null}
              />
            )}
          </motion.div>
        )

      case "tab6": // Tributes
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <Heart className="w-6 h-6 text-red-500" />
                <h3 className="text-xl font-semibold">Leave a Tribute</h3>
              </div>
              <textarea
                className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#425586] focus:border-transparent"
                rows={4}
                placeholder="Share your memories..."
              />
              <button className="mt-4 px-6 py-2 bg-gradient-to-r from-[#425586] to-[#6B7AA1] text-white rounded-xl hover:shadow-lg transition-all">
                Post Tribute
              </button>
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header profileData={profileData} loading={loading.profile} />
      
      {/* Hero Section */}
      <div className="relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#425586]/5 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            
            {/* Profile Info */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="text-center lg:text-left">
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                  {loading.profile ? (
                    <Skeleton height={60} />
                  ) : (
                    <span className="capitalize">
                      {profileData?.name}
                    </span>
                  )}
                </h1>

                {profileData?.quote && (
                  <div className="flex items-start gap-3 p-4 bg-white rounded-xl shadow-lg mb-6">
                    <Quote className="w-8 h-8 text-[#425586] flex-shrink-0" />
                    <p className="text-gray-700 italic">{profileData.quote}</p>
                  </div>
                )}

                <div className="space-y-3">
                  <DateInfo
                    icon={<Calendar className="w-5 h-5 text-[#425586]" />}
                    label="Born"
                    value={
                      profileData?.dateOfBirth
                        ? new Date(profileData.dateOfBirth).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : "—"
                    }
                  />
                  
                  {profileData?.dateOfDeath && (
                    <DateInfo
                      icon={<Calendar className="w-5 h-5 text-gray-600" />}
                      label="Passed"
                      value={
                        new Date(profileData.dateOfDeath).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })
                      }
                    />
                  )}
                </div>
              </div>
            </motion.div>

            {/* Profile Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="lg:col-span-1 flex justify-center"
            >
              <div className="relative">
                <div className="w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden shadow-2xl ring-8 ring-white">
                  {loading.profile ? (
                    <Skeleton variant="circular" width="100%" height="100%" />
                  ) : (
                    <img
                      src={profileData?.profileImage?.downloadUrl}
                      alt={profileData?.name}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -bottom-4 left-1/2 transform -translate-x-1/2"
                >
                  <div className="bg-white rounded-full p-3 shadow-lg">
                    <Sparkles className="w-6 h-6 text-[#425586]" />
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* Bio & Stats */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              {profileData?.profile?.bio && (
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#425586]" />
                    Biography
                  </h3>
                  <p className="text-gray-700 leading-relaxed line-clamp-4">
                    {profileData.profile.bio}
                  </p>
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-3">
                <StatCard icon={Camera} label="Photos" value={stats.photos} color="#425586" />
                <StatCard icon={Video} label="Videos" value={stats.videos} color="#6B7AA1" />
                <StatCard icon={Music} label="Audio" value={stats.audio} color="#8B95B1" />
                <StatCard icon={Clock} label="Memories" value={stats.memories} color="#425586" />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="sticky top-20 z-30 bg-white/80 backdrop-blur border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowActions(!showActions)}
                className="flex items-center gap-2 px-4 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#344568] transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>Actions</span>
                {showActions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {showActions && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2"
              >
                <button className="p-2 bg-white rounded-lg shadow hover:shadow-md transition-all">
                  <Download className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 bg-white rounded-lg shadow hover:shadow-md transition-all">
                  <Printer className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 bg-white rounded-lg shadow hover:shadow-md transition-all">
                  <Mail className="w-4 h-4 text-gray-600" />
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="sticky top-32 z-20 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center gap-4 py-4 overflow-x-auto">
            {TABS_CONFIG.map((tab) => (
              <TabButton
                key={tab.id}
                tab={tab}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {renderTabContent()}
        </AnimatePresence>
      </div>

      {/* Media Popup */}
      <MediaPopup
        isOpen={popupState.isOpen}
        onClose={closePopup}
        mediaType={popupState.mediaType}
        mediaItems={popupState.mediaItems}
        initialIndex={popupState.initialIndex}
      />

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4" onClick={() => setShowQRCode(false)}>
          <div className="bg-white rounded-xl p-4 sm:p-6 lg:p-8 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-lg sm:text-xl font-semibold text-[#425586] flex items-center gap-2">
                <QrCode className="w-5 h-5" />
                Share This Profile
              </h3>
              <button onClick={() => setShowQRCode(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
            
            <div className="bg-gray-100 p-4 sm:p-6 lg:p-8 rounded-lg flex items-center justify-center mb-3 sm:mb-4">
              <div className="qr-code">
                <QRCode 
                  value={generateShareUrl(profileData)}
                  size={150}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  viewBox={`0 0 256 256`}
                  fgColor="#425586"
                  bgColor="#FFFFFF"
                />
              </div>
            </div>
            
            <p className="text-center text-gray-600 mb-3 sm:mb-4 text-sm sm:text-base">Scan this QR code to view this memorial profile</p>
            
            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generateShareUrl(profileData));
                  toast.success('Link copied to clipboard');
                }}
                className="flex-1 bg-[#425586] text-white px-4 py-2 rounded-lg hover:bg-[#2f3f5a] transition-colors text-sm font-medium"
              >
                Copy Link
              </button>
              <button
                onClick={() => setShowQRCode(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Floating Button */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          onClick={() => setShowQRCode(true)}
          className="bg-[#425586] text-white p-3 rounded-full shadow-lg hover:bg-[#2f3f5a] transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#425586] focus:ring-offset-2"
          aria-label="Show QR Code"
        >
          <QrCode className="w-5 h-5" />
        </button>
      </div>

      <Footer />
    </div>
  )
}