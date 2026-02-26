"use client";

import { useRef, useState, useEffect, useMemo } from "react";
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
  ChevronUp,
  ChevronDown,
  Square,
  Video,
  Star,
  MessageCircle,
  Eye,
  RotateCcw,
  RotateCw,
  PictureInPicture2,
  Sparkles,
  Image as ImageIcon,
  Link as LinkIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import { urlService } from "@/app/utils/urlService";
import TributeSection from "./TributeSection";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { useSelector } from "react-redux";

// ─── Background Color Map ────────────────────────────────────────────
// Dynamic Tailwind classes like `bg-${value}` are purged at build time.
// Use this fixed map plus inline styles instead.
const BACKGROUND_COLOR_MAP: Record<string, string> = {
  'red-500': '#ef4444',
  'blue-500': '#3b82f6',
  'green-500': '#22c55e',
  'yellow-500': '#eab308',
  'purple-500': '#a855f7',
  'pink-500': '#ec4899',
  'orange-500': '#f97316',
  'teal-500': '#14b8a6',
  'cyan-500': '#06b6d4',
  'indigo-500': '#6366f1',
  'gray-500': '#6b7280',
  'white': '#ffffff',
  'black': '#000000',
};

// ─── Props Interface ─────────────────────────────────────────────────
interface VideoObituaryProps {
  data: any;
  loading: boolean;
  userPlan?: any;
  isPublic?: boolean;
}

