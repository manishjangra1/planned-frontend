"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import Header from "@/app/components/frontend/header"
import Footer from "@/app/components/frontend/footer"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { ExternalLink, MoveLeft, MoveRight, X, QrCode, Star, Play } from "lucide-react"
import SlideShowPreview from "@/app/(previews)/(private)/my-preview/SlideShowPreview"
import { useParams, useRouter } from "next/navigation"
import dynamic from 'next/dynamic'
import { urlService } from '@/app/utils/urlService'
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import { memorialMessageService, type MemorialMessage } from "@/app/services/memorialMessageService"
import { Heart, MessageCircle } from "lucide-react"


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
  { id: "tab7", label: "Tributes", position: "right" },
]

const DateInfo = ({
  icon,
  label,
  value,
  color = "#425586",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <div className="flex items-center gap-3 group">
    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-50/50 backdrop-blur-sm flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 border border-blue-100/50">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-[10px] text-[#425586]/60 uppercase tracking-[0.15em] font-black">
        {label}
      </span>
      <span className="font-custom-sans text-[15px] font-black" style={{ color }}>
        {value}
      </span>
    </div>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    whileHover={{ y: -5 }}
    className="bg-white border border-[var(--color-bg-mist)] rounded-2xl shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-medium)] p-5 transition duration-300"
  >
    <div className="flex items-center gap-3 mb-4">
      <LazyImg
        src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
        alt="avatar"
        className="w-10 h-10 rounded-full object-cover border-2 border-[var(--color-primary-peach)]"
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900 truncate">
          {post.name}
          <span className="block text-xs font-normal text-gray-500">@{profileData.name}</span>
        </p>
      </div>
      <span className="text-xs text-gray-400">{post.date}</span>
    </div>

    {post.title && (
      <h3 className="font-bold font-custom-playfair text-2xl text-slate-900 group-hover:text-[#425586] transition-colors leading-tight">
        {post.title}
      </h3>
    )}

    <p className="text-slate-600 text-base leading-relaxed line-clamp-4 group-hover:line-clamp-none transition-all duration-500">
      {post.textContent || post.description}
    </p>

    {(post.downloadUrl || post.image) && (
      <div className="overflow-hidden rounded-2xl shadow-lg ring-1 ring-slate-100">
        <LazyImg
          src={getAccessibleImageUrl(post.downloadUrl || post.image)}
          alt="post"
          className="w-full h-auto transform transition duration-700 group-hover:scale-110 object-cover max-h-[400px]"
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
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#425586] border border-blue-100">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-bold text-slate-800 truncate">{audio.name || "Memory Audio"}</h4>
          <p className="text-[10px] text-[#4A90E2] font-bold uppercase tracking-[0.1em]">{audio.fileSize ? `${(audio.fileSize / 1024 / 1024).toFixed(2)} MB` : "Audio Record"}</p>
        </div>
      </div>
      <AudioPlayer item={audio} className="!bg-[#425586] hover:!bg-[#35446b] !rounded-xl" isDetail={false} />
    </div>
  )
}

const ObituaryCard = ({ obituary }: { obituary: any }) => {
  const getObituaryTypeIcon = (type: string) => {
    switch (type) {
      case 'trifold':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
      case 'video':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
      case 'audio':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>;
      case 'booklet':
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
      default:
        return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
    }
  };

  const getObituaryTypeLabel = (type: string) => {
    switch (type) {
      case 'trifold': return 'Trifold Obituary';
      case 'video': return 'Video Obituary';
      case 'audio': return 'Audio Obituary';
      case 'booklet': return 'Memorial Booklet';
      default: return 'Obituary';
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
      className="bg-white rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all group border border-slate-100"
      onClick={handleObituaryClick}
    >
      <div className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-gradient-to-br from-[#425586] to-[#4A90E2] text-white rounded-xl shadow-lg group-hover:scale-110 transition-transform">
            {getObituaryTypeIcon(obituary.type)}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-lg font-custom-playfair">
              {getObituaryTypeLabel(obituary.type)}
            </h3>
            <p className="text-[10px] text-[#4A90E2] font-bold uppercase tracking-[0.1em]">
              {obituary.type} format
            </p>
          </div>
        </div>

        {obituary.content?.section1?.heading && (
          <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed italic border-l-2 border-blue-100 pl-3">
            "{obituary.content.section1.heading}"
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
          <span className="text-xs text-slate-400 font-medium">
            {obituary.createdAt ? new Date(obituary.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently shared'}
          </span>
          <div className="flex items-center gap-1.5 text-[#425586] text-[11px] font-bold uppercase tracking-wider group-hover:translate-x-1 transition-transform">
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
      className={`relative px-6 py-3 rounded-full text-[13px] font-bold tracking-[0.05em] transition-all duration-300
        ${isActive
          ? "bg-[#425586] text-white shadow-[0_4px_20px_rgba(66,85,134,0.3)] scale-105"
          : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/50"}
      `}
    >
      <span className="relative z-10 uppercase">{tab.label}</span>
      {isActive && (
        <span className="absolute inset-0 rounded-full bg-white opacity-10 blur-sm animate-pulse"></span>
      )}
    </button>
  </div>
)

const TimelineImageSlideshow = ({ items, onMediaClick, isRight }: { items: { url: string, type: "image" | "video" }[], onMediaClick: (index: number) => void, isRight: boolean }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;

    // If current item is a video, don't set interval, wait for onEnded
    if (items[currentIndex]?.type === "video") return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [items.length, currentIndex]);

  if (!items || items.length === 0) return null;

  if (items.length === 1) {
    return (
      <div className={`flex ${isRight ? 'md:justify-start' : 'md:justify-end'}`}>
        <div
          className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border-2 border-white shadow-soft cursor-pointer transition-transform duration-300 hover:scale-110 flex-shrink-0"
          onClick={() => onMediaClick(0)}
        >
          {items[0].type === "video" ? (
            <div className="w-full h-full bg-black flex items-center justify-center relative">
              <video src={items[0].url} className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Play className="w-6 h-6 text-white fill-white" />
              </div>
            </div>
          ) : (
            <LazyImg src={items[0].url} alt="Timeline event" className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isRight ? 'md:justify-start' : 'md:justify-end'}`}>
      <div
        className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-4 border-white shadow-large cursor-pointer transition-all duration-500 hover:scale-[1.05] group"
        onClick={() => onMediaClick(currentIndex)}
      >
        {items.map((item, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out ${idx === currentIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}
          >
            {item.type === "video" ? (
              <div className="w-full h-full bg-black flex items-center justify-center relative">
                <video
                  src={item.url}
                  className="w-full h-full object-cover"
                  autoPlay={idx === currentIndex}
                  muted
                  playsInline
                  onEnded={() => setCurrentIndex((prev) => (prev + 1) % items.length)}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>
            ) : (
              <LazyImg src={item.url} alt={`Slide ${idx}`} className="w-full h-full object-cover" />
            )}
          </div>
        ))}

        {/* Slideshow Indicators */}
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
          {items.map((_, idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all duration-500 ${idx === currentIndex ? 'w-4 bg-white shadow-sm' : 'w-1 bg-white/50'}`}
            />
          ))}
        </div>

        {/* Play Icon Overlay */}
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-sm border border-white/50 flex items-center justify-center">
            <Star className="w-5 h-5 text-white fill-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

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
  mediaItems: { url: string; type: "video" | "image" }[]
  initialIndex: number
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isPlaying, setIsPlaying] = useState(true)

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsPlaying(true);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen || !isPlaying || mediaItems.length <= 1) return;

    // Only auto-play if the current item is an image
    // If it's a video, it will use onEnded to go to next
    if (mediaItems[currentIndex]?.type !== "image") return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, mediaItems.length, currentIndex]);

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
          {mediaItems[currentIndex]?.type === "video" ? (
            <video
              key={mediaItems[currentIndex].url}
              src={mediaItems[currentIndex].url}
              autoPlay
              playsInline
              controls
              className="w-full h-full object-contain"
              onEnded={() => {
                if (isPlaying) {
                  setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
                }
              }}
            />
          ) : (
            <LazyImg
              src={mediaItems[currentIndex]?.url}
              alt={`Media ${currentIndex + 1}`}
              className="w-full h-full object-contain"
            />
          )}

            {mediaItems.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute left-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-3 rounded-full transition"
                >
                  <MoveLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-3 rounded-full transition"
                >
                  <MoveRight className="w-6 h-6" />
                </button>
              </>
            )}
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

// Helper function to extract all media from a timeline item
const getMediaFromTimeline = (item: any) => {
  const mediaItems: { url: string; type: "image" | "video" }[] = [];

  // 1. Linked Media from Gallery
  if (item.media && Array.isArray(item.media)) {
    item.media.forEach((m: any) => {
      if (m.mediaId) {
        const media = m.mediaId;
        const url = getAccessibleImageUrl(media.downloadUrl || media.filePath);
        if (url) {
          mediaItems.push({
            url,
            type: media.fileType === "video" ? "video" : "image"
          });
        }
      }
    });
  }

  // 2. Direct Images
  if (item.images && Array.isArray(item.images)) {
    item.images.forEach((img: any) => {
      const url = typeof img === 'string' ? img : img.url || img.downloadUrl;
      if (url) {
        mediaItems.push({ url, type: "image" });
      }
    });
  }

  // 3. Standalone Video
  if (item.video) {
    let videoUrl = "";
    if (typeof item.video === 'string') {
      videoUrl = item.video;
    } else if (item.video.downloadUrl) {
      videoUrl = item.video.downloadUrl;
    } else if (item.video.url) {
      videoUrl = item.video.url;
    }

    const url = getAccessibleImageUrl(videoUrl);
    if (url) {
      mediaItems.push({ url, type: "video" });
    }
  }

  return mediaItems;
};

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
  const [likeCount, setLikeCount] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [memorialMessages, setMemorialMessages] = useState<MemorialMessage[]>([]);
  const [showAddMessage, setShowAddMessage] = useState(false);
  const [newMessage, setNewMessage] = useState({ name: "", message: "" });
  const [loadingMessages, setLoadingMessages] = useState(false);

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
    mediaItems: { url: string; type: "video" | "image" }[]
    initialIndex: number
  }>({
    isOpen: false,
    mediaType: null,
    mediaItems: [],
    initialIndex: 0,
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

    // Save to localStorage for persistence in this browser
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

  const handleAddMessage = async () => {
    if (newMessage.name.trim() && newMessage.message.trim()) {
      const profileId = profileData?.id || profileData?._id;
      if (!profileId) {
        toast.error('Unable to add tribute: Profile not found');
        return;
      }

      const newMsg = await memorialMessageService.createMessage({
        profileId,
        name: newMessage.name.trim(),
        message: newMessage.message.trim()
      });

      if (newMsg) {
        setMemorialMessages(prev => [newMsg, ...prev]);
        setNewMessage({ name: '', message: '' });
        setShowAddMessage(false);
        toast.success('Your tribute has been added');
      } else {
        toast.error('Failed to add tribute. Please try again.');
      }
    } else {
      toast.error('Please fill in both name and message');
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

        // Fetch obituaries for this profile using the public slug
        try {
          const obituariesResponse = await appServiceInstance.getObituariesByProfileSlug(params.id as string);
          if (obituariesResponse?.status === 200) {
            setObituariesData(obituariesResponse.data?.data?.obituaries || []);
          }
        } catch (obituaryError) {
          setObituariesData([]);
        }

        // Fetch messages
        if (profile?._id || profile?.id) {
          fetchMemorialMessages(profile._id || profile.id);

          // Load likes from local storage for public view
          const profileId = profile._id || profile.id;
          const likedProfiles = JSON.parse(localStorage.getItem('likedProfiles') || '{}');
          const isPreviouslyLiked = !!likedProfiles[profileId];
          setIsLiked(isPreviouslyLiked);

          // Restore like count - if locally liked but server hasn't updated, show +1
          const serverLikeCount = profile.likeCount || 0;
          setLikeCount(isPreviouslyLiked ? serverLikeCount + 1 : serverLikeCount);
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
      mediaItems: mediaItems.map(url => ({ url, type: mediaType })),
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
          <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
            <div className="relative border-l-2 border-[var(--color-primary-lavender)]/30 ml-4 sm:ml-8 space-y-12 pb-12">
              {timelineData.sort((a: any, b: any) => a.year - b.year).map((item: any, idx) => {
                const isHighlight = item.isHighlight;

                // Aggregate images from both 'images' field and 'media' relation
                const directImages = item.images?.map((img: any) => ({
                  url: img.url,
                  alt: img.originalName
                })) || [];

                const mediaImages = item.media?.map((m: any) => m.mediaId).filter((m: any) => m).map((m: any) => ({
                  url: m.downloadUrl || m.filePath, // Fallback to filePath if downloadUrl absent
                  alt: m.originalName
                })) || [];

                const timelineImages = [...directImages, ...mediaImages];

                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ delay: idx * 0.1, duration: 0.5 }}
                    className="relative pl-6 sm:pl-10 group"
                  >
                    {/* Connection Dot */}
                    <div className={`absolute -left-[9px] top-8 w-[18px] h-[18px] rounded-full border-4 shadow-sm transition duration-300 z-10 ${isHighlight
                      ? "bg-[var(--color-primary-coral)] border-[#ffdac6] scale-110 shadow-[0_0_10px_var(--color-primary-coral)]"
                      : "bg-white border-[var(--color-primary-lavender)] group-hover:bg-[var(--color-primary-lavender)] group-hover:scale-110"
                      }`} />

                    {/* Content Card */}
                    <div className={`
                      relative rounded-2xl p-5 sm:p-6 transition duration-300 overflow-hidden
                      ${isHighlight
                        ? "bg-gradient-to-br from-[#fff5f0] to-white border border-[var(--color-primary-peach)] shadow-[var(--shadow-medium)]"
                        : "bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-[var(--color-primary-lavender)]/40"
                      }
                    `}>
                      {/* Highlight Badge */}
                      {isHighlight && (
                        <div className="absolute top-0 right-0 bg-gradient-to-bl from-[var(--color-primary-coral)] to-[var(--color-primary-peach)] text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg shadow-sm flex items-center gap-1 z-10">
                          <Star className="w-3 h-3 fill-current" />
                          <span>Highlight</span>
                        </div>
                      )}

                          <div className="flex flex-col gap-1 mb-4">
                            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${item.isHighlight ? 'text-amber-600' : 'text-slate-400'}`}>
                              {item.year} • {item.heading}
                            </span>
                            <h4 className={`text-xl sm:text-2xl font-bold font-custom-playfair leading-tight transition-colors ${item.isHighlight ? 'text-amber-800' : 'text-slate-900'}`}>
                              {item.title}
                            </h4>
                          </div>

                          <div className={`rounded-[40px] p-8 sm:p-10 backdrop-blur-xl transition-all duration-700 border border-white/40 shadow-2xl group-hover:shadow-[0_30px_60px_rgba(66,85,134,0.15)] relative overflow-hidden
                            ${item.isHighlight ? 'bg-amber-50/80 border-l-[12px] border-l-amber-400' : 'bg-white/80'}`}>

                            {item.isHighlight && (
                              <div className={`absolute top-0 ${isRight ? 'right-0' : 'left-0'} text-amber-200 opacity-10 transform translate-x-1/4 -translate-y-1/4 rotate-12`}>
                                <Star fill="currentColor" className="w-32 h-32" />
                              </div>
                            )}

                            <p className="text-sm sm:text-base leading-relaxed mb-5 font-medium relative z-10">
                              {item.description}
                            </p>

                            {/* Timeline Images - Automatic Slideshow for multiple images */}
                            {(() => {
                              const timelineMedia = getMediaFromTimeline(item);
                              return timelineMedia.length > 0 && (
                                <TimelineImageSlideshow
                                  items={timelineMedia}
                                  isRight={isRight}
                                  onMediaClick={(index) => {
                                    setPopupState({
                                      isOpen: true,
                                      mediaType: timelineMedia[index].type,
                                      mediaItems: timelineMedia,
                                      initialIndex: index
                                    });
                                  }}
                                />
                              );
                            })()}
                          </div>
                        </div>
                      </div>

                      {/* Empty Spacer for alternating layout */}
                      <div className="hidden md:block md:w-[45%]"></div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Gallery/Posts Section - More refined grid */}
            {galleryData?.some((item: any) => item?.fileType === "text" || item?.textContent) && (
              <div className="mt-24 md:mt-32">
                <div className="text-center mb-16">
                  <h3 className="text-4xl sm:text-5xl font-custom-playfair font-black text-[#425586] mb-6">Shared Memories</h3>
                  <div className="w-24 h-1.5 bg-blue-100 mx-auto rounded-full"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {galleryData
                    ?.filter((item: any) => item?.fileType === "text" || item?.textContent)
                    .map((post, index) => (
                      <div key={index} className="w-full animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                        <PostCard post={post} profileData={profileData} />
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
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {images.map((item: any, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="break-inside-avoid rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer group"
                onClick={() => openPopup("image", idx)}
              >
                <div className="relative overflow-hidden">
                  <LazyImg
                    src={getAccessibleImageUrl(item.downloadUrl) || "/placeholder.svg"}
                    alt="Gallery"
                    className="w-full h-auto object-cover transform group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ImageIcon className="text-white w-8 h-8" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )
      case "tab7": // Tributes
        return (
          <div className="max-w-3xl mx-auto space-y-10">
            {/* Input Form */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-white rounded-3xl p-8 shadow-[var(--shadow-card)] border border-[var(--color-bg-mist)]"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-[var(--color-primary-lavender)]/20 p-3 rounded-full text-[var(--color-primary-lavender)]">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-custom-playfair font-bold text-gray-800">Leave a Tribute</h3>
              </div>

              <form onSubmit={handleSubmitTribute} className="space-y-4">
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Your Name"
                    className="w-full px-5 py-4 rounded-xl bg-[var(--color-bg-mist)] border-transparent focus:bg-white focus:border-[var(--color-primary-lavender)] focus:ring-2 focus:ring-[var(--color-primary-lavender)]/20 focus:outline-none transition placeholder:text-gray-400"
                    value={newTribute.name}
                    onChange={(e) => setNewTribute({ ...newTribute, name: e.target.value })}
                  />
                  <textarea
                    placeholder="Share a heartwarming memory..."
                    rows={4}
                    className="w-full px-5 py-4 rounded-xl bg-[var(--color-bg-mist)] border-transparent focus:bg-white focus:border-[var(--color-primary-lavender)] focus:ring-2 focus:ring-[var(--color-primary-lavender)]/20 focus:outline-none transition resize-none placeholder:text-gray-400"
                    value={newTribute.message}
                    onChange={(e) => setNewTribute({ ...newTribute, message: e.target.value })}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingTribute}
                    className="bg-[var(--color-primary-coral)] text-white px-8 py-3 rounded-xl hover:bg-[#ff8a70] transition flex items-center gap-2 font-medium disabled:opacity-70 shadow-md hover:shadow-lg transform active:scale-95"
                  >
                    {isSubmittingTribute ? "Posting..." : "Post Tribute"}
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </motion.div>

            {/* Tributes List */}
            <div className="space-y-6">
              <h3 className="text-xl font-custom-playfair font-bold text-gray-700 pl-2 border-l-4 border-[var(--color-primary-coral)]">
                Recent Tributes
              </h3>
              {tributes.length === 0 ? (
                <div className="text-center py-10 opacity-60">
                  <p>Be the first to leave a tribute.</p>
                </div>
              ) : (
                <div className="grid gap-5">
                  {tributes.map((tribute, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:border-[var(--color-primary-lavender)]/30 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-primary-lavender)] to-[var(--color-primary-sky)] flex items-center justify-center text-white font-bold shadow-sm">
                            {tribute.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900">{tribute.name}</h4>
                            <p className="text-xs text-gray-500">{tribute.createdAt ? new Date(tribute.createdAt).toLocaleDateString() : "Just now"}</p>
                          </div>
                        </div>
                        <Quote className="w-5 h-5 text-[var(--color-primary-peach)] opacity-50" />
                      </div>
                      <p className="text-gray-700 leading-relaxed italic font-custom-sans pl-1 border-l-2 border-gray-100">
                        "{tribute.message}"
                      </p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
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
      case "tab7":
        return (
          <div className="mx-auto w-full py-10">
            <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-6">
              <div className="text-center sm:text-left">
                <h3 className="text-3xl sm:text-4xl font-custom-playfair font-bold text-slate-900 mb-2">Tributes & Condolences</h3>
                <p className="text-slate-500">Share your cherished memories and messages of love.</p>
              </div>
              <button
                onClick={() => setShowAddMessage(true)}
                className="px-8 py-3.5 bg-[#425586] text-white rounded-full font-bold shadow-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center gap-2.5 active:scale-95"
              >
                <MessageCircle className="w-5 h-5" />
                Leave a Tribute
              </button>
            </div>

            {loadingMessages ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586]"></div>
              </div>
            ) : memorialMessages.length === 0 ? (
              <div className="text-center py-24 bg-slate-50/50 backdrop-blur-sm rounded-[32px] border border-dashed border-slate-200">
                <MessageCircle className="w-16 h-16 text-slate-300 mx-auto mb-6" />
                <h4 className="text-2xl font-bold text-slate-800 mb-3">No Tributes Yet</h4>
                <p className="text-slate-500 max-w-md mx-auto">Be the first to share a beautiful memory or message of support for the family.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {memorialMessages.map((msg, index) => {
                  const tributeId = msg._id || `tribute-${index}`;
                  const isTributeLiked = JSON.parse(localStorage.getItem('likedTributes') || '{}')[tributeId];

                  return (
                    <motion.div
                      key={tributeId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-soft hover:shadow-medium transition-all border border-slate-100 relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Heart className="w-24 h-24 text-[#425586]" fill="currentColor" />
                      </div>
                      <div className="flex items-start justify-between mb-4 relative z-10">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center text-[#425586] font-bold text-xl shadow-inner">
                            {msg.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 text-lg">{msg.name}</h4>
                            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
                              {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'Shared recently'}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const likedTributes = JSON.parse(localStorage.getItem('likedTributes') || '{}');
                            if (likedTributes[tributeId]) {
                              delete likedTributes[tributeId];
                            } else {
                              likedTributes[tributeId] = true;
                            }
                            localStorage.setItem('likedTributes', JSON.stringify(likedTributes));
                            // Force re-render by updating messages state or just a local toggle
                            setMemorialMessages([...memorialMessages]);
                          }}
                          className={`p-2 rounded-full transition-all ${isTributeLiked ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-300 hover:text-red-400'}`}
                        >
                          <Heart className={`w-5 h-5 ${isTributeLiked ? 'fill-red-500' : ''}`} />
                        </button>
                      </div>
                      <p className="text-slate-600 leading-relaxed italic relative z-10">
                        "{msg.message}"
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        )
      default:
        return null

    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Header profileData={profileData} loading={loading.profile} />

      {/* Hero Section */}
      <div className="relative overflow-hidden pt-12 pb-20">
        {/* Animated Background Elements - Consistent with Website Theme */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-50/50 rounded-full blur-[120px] animate-float-slow"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#425586]/5 rounded-full blur-[120px] animate-float-slow" style={{ animationDelay: '-5s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-[#4A90E2]/3 rounded-full blur-[150px]"></div>
        </div>

        <div className="relative max-w-[1400px] px-4 sm:px-6 lg:px-8 mx-auto">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-12 sm:gap-16">

            {/* Left Column: Info */}
            <div className="flex-1 text-center lg:text-left z-10 pt-10">
              <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white border border-slate-200 text-[#425586] text-[11px] font-black uppercase tracking-[0.2em] mb-8 animate-fadeIn shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#425586] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#425586]"></span>
                </span>
                Life Celebration
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start gap-10 mb-8 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                <DateInfo
                  icon={
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#425586]">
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
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#4A90E2]">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                      </svg>
                    }
                    label="Departed"
                    value={new Date(profileData.dateOfDeath).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  />
                )}
              </div>

              <h1 className="text-6xl sm:text-7xl md:text-8xl font-custom-playfair font-black text-[#425586] mb-6 leading-[1.1] capitalize tracking-tight">
                {!isMounted || loading.profile ? (
                  <div className="space-y-4">
                    <Skeleton height={100} width="80%" className="rounded-2xl" />
                    <Skeleton height={100} width="60%" className="rounded-2xl" />
                  </div>
                ) : (
                  <>
                    {profileData?.name}
                  </>
                )}
              </h1>

              <div className="relative max-w-xl mx-auto lg:mx-0">
                <div className="absolute -left-6 -top-6 text-[#425586]/10">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H16.017C14.9124 8 14.017 7.10457 14.017 6V3L22.017 3V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM2.01695 21L2.01695 18C2.01695 16.8954 2.91238 16 4.01695 16H7.01695C7.56923 16 8.01695 15.5523 8.01695 15V9C8.01695 8.44772 7.56923 8 7.01695 8H4.01695C2.91238 8 2.01695 7.10457 2.01695 6V3L10.017 3V15C10.017 18.3137 7.33066 21 4.01695 21H2.01695Z" /></svg>
                </div>
                <p className="text-xl sm:text-2xl text-slate-500 italic leading-relaxed pl-8 font-serif">
                  {profileData?.quote || "Every life has a story worth telling."}
                </p>
              </div>

            </div>

            {/* Middle Column: Profile Image */}
            <div className="relative w-full max-w-[450px] aspect-square order-first lg:order-none mx-auto lg:mx-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#425586]/20 to-[#4A90E2]/20 rounded-full blur-3xl opacity-60 animate-pulse"></div>
              <div className="relative w-full h-full rounded-full border-[12px] border-white shadow-[0_20px_60px_rgba(66,85,134,0.15)] overflow-hidden animate-gentle-float ring-1 ring-slate-100">
                <LazyImg
                  src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
                  alt={profileData?.name}
                  className="object-cover w-full h-full"
                />
              </div>
              {/* Decorative Scroll Down Indicator */}
              <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
                <span className="text-[10px] font-black text-[#425586] uppercase tracking-[0.3em] opacity-40">Memorial</span>
                <div className="w-12 h-12 rounded-full bg-white shadow-xl flex items-center justify-center animate-bounce border border-slate-50">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#425586" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 13l5 5 5-5M7 6l5 5 5-5" /></svg>
                </div>
              </div>
            </div>

            {/* Right Column: Bio Summary */}
            <div className="lg:w-1/4 z-10 pt-10">
              <div className="bg-white/80 backdrop-blur-xl rounded-[32px] p-8 border border-white shadow-2xl animate-fadeInSlide">
                <h3 className="text-[11px] font-black text-[#425586] uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                  <span className="w-8 h-[2px] bg-blue-100"></span>
                  Eternal Legacy
                </h3>
                <p className="text-slate-600 text-lg leading-relaxed line-clamp-6 font-medium">
                  {profileData?.profile?.bio || "Remembering the beautiful life and enduring legacy."}
                </p>
                <div className="mt-6 flex items-center gap-3 text-[#4A90E2] font-black text-xs cursor-pointer hover:gap-5 transition-all uppercase tracking-widest group">
                  {/* <span>View Full Story</span> */}
                  {/* <svg className="group-hover:translate-x-1 transition-transform" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg> */}
                </div>
              </div>

              {/* Like Action Card */}
              <div className="mt-8 bg-white/80 backdrop-blur-xl rounded-[28px] p-5 border border-white shadow-2xl flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl transition-all duration-500 ${isLiked ? 'bg-red-50' : 'bg-blue-50/50 group-hover:bg-[#425586]/10'}`}>
                    <Heart className={`w-7 h-7 transition-all duration-500 ${isLiked ? 'text-red-500 fill-red-500 scale-110' : 'text-[#425586]/40 group-hover:text-[#425586]'}`} />
                  </div>
                  <div>
                    <p className="text-xl font-black text-[#425586]">{likeCount}</p>
                    <p className="text-[10px] text-[#425586]/60 uppercase font-black tracking-widest leading-none">Appreciations</p>
                  </div>
                </div>
                <button
                  onClick={handleLike}
                  className={`px-10 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-500 shadow-xl hover:shadow-[0_20px_40px_rgba(66,85,134,0.3)] ${isLiked
                    ? 'bg-red-50 text-red-500 border border-red-100'
                    : 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white hover:scale-105 active:scale-95 hover:brightness-110'
                    }`}
                >
                  {isLiked ? 'Hearted' : 'Like'}
                </button>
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
          <div className="w-[2px] h-8 bg-slate-200 hidden sm:block"></div>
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

      {/* Add Tribute Modal */}
      <AnimatePresence>
        {showAddMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddMessage(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100"
            >
              <div className="bg-slate-900 p-10 text-white relative border-b border-slate-800">
                <button
                  onClick={() => setShowAddMessage(false)}
                  className="absolute top-8 right-8 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all backdrop-blur-md"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
                <div className="w-20 h-20 bg-blue-500/20 rounded-[24px] flex items-center justify-center mb-6 backdrop-blur-md border border-white/10">
                  <MessageCircle className="w-10 h-10 text-blue-400" />
                </div>
                <h3 className="text-4xl font-custom-playfair font-black tracking-tight">Leave a Tribute</h3>
                <p className="text-blue-100/60 mt-3 text-lg">Your words of comfort mean the world to the family.</p>
              </div>

              <div className="p-10 space-y-8 bg-white">
                <div className="space-y-3">
                  <label className="text-[11px] font-black text-[#425586] uppercase tracking-[0.2em] ml-1">Your Name</label>
                  <input
                    type="text"
                    value={newMessage.name}
                    onChange={(e) => setNewMessage({ ...newMessage, name: e.target.value })}
                    className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[20px] focus:border-[#425586] focus:bg-white transition-all outline-none text-slate-900 font-bold placeholder:text-slate-300"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black text-[#425586] uppercase tracking-[0.2em] ml-1">Your Message</label>
                  <textarea
                    value={newMessage.message}
                    onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                    className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[20px] focus:border-[#425586] focus:bg-white transition-all outline-none h-48 resize-none text-slate-900 font-medium placeholder:text-slate-300"
                    placeholder="Share your cherished memory..."
                  />
                </div>

      {/* --- CONTENT SECTION --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Navigation Tabs (Sidebar on Desktop, Scrollable top bar on Mobile) */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="sticky top-24 z-30">
              <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-sm border border-white/50 p-2 flex lg:flex-col overflow-x-auto lg:overflow-visible gap-1 lg:gap-2 no-scrollbar">
                {TABS_CONFIG.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex items-center gap-3 px-4 py-3 rounded-xl transition duration-300 w-full whitespace-nowrap ${isActive
                        ? "bg-[var(--color-primary-coral)] text-white shadow-md"
                        : "text-gray-600 hover:bg-[var(--color-bg-mist)]"
                        }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? "text-white" : "text-gray-400"}`} />
                      <span className={`font-medium ${isActive ? "" : ""}`}>{tab.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeTabIndicator"
                          className="absolute left-0 w-1 h-6 bg-white/30 rounded-r-full hidden lg:block"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 min-h-[500px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-white/50 backdrop-blur-sm rounded-3xl p-1 sm:p-0"
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  )
}
