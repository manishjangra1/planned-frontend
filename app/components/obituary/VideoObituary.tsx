"use client";

import { useRef, useState, useEffect } from "react";
import {
  Play,
  Pause,
  Maximize,
  Volume2,
  Download,
  Share2,
  Heart,
  Film,
  Calendar,
  MapPin,
  Users,
  Clock,
  Video,
  Camera,
  Star,
  MessageCircle,
  Eye
} from "lucide-react";
import { MdForward10, MdReplay10, MdPictureInPictureAlt } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import FeatureGate from "../packages/FeatureGate";
import packageServiceInstance from "@/app/services/packageService";
import { urlService } from "@/app/utils/urlService";
import TributeSection from "./TributeSection";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { useSelector } from "react-redux";

export default function VideoObituary({ data, loading, userPlan, isPublic = false }: any) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [showTributeModal, setShowTributeModal] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentUser = useSelector(getUserInfoData);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setProgress((video.currentTime / video.duration) * 100);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("ended", handleEnded);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    // Initialize stats
    setViewCount(Math.floor(Math.random() * 1000) + 500);
    setLikeCount(Math.floor(Math.random() * 100) + 50);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("ended", handleEnded);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const handleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!isFullscreen) {
      if (container.requestFullscreen) {
        container.requestFullscreen();
      } else if ((container as any).webkitRequestFullscreen) {
        (container as any).webkitRequestFullscreen();
      } else if ((container as any).mozRequestFullScreen) {
        (container as any).mozRequestFullScreen();
      } else if ((container as any).msRequestFullscreen) {
        (container as any).msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      } else if ((document as any).mozCancelFullScreen) {
        (document as any).mozCancelFullScreen();
      } else if ((document as any).msExitFullscreen) {
        (document as any).msExitFullscreen();
      }
    }
  };

  const handlePictureInPicture = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch (error) {
      console.error('PiP not supported');
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;

    const newTime = (parseFloat(e.target.value) / 100) * video.duration;
    video.currentTime = newTime;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Memorial link copied to clipboard!');
    setShowShareModal(false);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[600px]">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 mx-auto mb-4">
            <div className="w-full h-full rounded-full border-4 border-gray-200">
              <div className="w-full h-full rounded-full border-4 border-[#425586] border-t-transparent animate-spin"></div>
            </div>
          </motion.div>
          <p className="text-gray-600 font-medium">Loading video memorial...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center min-h-[600px]">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 text-gray-400">
            <Film className="w-full h-full" />
          </div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">No Video Memorial Found</h2>
          <p className="text-gray-600">Please create a video obituary first.</p>
        </div>
      </div>
    );
  }

  const userName = data?.user?.name || "A Beloved Soul";
  const profileImage = data?.content?.profileImage?.downloadUrl || data?.content?.profileImage || "";
  const description = data?.content?.description || "";
  const videoUrl = data?.content?.selectedMedia?.downloadUrl;
  const birthDate = data?.user?.birthDate;
  const deathDate = data?.user?.deathDate;
  const location = data?.user?.location;

  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-gray-900 via-[#425586] to-[#7B68EE]">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-4">
              <span className="text-sm font-medium text-white flex items-center gap-2">
                <Film className="w-4 h-4" />
                Video Memorial
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-3">
              In Loving Memory
            </h1>
            <p className="text-2xl text-white/90 font-medium">{userName}</p>
            {birthDate && deathDate && (
              <p className="text-white/70 mt-2 flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(birthDate).toLocaleDateString()} - {new Date(deathDate).toLocaleDateString()}
              </p>
            )}
            {location && (
              <p className="text-white/70 mt-1 flex items-center justify-center gap-2">
                <MapPin className="w-4 h-4" />
                {location}
              </p>
            )}
          </motion.div>

          {/* Video Player Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative bg-black rounded-2xl overflow-hidden shadow-2xl"
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
          >
            {/* Video Element */}
            <video
              ref={videoRef}
              className="w-full aspect-video object-contain bg-black"
              src={videoUrl}
              preload="auto"
              onClick={handlePlayPause}
            />

            {/* Video Controls Overlay */}
            <AnimatePresence>
              {showControls && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 pointer-events-none"
                >
                  {/* Top Gradient */}
                  <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/70 to-transparent pointer-events-auto">
                    <div className="flex items-start justify-between p-4">
                      <div className="text-white">
                        <h3 className="font-semibold text-lg">{userName}</h3>
                        <p className="text-sm text-white/70">Memorial Video</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handlePictureInPicture}
                          className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
                        >
                          <MdPictureInPictureAlt className="w-5 h-5 text-white" />
                        </button>
                        <button
                          onClick={handleFullscreen}
                          className="p-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
                        >
                          <Maximize className="w-5 h-5 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Center Play Button */}
                  {!isPlaying && (
                    <button
                      onClick={handlePlayPause}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all pointer-events-auto group"
                    >
                      <Play className="w-10 h-10 text-white ml-1 group-hover:scale-110 transition-transform" />
                    </button>
                  )}

                  {/* Bottom Controls */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent pointer-events-auto">
                    {/* Progress Bar */}
                    <div className="px-4 pb-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={progress}
                        onChange={handleSliderChange}
                        className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer video-slider"
                        style={{
                          background: `linear-gradient(to right, #ffffff ${progress}%, rgba(255,255,255,0.3) ${progress}%)`
                        }}
                      />
                    </div>

                    {/* Control Buttons */}
                    <div className="px-4 pb-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {/* Play/Pause */}
                        <button
                          onClick={handlePlayPause}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                          {isPlaying ? (
                            <Pause className="w-6 h-6 text-white" />
                          ) : (
                            <Play className="w-6 h-6 text-white" />
                          )}
                        </button>

                        {/* Skip Buttons */}
                        <button
                          onClick={() => handleSkip(-10)}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                          <MdReplay10 className="w-6 h-6 text-white" />
                        </button>
                        <button
                          onClick={() => handleSkip(10)}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                          <MdForward10 className="w-6 h-6 text-white" />
                        </button>

                        {/* Volume */}
                        <div className="relative group">
                          <button
                            onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                          >
                            <Volume2 className="w-6 h-6 text-white" />
                          </button>
                          {showVolumeSlider && (
                            <div className="absolute bottom-full left-0 mb-2 bg-black/90 backdrop-blur-sm rounded-lg p-2">
                              <input
                                type="range"
                                min="0"
                                max="1"
                                step="0.1"
                                value={volume}
                                onChange={handleVolumeChange}
                                className="h-20 appearance-none bg-white/30 rounded-full cursor-pointer"
                                style={{ writingMode: 'vertical-lr' as any, WebkitAppearance: 'slider-vertical' }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Time Display */}
                        <div className="text-white text-sm">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleFullscreen}
                          className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                          <Maximize className="w-6 h-6 text-white" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Video Stats */}
          {/* <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-6"
          >
            <div className="flex items-center gap-2 text-white/80">
              <Eye className="w-5 h-5" />
              <span className="font-semibold">{viewCount.toLocaleString()} views</span>
            </div>
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 transition-colors ${
                isLiked ? 'text-red-400' : 'text-white/80 hover:text-red-400'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span className="font-semibold">{likeCount} likes</span>
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-2 text-white/80 hover:text-white transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span className="font-semibold">Share</span>
            </button>
          </motion.div> */}
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Description */}
          {description && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Life Story</h2>
              <div className="max-w-4xl mx-auto">
                <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {description}
                </p>
              </div>
            </motion.div>
          )}

          {/* Memorial Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid md:grid-cols-4 gap-4 mb-12"
          >
            {/* <button
              onClick={handleLike}
              className="p-6 bg-gradient-to-br from-red-50 to-pink-50 rounded-xl hover:shadow-lg transition-all group"
            >
              <Heart className={`w-8 h-8 mx-auto mb-3 text-red-500 group-hover:scale-110 transition-transform ${
                isLiked ? 'fill-current' : ''
              }`} />
              <p className="font-semibold text-gray-800">Send Love</p>
              <p className="text-sm text-gray-600 mt-1">{likeCount} people</p>
            </button> */}

            <button
              onClick={() => setShowShareModal(true)}
              className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all group"
            >
              <Share2 className="w-8 h-8 mx-auto mb-3 text-blue-500 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-gray-800">Share Memorial</p>
              <p className="text-sm text-gray-600 mt-1">Spread memories</p>
            </button>

            {/* {userPlan?.features?.qrCode && (
              <button
                onClick={() => setShowShareModal(true)}
                className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all group"
              >
                <Share2 className="w-8 h-8 mx-auto mb-3 text-blue-500 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-gray-800">Share Memorial</p>
                <p className="text-sm text-gray-600 mt-1">Spread memories</p>
              </button>
            )} */}

            <button
              onClick={() => setShowTributeModal(true)}
              className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl hover:shadow-lg transition-all group">
              <MessageCircle className="w-8 h-8 mx-auto mb-3 text-green-500 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-gray-800">Leave Tribute</p>
              <p className="text-sm text-gray-600 mt-1">Share thoughts</p>
            </button>

            {/* <button className="p-6 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl hover:shadow-lg transition-all group">
              <Star className="w-8 h-8 mx-auto mb-3 text-purple-500 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-gray-800">Memories</p>
              <p className="text-sm text-gray-600 mt-1">View gallery</p>
            </button> */}
          </motion.div>

          <TributeSection obituaryId={data._id} currentUser={currentUser} showModal={showTributeModal}
            setShowModal={setShowTributeModal} />

          {/* QR Code Section */}
          {/* {userPlan?.features?.qrCode && ( */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-center py-8 border-t border-gray-200 mt-2"
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Share This Memorial</h3>
              <div className="inline-block p-4 bg-white rounded-xl shadow-lg">
                <QRCode
                  value={data?.publicSlug && data?.type 
                    ? urlService.getObituaryUrl(data.publicSlug, data.type)
                    : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data._id || 'preview'}`
                  }
                  size={150}
                  level="H"
                />
              </div>
              <p className="text-sm text-gray-600 mt-4">Scan to visit this memorial page</p>
            </motion.div>
          {/* )} */}
        </div>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4">Share Memorial</h3>
              <div className="space-y-3">
                <button
                  onClick={handleShare}
                  className="w-full p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-left flex items-center gap-3"
                >
                  <Share2 className="w-5 h-5 text-gray-600" />
                  <span>Copy Link</span>
                </button>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full mt-4 p-3 bg-[#425586] text-white rounded-lg hover:bg-[#425586]/90 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .video-slider::-webkit-slider-thumb {
          appearance: none;
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .video-slider::-moz-range-thumb {
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
