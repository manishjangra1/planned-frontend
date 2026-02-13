"use client"
import { useState, useMemo } from "react"
import { Heart, Calendar, MapPin, Info, QrCode, X, Copy, ExternalLink } from "lucide-react"
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { urlService } from '@/app/utils/urlService'

import MemorialHero from "./MemorialHero"
import TabButton from "./ui/TabButton"
import MediaPopup from "./ui/MediaPopup"
import TimelineSection from "./sections/TimelineSection"
import VideosSection from "./sections/VideosSection"
import ImagesSection from "./sections/ImagesSection"
import AudioSection from "./sections/AudioSection"
import SlideshowSection from "./sections/SlideshowSection"
import ObituarySection from "./sections/ObituarySection"
import TributesSection from "./sections/TributesSection"
import { getAccessibleImageUrl } from "@/app/utils/imageUtils"
import type { MemorialViewProps, PopupState } from "./types"

const QRCode = dynamic(() => import('react-qr-code'), {
  ssr: false,
  loading: () => (
    <div className="w-[100px] h-[100px] bg-gray-50 rounded flex items-center justify-center">
      <div className="text-gray-300 text-xs">Loading...</div>
    </div>
  )
})

const TABS = [
  { id: "tab1", label: "Timeline" },
  { id: "tab2", label: "Videos" },
  { id: "tab3", label: "Images" },
  { id: "tab4", label: "Audio" },
  { id: "tab5", label: "SlideShow" },
  { id: "tab6", label: "Obituary" },
  { id: "tab7", label: "Tributes" },
]