export default function VideoObituary({ data, loading, userPlan, isPublic = false }: VideoObituaryProps) {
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
  const [showControls, setShowControls] = useState(true);
  const [showTributeModal, setShowTributeModal] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentUser = useSelector(getUserInfoData);

  // Segment-based playback state
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isPlayingSegments, setIsPlayingSegments] = useState(false);
  const [currentGlobalTime, setCurrentGlobalTime] = useState(0);
  const playLoopRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("ended", handleEnded);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
      if (audioRef.current) audioRef.current.pause();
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
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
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

    const newTime = (parseFloat(e.target.value) / 100) * (video.duration || 0);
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

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying || isPlayingSegments) {
        setShowControls(false);
      }
    }, 3000);
  };

  const segmentsList = useMemo(() => data?.content?.segments || [], [data?.content?.segments]);
  const hasSegmentsList = useMemo(() => segmentsList && segmentsList.length > 0, [segmentsList]);

  const segmentStartTimes = useMemo(() => {
    let t = 0;
    return segmentsList.map((s: any) => {
      const start = t;
      t += (s.duration || 5);
      return start;
    });
  }, [segmentsList]);

  const totalDuration = useMemo(() => {
    return segmentsList.reduce((acc: number, s: any) => acc + (s.duration || 5), 0);
  }, [segmentsList]);

  useEffect(() => {
    if (isPlayingSegments) {
      const idx = segmentStartTimes.findIndex((start, i) => {
        const end = start + (segmentsList[i].duration || 5);
        return currentGlobalTime >= start && currentGlobalTime < end;
      });
      if (idx !== -1 && idx !== currentSegmentIndex) {
        setCurrentSegmentIndex(idx);
      }
    }
  }, [currentGlobalTime, isPlayingSegments, segmentStartTimes, currentSegmentIndex, segmentsList]);

  const activeSegment = segmentsList[currentSegmentIndex];
  const activeSegmentStartTime = segmentStartTimes[currentSegmentIndex] || 0;
  const currentLocalTime = Math.max(0, currentGlobalTime - activeSegmentStartTime);

  // Smooth Playback Loop
  useEffect(() => {
    if (!isPlayingSegments) {
      if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
      return;
    }

    let lastTime = performance.now();
    const loop = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      setCurrentGlobalTime(prev => {
        const next = prev + delta;
        if (next >= totalDuration) {
          setIsPlayingSegments(false);
          return 0;
        }
        return next;
      });

      if (isPlayingSegments) playLoopRef.current = requestAnimationFrame(loop);
    };

    playLoopRef.current = requestAnimationFrame(loop);
    return () => {
      if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
    };
  }, [isPlayingSegments, totalDuration]);

  const handleStartSegments = () => {
    setCurrentGlobalTime(0);
    setIsPlayingSegments(true);
    if (audioRef.current) {
      audioRef.current.play().catch(console.error);
    }
  };

  const handleStopSegments = () => {
    setIsPlayingSegments(false);
    setCurrentGlobalTime(0);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const playSegment = (index: number) => {
    if (index < 0 || index >= segmentsList.length) {
      handleStopSegments();
      return;
    }
    setCurrentGlobalTime(segmentStartTimes[index]);
  };

  const getSegmentIcon = (type: string) => {
    switch (type) {
      case 'intro': return <Sparkles className="w-12 h-12 text-white" />;
      case 'photo': return <ImageIcon className="w-12 h-12 text-white" />;
      case 'video': return <Video className="w-12 h-12 text-white" />;
      case 'message': return <Heart className="w-12 h-12 text-white" />;
      case 'outro': return <Star className="w-12 h-12 text-white" />;
      default: return <Film className="w-12 h-12 text-white" />;
    }
  };

  const getThemeColors = () => {
    switch (data?.content?.theme) {
      case 'classic': return 'from-gray-700 to-gray-900';
      case 'modern': return 'from-blue-600 to-purple-700';
      case 'warm': return 'from-orange-500 to-red-600';
      case 'celebration': return 'from-green-500 to-teal-600';
      default: return 'from-gray-700 via-[#425586] to-gray-900';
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
            <div className="w-full h-full rounded-full border-4 border-gray-200 border-t-[#425586]"></div>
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
          <Film className="w-20 h-20 mx-auto mb-4 text-gray-400" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">No Video Memorial Found</h2>
          <p className="text-gray-600">Please create a video obituary first.</p>
        </div>
      </div>
    );
  }

  const userName = data?.user?.name || "A Beloved Soul";
  const birthDate = data?.user?.birthDate;
  const deathDate = data?.user?.deathDate;
  const location = data?.user?.location;
  const description = data?.content?.description || "";
  const segments = segmentsList;
  const hasSegments = hasSegmentsList;
  const videoUrl = data?.content?.selectedMedia?.downloadUrl ||
    (typeof data?.content?.selectedMedia === 'string' ? `/api/v1/media/file/${data.content.selectedMedia}` : '');

  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-gray-900 via-[#425586] to-[#7B68EE] overflow-hidden">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-16">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full mb-6 border border-white/20">
              <Film className="w-4 h-4 text-white" />
              <span className="text-sm font-medium text-white">Video Memorial</span>
            </div>
            <h1 className="text-4xl md:text-7xl font-bold text-white mb-4 tracking-tight">
              In Loving Memory
            </h1>
            <p className="text-2xl md:text-3xl text-white/90 font-light italic mb-6">{userName}</p>

            <div className="flex flex-wrap justify-center gap-6 text-white/80">
              {birthDate && deathDate && (
                <div className="flex items-center gap-2 bg-black/20 px-4 py-2 rounded-lg backdrop-blur-sm">
                  <Calendar className="w-4 h-4 text-blue-300" />
                  <span className="font-medium">
                    {new Date(birthDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} -
                    {new Date(deathDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
              )}
              {location && (
                <div className="flex items-center gap-2 bg-black/20 px-4 py-2 rounded-lg backdrop-blur-sm">
                  <MapPin className="w-4 h-4 text-red-300" />
                  <span className="font-medium">{location}</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Player Main Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="max-w-5xl mx-auto relative group"
            ref={containerRef}
            onMouseMove={handleMouseMove}
          >
            <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10">
              {data?.content?.backgroundMusic && (
                <audio ref={audioRef} src={data.content.backgroundMusic} loop />
              )}

              {hasSegments ? (
                /* Segmented Player */
                <div className={`w-full h-full bg-gradient-to-br ${getThemeColors()} flex items-center justify-center relative`}>
                  <AnimatePresence mode="wait">
                    {isPlayingSegments && activeSegment ? (
                      <motion.div
                        key={currentSegmentIndex}
                        initial={
                          activeSegment.transition === 'slide' ? { x: '100%', opacity: 0 }
                            : activeSegment.transition === 'zoom' ? { scale: 1.4, opacity: 0 }
                              : { opacity: 0 }
                        }
                        animate={
                          activeSegment.transition === 'slide' ? { x: 0, opacity: 1 }
                            : activeSegment.transition === 'zoom' ? { scale: 1, opacity: 1 }
                              : { opacity: 1 }
                        }
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="w-full h-full flex items-center justify-center p-0 text-center relative"
                      >
                        {/* 1. Background Layer */}
                        {(() => {
                          const bg = activeSegment.edits?.backgrounds?.find((b: any) => currentLocalTime >= b.startTime && currentLocalTime <= b.endTime);
                          if (!bg || bg.backgroundScreen === 'none') return null;

                          return (
                            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                              {bg.backgroundScreen.startsWith('/') ? (
                                <div className="w-full h-full relative">
                                  <img
                                    src={bg.backgroundScreen}
                                    className="w-full h-full object-cover opacity-90"
                                    alt="Environment"
                                  />
                                  <div className="absolute inset-0 bg-black/40" />
                                </div>
                              ) : (
                                <div
                                  className="absolute inset-0 opacity-50 transition-colors duration-500"
                                  style={{ backgroundColor: BACKGROUND_COLOR_MAP[bg.backgroundScreen] || bg.backgroundScreen }}
                                />
                              )}
                            </div>
                          );
                        })()}

                        {/* 2. Media Content & Clipping Frames */}
                        <div className={`flex-1 w-full h-full flex items-center justify-center overflow-hidden relative z-10 p-6 lg:p-12`}>
                          {(() => {
                            const f = activeSegment.type === 'photo'
                              ? activeSegment.edits?.frames?.find((f: any) => currentLocalTime >= f.startTime && currentLocalTime <= f.endTime)
                              : null;
                            const shapeClass = f && f.frameShape !== 'none'
                              ? `frame-${f.frameShape} overflow-hidden`
                              : '';
                            const hasMedia = !!activeSegment.mediaUrl;
                            const hasText = !!(activeSegment.title || activeSegment.content);

                            return (
                              <div className={`relative w-full h-full flex items-center justify-center transition-all duration-500 ${shapeClass}`}>
                                {hasMedia ? (
                                  activeSegment.type === 'video' ? (
                                    <video
                                      src={activeSegment.mediaUrl}
                                      autoPlay
                                      className="max-w-full max-h-[80%] object-contain relative z-10 rounded-2xl shadow-2xl"
                                      muted
                                      playsInline
                                    />
                                  ) : (
                                    <img
                                      src={activeSegment.mediaUrl}
                                      alt={activeSegment.title}
                                      className={`${f && f.frameShape !== 'none' ? 'w-full h-full object-cover' : 'max-w-full max-h-full object-contain'} relative z-10 transition-all duration-500 drop-shadow-2xl`}
                                    />
                                  )
                                ) : (
                                  <div className={`text-center text-white max-w-2xl px-6 relative z-10`}>
                                    <div className="mb-6">{getSegmentIcon(activeSegment.type)}</div>
                                    {activeSegment.title && <h3 className="text-3xl md:text-5xl font-bold mb-4 drop-shadow-lg">{activeSegment.title}</h3>}
                                    {activeSegment.content && <p className="text-xl md:text-2xl opacity-90 leading-relaxed font-light">{activeSegment.content}</p>}
                                  </div>
                                )}

                                {/* Text overlay for segments that have media — shows title & content on top of the media */}
                                {hasMedia && hasText && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3, duration: 0.6 }}
                                    className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none"
                                  >
                                    <div className="bg-gradient-to-t from-black/80 via-black/50 to-transparent px-6 pb-6 pt-16 lg:px-10 lg:pb-8 lg:pt-20">
                                      {activeSegment.title && (
                                        <h3 className="text-xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg">
                                          {activeSegment.title}
                                        </h3>
                                      )}
                                      {activeSegment.content && (
                                        <p className="text-sm md:text-lg text-white/90 leading-relaxed font-light line-clamp-3 drop-shadow-md">
                                          {activeSegment.content}
                                        </p>
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </div>
                            );
                          })()}
                        </div>

                        {/* 3. Graphics Layer */}
                        <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none">
                          {activeSegment.edits?.graphics?.filter((g: any) => currentLocalTime >= g.startTime && currentLocalTime <= g.endTime).map((g: any) => (
                            <div
                              key={g.id}
                              className="absolute"
                              style={{
                                left: `${g.x}%`, top: `${g.y}%`,
                                width: `${g.width}px`, height: `${g.height}px`,
                                transform: `translate(-50%, -50%) rotate(${g.rotation}deg) scale(${g.scale})`,
                                transformOrigin: 'center'
                              }}
                            >
                              {g.url && (
                                <img src={g.url} className="w-full h-full object-contain drop-shadow-lg" alt="graphic" />
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      <div className="text-center text-white p-12">
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                          <Film className="w-12 h-12" />
                        </div>
                        <h2 className="text-4xl md:text-6xl font-bold mb-4">{data?.content?.title || 'In Loving Memory'}</h2>
                        <p className="text-xl md:text-2xl opacity-80 mb-10">{data?.content?.subtitle || 'Press play to begin the memorial'}</p>
                        <button
                          onClick={handleStartSegments}
                          className="px-10 py-5 bg-white text-[#425586] rounded-full font-bold text-xl hover:scale-105 transition-transform shadow-2xl flex items-center gap-3 mx-auto"
                        >
                          <Play className="w-6 h-6 fill-current" />
                          Watch Memorial
                        </button>
                      </div>
                    )}
                  </AnimatePresence>

                  {/* Segment Controls Overlay */}
                  <AnimatePresence>
                    {isPlayingSegments && showControls && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent flex flex-col gap-4"
                      >
                        <div className="flex justify-between items-center text-white">
                          <p className="font-bold text-lg tracking-wide">{activeSegment.title}</p>
                          <p className="font-mono bg-white/10 px-3 py-1 rounded-full text-sm">{formatTime(currentGlobalTime)} / {formatTime(totalDuration)}</p>
                        </div>
                        <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-white transition-all duration-100 ease-linear"
                            style={{ width: `${totalDuration > 0 ? (currentGlobalTime / totalDuration) * 100 : 0}%` }}
                          />
                        </div>
                        <div className="flex justify-center gap-6 mt-2">
                          <button
                            onClick={() => currentSegmentIndex > 0 && playSegment(currentSegmentIndex - 1)}
                            disabled={currentSegmentIndex <= 0}
                            className="p-3 bg-white/10 rounded-full hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <ChevronUp className="-rotate-90 w-6 h-6 text-white" />
                          </button>
                          <button onClick={handleStopSegments} className="px-8 py-3 bg-red-500 rounded-xl font-bold text-white flex items-center gap-2 hover:bg-red-600">
                            <Square className="w-4 h-4 fill-white" /> Stop
                          </button>
                          <button
                            onClick={() => currentSegmentIndex < segmentsList.length - 1 ? playSegment(currentSegmentIndex + 1) : handleStopSegments()}
                            disabled={currentSegmentIndex >= segmentsList.length - 1}
                            className="p-3 bg-white/10 rounded-full hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <ChevronDown className="-rotate-90 w-6 h-6 text-white" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : videoUrl ? (
                /* Single Video Player */
                <>
                  <video
                    ref={videoRef}
                    src={videoUrl}
                    className="w-full h-full object-contain"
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
                                <PictureInPicture2 className="w-5 h-5 text-white" />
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
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition pointer-events-auto group"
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
                                <RotateCcw className="w-6 h-6 text-white" />
                              </button>
                              <button
                                onClick={() => handleSkip(10)}
                                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                              >
                                <RotateCw className="w-6 h-6 text-white" />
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
                                      min="0" max="1" step="0.1"
                                      value={volume}
                                      onChange={handleVolumeChange}
                                      className="w-20 h-1 accent-white"
                                    />
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={handlePictureInPicture} className="p-2 hover:bg-white/10 rounded-lg"><PictureInPicture2 className="w-6 h-6" /></button>
                              <button onClick={handleFullscreen} className="p-2 hover:bg-white/10 rounded-lg"><Maximize className="w-6 h-6" /></button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                /* Empty Video State — no segments and no video URL */
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                  <div className="text-center text-white/70 p-12">
                    <Film className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">No Video Available</h3>
                    <p className="text-sm">This memorial does not have a video attached yet.</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content Section */}
      <div className="bg-[#f8faff] py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Column: Description & Tributes */}
            <div className="lg:col-span-2 space-y-12">
              <section className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-blue-900/5">
                <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                  <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />
                  Life Journey
                </h2>
                <p className="text-xl text-gray-700 leading-relaxed whitespace-pre-wrap font-light">
                  {description}
                </p>
              </section>
            </div>

            {/* Memorial Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid md:grid-cols-4 gap-4 mb-12"
            >
              {/* <button
              onClick={handleLike}
              className="p-6 bg-gradient-to-br from-red-50 to-pink-50 rounded-xl hover:shadow-lg transition group"
            >
              <Heart className={`w-8 h-8 mx-auto mb-3 text-red-500 group-hover:scale-110 transition-transform ${
                isLiked ? 'fill-current' : ''
              }`} />
              <p className="font-semibold text-gray-800">Send Love</p>
              <p className="text-sm text-gray-600 mt-1">{likeCount} people</p>
            </button> */}

              <button
                onClick={() => setShowShareModal(true)}
                className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl hover:shadow-lg transition group"
              >
                <Share2 className="w-8 h-8 mx-auto mb-3 text-blue-500 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-gray-800">Share Memorial</p>
                <p className="text-sm text-gray-600 mt-1">Spread memories</p>
              </button>


              <button
                onClick={() => setShowTributeModal(true)}
                className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl hover:shadow-lg transition group">
                <MessageCircle className="w-8 h-8 mx-auto mb-3 text-green-500 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-gray-800">Leave Tribute</p>
                <p className="text-sm text-gray-600 mt-1">Share thoughts</p>
              </button>

              {/* <button className="p-6 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl hover:shadow-lg transition group">
              <Star className="w-8 h-8 mx-auto mb-3 text-purple-500 group-hover:scale-110 transition-transform" />
              <p className="font-semibold text-gray-800">Memories</p>
              <p className="text-sm text-gray-600 mt-1">View gallery</p>
            </button> */}
            </motion.div>

            {data?._id && (
              <TributeSection obituaryId={data._id} currentUser={currentUser} showModal={showTributeModal}
                setShowModal={setShowTributeModal} />
            )}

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
            </motion.div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowShareModal(false)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              className="bg-white rounded-[3rem] w-full max-w-sm p-10 relative z-10"
            >
              <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">Share Legacy</h3>
              <div className="space-y-4">
                <button
                  onClick={handleShare}
                  className="w-full p-5 bg-blue-50 text-blue-700 rounded-2xl hover:bg-blue-100 transition-colors flex items-center justify-center gap-3 font-bold text-lg"
                >
                  <LinkIcon className="w-6 h-6" />
                  Copy Link
                </button>
                <button
                  className="w-full p-5 bg-gray-50 text-gray-700 rounded-2xl hover:bg-gray-100 transition-colors flex items-center justify-center gap-3 font-bold text-lg"
                  onClick={() => {
                    const url = data?.publicSlug && data?.type
                      ? urlService.getObituaryUrl(data.publicSlug, data.type)
                      : window.location.href;
                    urlService.shareUrl(url, `Memorial for ${userName}`, description);
                  }}
                >
                  <Share2 className="w-6 h-6" />
                  System Share
                </button>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full mt-8 p-5 bg-gray-900 text-white rounded-2xl hover:bg-black transition-colors font-bold"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .video-slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          background: white;
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 0 10px rgba(0,0,0,0.5);
          border: 3px solid #425586;
        }
        .video-slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: white;
          border-radius: 50%;
          cursor: pointer;
          border: 3px solid #425586;
          box-shadow: 0 0 10px rgba(0,0,0,0.5);
        }
      `}</style>
    </div>
  );
}
