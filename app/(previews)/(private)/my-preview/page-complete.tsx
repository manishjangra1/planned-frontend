"use client"
import { useState, useRef, useEffect } from "react"
import type React from "react"
import Image from "next/image"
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

  const userPlan = useAppSelector(getUserPlan);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const [profileRes, mediaRes, timelineRes, contentRes] = await Promise.all([
        appServiceInstance.getUserInfo(),
        appServiceInstance.getAllMedia(),
        appServiceInstance.getTimeline(),
        appServiceInstance.getContent(),
      ]);

      if (profileRes?.status === 200) {
        setProfileData(profileRes.data.data);
      }
      if (mediaRes?.status === 200) {
        setGalleryData(mediaRes.data.data);
      }
      if (timelineRes?.status === 200) {
        setTimelineData(timelineRes.data.data);
      }
      if (contentRes?.status === 200) {
        setSlideshowData(contentRes.data.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load profile data");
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
        return (
          <div className="mx-auto w-full">
            {timelineData.length > 0 ? (
              <div className="w-full max-w-4xl mx-auto">
                <div className="relative">
                  <div className="absolute left-8 md:left-1/2 md:transform md:-translate-x-1/2 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                  
                  {timelineData
                    .sort((a: any, b: any) => a.year - b.year)
                    .map((item: any, idx: number) => (
                      <div key={idx} className={`relative flex items-start mb-12 ${idx % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                        <div className={`flex-1 ${idx % 2 === 0 ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
                          <div className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
                            <div className="flex items-center gap-2 mb-3 justify-start md:justify-end">
                              <Calendar className="w-5 h-5 text-[#425586]" />
                              <span className="text-2xl font-bold text-[#425586]">{item.year}</span>
                            </div>
                            <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                            <p className="text-gray-600">{item.description}</p>
                          </div>
                        </div>
                        
                        <div className="absolute left-8 md:left-1/2 md:transform md:-translate-x-1/2 w-4 h-4 bg-[#425586] rounded-full border-4 border-white shadow-md"></div>
                        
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
                  <div key={idx} className="relative group cursor-pointer" onClick={() => openPopup("video", idx)}>
                    <video 
                      src={video.downloadUrl}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <Play className="w-12 h-12 text-white" />
                    </div>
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
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 auto-rows-[200px] md:auto-rows-[250px]">
                {images.map((img: any, idx: number) => {
                  let className = "relative rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer group";
                  
                  // Collage pattern
                  if (idx === 0) className += " md:col-span-2 md:row-span-2";
                  else if (idx === 3) className += " md:row-span-2";
                  else if (idx === 5) className += " lg:col-span-2";
                  
                  return (
                    <div key={idx} className={className} onClick={() => openPopup("image", idx)}>
                      <img 
                        src={img.downloadUrl}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-4 left-4 text-white">
                          <ImageIcon className="w-6 h-6" />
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
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {audios.length > 0 ? (
              audios.map((audio: any) => (
                <div key={audio._id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-4">
                  <AudioPlayer item={audio} className="bg-[#425586]" isDetail={false} />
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
        return (
          <div className="grid grid-cols-1 gap-4">
            {slideshowData.length === 0 ? (
              <div className="text-center py-20">
                <Play className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No slideshow available</p>
              </div>
            ) : (
              <SlideShowPreview
                slideshowData={slideshowData}
                currentSlides={slideshowData?.mediaIds || []}
                backgroundMusic={slideshowData?.slideshowMetaData?.backgroundMusic || null}
              />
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
          <p className="text-gray-600">No profile data available</p>
          <button 
            onClick={() => router.push('/dashboard')}
            className="mt-4 px-6 py-2 bg-[#425586] text-white rounded-lg hover:bg-[#354468]"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const hasBackgroundImages = profileData?.backgroundImages?.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Photo Section */}
      <div className="relative">
        <div className="relative h-[350px] md:h-[450px] w-full overflow-hidden bg-gradient-to-b from-[#425586] to-[#2a3654]">
          {hasBackgroundImages ? (
            <img 
              src={profileData.backgroundImages[0]?.downloadUrl}
              alt="Cover"
              className="w-full h-full object-cover opacity-90"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#425586] via-[#354468] to-[#2a3654]" />
          )}
          
          {/* Profile Section Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-8">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center md:items-end gap-6">
              {/* Profile Image */}
              <div className="relative">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-2xl overflow-hidden bg-white">
                  {profileData?.profileImage?.downloadUrl ? (
                    <img 
                      src={profileData.profileImage.downloadUrl}
                      alt={profileData.name}
                      className="w-full h-full object-cover"
                    />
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
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {profileData?.name || 'Memorial'}
                </h1>
                {profileData?.dateOfBirth && (
                  <p className="text-white/90 text-lg">
                    {new Date(profileData.dateOfBirth).toLocaleDateString()} - {profileData?.dateOfDeath ? new Date(profileData.dateOfDeath).toLocaleDateString() : 'Present'}
                  </p>
                )}
                {profileData?.quote && (
                  <p className="text-white/80 italic mt-2">"{profileData.quote}"</p>
                )}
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

      {/* Media Popup */}
      {popupState.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={closePopup}>
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={closePopup}
              className="absolute -top-12 right-0 text-white hover:text-gray-300"
            >
              <X className="w-8 h-8" />
            </button>
            
            {popupState.mediaType === "image" ? (
              <img 
                src={popupState.mediaItems[popupState.initialIndex]?.downloadUrl}
                alt=""
                className="w-full h-auto rounded-lg"
              />
            ) : (
              <video 
                src={popupState.mediaItems[popupState.initialIndex]?.downloadUrl}
                controls
                autoPlay
                className="w-full h-auto rounded-lg"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}