const MemorialView = ({
  profileData,
  timelineData,
  galleryData,
  slideshowData,
  obituariesData,
  memorialMessages,
  loading,
  loadingMessages,
  enableLikes = true,
  enableTributes = true,
  showQRCode: showQRCodeProp = true,
  likeCount = 0,
  isLiked = false,
  onLike,
  onTributeSubmit,
  onTributeModalSubmit,
}: MemorialViewProps) => {
  const [activeTab, setActiveTab] = useState("tab1")
  const [showQRModal, setShowQRModal] = useState(false)
  const [showAddMessage, setShowAddMessage] = useState(false)
  const [newMessage, setNewMessage] = useState({ name: '', message: '' })

  const [popupState, setPopupState] = useState<PopupState>({
    isOpen: false,
    mediaType: null,
    mediaItems: [],
    initialIndex: 0,
  })

  const shareUrl = useMemo(() => {
    if (typeof window !== 'undefined' && profileData?.publicProfileSlug) {
      return urlService.getProfileUrl(profileData.publicProfileSlug);
    }
    if (typeof window !== 'undefined') {
      return window.location.href;
    }
    return '';
  }, [profileData?.publicProfileSlug]);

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
      mediaItems: mediaItems.map(url => ({ url: url || '', type: mediaType })),
      initialIndex: index,
    })
  }

  const closePopup = () => {
    setPopupState({ isOpen: false, mediaType: null, mediaItems: [], initialIndex: 0 })
  }

  const handlePopupOpen = (state: Partial<PopupState>) => {
    setPopupState(prev => ({ ...prev, ...state }) as PopupState)
  }

  const handleAddMessage = async () => {
    if (newMessage.name.trim() && newMessage.message.trim() && onTributeModalSubmit) {
      await onTributeModalSubmit({ name: newMessage.name.trim(), message: newMessage.message.trim() });
      setNewMessage({ name: '', message: '' });
      setShowAddMessage(false);
    } else {
      toast.error('Please fill in both name and message');
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "tab1":
        return (
          <TimelineSection
            timelineData={timelineData}
            galleryData={galleryData}
            profileData={profileData}
            onPopupOpen={handlePopupOpen}
          />
        )
      case "tab2":
        return <VideosSection galleryData={galleryData} onOpenPopup={openPopup} />
      case "tab3":
        return <ImagesSection galleryData={galleryData} onOpenPopup={openPopup} />
      case "tab4":
        return <AudioSection galleryData={galleryData} />
      case "tab5":
        return <SlideshowSection slideshowData={slideshowData} />
      case "tab6":
        return <ObituarySection obituariesData={obituariesData} />
      case "tab7":
        return (
          <TributesSection
            memorialMessages={memorialMessages}
            loadingMessages={loadingMessages}
            enableTributes={enableTributes}
            onShowAddMessage={enableTributes && onTributeModalSubmit ? () => setShowAddMessage(true) : undefined}
            onTributeSubmit={enableTributes ? onTributeSubmit : undefined}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="bg-[#F8FAFC]">
      {/* Hero */}
      <MemorialHero
        profileData={profileData}
        galleryData={galleryData}
        timelineData={timelineData}
        loading={loading}
      />

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-5">
        <div className="flex flex-col xl:flex-row gap-4 lg:gap-5">

          {/* Left Sidebar — compact */}
          <div className="xl:w-[260px] 2xl:w-[280px] flex-shrink-0 order-2 xl:order-1">
            <div className="xl:sticky xl:top-20 space-y-3">

              {/* About */}
              <div className="bg-white rounded-xl border border-gray-100 p-4">
                <h3 className="text-sm font-bold text-[#425586] flex items-center gap-1.5 mb-2">
                  <Info className="w-3.5 h-3.5" />
                  About
                </h3>
                <p className="text-gray-600 text-[13px] leading-relaxed line-clamp-4">
                  {profileData?.description || profileData?.profile?.bio || "Remembering the beautiful life and enduring legacy."}
                </p>

                {(profileData?.dateOfBirth || profileData?.address || profileData?.location) && (
                  <div className="mt-3 pt-3 border-t border-gray-50 space-y-1.5">
                    {profileData?.dateOfBirth && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-500 text-[12px]">
                          Born {new Date(profileData.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    )}
                    {(profileData?.address || profileData?.location) && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-500 text-[12px]">{profileData.address || profileData.location}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Appreciations — compact inline */}
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`p-2 rounded-lg ${isLiked ? 'bg-red-50' : 'bg-gray-50'}`}>
                    <Heart className={`w-4 h-4 ${isLiked ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-[#425586] leading-none">{likeCount}</p>
                    <p className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">Appreciations</p>
                  </div>
                </div>
                {enableLikes && onLike ? (
                  <button
                    onClick={onLike}
                    className={`px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide transition-all ${isLiked
                      ? 'bg-red-50 text-red-500 border border-red-100'
                      : 'bg-[#425586] text-white hover:bg-[#354468] active:scale-95'
                      }`}
                  >
                    {isLiked ? 'Liked' : 'Like'}
                  </button>
                ) : (
                  <span className="px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wide bg-gray-50 text-gray-400">
                    {isLiked ? 'Liked' : 'Like'}
                  </span>
                )}
              </div>

              {/* QR Code — compact */}
              {showQRCodeProp && (
                <div className="bg-white rounded-xl border border-gray-100 p-4">
                  <h3 className="text-sm font-bold text-[#425586] flex items-center gap-1.5 mb-3">
                    <QrCode className="w-3.5 h-3.5" />
                    Share
                  </h3>
                  <div className="flex items-start gap-3">
                    <div className="bg-gray-50 p-2 rounded-lg flex-shrink-0">
                      <QRCode
                        value={shareUrl}
                        size={80}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                        viewBox="0 0 256 256"
                        fgColor="#425586"
                        bgColor="#FFFFFF"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-gray-400 mb-2">Scan QR or copy link to share this memorial.</p>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(shareUrl);
                          toast.success('Link copied');
                        }}
                        className="w-full px-3 py-1.5 bg-[#425586] text-white rounded-lg hover:bg-[#354468] transition text-[11px] font-medium flex items-center justify-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        Copy Link
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Content Area: Tabs + Content */}
          <div className="flex-1 min-w-0 order-1 xl:order-2">
            {/* Tab Bar — underline style, compact */}
            <div className="sticky top-16 z-40 mb-4">
              <div className="bg-white rounded-xl border border-gray-100 px-1 py-1 flex items-center overflow-x-auto no-scrollbar gap-0.5">
                {TABS.map((tab) => (
                  <TabButton
                    key={tab.id}
                    tab={tab}
                    isActive={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                  />
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div>{renderTabContent()}</div>
          </div>
        </div>
      </div>

      {/* Media Popup */}
      <MediaPopup
        isOpen={popupState.isOpen}
        onClose={closePopup}
        mediaType={popupState.mediaType}
        mediaItems={popupState.mediaItems}
        initialIndex={popupState.initialIndex}
      />

      {/* QR Floating Button */}
      {showQRCodeProp && (
        <div className="fixed bottom-4 right-4 z-40 xl:hidden">
          <button
            onClick={() => setShowQRModal(true)}
            className="bg-[#425586] text-white p-2.5 rounded-full shadow-lg hover:bg-[#2f3f5a] transition"
            aria-label="Show QR Code"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* QR Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setShowQRModal(false)}>
          <div className="bg-white rounded-xl p-5 max-w-xs w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#425586] flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                Share Profile
              </h3>
              <button onClick={() => setShowQRModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg flex items-center justify-center mb-3">
              <QRCode
                value={shareUrl}
                size={140}
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                viewBox="0 0 256 256"
                fgColor="#425586"
                bgColor="#FFFFFF"
              />
            </div>
            <p className="text-center text-gray-500 text-xs mb-3">Scan to view this memorial</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(shareUrl);
                  toast.success('Link copied');
                }}
                className="flex-1 bg-[#425586] text-white px-3 py-2 rounded-lg hover:bg-[#2f3f5a] transition text-xs font-medium"
              >
                Copy Link
              </button>
              <button
                onClick={() => setShowQRModal(false)}
                className="flex-1 bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200 transition text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Tribute Modal — compact */}
      <AnimatePresence>
        {showAddMessage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddMessage(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="bg-[#425586] px-6 py-5 text-white relative">
                <button
                  onClick={() => setShowAddMessage(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                <h3 className="text-xl font-custom-playfair font-bold">Leave a Tribute</h3>
                <p className="text-blue-100/70 text-sm mt-1">Your words mean the world to the family.</p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Your Name</label>
                  <input
                    type="text"
                    value={newMessage.name}
                    onChange={(e) => setNewMessage({ ...newMessage, name: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#425586] focus:bg-white transition outline-none text-sm"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 block">Your Message</label>
                  <textarea
                    value={newMessage.message}
                    onChange={(e) => setNewMessage({ ...newMessage, message: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#425586] focus:bg-white transition outline-none h-28 resize-none text-sm"
                    placeholder="Share a cherished memory..."
                  />
                </div>
                <button
                  onClick={handleAddMessage}
                  className="w-full py-3 bg-[#425586] hover:bg-[#354468] text-white rounded-xl font-semibold text-sm transition active:scale-[0.98]"
                >
                  Post Tribute
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default MemorialView
