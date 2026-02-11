"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import Header from "@/app/components/frontend/header"
import Footer from "@/app/components/frontend/footer"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { ExternalLink, MoveLeft, MoveRight, X, QrCode } from "lucide-react"
import SlideShowPreview from "@/app/(previews)/(private)/my-preview/SlideShowPreview"
import { useParams, useRouter } from "next/navigation"
import dynamic from 'next/dynamic'
import { urlService } from '@/app/utils/urlService'
import { toast } from "sonner"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"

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
  { id: "tab1", label: "Timeline", position: "left" },
  { id: "tab2", label: "Videos", position: "left" },
  { id: "tab3", label: "Images", position: "left" },
  { id: "tab4", label: "Audio ", position: "right" },
  { id: "tab5", label: "SlideShow", position: "right" },
  { id: "tab6", label: "Obituary ", position: "right" },
]

const DateInfo = ({
  icon,
  label,
  value,
  color = "var(--color-text-primary)",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <div className="flex items-center gap-3 group">
    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/50 backdrop-blur-sm flex items-center justify-center shadow-soft transition-transform group-hover:scale-110">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-xs text-warm-secondary uppercase tracking-wider font-semibold">
        {label}
      </span>
      <span className="font-custom-sans text-base" style={{ color }}>
        {value}
      </span>
    </div>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <div className="card-warm rounded-2xl p-5 space-y-4 hover:shadow-large group">
    <div className="flex items-start gap-3">
      <div className="relative">
        <LazyImg
          src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
          alt="avatar"
          className="w-12 h-12 rounded-full object-cover shadow-soft ring-2 ring-white"
        />
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-coral-500 rounded-full border-2 border-white"></div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-base text-warm-primary font-bold group-hover:text-coral-600 transition-colors">
          {post.name || profileData.name}
          <span className="text-warm-secondary font-normal text-sm ml-2">
            @{profileData.name?.toLowerCase().replace(/\s+/g, '')}
          </span>
        </p>
        <p className="text-xs text-warm-secondary">{post.date}</p>
      </div>
    </div>

    {post.title && <h3 className="font-bold font-custom-sans text-[16px] text-warm-primary">{post.title}</h3>}
    <p className="text-warm-secondary text-base leading-relaxed">{post.textContent || post.description}</p>

    {(post.downloadUrl || post.image) && (
      <div className="overflow-hidden rounded-xl shadow-medium">
        <LazyImg
          src={getAccessibleImageUrl(post.downloadUrl || post.image)}
          alt="post"
          className="w-full h-auto transform transition duration-500 group-hover:scale-105"
        />
      </div>
    )}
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
      className={`relative rounded-[8px] sm:rounded-[10px] overflow-hidden transform transition duration-300 hover:shadow-xl ${isMain ? "w-full mb-3 sm:mb-4" : "border border-gray-300 min-h-[160px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px] h-[160px] sm:h-[180px] md:h-[200px] lg:h-[230px]"}`}
    >
      <div onClick={handleTogglePlay} className="w-full h-full group z-10 absolute cursor-pointer">

        {isPlaying ? (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] md:w-[70px] md:h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "opacity-0 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100 w-[40px] h-[40px] sm:w-[50px] sm:h-[50px]"}`}
          >
            <span className={`text-white text-[16px] sm:text-[18px] md:text-[22px] leading-[15px] sm:leading-[17px] md:leading-[21px] ${isPlaying && isMain ? "" : "text-[12px] sm:text-[14px] leading-[11px] sm:leading-[14px]"}`}>| |</span>
          </div>
        ) : (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] md:w-[70px] md:h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "group-hover:opacity-100" : "group-hover:opacity-100 w-[40px] h-[40px] sm:w-[50px] sm:h-[50px]"}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white ${isPlaying && isMain ? "" : "w-4 h-4 sm:w-5 sm:h-5"} `} viewBox="0 0 25 40" fill="none">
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
        className={`w-full object-cover ${isMain ? "max-h-[400px] sm:max-h-[500px] md:max-h-[600px] lg:max-h-[680px] min-h-[200px] sm:min-h-[220px] md:min-h-[250px]" : "min-h-[160px] sm:min-h-[180px] md:min-h-[200px] lg:min-h-[230px] h-full"} rounded-[8px] sm:rounded-[10px]`}
      />
    </div >
  )
}

