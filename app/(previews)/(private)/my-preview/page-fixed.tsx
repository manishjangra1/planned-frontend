"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
import Header from "@/app/components/frontend/header"
import Footer from "@/app/components/frontend/footer"
import appServiceInstance from "@/app/services/AppServices"
import { Skeleton } from "@mui/material"
import AudioPlayer from "@/app/components/slideshow/AudioPlayer"
import { MoveLeft, MoveRight, X, Heart, MessageCircle, Share2, Calendar, MapPin, Users, Star, Play, Camera, Music, Clock, Quote, Sparkles, ChevronDown, Volume2, VolumeX, Film, Image as ImageIcon, Mic, BookOpen, Award, Globe } from "lucide-react"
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
  <div className="grid grid-cols-[35px_auto] sm:grid-cols-[40px_auto] items-center text-[16px] mt-4 font-normal font-custom-sans gap-x-2 group hover:scale-105 transition-transform duration-300">
    <div className="p-2 bg-blue-50 rounded-full">
      {icon}
    </div>
    <span className="font-medium text-gray-700">
      {label} • {value}
    </span>
  </div>
)

const PostCard = ({ post, profileData }: { post: any, profileData: any }) => (
  <div className="group bg-white border border-gray-200 rounded-2xl shadow-md hover:shadow-xl transition-all duration-500 overflow-hidden transform hover:-translate-y-1">
    <div className="p-6">
      <div className="flex items-start gap-4">
        <div className="relative">
          <LazyImg src={profileData?.profileImage?.downloadUrl} alt="avatar" className="w-14 h-14 rounded-full object-cover ring-2 ring-gray-100 shadow-md" />
          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#425586] rounded-full border-2 border-white flex items-center justify-center">
            <Heart className="w-2.5 h-2.5 text-white" />
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-[17px] text-gray-900 font-semibold">
              {post.name}
            </p>
            <span className="text-sm text-gray-500">@{profileData.name}</span>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              {post.date}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {post.title && (
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
            <Quote className="w-4 h-4 text-[#425586]" />
            <h3 className="font-bold font-custom-sans text-[18px] text-gray-900">{post.title}</h3>
          </div>
        )}
        
        <p className="text-gray-700 text-[16px] font-custom-sans leading-relaxed whitespace-pre-line">{post.textContent}</p>

        {post.image && (
          <div className="relative rounded-xl overflow-hidden">
            <LazyImg src={post.image || "/placeholder.svg"} alt="post" className="w-full h-auto transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
        )}
      </div>
    </div>
    
    <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
      <div className="flex justify-between items-center text-sm text-gray-600">
        <div className="flex items-center space-x-6">
          <button className="flex items-center gap-2 hover:text-[#425586] transition-colors duration-200">
            <Heart className="w-4 h-4" />
            <span>Remember</span>
          </button>
          <button className="flex items-center gap-2 hover:text-[#425586] transition-colors duration-200">
            <MessageCircle className="w-4 h-4" />
            <span>Comment</span>
          </button>
        </div>
        <button className="flex items-center gap-1 hover:text-gray-800 transition-colors duration-200">
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </div>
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
      className={`tab-fill-animate ${isActive ? "active text-white bg-gradient-to-r from-amber-500 to-rose-500 border-transparent shadow-lg" : "text-amber-700 bg-white/70 backdrop-blur border-amber-200 hover:border-rose-300"} 
        py-3 md:px-16 px-8 font-medium font-custom-sans h-[55px] relative cursor-pointer rounded-full 
        transition-all duration-300 border-2 z-10 transform hover:scale-105 hover:shadow-xl`}
    >
      <span className="relative z-10">{tab.label}</span>
    </button>
    <span
      className={`w-[24px] h-[24px] absolute left-1/2 bottom-[-20px] transform -translate-x-1/2 -translate-y-1/2 
        bg-gradient-to-br from-amber-500 to-rose-500 rotate-[45deg] rounded-b-[5px] transition-opacity duration-300 shadow-lg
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

// Empty State Components
const EmptyState = ({ icon: Icon, title, description, actionText, onAction }: {
  icon: any,
  title: string,
  description: string,
  actionText?: string,
  onAction?: () => void
}) => (
  <div className="text-center py-20 px-8">
    <div className="relative inline-block mb-8">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full scale-110 animate-pulse opacity-50"></div>
      <div className="relative bg-gradient-to-br from-blue-500 to-purple-600 p-8 rounded-full">
        <Icon className="w-16 h-16 text-white" />
      </div>
    </div>
    <h3 className="text-2xl font-bold text-gray-800 mb-4">{title}</h3>
    <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto leading-relaxed">{description}</p>
    {actionText && onAction && (
      <button 
        onClick={onAction}
        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-full font-semibold hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300"
      >
        {actionText}
      </button>
    )}
  </div>
);


export default function MemorialPage() {
  const router = useRouter();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(false);
      // Temporarily disable API calls to test structure
      setProfileData({ name: "Test User" });
    } catch (error) {
      console.error("Error:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <h1 className="text-2xl p-8">Memorial Page - Testing</h1>
      <p className="px-8">Profile: {profileData?.name || "No data"}</p>
    </div>
  );
}