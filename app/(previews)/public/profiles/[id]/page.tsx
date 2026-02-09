"use client"
import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import Header from "@/app/components/frontend/header"
import Footer from "@/app/components/frontend/footer"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import {
  ExternalLink, MoveLeft, MoveRight, X, QrCode, Heart, MessageCircle,
  Share2, Send, Quote, Play, Pause, Calendar, Video, Image as ImageIcon,
  Mic, BookOpen, Music, Star
} from "lucide-react"
import SlideShowPreview from "@/app/(previews)/(private)/my-preview/SlideShowPreview"
import { useParams, useRouter } from "next/navigation"
import dynamic from 'next/dynamic'
import { urlService } from '@/app/utils/urlService'
import { toast } from "sonner"
import LazyImg from "@/app/components/shared/LazyImg"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import { memorialMessageService, type MemorialMessage as MemorialMessageType } from "@/app/services/memorialMessageService"
import TimelineMediaCarousel from "@/app/components/shared/TimelineMediaCarousel"

// Dynamically import QRCode
const QRCode = dynamic(() => import('react-qr-code'), {
  ssr: false,
  loading: () => (
    <div className="w-[150px] h-[150px] bg-gray-100 rounded flex items-center justify-center">
      <div className="text-gray-400 text-sm">Loading QR...</div>
    </div>
  )
})

const TABS_CONFIG = [
  { id: "tab1", label: "Timeline", icon: Calendar },
  { id: "tab2", label: "Videos", icon: Video },
  { id: "tab3", label: "Images", icon: ImageIcon },
  { id: "tab7", label: "Tributes", icon: MessageCircle },
  { id: "tab4", label: "Audio", icon: Mic },
  { id: "tab5", label: "SlideShow", icon: Play },
  { id: "tab6", label: "Obituary", icon: BookOpen },
]

// --- Components ---