const AudioCard = ({ audio }: { audio: any }) => {
  return (
    <div className="card-warm rounded-2xl p-4 shadow-soft hover:shadow-medium transition-all group">
      <div className="flex items-center gap-4 mb-3">
        <div className="w-12 h-12 rounded-full bg-coral-100 flex items-center justify-center text-coral-600">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-bold text-warm-primary truncate">{audio.name || "Memory Audio"}</h4>
          <p className="text-xs text-warm-secondary uppercase tracking-widest">{audio.fileSize ? `${(audio.fileSize / 1024 / 1024).toFixed(2)} MB` : "Audio Record"}</p>
        </div>
      </div>
      <AudioPlayer item={audio} className="!bg-coral-500 hover:!bg-coral-600 !rounded-xl" isDetail={false} />
    </div>
  )
}

const ObituaryCard = ({ obituary }: { obituary: any }) => {
  const getObituaryTypeIcon = (type: string) => {
    switch (type) {
      case 'trifold':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'video':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
        );
      case 'audio':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        );
      case 'booklet':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
    }
  };

  const getObituaryTypeLabel = (type: string) => {
    switch (type) {
      case 'trifold':
        return 'Trifold Obituary';
      case 'video':
        return 'Video Obituary';
      case 'audio':
        return 'Audio Obituary';
      case 'booklet':
        return 'Memorial Booklet';
      default:
        return 'Obituary';
    }
  };

  const handleObituaryClick = () => {
    if (obituary.publicSlug) {
      const obituaryUrl = urlService.getObituaryUrl(obituary.publicSlug, obituary.type);
      window.open(obituaryUrl, '_blank');
    }
  };

  return (
    <div
      className="card-warm rounded-2xl overflow-hidden cursor-pointer hover:shadow-large transition-all group border-none"
      onClick={handleObituaryClick}
    >
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-br from-coral-400 to-coral-600 text-white rounded-xl shadow-soft group-hover:scale-110 transition-transform">
            {getObituaryTypeIcon(obituary.type)}
          </div>
          <div>
            <h3 className="font-bold text-warm-primary text-base sm:text-lg font-custom-playfair">
              {getObituaryTypeLabel(obituary.type)}
            </h3>
            <p className="text-xs text-warm-secondary font-semibold uppercase tracking-widest">
              {obituary.type} format
            </p>
          </div>
        </div>

        {obituary.content?.section1?.heading && (
          <p className="text-sm text-warm-secondary mb-4 line-clamp-2 leading-relaxed italic">
            "{obituary.content.section1.heading}"
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-coral-50">
          <span className="text-xs text-warm-secondary font-medium">
            {obituary.createdAt ? new Date(obituary.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently shared'}
          </span>
          <div className="flex items-center gap-1 text-coral-500 text-xs font-bold uppercase tracking-wider">
            <span>Read More</span>
            <ExternalLink className="w-3 h-3" />
          </div>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({
  tab,
  isActive,
  onClick,
}: { tab: (typeof TABS_CONFIG)[0]; isActive: boolean; onClick: () => void }) => (
  <div className="relative" key={tab.id}>
    <button
      onClick={onClick}
      className={`relative px-6 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300
        ${isActive
          ? "bg-white text-coral-600 shadow-medium scale-105"
          : "text-warm-secondary hover:text-warm-primary hover:bg-white/20"}
      `}
    >
      <span className="relative z-10">{tab.label}</span>
      {isActive && (
        <span className="absolute inset-0 rounded-full bg-white opacity-10 blur-sm animate-pulse"></span>
      )}
    </button>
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
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 sm:top-3 md:top-5 right-2 sm:right-3 md:right-5 text-xl sm:text-2xl md:text-3xl z-50 font-bold text-red-600 rounded-full bg-gray-200 p-1 sm:p-1.5 md:p-2 hover:bg-gray-300 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
        </button>

        {/* Media Container */}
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

          {/* Navigation Buttons */}
          <button
            onClick={handlePrev}
            className="absolute left-2 sm:left-3 md:left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 sm:p-2.5 md:p-3 rounded-full hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Previous"
          >
            <MoveLeft className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 sm:right-3 md:right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 sm:p-2.5 md:p-3 rounded-full hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Next"
          >
            <MoveRight className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
          </button>
        </div>

        {/* Pagination */}
        <div className="text-center mt-2 sm:mt-3 md:mt-4 text-gray-600 text-xs sm:text-sm font-medium">
          {currentIndex + 1} / {mediaItems.length}
        </div>
      </div>
    </div>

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
  const params = useParams();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false)
  const [profileData, setProfileData] = useState<any>({})
  const [timelineData, setTimelineData] = useState([])
  const [galleryData, setGalleryData] = useState([])
  const [slideshowData, setSlideshowData] = useState<any>([]);
  const [obituariesData, setObituariesData] = useState([]);
  const [showNotPublishedPopup, setShowNotPublishedPopup] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);

  // const [backgroundMusic, setB]
  const [loading, setLoading] = useState({
    profile: false,
    timeline: false,
    gallery: false,
    obituaries: false,
  })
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

        // Fetch obituaries for this profile using the public slug
        try {
          const obituariesResponse = await appServiceInstance.getObituariesByProfileSlug(params.id as string);
          if (obituariesResponse?.status === 200) {
            setObituariesData(obituariesResponse.data?.data?.obituaries || []);
          }
        } catch (obituaryError) {
          setObituariesData([]);
        }
      } else if (response?.status === 404) {
        setShowNotPublishedPopup(true);
      }
    } catch (err: any) {
      console.error("Error fetching data:", err.message);
      // Optionally show popup for any unhandled fetch failure
    } finally {
      setLoading({ profile: false, timeline: false, gallery: false, obituaries: false });
    }
  };

  useEffect(() => {
    fetchAllData()
  }, [])

  useEffect(() => {
    if (profileData) {
      setIsMounted(true)
    }
  }, [profileData])

  const [activeTab, setActiveTab] = useState("tab1")

  const leftTabs = TABS_CONFIG.filter((tab) => tab.position === "left")
  const rightTabs = TABS_CONFIG.filter((tab) => tab.position === "right")

  const openPopup = (mediaType: "video" | "image", index: number) => {
    const mediaItems =
      mediaType === "video"
        ? galleryData
          .filter((item: any) => item?.fileType === "video")
          .map((item: any) => getAccessibleImageUrl(item.downloadUrl))
        : galleryData
          .filter((item: any) => item?.fileType === "image")
          .map((item: any) => getAccessibleImageUrl(item.downloadUrl) || "/placeholder.svg")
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

  const renderTabContent = () => {
    switch (activeTab) {
      case "tab1":
        return (
          <div className="mx-auto w-full space-y-12">
            <div className="relative pl-8 sm:pl-12 border-l-2 border-sage-100 py-4">
              {timelineData.sort((a: any, b: any) => a.year - b.year).map((item: any, idx) => (
                <div key={`timeline-item-${idx}`} className={`relative mb-12 last:mb-0 ${item.isHighlight ? 'scale-[1.02]' : ''}`}>
                  {/* Timeline Point */}
                  <div className={`absolute -left-[41px] sm:-left-[49px] top-0 w-8 h-8 rounded-full shadow-soft flex items-center justify-center z-10 
                    ${item.isHighlight ? 'bg-coral-500 border-4 border-white animate-pulse' : 'bg-white border-4 border-sage-400'}`}>
                    <div className={`w-2 h-2 rounded-full ${item.isHighlight ? 'bg-white' : 'bg-sage-400'}`}></div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6">
                    <div className={`${item.isHighlight ? 'bg-coral-500 shadow-coral-200' : 'bg-sage-400 text-white shadow-soft'} text-white px-4 py-1 rounded-full text-sm font-bold w-fit`}>
                      {item.year}
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-lg sm:text-xl font-bold mb-2 font-custom-playfair ${item.isHighlight ? 'text-coral-600' : 'text-warm-primary'}`}>
                        {item.heading}
                      </h4>
                      <div className={`card-warm rounded-xl p-6 transition-all group ${item.isHighlight ? 'border-coral-200 bg-coral-50/50 shadow-medium' : 'hover:shadow-medium'}`}>
                        <strong className="text-coral-600 block mb-2 text-lg">
                          {item?.title}
                        </strong>
                        <p className="text-warm-secondary leading-relaxed">
                          {item.description}
                        </p>

                        {/* Timeline Images */}
                        {(item.media?.length > 0 || item.images?.length > 0) && (
                          <div className="mt-6 flex flex-wrap gap-3">
                            {item.media?.map((m: any, mIdx: number) => (
                              <div
                                key={`tm-${mIdx}`}
                                className="relative w-24 h-24 rounded-lg overflow-hidden border border-white shadow-soft cursor-pointer hover:scale-105 transition-transform"
                                onClick={() => {
                                  // Open popup for timeline image
                                  setPopupState({
                                    isOpen: true,
                                    mediaType: "image",
                                    mediaItems: item.media.map((med: any) => getAccessibleImageUrl(med.mediaId?.downloadUrl || med.mediaId?.filePath)),
                                    initialIndex: mIdx
                                  });
                                }}
                              >
                                <LazyImg
                                  src={getAccessibleImageUrl(m.mediaId?.downloadUrl || m.mediaId?.filePath)}
                                  alt="Timeline event"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                            {item.images?.map((img: any, imgIdx: number) => (
                              <div
                                key={`ti-${imgIdx}`}
                                className="relative w-24 h-24 rounded-lg overflow-hidden border border-white shadow-soft cursor-pointer hover:scale-105 transition-transform"
                                onClick={() => {
                                  setPopupState({
                                    isOpen: true,
                                    mediaType: "image",
                                    mediaItems: item.images.map((i: any) => i.url),
                                    initialIndex: imgIdx
                                  });
                                }}
                              >
                                <LazyImg
                                  src={img.url}
                                  alt="Timeline event"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Gallery/Posts Section */}
            <div className="mx-auto grid grid-cols-1 md:mt-16 lg:mt-20 mt-12 sm:mt-14 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {galleryData
                ?.filter((item: any) => item?.fileType === "text" || item?.textContent)
                .map((post, index) => (
                  <div key={index} className="w-full">
                    <PostCard post={post} profileData={profileData} />
                  </div>
                ))}
            </div>
          </div>
        )
      case "tab2":
        return (
          <div className="w-full">
            <div onDoubleClick={() => openPopup("video", 0)}>
              <VideoPlayer
                src={getAccessibleImageUrl(galleryData.filter((item: any) => item?.fileType === "video")[0]?.downloadUrl)}
                isMain
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {galleryData
                .filter((item: any) => item?.fileType === "video")
                .slice(1)
                .map((src: any, index) => (
                  <div key={index} onDoubleClick={() => openPopup("video", index + 1)}>
                    <VideoPlayer src={getAccessibleImageUrl(src.downloadUrl)} />
                  </div>
                ))}
            </div>
          </div>
        )
      case "tab3":
        return (
          <>
            <div className="grid xl:grid-cols-[59.6%_auto] md:grid-cols-2 grid-cols-1 md:gap-3 lg:gap-4 gap-2 md:mb-4 lg:mb-5 mb-2 mx-auto">
              <div className="w-full" onDoubleClick={() => openPopup("image", 0)}>
                <LazyImg
                  src={
                    getAccessibleImageUrl(galleryData.filter((item: any) => item?.fileType === "image")[0]?.downloadUrl) ||
                    "/placeholder.svg"
                  }
                  alt="Gallery Image 1"
                  className="w-full h-[200px] sm:h-[250px] md:h-[300px] lg:h-[350px] xl:h-[400px] object-cover rounded-[8px] sm:rounded-[10px] shadow-lg transform transition duration-300 hover:scale-103 hover:shadow-xl"
                />
              </div>
              <div className="grid w-full md:grid-cols-2 grid-cols-2 md:gap-3 lg:gap-4 gap-2 mx-auto">
                {galleryData
                  .filter((item: any) => item?.fileType === "image")
                  .slice(1, 7)
                  .map((item, idx) => (
                    <div key={`gallery-top-${idx + 1}`} onDoubleClick={() => openPopup("image", idx + 1)}>
                      <LazyImg
                        src={getAccessibleImageUrl(item?.downloadUrl)}
                        alt={`Gallery Image ${idx + 2}`}
                        className="w-full h-[120px] sm:h-[140px] md:h-[160px] lg:h-[180px] xl:h-[200px] object-cover rounded-[8px] sm:rounded-[10px] shadow-lg transform transition duration-300 hover:scale-103 hover:shadow-xl"
                      />
                    </div>
                  ))}
              </div>
            </div>
            <div className="grid xl:grid-cols-5 md:grid-cols-3 lg:grid-cols-4 grid-cols-2 md:gap-3 lg:gap-4 gap-2 mx-auto">
              {galleryData
                .filter((item: any) => item?.fileType === "image")
                .slice(7)
                .map((src, idx) => (
                  <div key={`gallery-bottom-${idx + 7}`} onDoubleClick={() => openPopup("image", idx + 7)}>
                    <LazyImg
                      src={getAccessibleImageUrl(src.downloadUrl) || "/placeholder.svg"}
                      alt={`Gallery Image ${idx + 8}`}
                      className={`w-full object-cover rounded-[8px] sm:rounded-[10px] shadow-lg transform transition duration-300 hover:scale-103 hover:shadow-xl ${idx < 5 ? "h-[120px] sm:h-[140px] md:h-[160px] lg:h-[180px] xl:h-[200px]" : "xl:h-[250px] h-[120px] sm:h-[140px] md:h-[160px] lg:h-[180px]"
                        }`}
                    />
                  </div>
                ))}
            </div>
          </>
        )
      case "tab4":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4">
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
      case "tab6":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {loading.obituaries ? (
              <div className="col-span-full flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]"></div>
              </div>
            ) : obituariesData.length === 0 ? (
              <div className="col-span-full text-center py-8">
                <p className="text-gray-600">No obituaries available for this memorial.</p>
              </div>
            ) : (
              obituariesData.map((obituary: any, index: number) => (
                <ObituaryCard key={obituary._id || index} obituary={obituary} />
              ))
            )}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen section-cream">
      <Header profileData={profileData} loading={loading.profile} />

      {/* Hero Section */}
      <div className="relative overflow-hidden pt-8 pb-12">
        {/* Animated Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-coral-100/30 rounded-full blur-3xl animate-float-slow"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-sage-100/30 rounded-full blur-3xl animate-float-slow" style={{ animationDelay: '-2s' }}></div>
        </div>

        <div className="relative max-w-[1400px] px-4 sm:px-6 lg:px-8 mx-auto">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-12 sm:gap-16">

            {/* Left Column: Info */}
            <div className="flex-1 text-center lg:text-left z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-coral-50 border border-coral-100 text-coral-600 text-sm font-bold mb-4 animate-fadeIn">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-coral-500"></span>
                </span>
                Life Celebration
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-8 mb-6 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                <DateInfo
                  icon={
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-coral-600">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                  }
                  label="Born"
                  value={profileData?.dateOfBirth ? new Date(profileData.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "-"}
                />
                {profileData?.dateOfDeath && (
                  <DateInfo
                    icon={
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sage-600">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                      </svg>
                    }
                    label="Departed"
                    value={new Date(profileData.dateOfDeath).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  />
                )}
              </div>

              <h1 className="text-5xl sm:text-6xl md:text-7xl font-custom-playfair font-bold text-warm-primary mb-2 leading-tight capitalize">
                {!isMounted || loading.profile ? (
                  <div className="space-y-4">
                    <Skeleton height={80} width="80%" />
                    <Skeleton height={80} width="60%" />
                  </div>
                ) : (
                  <>
                    {profileData?.name}
                  </>
                )}
              </h1>

              <div className="relative max-w-xl mx-auto lg:mx-0">
                <div className="absolute -left-4 -top-4 text-coral-200/50">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H16.017C14.9124 8 14.017 7.10457 14.017 6V3L22.017 3V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM2.01695 21L2.01695 18C2.01695 16.8954 2.91238 16 4.01695 16H7.01695C7.56923 16 8.01695 15.5523 8.01695 15V9C8.01695 8.44772 7.56923 8 7.01695 8H4.01695C2.91238 8 2.01695 7.10457 2.01695 6V3L10.017 3V15C10.017 18.3137 7.33066 21 4.01695 21H2.01695Z" /></svg>
                </div>
                <p className="text-lg sm:text-xl text-warm-secondary italic leading-relaxed pl-6">
                  {profileData?.quote || "Every life has a story worth telling."}
                </p>
              </div>

            </div>

            {/* Middle Column: Profile Image */}
            <div className="relative w-full max-w-[400px] aspect-square order-first lg:order-none">
              <div className="absolute inset-0 bg-gradient-to-tr from-coral-200 to-sage-200 rounded-full blur-2xl opacity-40 animate-pulse"></div>
              <div className="relative w-full h-full rounded-full border-8 border-white shadow-large overflow-hidden animate-gentle-float">
                <LazyImg
                  src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
                  alt={profileData?.name}
                  className="object-cover w-full h-full"
                />
              </div>
              {/* Decorative Arrow */}
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-coral-400 uppercase tracking-widest">Discover</span>
                <div className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center animate-bounce">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 13l5 5 5-5M7 6l5 5 5-5" /></svg>
                </div>
              </div>
            </div>

            {/* Right Column: Bio Summary */}
            <div className="lg:w-1/4 z-10">
              <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white shadow-card animate-fadeInSlide">
                <h3 className="text-sm font-bold text-warm-primary uppercase tracking-widest mb-4 border-b border-coral-100 pb-2">Eternal Legacy</h3>
                <p className="text-warm-secondary text-base leading-relaxed line-clamp-6">
                  {profileData?.profile?.bio || "Remembering the beautiful life and enduring legacy."}
                </p>
                <div className="mt-4 flex items-center gap-2 text-coral-500 font-bold text-sm cursor-pointer hover:gap-3 transition-all">
                  <span>View Full Story</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      {/* Navigation Tabs */}
      <div className="sticky top-20 z-40 px-4 mb-20">
        <div className="max-w-[1000px] mx-auto bg-white/40 backdrop-blur-xl rounded-full p-2 border border-white/50 shadow-large flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1 sm:gap-2">
            {leftTabs.map((tab) => (
              <TabButton
                key={tab.id}
                tab={tab}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </div>
          <div className="w-[2px] h-8 bg-warm-secondary/20 hidden sm:block"></div>
          <div className="flex items-center gap-1 sm:gap-2">
            {rightTabs.map((tab) => (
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

      {/* Main Content Area */}
      <div className="relative max-w-[1400px] px-4 sm:px-6 lg:px-8 mx-auto pb-32">
        <div className="animate-fadeIn">
          {renderTabContent()}
        </div>
      </div>
      <MediaPopup
        isOpen={popupState.isOpen}
        onClose={closePopup}
        mediaType={popupState.mediaType}
        mediaItems={popupState.mediaItems}
        initialIndex={popupState.initialIndex}
      />
      {showNotPublishedPopup && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg sm:rounded-[10px] shadow-2xl p-6 sm:p-8 w-full max-w-sm sm:max-w-md text-center animate-fade-in">

            <div className="flex justify-center mb-3 sm:mb-4">
              <svg
                className="w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] md:w-[150px] md:h-[150px] text-[var(--color-primary-coral)]"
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

            <h2 className="text-xl sm:text-2xl font-bold text-[var(--color-primary-coral)] mb-3 sm:mb-4">Page Not Published</h2>
            <p className="text-gray-700 my-4 sm:my-6 text-sm sm:text-base">
              This memorial page is not yet published. It may still be under review or being updated by the family. Please check back later.
            </p>

            <button
              onClick={() => router.push('/')}
              className="bg-[var(--color-primary-coral)] text-white px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg inline-flex items-center justify-center gap-2 hover:bg-[#2f3f5a] transition-colors text-sm sm:text-base w-full sm:w-auto"
            >
              Go to Homepage <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4" onClick={() => setShowQRCode(false)}>
          <div className="bg-white rounded-xl p-4 sm:p-6 lg:p-8 max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-lg sm:text-xl font-semibold text-[var(--color-primary-coral)] flex items-center gap-2">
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
                  fgColor="var(--color-primary-coral)"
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
                className="flex-1 bg-[var(--color-primary-coral)] text-white px-4 py-2 rounded-lg hover:bg-[#2f3f5a] transition-colors text-sm font-medium"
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
          className="bg-[var(--color-primary-coral)] text-white p-3 rounded-full shadow-lg hover:bg-[#2f3f5a] transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-coral)] focus:ring-offset-2"
          aria-label="Show QR Code"
        >
          <QrCode className="w-5 h-5" />
        </button>
      </div>

      <Footer />
    </div>
  )
}