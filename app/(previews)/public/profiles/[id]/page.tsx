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
  color = "#425586",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <div className="grid grid-cols-[30px_auto] sm:grid-cols-[35px_auto] items-center text-[14px] sm:text-[16px] mt-3 sm:mt-4 font-normal font-custom-sans gap-x-2">
    <div className="flex-shrink-0">
      {icon}
    </div>
    <span className="font-medium text-sm sm:text-base" style={{ color }}>
      {label} • {value}
    </span>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <div className="bg-[#E6E8EE24] border border-[#EFEFEF] rounded-lg sm:rounded-xl shadow p-3 sm:p-4 space-y-3 sm:space-y-4 hover:shadow-[lightgrey_1px_13px_27px_-5px,lightgrey_1px_8px_16px_-8px]">
    <div className="flex items-start gap-2 sm:gap-3">
      <LazyImg src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)} alt="avatar" className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] sm:text-[16px] text-black font-semibold [overflow-wrap:anywhere] line-clamp-2 float-left flex flex-wrap md:gap-1 mb-1 sm:mb-2 md:mb-0">
          {post.name}{" "}
          <span className="text-[#424d55] font-normal line-clamp-1 float-left [overflow-wrap:anywhere]">
            {" "}
            @{profileData.name}
          </span>
        </p>
        <p className="text-[9px] sm:text-[10px] text-[#9E9D9D]">{post.date}</p>
      </div>
    </div>

    {post.title && <h3 className="font-bold font-custom-sans text-[14px] sm:text-[16px] text-black">{post.title}</h3>}
    <p className="text-[#0F1419] text-[14px] sm:text-[16px] font-custom-sans whitespace-pre-line">{post.textContent || post.description}</p>

    {(post.downloadUrl || post.image) && (
      <LazyImg
        src={getAccessibleImageUrl(post.downloadUrl || post.image)}
        alt="post"
        className="w-full h-auto rounded-lg"
      />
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
    <AudioPlayer item={audio} className="bg-[#425586] hover:bg-[#425586]" isDetail={false} />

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
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer border border-gray-200 overflow-hidden"
      onClick={handleObituaryClick}
    >
      <div className="p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 bg-[#425586] text-white rounded-lg">
            {getObituaryTypeIcon(obituary.type)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base">
              {getObituaryTypeLabel(obituary.type)}
            </h3>
            <p className="text-xs text-gray-500 capitalize">
              {obituary.type} format
            </p>
          </div>
        </div>

        {obituary.content?.section1?.heading && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {obituary.content.section1.heading}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            {obituary.createdAt ? new Date(obituary.createdAt).toLocaleDateString() : 'Recently created'}
          </span>
          <ExternalLink className="w-4 h-4 text-gray-400" />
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
      className={`tab-fill-animate ${isActive ? "active text-white border-[#425586]" : "text-black border-black"} 
        py-1.5 sm:py-2 px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 font-normal font-custom-sans h-[40px] sm:h-[45px] md:h-[50px] relative cursor-pointer rounded-[8px] sm:rounded-[10px] 
        transition-all duration-200 border z-10 text-xs sm:text-sm md:text-base`}
    >
      <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
    </button>
    <span
      className={`w-[18px] h-[18px] sm:w-[20px] sm:h-[20px] md:w-[24px] md:h-[24px] absolute left-1/2 bottom-[-15px] sm:bottom-[-18px] md:bottom-[-20px] transform -translate-x-1/2 -translate-y-1/2 
        bg-[#425586] rotate-[45deg] rounded-b-[3px] sm:rounded-b-[4px] md:rounded-b-[5px] transition-opacity duration-300 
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
  // console.log(params.id)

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
          console.log("No obituaries found for this profile:", obituaryError);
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
          <div className="mx-auto w-full">
            <div className="w-full flex xl:flex-col justify-center xl:justify-start max-w-[800px] mx-auto xl:max-w-full xl:overflow-auto xl:pb-4">
              {/* Year Boxes */}
              <div className="flex flex-col xl:flex-row md:justify-start justify-between xl:mb-8 lg:mb-10 mr-6 sm:mr-8 lg:mr-10 xl:mr-0 gap-2 sm:gap-3">
                {timelineData.sort((a: any, b: any) => a.year - b.year).map((item: any, idx) => (
                  <div
                    key={`timeline-year-${idx}`}
                    className="w-full xl:w-1/2 xl:min-w-[280px] lg:min-w-[300px] flex"
                  >
                    <div className="bg-[#425586] text-white px-4 sm:px-6 xl:px-10 py-1.5 sm:py-2 flex items-center text-[13px] sm:text-[15px] rounded-[3px] sm:rounded-[4px] font-normal font-custom-sans">
                      {item.year}
                    </div>
                  </div>
                ))}
              </div>

              {/* Timeline Content */}
              <div className="relative flex flex-col xl:flex-row xl:justify-start">
                {timelineData.sort((a: any, b: any) => a.year - b.year).map((item: any, idx) => (
                  <div
                    key={`timeline-item-${idx}`}
                    className="relative xl:w-1/2 xl:min-w-[280px] lg:min-w-[300px] flex flex-col items-start w-full pl-5 sm:pl-6 xl:pl-0 border-l-3 sm:border-l-4 xl:border-l-0 xl:border-t-4 border-[#404040]"
                  >
                    <div className="w-[15px] h-[15px] sm:w-[17px] sm:h-[17px] md:w-[19px] md:h-[19px] rounded-full bg-[#E99B26] border-3 sm:border-4 border-[#404040] absolute left-[-8px] sm:left-[-10px] md:left-[-11px] xl:left-0 xl:top-[-10px] sm:xl:top-[-11px] md:xl:top-[-12px] z-10" />

                    <div className="mt-4 sm:mt-5 xl:mt-6 lg:mt-8 w-full xl:pr-3 lg:pr-4">
                      <h4 className="text-[14px] sm:text-[16px] font-bold font-custom-sans text-[#425586] mb-2 xl:mb-3 lg:mb-5 w-full whitespace-normal [overflow-wrap:anywhere]">
                        {item.heading}
                      </h4>

                      <div className="text-[13px] sm:text-[15px] font-normal font-custom-sans text-black w-full whitespace-normal [overflow-wrap:anywhere] py-1.5 sm:py-2 rounded">
                        <strong className="text-[15px] sm:text-[16px] md:text-[18px] font-bold font-custom-sans mb-1.5 sm:mb-2 block w-full">
                          {item?.title}
                        </strong>
                        <div className="w-full whitespace-normal [overflow-wrap:anywhere]">
                          {item.description}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Gallery Section */}
            <div className="mx-auto grid grid-cols-1 md:mt-16 lg:mt-20 mt-12 sm:mt-14 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {galleryData
                .filter((item: any) => item?.fileType === "text")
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
    <div className="min-h-screen">
      <Header profileData={profileData} loading={loading.profile} />
      <div className="relative max-w-[1630px] px-4 sm:px-6 md:px-8 lg:px-[30px] mx-auto">
        <div className="flex flex-col xl:flex-row relative justify-between gap-6 sm:gap-8 lg:gap-10 xl:pt-8 xl:pb-12 pt-8 sm:pt-12 md:pt-14">
          <div className="my-auto w-full xl:w-1/3 md:min-h-[28vh] flex justify-center flex-col items-start">
            <h1 className="text-[28px] sm:text-[35px] md:text-[40px] lg:text-[50px] font-custom-playfair font-bold mb-2 leading-[40px] sm:leading-[48px] md:leading-[54px] lg:leading-[59px]">
              {!isMounted || loading.profile ? (
                <div>
                  <Skeleton height={60} width={280} className="sm:hidden" />
                  <Skeleton height={80} width={380} className="hidden sm:block" />
                  <Skeleton height={60} width={200} className="sm:hidden" />
                  <Skeleton height={80} width={200} className="hidden sm:block" />
                </div>
              ) : (
                <div className="capitalize">
                  {profileData?.name?.split(" ")[0]} &nbsp;
                  {profileData?.name?.split(" ")[1]}
                  <br className="hidden md:block" />{" "}
                  {profileData?.name?.split(" ")[2]}
                </div>
              )}
            </h1>

            <div className="grid grid-cols-[30px_auto] sm:grid-cols-[35px_auto] items-start mt-3 text-[14px] sm:text-[16px] font-custom-sans leading-[120%] sm:leading-[100%] font-medium gap-x-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="20"
                viewBox="0 0 31 24"
                fill="none"
                className="w-6 h-5 sm:w-8 sm:h-6 flex-shrink-0 mt-0.5"
              >
                <path
                  d="M18.2016 21.476C16.8339 20.0456 16.1504 18.0665 16.1512 15.5388C16.1512 10.0348 19.8328 4.98026 27.196 0.375L27.949 1.55235C22.7605 4.9784 20.1666 8.40435 20.1673 11.8302C20.1673 11.8713 20.1737 11.905 20.1737 11.9446C21.3898 10.867 22.9659 10.2926 24.5853 10.3368C26.2048 10.381 27.7477 11.0406 28.904 12.183C30.0603 13.3254 30.7444 14.866 30.8189 16.4954C30.8934 18.1247 30.3528 19.7221 29.3056 20.9666C29.2293 21.0676 29.1286 21.1597 29.0456 21.2564C29.0054 21.2993 28.9686 21.3423 28.9275 21.3833C28.7783 21.5636 28.6188 21.7351 28.4499 21.897C27.1676 23.0491 25.4801 23.6251 23.3876 23.625C21.2951 23.6249 19.5664 22.9086 18.2016 21.476ZM2.47168 21.4751C1.10514 20.0448 0.421875 18.0654 0.421875 15.537C0.421875 10.0348 4.10319 4.98083 11.4658 0.375L12.2198 1.55292C7.13874 4.90931 4.56355 8.26413 4.45827 11.6178C5.46924 10.8465 6.6853 10.3956 7.95164 10.3223C9.21798 10.2491 10.4773 10.5569 11.5694 11.2065C12.6614 11.8561 13.5368 12.8182 14.084 13.9703C14.6313 15.1224 14.8256 16.4124 14.6424 17.676C14.6424 17.6956 14.6457 17.7091 14.6457 17.7275C14.6457 19.3551 14.0042 20.7447 12.7212 21.8964C11.4382 23.048 9.75077 23.6236 7.659 23.623C5.56742 23.623 3.83832 22.907 2.47168 21.4751Z"
                  fill="black"
                />
              </svg>
              <span className="leading-normal text-sm sm:text-base">{profileData?.quote}</span>
            </div>

            <DateInfo
              icon={
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  fill="none"
                >
                  <path
                    d="M8.64808 14.711L11.9971 18L15.3471 14.711C15.5536 14.5123 15.718 14.274 15.8302 14.0104C15.9424 13.7467 16.0003 13.4631 16.0003 13.1765C16.0003 12.8899 15.9424 12.6063 15.8302 12.3426C15.718 12.0789 15.5536 11.8406 15.3471 11.642C14.9307 11.231 14.3692 11.0005 13.7841 11.0005C13.199 11.0005 12.6375 11.231 12.2211 11.642L11.9971 11.861L11.7731 11.642C11.3569 11.2311 10.7955 11.0006 10.2106 11.0006C9.62568 11.0006 9.06432 11.2311 8.64808 11.642C8.44153 11.8406 8.27721 12.0789 8.16497 12.3426C8.05273 12.6063 7.99487 12.8899 7.99487 13.1765C7.99487 13.4631 8.05273 13.7467 8.16497 14.0104C8.27721 14.274 8.44153 14.5123 8.64808 14.711Z"
                    fill="#06357A"
                  />
                  <path
                    d="M19 4H17V2H15V4H9V2H7V4H5C3.897 4 3 4.897 3 6V20C3 21.103 3.897 22 5 22H19C20.103 22 21 21.103 21 20V6C21 4.897 20.103 4 19 4ZM19.002 20H5V8H19L19.002 20Z"
                    fill="black"
                  />
                </svg>
              }
              label="DOB"
              value={
                profileData?.dateOfBirth
                  ? new Date(profileData.dateOfBirth).toISOString().split("T")[0]
                  : ""
              }
            />

            {
              profileData?.dateOfDeath &&
              <DateInfo
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="none"
                  >
                    <path
                      d="M8.64808 14.711L11.9971 18L15.3471 14.711C15.5536 14.5123 15.718 14.274 15.8302 14.0104C15.9424 13.7467 16.0003 13.4631 16.0003 13.1765C16.0003 12.8899 15.9424 12.6063 15.8302 12.3426C15.718 12.0789 15.5536 11.8406 15.3471 11.642C14.9307 11.231 14.3692 11.0005 13.7841 11.0005C13.199 11.0005 12.6375 11.231 12.2211 11.642L11.9971 11.861L11.7731 11.642C11.3569 11.2311 10.7955 11.0006 10.2106 11.0006C9.62568 11.0006 9.06432 11.2311 8.64808 11.642C8.44153 11.8406 8.27721 12.0789 8.16497 12.3426C8.05273 12.6063 7.99487 12.8899 7.99487 13.1765C7.99487 13.4631 8.05273 13.7467 8.16497 14.0104C8.27721 14.274 8.44153 14.5123 8.64808 14.711Z"
                      fill="#06357A"
                    />
                    <path
                      d="M19 4H17V2H15V4H9V2H7V4H5C3.897 4 3 4.897 3 6V20C3 21.103 3.897 22 5 22H19C20.103 22 21 21.103 21 20V6C21 4.897 20.103 4 19 4ZM19.002 20H5V8H19L19.002 20Z"
                      fill="black"
                    />
                  </svg>
                }
                label="DOD"
                value={
                  profileData?.dateOfDeath
                    ? new Date(profileData.dateOfDeath).toISOString().split("T")[0]
                    : ""
                }
              />
            }
          </div>

          <div className="relative w-full max-w-[280px] sm:max-w-[320px] md:max-w-[350px] lg:max-w-[400px] xl:max-w-[360px] order-3 xl:order-[unset] mx-auto h-auto">
            <div className="xl:absolute w-full top-[-60px] sm:top-[-70px] md:top-[-80px]">
              <div className="w-full aspect-square rounded-full bg-[#425586] flex items-center justify-center overflow-hidden relative">
                <div className="relative aspect-[1/1] w-full rounded-full overflow-hidden">
                  <LazyImg
                    src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
                    alt=""
                    className="object-cover w-full h-full rounded-full"
                  />
                </div>
              </div>

              <div className="absolute z-10 -bottom-2 sm:-bottom-3 md:-bottom-4 lg:-bottom-5 left-1/2 transform -translate-x-1/2 rounded-full">
                <div className="relative w-[40px] h-[40px] sm:w-[50px] sm:h-[50px] md:w-[60px] md:h-[60px] lg:w-[70px] lg:h-[70px]">
                  <Image
                    src="/img/down-arrow.svg"
                    alt="Arrow"
                    fill
                    className="object-contain max-w-full h-full animate-bounce"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="w-full xl:w-1/3 my-auto">
            <div className="border-l-3 sm:border-l-4 lg:border-l-6 border-[#D0D4D5] pl-4 sm:pl-6 text-[14px] sm:text-[16px] md:text-[17px] font-custom-sans leading-[20px] sm:leading-[22px] space-y-1.5 font-normal">
              <p className="line-clamp-4 sm:line-clamp-5">{profileData?.profile?.bio}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[url('/img/tabs-bg.svg')] flex items-end bg-center relative bg-no-repeat z-6 top-[-100px] md:py-10 pb-14 md:min-h-[233px] min-h-[263px]">
        <div className="relative flex overflow-x-auto overflow-y-hidden pb-5 md:pb-3 top-2 justify-between max-w-[1630px] w-full px-[20px] mx-auto gap-3 md:px-[30px]">
          <div className="flex md:space-x-4 space-x-3">
            {leftTabs.map((tab) => (
              <TabButton
                key={tab.id}
                tab={tab}
                isActive={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              />
            ))}
          </div>
          <div className="flex space-x-2 sm:space-x-3 md:space-x-4">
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
      <div className="relative flex justify-between max-w-[1630px] px-4 sm:px-6 md:px-8 lg:px-[30px] mx-auto mt-[-40px] sm:mt-[-50px] md:mt-[-60px] pb-8 sm:pb-10 mb-10 sm:mb-12 md:mb-14">
        <div className="mt-4 sm:mt-5 md:mt-6 w-full">{renderTabContent()}</div>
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