const DateInfo = ({
  icon,
  label,
  value,
  color = "var(--color-primary-coral)",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <div className="flex items-center gap-3 text-sm sm:text-base font-medium mt-3 text-gray-700">
    <div className="p-2 rounded-full bg-white shadow-sm text-[var(--color-primary-coral)]">
      {icon}
    </div>
    <span>
      <span className="text-gray-500 font-normal">{label} • </span>
      {value}
    </span>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    whileHover={{ y: -5 }}
    className="bg-white border border-[var(--color-bg-mist)] rounded-2xl shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-medium)] p-5 transition-all duration-300"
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

    {post.title && <h3 className="font-bold font-custom-playfair text-lg text-[var(--color-text-primary)] mb-2">{post.title}</h3>}
    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line mb-4 font-custom-sans">{post.textContent || post.description}</p>

    {(post.downloadUrl || post.image) && (
      <div className="rounded-xl overflow-hidden shadow-sm">
        <LazyImg
          src={getAccessibleImageUrl(post.downloadUrl || post.image)}
          alt="post"
          className="w-full h-auto object-cover transform hover:scale-105 transition-transform duration-500"
        />
      </div>
    )}
  </motion.div>
)

const VideoPlayer = ({ src, isMain = false, onPlay }: { src: string; isMain?: boolean; onPlay?: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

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

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative rounded-xl overflow-hidden shadow-md bg-black group ${isMain ? "w-full aspect-video" : "aspect-square"}`}
    >
      <div onClick={handleTogglePlay} className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer bg-black/20 group-hover:bg-black/10 transition-colors">
        <motion.div
          initial={false}
          animate={{ scale: isPlaying ? 0.8 : 1, opacity: isPlaying ? 0 : 1 }}
          className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/50 shadow-lg group-hover:scale-110 transition-transform"
        >
          {isPlaying ? (
            <span className="text-white font-bold text-xl">||</span>
          ) : (
            <Play className="w-6 h-6 text-white fill-white ml-1" />
          )}
        </motion.div>
      </div>
      <video
        ref={videoRef}
        src={src}
        loop
        playsInline
        className="w-full h-full object-cover"
      />
    </motion.div>
  )
}

const AudioCard = ({ audio }: { audio: any }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
    >
      <div className="p-4 bg-[var(--color-primary-lavender)]/10 border-b border-[var(--color-primary-lavender)]/20 flex items-center gap-3">
        <div className="p-2 bg-[var(--color-primary-lavender)] text-white rounded-lg">
          <Music className="w-5 h-5" />
        </div>
        <span className="font-medium text-[var(--color-text-primary)] truncate">Audio Memory</span>
      </div>
      <div className="p-4">
        <AudioPlayer item={audio} className="bg-transparent text-gray-800" isDetail={false} />
      </div>
    </motion.div>
  )
}

const ObituaryCard = ({ obituary }: { obituary: any }) => {
  const handleObituaryClick = () => {
    if (obituary.publicSlug) {
      const obituaryUrl = urlService.getObituaryUrl(obituary.publicSlug, obituary.type);
      window.open(obituaryUrl, '_blank');
    }
  };

  return (
    <motion.div
      whileHover={{ y: -5, boxShadow: "var(--shadow-large)" }}
      className="bg-white rounded-xl shadow-[var(--shadow-card)] cursor-pointer border border-[var(--color-accent-rose)]/20 overflow-hidden group"
      onClick={handleObituaryClick}
    >
      <div className="p-6 relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--color-primary-peach)]/10 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-110" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-[var(--gradient-sunset)] text-white rounded-xl shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-lg group-hover:text-[var(--color-primary-coral)] transition-colors">
                {obituary.type.charAt(0).toUpperCase() + obituary.type.slice(1)} Obituary
              </h3>
              <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Click to view</p>
            </div>
          </div>

          {(obituary.content?.section1?.heading || obituary.content?.section1?.title || obituary.content?.page1?.section2?.heading || obituary.content?.page1?.section3?.name || obituary.content?.description || obituary.content?.bio) && (
            <p className="text-gray-600 text-sm line-clamp-2 mb-4 font-custom-sans">
              {obituary.content?.section1?.heading || obituary.content?.section1?.title || obituary.content?.page1?.section2?.heading || obituary.content?.page1?.section3?.name || obituary.content?.description || obituary.content?.bio}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto">
            <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
              {obituary.createdAt ? new Date(obituary.createdAt).toLocaleDateString() : 'Recently created'}
            </span>
            <ExternalLink className="w-4 h-4 text-[var(--color-primary-coral)] opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
          </div>
        </div>
      </div>
    </motion.div>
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
  mediaType: "video" | "image" | null
  mediaItems: any[]
  initialIndex: number
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)

  useEffect(() => {
    setCurrentIndex(initialIndex)
  }, [initialIndex])

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex((prev) => (prev + 1) % mediaItems.length)
  }

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length)
  }

  if (!isOpen) return null

  const currentItem = mediaItems[currentIndex];
  const isVideo = typeof currentItem === 'object' && currentItem.type
    ? currentItem.type === 'video'
    : mediaType === 'video';
  const src = typeof currentItem === 'object' ? currentItem.url : currentItem;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 flex items-center justify-center bg-black/90 z-[100] p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative w-full max-w-6xl h-[85vh] flex flex-col items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute -top-12 right-0 text-white hover:text-[var(--color-primary-coral)] transition-colors"
          >
            <X className="w-8 h-8" />
          </button>

          <div className="w-full h-full relative flex items-center justify-center rounded-2xl overflow-hidden bg-black shadow-2xl">
            {isVideo ? (
              <video
                src={src}
                autoPlay
                loop
                playsInline
                controls
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <LazyImg
                src={src}
                alt={`Media ${currentIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            )}

            {mediaItems.length > 1 && (
              <>
                <button
                  onClick={handlePrev}
                  className="absolute left-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-3 rounded-full transition-all"
                >
                  <MoveLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-4 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white p-3 rounded-full transition-all"
                >
                  <MoveRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          <div className="mt-4 text-white/70 font-custom-sans">
            {currentIndex + 1} of {mediaItems.length}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// --- Main Page Component ---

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
  const [showQRCode, setShowQRCode] = useState(false); // Added missing state
  const [tributes, setTributes] = useState<MemorialMessageType[]>([]);
  const [newTribute, setNewTribute] = useState({ name: "", message: "" });
  const [respectCount, setRespectCount] = useState(0);
  const [hasRespected, setHasRespected] = useState(false);
  const [isSubmittingTribute, setIsSubmittingTribute] = useState(false);
  const [activeTab, setActiveTab] = useState("tab1")

  const [loading, setLoading] = useState({
    profile: true,
    timeline: true,
    gallery: true,
    obituaries: true,
  })

  // Popup state
  const [popupState, setPopupState] = useState<{
    isOpen: boolean
    mediaType: "video" | "image" | null
    mediaItems: any[]
    initialIndex: number
  }>({
    isOpen: false,
    mediaType: null,
    mediaItems: [],
    initialIndex: 0,
  })

  // Load respected state
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const respectedProfiles = JSON.parse(localStorage.getItem('respected_profiles') || '{}');
      if (respectedProfiles[params.id as string]) {
        setHasRespected(true);
      }
    }
  }, [params.id]);

  const handleToggleRespect = async () => {
    const respectedProfiles = JSON.parse(localStorage.getItem('respected_profiles') || '{}');
    const action = hasRespected ? 'remove' : 'add';

    // Optimistic update
    if (hasRespected) {
      delete respectedProfiles[params.id as string];
      setRespectCount(prev => Math.max(0, prev - 1));
      setHasRespected(false);
      toast.info("Respect removed");
    } else {
      respectedProfiles[params.id as string] = true;
      setRespectCount(prev => prev + 1);
      setHasRespected(true);
      toast.success("You paid your respect");
    }
    localStorage.setItem('respected_profiles', JSON.stringify(respectedProfiles));

    // API Call
    try {
      const response = await appServiceInstance.updateRespectCount(params.id as string, action);
      if (response?.status !== 200) {
        // Revert on failure
        console.error("Failed to update respect count on server");
        // We could revert the UI here, but for now we'll just log it. 
        // A more robust solution would revert the state.
      }
    } catch (error) {
      console.error("Error calling respect API", error);
    }
  };

  const fetchAllData = async () => {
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

        // Initialize respect count from backend
        if (profile?.respectCount !== undefined) {
          setRespectCount(profile.respectCount);
        }

        if (slideshow) {
          setSlideshowData({
            title: slideshow.title || '',
            description: slideshow.description || '',
            mediaIds: slideshow.mediaIds || [],
            slideshowMetaData: slideshow.slideshowMetaData || {},
          });
        }

        // Fetch Obituaries
        try {
          const obituariesResponse = await appServiceInstance.getObituariesByProfileSlug(params.id as string);
          console.log('Obituaries Response:', obituariesResponse);
          if (obituariesResponse?.status === 200) {
            const fetchedObituaries = obituariesResponse.data?.data?.obituaries || [];
            console.log('Fetched Obituaries:', fetchedObituaries);
            setObituariesData(fetchedObituaries);
          }
        } catch (error) {
          console.log("No obituaries found", error);
        }

        // Fetch Tributes
        if (profile?._id) {
          const tributesData = await memorialMessageService.getMessages(profile._id);
          // @ts-ignore 
          setTributes(tributesData?.messages || []);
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
    setIsMounted(true)
  }, [])

  const handleSubmitTribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTribute.name || !newTribute.message) {
      toast.error("Please fill in both name and message");
      return;
    }

    if (!profileData?._id) return;

    setIsSubmittingTribute(true);
    try {
      const result = await memorialMessageService.createMessage({
        profileId: profileData._id,
        name: newTribute.name,
        message: newTribute.message
      });

      if (result) {
        setTributes([result, ...tributes]);
        setNewTribute({ name: "", message: "" });
        toast.success("Tribute added successfully");
      } else {
        toast.error("Failed to add tribute");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsSubmittingTribute(false);
    }
  };

  const openPopup = (mediaType: "video" | "image", index: number) => {
    const mediaItems = mediaType === "video"
      ? galleryData.filter((item: any) => item?.fileType === "video").map((item: any) => getAccessibleImageUrl(item.downloadUrl))
      : galleryData.filter((item: any) => item?.fileType === "image").map((item: any) => getAccessibleImageUrl(item.downloadUrl) || "/placeholder.svg")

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

  // Define tab content renderers
  const renderContent = () => {
    switch (activeTab) {
      case "tab1": // Timeline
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
                  alt: m.originalName,
                  fileType: m.fileType,
                  mimeType: m.mimeType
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
                    <div className={`absolute -left-[9px] top-8 w-[18px] h-[18px] rounded-full border-4 shadow-sm transition-all duration-300 z-10 ${isHighlight
                      ? "bg-[var(--color-primary-coral)] border-[#ffdac6] scale-110 shadow-[0_0_10px_var(--color-primary-coral)]"
                      : "bg-white border-[var(--color-primary-lavender)] group-hover:bg-[var(--color-primary-lavender)] group-hover:scale-110"
                      }`} />

                    {/* Content Card */}
                    <div className={`
                      relative rounded-2xl p-5 sm:p-6 transition-all duration-300 overflow-hidden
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

                      {/* Header Section */}
                      <div className="flex flex-col gap-2 mb-3">
                        <span className={`
                          self-start px-3 py-0.5 text-xs font-bold rounded-full shadow-sm tracking-wide
                          ${isHighlight
                            ? "bg-[var(--color-primary-coral)] text-white"
                            : "bg-[var(--color-bg-mist)] text-[var(--color-primary-sage)]"
                          }
                        `}>
                          {item.year}
                        </span>

                        <div className="space-y-0.5">
                          {item.heading && (
                            <h3 className="text-lg sm:text-xl font-bold text-gray-900 font-custom-playfair leading-tight">
                              {item.heading}
                            </h3>
                          )}
                          {item.title && (
                            <h4 className="font-medium text-[var(--color-secondary-text)] text-base">
                              {item.title}
                            </h4>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <div className="text-gray-600 leading-relaxed font-custom-sans whitespace-pre-wrap text-sm sm:text-base">
                        {item.description}
                      </div>

                      {timelineImages.length > 0 && (
                        <TimelineMediaCarousel
                          images={timelineImages}
                          onImageClick={(imgIdx) => {
                            const mediaItems = timelineImages.map((i: any) => ({
                              url: getAccessibleImageUrl(i.url),
                              type: (i.fileType === 'video' || i.mimeType?.startsWith('video/')) ? 'video' : 'image'
                            }));
                            setPopupState({
                              isOpen: true,
                              mediaType: null, // Let the item define the type
                              mediaItems: mediaItems,
                              initialIndex: imgIdx,
                            });
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                )
              })}

              {timelineData.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                  <div className="w-16 h-16 bg-[var(--color-bg-mist)] rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-700 mb-1">No Timeline Events</h3>
                  <p className="text-gray-500">The journey hasn't been documented yet.</p>
                </div>
              )}
            </div>

            {/* Extra Text Posts from Gallery designated as 'text' */}
            {galleryData.some((item: any) => item?.fileType === "text") && (
              <div className="mt-20">
                <div className="flex items-center gap-4 mb-8">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                  <span className="text-gray-400 font-medium uppercase tracking-widest text-sm">More Memories</span>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {galleryData
                    .filter((item: any) => item?.fileType === "text")
                    .map((post, index) => (
                      <PostCard key={index} post={post} profileData={profileData} />
                    ))}
                </div>
              </div>
            )}
          </div>
        )
      case "tab2": // Videos
        const videos = galleryData.filter((item: any) => item?.fileType === "video");
        return (
          <div className="space-y-6">
            {videos.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
                <div onClick={() => openPopup("video", 0)} className="cursor-pointer">
                  <VideoPlayer
                    src={getAccessibleImageUrl(videos[0].downloadUrl)}
                    isMain={true}
                  />
                </div>
              </motion.div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.slice(1).map((item: any, idx) => (
                <div key={idx} onClick={() => openPopup("video", idx + 1)} className="cursor-pointer">
                  <VideoPlayer src={getAccessibleImageUrl(item.downloadUrl)} />
                </div>
              ))}
            </div>
            {videos.length === 0 && <div className="text-center text-gray-500 py-12">No videos shared yet.</div>}
          </div>
        )
      case "tab3": // Images
        const images = galleryData.filter((item: any) => item?.fileType === "image");
        if (images.length === 0) return <div className="text-center text-gray-500 py-12">No images shared yet.</div>;

        return (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {images.map((item: any, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="break-inside-avoid rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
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
                    className="w-full px-5 py-4 rounded-xl bg-[var(--color-bg-mist)] border-transparent focus:bg-white focus:border-[var(--color-primary-lavender)] focus:ring-2 focus:ring-[var(--color-primary-lavender)]/20 focus:outline-none transition-all placeholder:text-gray-400"
                    value={newTribute.name}
                    onChange={(e) => setNewTribute({ ...newTribute, name: e.target.value })}
                  />
                  <textarea
                    placeholder="Share a heartwarming memory..."
                    rows={4}
                    className="w-full px-5 py-4 rounded-xl bg-[var(--color-bg-mist)] border-transparent focus:bg-white focus:border-[var(--color-primary-lavender)] focus:ring-2 focus:ring-[var(--color-primary-lavender)]/20 focus:outline-none transition-all resize-none placeholder:text-gray-400"
                    value={newTribute.message}
                    onChange={(e) => setNewTribute({ ...newTribute, message: e.target.value })}
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSubmittingTribute}
                    className="bg-[var(--color-primary-coral)] text-white px-8 py-3 rounded-xl hover:bg-[#ff8a70] transition-all flex items-center gap-2 font-medium disabled:opacity-70 shadow-md hover:shadow-lg transform active:scale-95"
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
      case "tab4": // Audio
        const audios = galleryData?.filter((item: any) => item?.fileType === "audio") || [];
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {audios.map((audio: any) => (
              <AudioCard key={audio._id} audio={audio} />
            ))}
            {audios.length === 0 && <div className="col-span-full text-center text-gray-500 py-12">No audio memories available.</div>}
          </div>
        )
      case "tab5": // Slideshow
        return (
          <div className="bg-black rounded-2xl overflow-hidden shadow-2xl min-h-[400px]">
            {!slideshowData || !slideshowData.mediaIds || slideshowData.mediaIds.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-500 p-20">No slideshow available</div>
            ) : (
              <SlideShowPreview
                slideshowData={slideshowData}
                currentSlides={slideshowData.mediaIds || []}
                backgroundMusic={slideshowData.slideshowMetaData?.backgroundMusic || []}
              />
            )}
          </div>
        )
      case "tab6": // Obituary
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {obituariesData.length === 0 ? (
              <div className="col-span-full text-center text-gray-500 py-12">No obituaries published.</div>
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

  // --- Render ---

  if (loading.profile) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-cream)] flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="animate-spin w-12 h-12 border-4 border-[var(--color-primary-coral)] border-t-transparent rounded-full mx-auto" />
          <p className="text-gray-500 font-medium animate-pulse">Loading Memorial...</p>
        </div>
      </div>
    )
  }

  if (showNotPublishedPopup) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Profile Not Found</h1>
        <p className="text-gray-500">This memorial profile hasn't been published or doesn't exist.</p>
        <button onClick={() => router.push('/')} className="mt-6 px-6 py-2 bg-[var(--color-primary-coral)] text-white rounded-lg">Go Home</button>
      </div>
    )
  }

  const coverImage = profileData?.coverImage?.downloadUrl
    ? getAccessibleImageUrl(profileData.coverImage.downloadUrl)
    : "/images/premium-cover-placeholder.jpg"; // You might want to use a generated gradient or pattern here if no image

  return (
    <div className="min-h-screen bg-[var(--color-bg-soft-white)] font-custom-sans selection:bg-[var(--color-primary-peach)] selection:text-white">
      <Header profileData={profileData} loading={loading.profile} />

      {/* --- HERO SECTION --- */}
      <div className="relative w-full">
        {/* Cover Background */}
        <div className="">
          <div className="" />
          {/* If no cover image, use a nice gradient */}
          {profileData?.coverImage?.downloadUrl ? (
            <LazyImg src={coverImage} alt="Cover" className="w-full h-full object-cover" />
          ) : (
            <div className="" />
          )}
        </div>

        {/* Profile Info Card Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-20 -mt-12 sm:-mt-16 md:-mt-20 mb-12">
          <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-[var(--shadow-large)] p-6 sm:p-8 border border-white/50">
            <div className="flex flex-col md:flex-row gap-8 items-start md:items-end">

              {/* Avatar */}
              <div className="relative mx-auto md:mx-0 shrink-0">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.8 }}
                  className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-gray-200"
                >
                  <LazyImg
                    src={getAccessibleImageUrl(profileData?.profileImage?.downloadUrl)}
                    alt={profileData?.name}
                    className="w-full h-full object-cover"
                  />
                </motion.div>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleToggleRespect}
                  className={`absolute bottom-2 right-2 p-3 rounded-full shadow-lg border-2 border-white transition-colors ${hasRespected ? "bg-red-500 text-white" : "bg-white text-gray-400 hover:text-red-500"
                    }`}
                >
                  <Heart className={`w-6 h-6 ${hasRespected ? "fill-current" : ""}`} />
                </motion.button>
              </div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left space-y-2 w-full">
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl sm:text-4xl md:text-5xl font-bold font-custom-playfair text-gray-900 leading-tight"
                >
                  {profileData?.name}
                </motion.h1>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-gray-600 font-medium">
                  {(profileData?.birthDate || profileData?.passingDate) && (
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--color-primary-coral)]">
                        {profileData.birthDate ? new Date(profileData.birthDate).getFullYear() : 'Unknown'}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-[var(--color-text-primary)]">
                        {profileData.passingDate ? new Date(profileData.passingDate).getFullYear() : 'Present'}
                      </span>
                    </div>
                  )}
                  {profileData?.city && (
                    <>
                      <span className="hidden sm:inline text-gray-300">|</span>
                      <span>{profileData.city}, {profileData.country}</span>
                    </>
                  )}
                </div>

                {/* Actions Toolbar */}
                <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-3">
                  <button
                    onClick={() => {
                      const url = urlService.getProfileUrl(profileData.publicProfileSlug || params.id);
                      navigator.clipboard.writeText(url);
                      toast.success("Link copied to clipboard");
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm font-medium transition-colors"
                  >
                    <Share2 className="w-4 h-4" /> Share
                  </button>
                  <button
                    onClick={() => setShowQRCode(!showQRCode)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-sm font-medium transition-colors"
                  >
                    <QrCode className="w-4 h-4" /> QR Code
                  </button>
                  <div className="flex items-center gap-1 text-sm text-[var(--color-primary-coral)] font-semibold px-2">
                    <Heart className="w-4 h-4 fill-current" /> {respectCount} Respects
                  </div>
                </div>
              </div>

              {/* Quote & About Me Side Section */}
              {(profileData?.quote || profileData?.description || profileData?.profile?.bio) && (
                <div className="w-full md:w-1/3 md:max-w-sm text-center md:text-right space-y-4 py-2 md:pb-1 hidden md:flex flex-col items-center md:items-end justify-center">
                  {profileData?.quote && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="relative inline-block"
                    >
                      <Quote className="hidden md:block w-5 h-5 text-[var(--color-primary-coral)] absolute -left-8 top-0 opacity-40 transform -scale-x-100" />
                      <p className="text-xl font-custom-playfair italic text-gray-800 font-medium leading-relaxed">
                        "{profileData.quote}"
                      </p>
                    </motion.div>
                  )}

                  {(profileData?.description || profileData?.profile?.bio) && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="space-y-1"
                    >
                      <h4 className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-1">About Me</h4>
                      <p className="text-sm text-gray-600 font-custom-sans line-clamp-4 leading-relaxed md:pl-6"
                        title={profileData?.description || profileData?.profile?.bio}>
                        {profileData?.description || profileData?.profile?.bio}
                      </p>
                    </motion.div>
                  )}
                </div>
              )}

              {/* Mobile Quote & About Me (Visible only on small screens) */}
              {(profileData?.quote || profileData?.description || profileData?.profile?.bio) && (
                <div className="w-full text-center space-y-4 pt-6 border-t border-gray-100 mt-6 md:hidden">
                  {profileData?.quote && (
                    <div className="relative inline-block px-8">
                      <Quote className="w-4 h-4 text-[var(--color-primary-coral)] absolute left-0 top-0 opacity-40 transform -scale-x-100" />
                      <p className="text-lg font-custom-playfair italic text-gray-800 font-medium">"{profileData.quote}"</p>
                      <Quote className="w-4 h-4 text-[var(--color-primary-coral)] absolute right-0 bottom-0 opacity-40" />
                    </div>
                  )}
                  {(profileData?.description || profileData?.profile?.bio) && (
                    <div className="px-4">
                      <h4 className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">About Me</h4>
                      <p className="text-sm text-gray-600 font-custom-sans line-clamp-4 leading-relaxed">
                        {profileData?.description || profileData?.profile?.bio}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* QR Code Expansion */}
            <AnimatePresence>
              {showQRCode && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-6 p-4 bg-white border border-gray-100 rounded-xl flex flex-col items-center justify-center shadow-inner">
                    <div className="bg-white p-2 rounded-lg">
                      <QRCode value={window.location.href} size={150} />
                    </div>
                    <p className="mt-2 text-xs text-gray-500">Scan to visit profile</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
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
                      className={`relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 w-full whitespace-nowrap ${isActive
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
        </div>
      </div>

      <Footer />

      {/* Media Popup */}
      <MediaPopup
        isOpen={popupState.isOpen}
        onClose={closePopup}
        mediaType={popupState.mediaType}
        mediaItems={popupState.mediaItems}
        initialIndex={popupState.initialIndex}
      />
    </div>
  )
}