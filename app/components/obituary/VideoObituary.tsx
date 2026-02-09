"use client";

import { useRef, useState, useEffect } from "react";
import {
  Play,
  Pause,
  Maximize,
  Volume2,
  Share2,
  Heart,
  Film,
  Calendar,
  MapPin,
  Clock,
  Video,
  Star,
  MessageCircle,
  Eye,
  Image as ImageIcon,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Square
} from "lucide-react";
import { MdForward10, MdReplay10, MdPictureInPictureAlt } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import { urlService } from "@/app/utils/urlService";
import TributeSection from "./TributeSection";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { useSelector } from "react-redux";

interface VideoSegment {
  id: string;
  type: 'intro' | 'photo' | 'video' | 'message' | 'outro';
  title: string;
  content: string;
  duration?: number;
  mediaUrl?: string;
  text?: string;
  transition?: 'fade' | 'slide' | 'zoom';
}

export default function VideoObituary({ data, loading, userPlan, isPublic = false }: any) {
  // Common state
  const [showShareModal, setShowShareModal] = useState(false);
  const [showTributeModal, setShowTributeModal] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const currentUser = useSelector(getUserInfoData);

  // Legacy Video State
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // New Segment Player State
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isSegmentPlaying, setIsSegmentPlaying] = useState(false);

  // Determine if we are using the new segment-based format
  const hasSegments = data?.content?.segments && Array.isArray(data?.content?.segments) && data.content.segments.length > 0;
  const segments: VideoSegment[] = hasSegments ? data.content.segments : [];
  const theme = data?.content?.theme || 'classic';
  const backgroundMusic = data?.content?.backgroundMusic;

  // --- Common Effects ---
  useEffect(() => {
    // Initialize stats
    setLikeCount(Math.floor(Math.random() * 100) + 50);
  }, []);

  // --- Legacy Video Effects ---
  useEffect(() => {
    if (hasSegments) return;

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

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("ended", handleEnded);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [hasSegments]);

  // --- Segment Player Logic ---
  useEffect(() => {
    if (!hasSegments) return;

    if (segments.length > 0) {
      if (!isSegmentPlaying) {
        setTimeLeft(segments[0]?.duration || 5);
      }
    }
  }, [hasSegments, segments, isSegmentPlaying]);

  const startSegmentPlayback = () => {
    setIsSegmentPlaying(true);
    setCurrentSegmentIndex(0);

    // Play background music if selected
    if (backgroundMusic && audioRef.current) {
      const isValidUrl = backgroundMusic.startsWith('http') ||
        backgroundMusic.startsWith('/') ||
        backgroundMusic.startsWith('data:');

      if (isValidUrl) {
        audioRef.current.volume = 0.5;
        audioRef.current.play().catch(console.error);
      }
    }

    playSegment(0);
  };

  const playSegment = (index: number) => {
    if (index >= segments.length) {
      stopSegmentPlayback();
      return;
    }

    const segment = segments[index];
    setCurrentSegmentIndex(index);
    setTimeLeft(segment.duration || 5);

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    let timeRemaining = segment.duration || 5;
    intervalRef.current = setInterval(() => {
      timeRemaining -= 1;
      setTimeLeft(timeRemaining);

      if (timeRemaining <= 0) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        playSegment(index + 1);
      }
    }, 1000);
  };

  const stopSegmentPlayback = () => {
    setIsSegmentPlaying(false);
    setCurrentSegmentIndex(0);
    setTimeLeft(segments[0]?.duration || 5);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const skipSegment = (direction: 'next' | 'prev') => {
    let newIndex = direction === 'next' ? currentSegmentIndex + 1 : currentSegmentIndex - 1;
    if (newIndex >= 0 && newIndex < segments.length) {
      playSegment(newIndex);
    }
  };


  // --- Legacy Video Handlers ---
  const handleLegacyPlayPause = () => {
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

  // --- Shared Handlers ---
  const handleShare = () => {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Memorial link copied to clipboard!');
    setShowShareModal(false);
  };

  // Helpers
  const getThemeColors = () => {
    switch (theme) {
      case 'classic': return 'from-gray-700 to-gray-900';
      case 'modern': return 'from-blue-600 to-purple-700';
      case 'warm': return 'from-orange-500 to-red-600';
      case 'celebration': return 'from-green-500 to-teal-600';
      default: return 'from-gray-700 to-gray-900';
    }
  };

  const getSegmentIcon = (type: VideoSegment['type']) => {
    switch (type) {
      case 'intro': return <Sparkles className="w-12 h-12 mb-4" />;
      case 'photo': return <ImageIcon className="w-12 h-12 mb-4" />;
      case 'video': return <Video className="w-12 h-12 mb-4" />;
      case 'message': return <Heart className="w-12 h-12 mb-4" />;
      case 'outro': return <Star className="w-12 h-12 mb-4" />;
      default: return <Film className="w-12 h-12 mb-4" />;
    }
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

  // Data extraction
  const userName = data?.user?.name || "A Beloved Soul";
  const description = data?.content?.description || "";
  // Legacy video URL
  const videoUrl = data?.content?.selectedMedia?.downloadUrl;
  const birthDate = data?.user?.birthDate;
  const deathDate = data?.user?.deathDate;
  const location = data?.user?.location;
  const primaryColor = data?.templateData?.colorScheme?.primary || '#425586';
  const secondaryColor = data?.templateData?.colorScheme?.secondary || '#7B68EE';

  const currentSegment = segments[currentSegmentIndex];
  const isValidAudioUrl = backgroundMusic && (
    backgroundMusic.startsWith('http') ||
    backgroundMusic.startsWith('/') ||
    backgroundMusic.startsWith('data:')
  );

  return (
    <div className="w-full">
      {isValidAudioUrl && (
        <audio
          ref={audioRef}
          src={backgroundMusic}
          loop
          preload="none"
          onError={(e) => console.warn('Audio loading error:', e)}
        />
      )}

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
              {hasSegments ? (data.content.title || 'In Loving Memory') : 'In Loving Memory'}
            </h1>
            <p className="text-2xl text-white/90 font-medium">{hasSegments ? (data.content.subtitle || userName) : userName}</p>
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

          {/* Player Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative bg-black rounded-2xl overflow-hidden shadow-2xl aspect-video"
            ref={containerRef}
            onMouseMove={!hasSegments ? handleMouseMove : undefined}
            onMouseLeave={!hasSegments ? () => isPlaying && setShowControls(false) : undefined}
          >
            {hasSegments ? (
              // --- SEGMENT PLAYER ---
              <div className={`w-full h-full bg-gradient-to-r ${getThemeColors()} relative overflow-hidden`}>
                {isSegmentPlaying && currentSegment ? (
                  <div className="w-full h-full flex flex-col">
                    {/* Segment Content */}
                    <div className="flex-1 flex items-center justify-center p-8 relative">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={currentSegment.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          {currentSegment.type === 'photo' && currentSegment.mediaUrl ? (
                            <img
                              src={currentSegment.mediaUrl}
                              alt={currentSegment.title}
                              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                            />
                          ) : currentSegment.type === 'video' && currentSegment.mediaUrl ? (
                            <video
                              src={currentSegment.mediaUrl}
                              autoPlay
                              className="max-w-full max-h-full rounded-lg shadow-2xl"
                            // Note: Video segments currently follow the segment duration timer.
                            // To let video play fully, we'd need to pause timer and resume on 'ended'
                            />
                          ) : (
                            <div className="text-center text-white max-w-3xl">
                              <div className="flex justify-center text-white/80">
                                {getSegmentIcon(currentSegment.type)}
                              </div>
                              <h3 className="text-4xl md:text-5xl font-bold mb-6 drop-shadow-lg">{currentSegment.title}</h3>
                              <p className="text-xl md:text-2xl opacity-90 leading-relaxed drop-shadow-md whitespace-pre-wrap">
                                {currentSegment.content}
                              </p>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Simple Bottom Controls */}
                    <div className="bg-black/40 backdrop-blur-md p-4 absolute bottom-0 left-0 right-0 z-20">
                      <div className="flex items-center justify-between text-white mb-2">
                        <span className="text-sm font-medium">
                          {currentSegment.title} • Segment {currentSegmentIndex + 1} of {segments.length}
                        </span>
                        <span className="text-sm font-mono">{timeLeft}s</span>
                      </div>

                      {/* Segment Progress Bar */}
                      <div className="w-full bg-white/20 rounded-full h-1.5 mb-3 overflow-hidden">
                        <motion.div
                          className="bg-gradient-to-r from-blue-400 to-purple-500 h-full rounded-full"
                          initial={{ width: "0%" }}
                          animate={{ width: `${((currentSegment.duration! - timeLeft) / currentSegment.duration!) * 100}%` }}
                          transition={{ duration: 1, ease: "linear" }}
                        />
                      </div>

                      <div className="flex items-center justify-center gap-4">
                        <button
                          onClick={() => skipSegment('prev')}
                          disabled={currentSegmentIndex === 0}
                          className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 disabled:opacity-30 transition-colors"
                        >
                          <ChevronUp className="w-5 h-5 rotate-[-90deg]" />
                        </button>

                        {/* Play/Pause Button for segments could go here, but Stop is simpler for now */}
                        <button
                          onClick={stopSegmentPlayback}
                          className="px-4 py-2 bg-red-600/80 text-white rounded-full hover:bg-red-700/80 transition-colors flex items-center gap-2 text-sm font-medium"
                        >
                          <Square className="w-4 h-4" />
                          Stop
                        </button>

                        <button
                          onClick={() => skipSegment('next')}
                          disabled={currentSegmentIndex >= segments.length - 1}
                          className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 disabled:opacity-30 transition-colors"
                        >
                          <ChevronDown className="w-5 h-5 rotate-[-90deg]" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Cover Screen
                  <div className="w-full h-full flex items-center justify-center relative">
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="text-center text-white relative z-10 px-4">
                      <div className="w-24 h-24 mx-auto bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mb-6">
                        <Film className="w-10 h-10" />
                      </div>
                      <h2 className="text-4xl font-bold mb-4">{data.content.title || 'In Loving Memory'}</h2>
                      <p className="text-xl opacity-90 mb-8">{data.content.subtitle || 'A Life Well Lived'}</p>

                      <button
                        onClick={startSegmentPlayback}
                        className="px-8 py-4 bg-white text-gray-900 rounded-full font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl flex items-center gap-3 mx-auto"
                      >
                        <Play className="w-6 h-6 fill-current" />
                        Play Memorial Video
                      </button>

                      <div className="mt-8 grid grid-cols-3 gap-8 text-sm opacity-70 max-w-md mx-auto">
                        <div className="text-center">
                          <div className="font-bold text-lg">{segments.length}</div>
                          <div>Segments</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-lg">
                            {Math.floor(segments.reduce((acc, s) => acc + (s.duration || 5), 0) / 60)}:
                            {(segments.reduce((acc, s) => acc + (s.duration || 5), 0) % 60).toString().padStart(2, '0')}
                          </div>
                          <div>Duration</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-lg">{backgroundMusic ? 'Yes' : 'No'}</div>
                          <div>Music</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : videoUrl ? (
              // --- LEGACY SINGLE VIDEO PLAYER ---
              <>
                <video
                  ref={videoRef}
                  className="w-full h-full object-contain bg-black"
                  src={videoUrl}
                  preload="auto"
                  onClick={handleLegacyPlayPause}
                />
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
                          onClick={handleLegacyPlayPause}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-all pointer-events-auto group"
                        >
                          <Play className="w-10 h-10 text-white ml-1 group-hover:scale-110 transition-transform" />
                        </button>
                      )}

                      {/* Bottom Controls */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/60 to-transparent pointer-events-auto">
                        <div className="px-4 pb-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={progress || 0}
                            onChange={handleSliderChange}
                            className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer video-slider"
                            style={{
                              background: `linear-gradient(to right, ${primaryColor} ${progress || 0}%, rgba(255,255,255,0.3) ${progress || 0}%)`
                            }}
                          />
                        </div>

                        <div className="px-4 pb-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <button onClick={handleLegacyPlayPause} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                              {isPlaying ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white" />}
                            </button>
                            <button onClick={() => handleSkip(-10)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                              <MdReplay10 className="w-6 h-6 text-white" />
                            </button>
                            <button onClick={() => handleSkip(10)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                              <MdForward10 className="w-6 h-6 text-white" />
                            </button>
                            <div className="relative group">
                              <button onClick={() => setShowVolumeSlider(!showVolumeSlider)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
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
                            <div className="text-white text-sm">
                              {formatTime(currentTime)} / {formatTime(duration)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              // --- NO CONTENT STATE ---
              <div className="w-full h-full flex items-center justify-center bg-gray-900">
                <div className="text-center text-gray-500">
                  <Film className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">No video content available</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Description - only show for legacy or if explicitly provided in new format */}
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
            <button
              onClick={() => setShowShareModal(true)}
              className="p-6 rounded-xl hover:shadow-lg transition-all group"
              style={{ background: `linear-gradient(to bottom right, ${primaryColor}15, ${secondaryColor}15)` }}
            >
              <Share2 className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" style={{ color: primaryColor }} />
              <p className="font-semibold text-gray-800">Share Memorial</p>
              <p className="text-sm text-gray-600 mt-1">Spread memories</p>
            </button>

            <button
              onClick={() => setShowTributeModal(true)}
              className="p-6 rounded-xl hover:shadow-lg transition-all group"
              style={{ background: `linear-gradient(to bottom right, ${secondaryColor}15, ${primaryColor}15)` }}
            >
              <MessageCircle className="w-8 h-8 mx-auto mb-3 group-hover:scale-110 transition-transform" style={{ color: secondaryColor }} />
              <p className="font-semibold text-gray-800">Leave Tribute</p>
              <p className="text-sm text-gray-600 mt-1">Share thoughts</p>
            </button>
          </motion.div>

          <TributeSection obituaryId={data._id} currentUser={currentUser} showModal={showTributeModal}
            setShowModal={setShowTributeModal} />

          {/* QR Code Section */}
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
