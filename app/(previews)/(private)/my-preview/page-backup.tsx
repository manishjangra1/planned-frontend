"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import Header from "@/app/components/frontend/header"
import Footer from "@/app/components/frontend/footer"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { MoveLeft, MoveRight, X } from "lucide-react"
import SlideShowPreview from "./SlideShowPreview"
import Booklet from "./booklet/page"
import { useAppSelector } from "@/app/store/hooks"
import { getUserPlan } from "@/app/store/reducers/life.selector"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import LazyImg from "@/app/components/shared/LazyImg"

const TABS_CONFIG = [
  { id: "tab1", label: "Timeline", position: "left" },
  { id: "tab2", label: "Videos", position: "left" },
  { id: "tab3", label: "Images", position: "left" },
  { id: "tab4", label: "Audio ", position: "right" },
  { id: "tab5", label: "SlideShow", position: "right" },
  // { id: "tab6", label: "Booklet ", position: "right" },
]

const DateInfo = ({
  icon,
  label,
  value,
  color = "#425586",
}: { icon: React.ReactNode; label: string; value: string; color?: string }) => (
  <div className="grid grid-cols-[35px_auto] sm:grid-cols-[40px_auto] items-center text-[16px] mt-4 font-normal font-custom-sans gap-x-2">
    {icon}
    <span className="font-medium" style={{ color }}>
      {label} • {value}
    </span>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <div className="bg-[#E6E8EE24] border border-[#EFEFEF] rounded-xl shadow p-4 space-y-4 hover:shadow-[lightgrey_1px_13px_27px_-5px,lightgrey_1px_8px_16px_-8px]">
    <div className="flex items-start gap-3">
      <LazyImg src={profileData?.profileImage?.downloadUrl} alt="avatar" className="w-10 h-10 rounded-full object-cover" />
      <div>
        <p className="text-[16px] text-black font-semibold [overflow-wrap:anywhere] line-clamp-2 float-left flex flex-wrap md:gap-1 mb-2 md:mb-0">
          {post.name}{" "}
          <span className="text-[#424d55] font-normal line-clamp-1 float-left [overflow-wrap:anywhere]">
            {" "}
            @{profileData.name}
          </span>
        </p>
        <p className="text-[10px] text-[#9E9D9D]">{post.date}</p>
      </div>
    </div>

    {post.title && <h3 className="font-bold font-custom-sans text-[16px] text-black">{post.title}</h3>}
    <p className="text-[#0F1419] text-[16px] font-custom-sans whitespace-pre-line">{post.textContent}</p>

    {post.image && <LazyImg src={post.image || "/placeholder.svg"} alt="post" className="w-full h-auto rounded-lg" />}

    {/* <div className="flex justify-between items-center text-sm text-[#536471] pt-3 border-t border-[#EFF3F4]">
      <div className="flex items-center space-x-6">
        <div className="flex items-center gap-1">
          <Image src="/img/heart.svg" width={20} height={20} alt="like" />
          <span>110</span>
        </div>
        <div className="flex items-center gap-1">
          <Image src="/img/message.svg" width={20} height={20} alt="comment" />
          <span>32</span>
        </div>
      </div>
      <Image src="/img/share.svg" width={20} height={20} alt="share" className="cursor-pointer" />
    </div> */}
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
      className={`relative rounded-[10px] overflow-hidden transform transition duration-300  hover:shadow-xl ${isMain ? "w-full mb-4" : "border border-gray-300 md:min-h-[230px] min-h-[200px] md:h-[230] h-[200px]"}`}
    >
      <div onDoubleClick={handleTogglePlay} className="w-full h-full group z-10 absolute cursor-pointer">

        {isPlaying ? (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[70px] h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "opacity-0 group-hover:opacity-100" : "opacity-0 group-hover:opacity-100 w-[50px] h-[50px]"}`}
          >
            <span className={`text-white text-[22px] leading-[21px] ${isPlaying && isMain ? "" : "text-[14px] leading-[14px]"}`}>| |</span>
          </div>
        ) : (
          <div
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[70px] h-[70px] rounded-full border border-white flex items-center justify-center bg-black/40 transition ${isPlaying && isMain ? "group-hover:opacity-100" : "group-hover:opacity-100 w-[50px] h-[50px]"}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className={` w-7 h-7 text-white ${isPlaying && isMain ? "" : "w-5 h-5"} `} viewBox="0 0 25 40" fill="none">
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
        className={`w-full object-cover ${isMain ? "max-h-[680px] min-h-[250px]" : "min-h-[230px] h-full"} rounded-[10px]`}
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
    <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50 p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl p-4 w-full max-w-[85%] h-[90%] overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-3xl z-50 font-bold text-red-600 rounded-full bg-gray-200 p-1"
          aria-label="Close"
        >
          <X />
        </button>

        {/* Media Container */}
        <div className="relative w-full   flex items-center justify-center h-full bg-black rounded-lg overflow-hidden">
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
            <img
              src={mediaItems[currentIndex]}
              alt={`Media ${currentIndex + 1}`}
              className="w-full h-full object-contain"
            />
          )}

          {/* Navigation Buttons */}
          <button
            onClick={handlePrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Previous"
          >
            <MoveLeft />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Next"
          >
            <MoveRight />
          </button>
        </div>

        {/* Pagination */}
        <div className="text-center mt-4 text-gray-600 text-sm font-medium">
          {currentIndex + 1} / {mediaItems.length}
        </div>
      </div>
    </div>

  )
}

export default function MemorialPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false)
  const [profileData, setProfileData] = useState<any>({})
  const [timelineData, setTimelineData] = useState([])
  const [galleryData, setGalleryData] = useState([])
  const [slideshowData, setSlideshowData] = useState<any>([]);

  const userPlan = useAppSelector(getUserPlan);
  // const [backgroundMusic, setB]
  const [loading, setLoading] = useState({
    profile: false,
    timeline: false,
    gallery: false,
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
    setLoading({ profile: true, timeline: true, gallery: true })
    try {
      const [profileRes, timelineRes, galleryRes, slideshowRes] = await Promise.all([
        appServiceInstance.getUserInfo(),
        appServiceInstance.getTimeline(),
        appServiceInstance.getAllMedia(),
        appServiceInstance.getContent()
      ])

      if (profileRes?.status === 200) {
        setProfileData(profileRes.data?.data)
      }

      if (timelineRes?.status === 200) {
        setTimelineData(timelineRes.data?.data?.moments || [])
      }

      if (galleryRes?.status === 200) {
        setGalleryData(galleryRes.data?.data?.files || [])
      }

      if (slideshowRes?.status === 200) {
        const slideshow = slideshowRes?.data?.data?.content?.find((e: any) => e.type === 'slideshow');
        console.log("Slideshow object:", slideshow);
        if (slideshow) {
          setSlideshowData({
            title: slideshow.title || '',
            description: slideshow.description || '',
            mediaIds: slideshow.mediaIds || [],
            slideshowMetaData: slideshow.slideshowMetaData || {}, // Fallback to empty object
          });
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

  useEffect(() => {
    if (userPlan?.name === 'Tier Three' || userPlan?.name === 'Tier Four' ) {
      return;
    } else {
      router.push('/profile-settings')
      toast.error('This feature is not available in your current plan. Please upgrade to access it.')
    }
  },[])

  const [activeTab, setActiveTab] = useState("tab1")

  const leftTabs = TABS_CONFIG.filter((tab) => tab.position === "left")
  const rightTabs = TABS_CONFIG.filter((tab) => tab.position === "right")

  const openPopup = (mediaType: "video" | "image", originalIndex: number) => {
    const filteredItems = galleryData.filter((item: any) => item?.fileType === mediaType);
    const mediaItems = filteredItems.map((item: any) => item.downloadUrl || "/placeholder.svg");

    // Find the corresponding index in the filteredItems
    const matchingItem = galleryData[originalIndex];
    const filteredIndex = filteredItems.findIndex(item => item === matchingItem);

    setPopupState({
      isOpen: true,
      mediaType,
      mediaItems,
      initialIndex: filteredIndex,
    });
  };


  const closePopup = () => {
    setPopupState({ isOpen: false, mediaType: null, mediaItems: [], initialIndex: 0 })
  }


  const renderTabContent = () => {
    switch (activeTab) {
      case "tab1":
        return (
          <div className="mx-auto w-full">
            <div className="w-full flex flex-col items-center">
              {timelineData.length > 0 ? (
                <div className="w-full flex xl:flex-col justify-center xl:justify-start max-w-[800px] mx-auto xl:max-w-full xl:overflow-auto xl:pb-4">
                  {/* Year Boxes */}
                  <div className="flex flex-col xl:flex-row xl:justify-start justify-between xl:mb-10 mr-10 xl:mr-0">
                    {timelineData
                      .sort((a: any, b: any) => a.year - b.year)
                      .map((item: any, idx: number) => (
                        <div
                          key={`timeline-year-${idx}`}
                          className="w-full xl:w-1/2 xl:min-w-[300px] flex"
                        >
                          <div className="bg-[#425586] text-white px-6 xl:px-10 py-2 flex items-center text-[15px] rounded-[4px] font-normal font-custom-sans">
                            {item.year}
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Timeline Content */}
                  <div className="relative flex flex-col xl:flex-row xl:justify-start ">
                    {timelineData
                      .sort((a: any, b: any) => a.year - b.year)
                      .map((item: any, idx: number) => (
                        <div
                          key={`timeline-item-${idx}`}
                          className="relative xl:w-1/2 xl:min-w-[300px] flex flex-col items-start w-full pl-6 xl:pl-0 border-l-4 xl:border-l-0 xl:border-t-4 border-[#404040]"
                        >
                          <div className="w-[19px] h-[19px] rounded-full bg-[#E99B26] border-4 border-[#404040] absolute left-[-11px] xl:left-0 xl:top-[-12px] z-10" />

                          <div className="mt-5 xl:mt-8 w-full xl:pr-4">
                            <h4 className="text-[16px] font-bold font-custom-sans text-[#425586] mb-2 xl:mb-5 w-full whitespace-normal [overflow-wrap:anywhere]">
                              {item.heading}
                            </h4>

                            <div className="text-[15px] font-normal font-custom-sans text-black  w-full whitespace-normal [overflow-wrap:anywhere] py-2 rounded">
                              <strong className="text-[18px] font-bold font-custom-sans mb-2 block w-full">
                                {item?.title}
                              </strong>
                              <div className="w-full whitespace-normal [overflow-wrap:anywhere] ">
                                {item.description}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-10 font-custom-sans text-[16px]">
                  No timeline Available.
                </div>
              )}
            </div>


            {/* Gallery Section */}
            <div className="mx-auto mt-16 md:mt-20 ">
              <div>
                <h2 className="text-[24px] font-bold font-custom-sans text-[#425586] mb-3 ">
                  written notes
                </h2>
              </div>
              <div className=" grid grid-cols-1  md:grid-cols-2 xl:grid-cols-3 gap-6">
                {galleryData
                  .filter((item: any) => item?.fileType === "text")
                  .map((post, index) => (
                    <div key={index} className="w-full">
                      <PostCard post={post} profileData={profileData} />
                    </div>
                  ))}
              </div>
            </div>
          </div>

        )
      case "tab2":
        return (
          <div className="w-full">
            <div onClick={() => openPopup("video", 0)}>
              <VideoPlayer
                src={galleryData.filter((item: any) => item?.fileType === "video")[0]?.downloadUrl}
                isMain
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {galleryData
                .filter((item: any) => item?.fileType === "video")
                .slice(1)
                .map((src: any, index) => (
                  <div key={index} onClick={() => openPopup("video", index + 1)}>
                    <VideoPlayer src={src.downloadUrl} />
                  </div>
                ))}
            </div>
          </div>
        )
      case "tab3":
        return (
          <>
            <div className="grid xl:grid-cols-[59.6%_auto] md:grid-cols-2 grid-cols-1 md:gap-4 gap-2 md:mb-5 mb-2 mx-auto">
              <div className="w-full" onClick={() => openPopup("image", 0)}>
                <img
                  src={
                    galleryData.filter((item: any): any => item?.fileType === "image")[0]?.downloadUrl ||
                    "/placeholder.svg"
                  }
                  alt="Gallery Image 1"
                  className="w-full md:h-190 h-full object-cover rounded-[10px] shadow-lg transform transition duration-300 hover:scale-103 hover:shadow-xl"
                />
              </div>
              <div className="grid w-full md:grid-cols-2 grid-cols-2 md:gap-4 gap-2 mx-auto">
                {galleryData
                  .filter((item: any) => item?.fileType === "image")
                  .slice(1, 7)
                  .map((item: any, idx: number) => (
                    <div key={`gallery-top-${idx + 1}`} onClick={() => openPopup("image", idx + 1)}>
                      <img
                        src={item?.downloadUrl}
                        alt={`Gallery Image ${idx + 2}`}
                        className="w-full h-40 md:h-60 object-cover rounded-[10px] shadow-lg transform transition duration-300 hover:scale-103 hover:shadow-xl"
                      />
                    </div>
                  ))}
              </div>
            </div>
            <div className="grid xl:grid-cols-5 md:grid-cols-4 grid-cols-2 md:gap-4 gap-2 mx-auto">
              {galleryData
                .filter((item: any) => item?.fileType === "image")
                .slice(7)
                .map((src: any, idx: number) => (
                  <div key={`gallery-bottom-${idx + 7}`} onClick={() => openPopup("image", idx + 7)}>
                    <img
                      src={src.downloadUrl || "/placeholder.svg"}
                      alt={`Gallery Image ${idx + 8}`}
                      className={`w-full object-cover rounded-[10px] shadow-lg transform transition duration-300 hover:scale-103 hover:shadow-xl ${idx < 5 ? "h-60" : "xl:h-110 h-60"
                        }`}
                    />
                  </div>
                ))}
            </div>
          </>
        )
      case "tab4":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 audioData">
            {galleryData
              ?.filter((item: any) => item?.fileType === "audio")
              .map((audio) => (
                <AudioCard key={audio._id} audio={audio}   />
              ))}
          </div>
        )

      case "tab5":
        return (
          <div className="grid grid-cols-1 gap-4">
            {slideshowData.length === 0 ? (
              <p>No slideshow data available.</p>
            ) : (
              <SlideShowPreview
                slideshowData={slideshowData}
                currentSlides={slideshowData?.mediaIds || []}
                backgroundMusic={slideshowData?.slideshowMetaData?.backgroundMusic || null}
              />
            )}
          </div>
        )

      case "tab6":
        return (  
          <div className="grid grid-cols-1 gap-4">
            <Booklet />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen">
      <Header profileData={profileData} loading={loading.profile} />
      <div className="relative max-w-[1630px] px-[20px] mx-auto md:px-[30px]">
        <div className="flex flex-col xl:flex-row relative justify-between gap-10 xl:pt-8 xl:pb-12 pt-14">
          <div className="my-auto w-full xl:w-1/3 md:min-h-[249px] flex justify-center flex-col items-start ">
            <h1 className="text-[35px] sm:text-[40px] md:text-[50px]  font-custom-playfair font-bold mb-2 md:leading-[59px] leading-[54px]">
              {!isMounted || loading.profile ? (
                <div>
                  <Skeleton height={80} width={380} />
                  <Skeleton height={80} width={200} />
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

            <div className="grid grid-cols-[35px_auto] sm:grid-cols-[40px_auto] items-center mt-3 text-[16px] font-custom-sans leading-[100%] font-medium gap-x-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="31"
                height="24"
                viewBox="0 0 31 24"
                fill="none"
              >
                <path
                  d="M18.2016 21.476C16.8339 20.0456 16.1504 18.0665 16.1512 15.5388C16.1512 10.0348 19.8328 4.98026 27.196 0.375L27.949 1.55235C22.7605 4.9784 20.1666 8.40435 20.1673 11.8302C20.1673 11.8713 20.1737 11.905 20.1737 11.9446C21.3898 10.867 22.9659 10.2926 24.5853 10.3368C26.2048 10.381 27.7477 11.0406 28.904 12.183C30.0603 13.3254 30.7444 14.866 30.8189 16.4954C30.8934 18.1247 30.3528 19.7221 29.3056 20.9666C29.2293 21.0676 29.1286 21.1597 29.0456 21.2564C29.0054 21.2993 28.9686 21.3423 28.9275 21.3833C28.7783 21.5636 28.6188 21.7351 28.4499 21.897C27.1676 23.0491 25.4801 23.6251 23.3876 23.625C21.2951 23.6249 19.5664 22.9086 18.2016 21.476ZM2.47168 21.4751C1.10514 20.0448 0.421875 18.0654 0.421875 15.537C0.421875 10.0348 4.10319 4.98083 11.4658 0.375L12.2198 1.55292C7.13874 4.90931 4.56355 8.26413 4.45827 11.6178C5.46924 10.8465 6.6853 10.3956 7.95164 10.3223C9.21798 10.2491 10.4773 10.5569 11.5694 11.2065C12.6614 11.8561 13.5368 12.8182 14.084 13.9703C14.6313 15.1224 14.8256 16.4124 14.6424 17.676C14.6424 17.6956 14.6457 17.7091 14.6457 17.7275C14.6457 19.3551 14.0042 20.7447 12.7212 21.8964C11.4382 23.048 9.75077 23.6236 7.659 23.623C5.56742 23.623 3.83832 22.907 2.47168 21.4751Z"
                  fill="black"
                />
              </svg>
              <span className="leading-normal">{profileData?.quote}</span>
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

          <div className="relative w-full max-w-[350px] order-3 xl:order-[unset] sm:max-w-[400px] xl:max-w-[360px] mx-auto h-auto">
            <div className="xl:absolute w-full top-[-80px] sm:top-[-80px]">
              <div className="w-full aspect-square rounded-full bg-[#425586] flex items-center justify-center overflow-hidden">
                <div className="relative aspect-[1/1] w-full">
                  <img
                    src={profileData?.profileImage?.downloadUrl}
                    alt=""
                    className="object-cover w-full h-full"
                  />
                </div>
              </div>

              <div className="absolute z-10 -bottom-5 left-1/2 transform -translate-x-1/2 rounded-full">
                <div className="relative w-[70px] h-[70px]">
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
            <div className="border-l-4 lg:border-l-6 border-[#D0D4D5] pl-6 text-[16px] sm:text-[17px] font-custom-sans leading-[22px] space-y-1.5 font-normal">
              <p className="line-clamp-5">{profileData?.profile?.bio}</p>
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
          <div className="flex md:space-x-4 space-x-3">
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
      <div className="relative flex justify-between max-w-[1630px] px-[20px] mx-auto md:px-[30px] mt-[-60px] pb-10 mb-14">
        <div className="mt-6 w-full">{renderTabContent()}</div>
      </div>
      <MediaPopup
        isOpen={popupState.isOpen}
        onClose={closePopup}
        mediaType={popupState.mediaType}
        mediaItems={popupState.mediaItems}
        initialIndex={popupState.initialIndex}
      />
      <Footer />
    </div>
  )
}