"use client";

import { useRef, useState, useEffect, useMemo, useCallback } from "react";
import {
  Play,
  Pause,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Share2,
  Heart,
  Film,
  Calendar,
  MapPin,
  SkipBack,
  SkipForward,
  Video,
  Star,
  MessageCircle,
  RotateCcw,
  RotateCw,
  PictureInPicture2,
  Sparkles,
  Image as ImageIcon,
  Link as LinkIcon,
  Copy,
  X,
  Flower2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import { urlService } from "@/app/utils/urlService";
import { getAccurateVideoDuration } from "@/app/utils/helpers";
import { BrandingWatermark } from "../shared/Watermark";
import TributeSection from "./TributeSection";
import { getUserInfoData } from "@/app/store/reducers/life.selector";
import { useSelector } from "react-redux";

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

interface VideoObituaryProps {
  data: any;
  loading: boolean;
  userPlan?: any;
  isPublic?: boolean;
}

export default function VideoObituary({ data, loading, userPlan, isPublic = false }: VideoObituaryProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showTributeModal, setShowTributeModal] = useState(false);
  const [isHoveringProgress, setIsHoveringProgress] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentUser = useSelector(getUserInfoData);

  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isPlayingSegments, setIsPlayingSegments] = useState(false);
  const [isPausedSegments, setIsPausedSegments] = useState(false);
  const [currentGlobalTime, setCurrentGlobalTime] = useState(0);
  const playLoopRef = useRef<number | null>(null);
  const segmentVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prevVolumeRef = useRef(1);
  const seekingRef = useRef(false);
  const currentTimeRef = useRef(0);
  const segProgressFillRef = useRef<HTMLDivElement>(null);
  const segSeekKnobRef = useRef<HTMLDivElement>(null);
  const segTimeDisplayRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (duration > 0) {
        setCurrentTime(video.currentTime);
        setProgress((video.currentTime / duration) * 100);
      }
    };
    const handleLoadedMetadata = () => {
      // Use seek trick for WebM blobs that report wrong duration
      if (video.src) {
        getAccurateVideoDuration(video.src).then((d) => {
          if (d > 0) setDuration(d);
        });
      } else if (Number.isFinite(video.duration) && video.duration > 0) {
        setDuration(video.duration);
      }
    };
    const handleEnded = () => setIsPlaying(false);
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);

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
  }, [duration]);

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
    if (videoRef.current) videoRef.current.currentTime += seconds;
  };

  const handleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (!isFullscreen) {
      (container.requestFullscreen || (container as any).webkitRequestFullscreen)?.call(container);
    } else {
      document.exitFullscreen?.();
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
    } catch { /* PiP not supported */ }
  };

  const handleSliderChange = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    const bar = progressBarRef.current;
    if (!video || !bar) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    video.currentTime = pct * (duration || 0);
  };

  const handleSegmentSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = progressBarRef.current;
    if (!bar || totalDuration <= 0) return;
    const rect = bar.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const newTime = pct * totalDuration;
    seekingRef.current = true;
    currentTimeRef.current = newTime;
    setCurrentGlobalTime(newTime);
    updateSegmentProgressDOM(newTime);
    const idx = segmentStartTimes.findIndex((start: number, i: number) => {
      const end = start + (segmentsList[i].duration || 5);
      return newTime >= start && newTime < end;
    });
    if (idx !== -1) setCurrentSegmentIndex(idx);
  };

  const toggleMute = useCallback(() => {
    if (isMuted) {
      setVolume(prevVolumeRef.current);
      if (videoRef.current) videoRef.current.volume = prevVolumeRef.current;
      if (audioRef.current) audioRef.current.volume = prevVolumeRef.current;
    } else {
      prevVolumeRef.current = volume;
      setVolume(0);
      if (videoRef.current) videoRef.current.volume = 0;
      if (audioRef.current) audioRef.current.volume = 0;
    }
    setIsMuted(!isMuted);
  }, [isMuted, volume]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    setIsMuted(v === 0);
    if (videoRef.current) videoRef.current.volume = v;
    if (audioRef.current) audioRef.current.volume = v;
  };

  const formatTime = useCallback((time: number) => {
    if (isNaN(time)) return "0:00";
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }, []);

  const segmentsList = useMemo(() => data?.content?.segments || [], [data?.content?.segments]);
  const totalDuration = useMemo(() =>
    segmentsList.reduce((acc: number, s: any) => acc + (s.duration || 5), 0), [segmentsList]);

  const audioMode = data?.content?.audioMode ?? 'music';
  const playMusic = audioMode === 'music' || audioMode === 'both';
  const playVideoSound = audioMode === 'video' || audioMode === 'both';
  const musicVol = Math.max(0, Math.min(1, data?.content?.musicVolume ?? 0.7));
  const videoVol = Math.max(0, Math.min(1, data?.content?.videoVolume ?? 1));

  const updateSegmentProgressDOM = useCallback((time: number) => {
    const pct = totalDuration > 0 ? (time / totalDuration) * 100 : 0;
    if (segProgressFillRef.current) {
      segProgressFillRef.current.style.width = `${pct}%`;
    }
    if (segSeekKnobRef.current) {
      segSeekKnobRef.current.style.left = `calc(${pct}% - 6px)`;
    }
    if (segTimeDisplayRef.current) {
      segTimeDisplayRef.current.textContent = `${formatTime(time)} / ${formatTime(totalDuration)}`;
    }
  }, [totalDuration, formatTime]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Memorial link copied to clipboard!');
    setShowShareModal(false);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying || (isPlayingSegments && !isPausedSegments)) setShowControls(false);
    }, 3000);
  };

  const hasSegmentsList = useMemo(() => segmentsList.length > 0, [segmentsList]);

  const segmentStartTimes = useMemo(() => {
    let t = 0;
    return segmentsList.map((s: any) => { const start = t; t += (s.duration || 5); return start; });
  }, [segmentsList]);

  useEffect(() => {
    if (isPlayingSegments) {
      const idx = segmentStartTimes.findIndex((start: number, i: number) => {
        const end = start + (segmentsList[i].duration || 5);
        return currentGlobalTime >= start && currentGlobalTime < end;
      });
      if (idx !== -1 && idx !== currentSegmentIndex) setCurrentSegmentIndex(idx);
    }
  }, [currentGlobalTime, isPlayingSegments, segmentStartTimes, currentSegmentIndex, segmentsList]);

  const activeSegment = segmentsList[currentSegmentIndex];
  const activeSegmentStartTime = segmentStartTimes[currentSegmentIndex] || 0;
  const currentLocalTime = Math.max(0, currentGlobalTime - activeSegmentStartTime);
  const isVideoSegment = activeSegment?.type === 'video';

  useEffect(() => {
    if (!isPlayingSegments && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [isPlayingSegments]);

  useEffect(() => {
    if (isPausedSegments && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPausedSegments]);

  useEffect(() => {
    if (playMusic && isPlayingSegments && !isPausedSegments && audioRef.current) {
      audioRef.current.volume = musicVol;
      audioRef.current.play().catch(console.error);
    }
  }, [playMusic, musicVol, isPlayingSegments, isPausedSegments]);

  useEffect(() => {
    const vid = segmentVideoRef.current;
    if (!vid || !activeSegment || activeSegment.type !== 'video') {
      seekingRef.current = false;
      return;
    }
    if (seekingRef.current || Math.abs(vid.currentTime - currentLocalTime) > 0.3) {
      vid.currentTime = currentLocalTime;
      if (seekingRef.current) {
        const onSeeked = () => { seekingRef.current = false; };
        vid.addEventListener('seeked', onSeeked, { once: true });
        setTimeout(() => { seekingRef.current = false; }, 500);
      }
    }
    if (playVideoSound) vid.volume = videoVol;
    const shouldPlay = isPlayingSegments && !isPausedSegments;
    if (shouldPlay) {
      vid.play().catch(() => { setIsPausedSegments(true); });
    } else {
      vid.pause();
    }
  }, [isPlayingSegments, isPausedSegments, activeSegment?.id, currentSegmentIndex, currentLocalTime, isVideoSegment, playVideoSound, videoVol]);

  useEffect(() => {
    if (!isPlayingSegments || isPausedSegments) {
      if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
      return;
    }
    let lastTime = performance.now();
    const loop = (time: number) => {
      const delta = (time - lastTime) / 1000;
      lastTime = time;

      const vid = segmentVideoRef.current;
      const seg = segmentsList[currentSegmentIndex];
      const segStart = segmentStartTimes[currentSegmentIndex] ?? 0;
      const segDur = seg?.duration ?? 5;

      if (seg?.type === 'video' && vid) {
        if (!seekingRef.current && !vid.seeking) {
          currentTimeRef.current = segStart + vid.currentTime;
        }
        if (!vid.seeking && (vid.ended || vid.currentTime >= segDur - 0.05)) {
          const nextTime = segStart + segDur + 0.01;
          if (nextTime >= totalDuration) {
            currentTimeRef.current = 0;
            setIsPlayingSegments(false);
            setIsPausedSegments(false);
            setCurrentGlobalTime(0);
            if (segmentVideoRef.current) segmentVideoRef.current.currentTime = 0;
            if (audioRef.current) {
              audioRef.current.pause();
              audioRef.current.currentTime = 0;
            }
          } else {
            currentTimeRef.current = nextTime;
            setCurrentGlobalTime(nextTime);
          }
        } else {
          setCurrentGlobalTime(currentTimeRef.current);
        }
      } else {
        currentTimeRef.current += delta;
        if (currentTimeRef.current >= totalDuration) {
          currentTimeRef.current = 0;
          setIsPlayingSegments(false);
          setIsPausedSegments(false);
          setCurrentGlobalTime(0);
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
          }
        } else {
          setCurrentGlobalTime(currentTimeRef.current);
        }
      }

      updateSegmentProgressDOM(currentTimeRef.current);
      playLoopRef.current = requestAnimationFrame(loop);
    };
    playLoopRef.current = requestAnimationFrame(loop);
    return () => { if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current); };
  }, [isPlayingSegments, isPausedSegments, totalDuration, currentSegmentIndex, segmentsList, segmentStartTimes, updateSegmentProgressDOM]);

  const handleStartSegments = () => {
    currentTimeRef.current = 0;
    setCurrentGlobalTime(0);
    setIsPlayingSegments(true);
    setIsPausedSegments(false);
    updateSegmentProgressDOM(0);
    if (playMusic && audioRef.current) {
      audioRef.current.volume = musicVol;
      audioRef.current.play().catch(console.error);
    }
  };

  const handleToggleSegments = () => {
    if (isPausedSegments) {
      setIsPausedSegments(false);
      if (playMusic && audioRef.current) {
        audioRef.current.volume = musicVol;
        audioRef.current.play().catch(console.error);
      }
    } else {
      setIsPausedSegments(true);
      if (audioRef.current) audioRef.current.pause();
    }
  };

  const handleStopSegments = () => {
    setIsPlayingSegments(false);
    setIsPausedSegments(false);
    currentTimeRef.current = 0;
    setCurrentGlobalTime(0);
    updateSegmentProgressDOM(0);
    if (audioRef.current) audioRef.current.pause();
  };

  const playSegment = (index: number) => {
    if (index < 0 || index >= segmentsList.length) { handleStopSegments(); return; }
    seekingRef.current = true;
    currentTimeRef.current = segmentStartTimes[index];
    setCurrentSegmentIndex(index);
    setCurrentGlobalTime(segmentStartTimes[index]);
    updateSegmentProgressDOM(segmentStartTimes[index]);
  };

  const getSegmentIcon = (type: string) => {
    const cls = "w-10 h-10 text-white/90";
    switch (type) {
      case 'intro': return <Sparkles className={cls} />;
      case 'photo': return <ImageIcon className={cls} />;
      case 'video': return <Video className={cls} />;
      case 'message': return <Heart className={cls} />;
      case 'outro': return <Star className={cls} />;
      default: return <Film className={cls} />;
    }
  };

  const getThemeColors = () => {
    switch (data?.content?.theme) {
      case 'classic': return 'from-slate-800 to-slate-950';
      case 'modern': return 'from-blue-700 to-indigo-900';
      case 'warm': return 'from-amber-700 to-rose-900';
      case 'celebration': return 'from-emerald-700 to-teal-900';
      default: return 'from-[#2a3a5c] via-[#3d5280] to-[#1e2d4d]';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[600px] bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="text-center">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }} className="w-16 h-16 mx-auto mb-6">
            <div className="w-full h-full rounded-full border-[3px] border-white/10 border-t-white/80" />
          </motion.div>
          <p className="text-white/60 font-medium tracking-wide text-sm uppercase">Loading Memorial</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center min-h-[600px] bg-gradient-to-b from-slate-900 to-slate-800">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
            <Film className="w-10 h-10 text-white/30" />
          </div>
          <h2 className="text-2xl font-semibold text-white/80 mb-2">No Video Memorial Found</h2>
          <p className="text-white/40">Please create a video obituary first.</p>
        </div>
      </div>
    );
  }

  const userName = data?.user?.name || "A Beloved Soul";
  const birthDate = data?.user?.birthDate;
  const deathDate = data?.user?.deathDate;
  const location = data?.user?.location;
  const description = data?.content?.description || "";
  const hasSegments = hasSegmentsList;
  const videoUrl = data?.content?.selectedMedia?.downloadUrl ||
    (typeof data?.content?.selectedMedia === 'string' ? `/api/v1/media/file/${data.content.selectedMedia}` : '');

  const segmentProgressPct = totalDuration > 0 ? (currentGlobalTime / totalDuration) * 100 : 0;

  return (
    <div className="w-full bg-[#f5f7fb]">
      {/* ── Cinematic Hero ── */}
      <div className="relative bg-[#0f172a] overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a] via-[#1a2744] to-[#0f172a]" />
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 md:pt-14 md:pb-20">
          {/* Header Info */}
          <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-8 md:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/[0.06] backdrop-blur-sm rounded-full mb-5 border border-white/[0.08]">
              <Film className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-medium text-blue-300 tracking-widest uppercase">Video Memorial</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-3 tracking-tight leading-tight">
              In Loving Memory
            </h1>
            <p className="text-xl sm:text-2xl md:text-3xl text-white/70 font-light mb-5">{userName}</p>

            <div className="flex flex-wrap justify-center gap-3 text-sm">
              {birthDate && deathDate && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.06] rounded-full text-white/60 border border-white/[0.06]">
                  <Calendar className="w-3.5 h-3.5 text-blue-400/70" />
                  {new Date(birthDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })} &ndash; {new Date(deathDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              )}
              {location && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/[0.06] rounded-full text-white/60 border border-white/[0.06]">
                  <MapPin className="w-3.5 h-3.5 text-rose-400/70" />
                  {location}
                </span>
              )}
            </div>
          </motion.div>

          {/* ── Player Container ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="max-w-[960px] mx-auto"
            ref={containerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => { if (isPlaying || (isPlayingSegments && !isPausedSegments)) setShowControls(false); }}
          >
            <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl shadow-black/60 ring-1 ring-white/[0.08]">
              {data?.content?.backgroundMusic && (
                <audio ref={audioRef} src={data.content.backgroundMusic} loop preload="none" />
              )}

              {hasSegments ? (
                /* ─── Segmented Player ─── */
                <div className={`w-full h-full bg-gradient-to-br ${getThemeColors()} flex items-center justify-center relative`}>
                  <style jsx>{`
                    :global(.frame-rounded) { border-radius: 1rem; }
                    :global(.frame-circle) { border-radius: 50%; aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                    :global(.frame-vignette::after) { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 80px rgba(0,0,0,0.8); pointer-events: none; z-index: 50; }
                    :global(.frame-cross) { clip-path: polygon(40% 0%, 60% 0%, 60% 40%, 100% 40%, 100% 60%, 60% 60%, 60% 100%, 40% 100%, 40% 60%, 0% 60%, 0% 40%, 40% 40%); aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                    :global(.frame-halo) { border-radius: 50%; box-shadow: 0 0 30px 10px rgba(255,255,255,0.5); aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                  `}</style>
                  <AnimatePresence mode="wait">
                    {isPlayingSegments && activeSegment ? (
                      <motion.div
                        key={currentSegmentIndex}
                        initial={
                          activeSegment.transition === 'slide' ? { x: '100%', opacity: 0 }
                            : activeSegment.transition === 'zoom' ? { scale: 1.3, opacity: 0 }
                              : { opacity: 0 }
                        }
                        animate={
                          activeSegment.transition === 'slide' ? { x: 0, opacity: 1 }
                            : activeSegment.transition === 'zoom' ? { scale: 1, opacity: 1 }
                              : { opacity: 1 }
                        }
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="w-full h-full flex items-center justify-center text-center relative"
                      >
                        {/* Background Layer */}
                        {(() => {
                          const bg = activeSegment.edits?.backgrounds?.find((b: any) => currentLocalTime >= b.startTime && currentLocalTime <= b.endTime);
                          if (!bg || bg.backgroundScreen === 'none') return null;
                          return (
                            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                              {bg.backgroundScreen.startsWith('/') ? (
                                <div className="w-full h-full relative">
                                  <img src={bg.backgroundScreen} className="w-full h-full object-cover opacity-90" alt="" />
                                  <div className="absolute inset-0 bg-black/40" />
                                </div>
                              ) : (
                                <div className="absolute inset-0 opacity-50 transition-colors duration-500"
                                  style={{ backgroundColor: BACKGROUND_COLOR_MAP[bg.backgroundScreen] || bg.backgroundScreen }} />
                              )}
                            </div>
                          );
                        })()}

                        {/* Media Content */}
                        <div className="flex-1 w-full h-full flex items-center justify-center overflow-hidden relative z-10 p-4 sm:p-6 lg:p-10">
                          {(() => {
                            const f = (activeSegment.type === 'photo' || activeSegment.type === 'video')
                              ? activeSegment.edits?.frames?.find((fr: any) => currentLocalTime >= fr.startTime && currentLocalTime <= fr.endTime)
                              : null;
                            const shapeClass = f && f.frameShape !== 'none' ? `frame-${f.frameShape} overflow-hidden` : '';
                            const hasMedia = !!activeSegment.mediaUrl;
                            const hasText = !!(activeSegment.title || activeSegment.content);
                            const mt = activeSegment.edits?.mediaTransform ?? { scale: 1, positionX: 50, positionY: 50 };

                            return (
                              <div className={`relative flex items-center justify-center transition-all duration-500 ${shapeClass ? 'max-w-full max-h-full self-center overflow-hidden' : 'w-full h-full'} ${shapeClass}`}>
                                {hasMedia ? (
                                  activeSegment.type === 'video' ? (
                                    <div className="w-full h-full overflow-hidden relative z-10">
                                      <video
                                        ref={segmentVideoRef}
                                        src={activeSegment.mediaUrl}
                                        className={`w-full h-full object-cover shadow-2xl relative z-10 transition-all duration-500 ${f && f.frameShape !== 'none' ? 'rounded-[inherit]' : 'rounded-xl'}`}
                                        style={{ transform: `scale(${mt.scale})`, transformOrigin: `${mt.positionX}% ${mt.positionY}%`, objectPosition: `${mt.positionX}% ${mt.positionY}%`, ...(f && f.frameShape !== 'none' ? { borderRadius: 'inherit' } : {}) }}
                                        muted={!playVideoSound}
                                        playsInline
                                      />
                                    </div>
                                  ) : (
                                    <div className="w-full h-full overflow-hidden relative z-10">
                                      <img src={activeSegment.mediaUrl} alt={activeSegment.title || ''}
                                        className={`w-full h-full object-cover relative z-10 transition-all duration-500 drop-shadow-2xl ${f && f.frameShape !== 'none' ? 'rounded-[inherit]' : 'rounded-xl'}`}
                                        style={{ transform: `scale(${mt.scale})`, transformOrigin: `${mt.positionX}% ${mt.positionY}%`, objectPosition: `${mt.positionX}% ${mt.positionY}%`, ...(f && f.frameShape !== 'none' ? { borderRadius: 'inherit' } : {}) }} />
                                    </div>
                                  )
                                ) : (
                                  <div className="text-center text-white max-w-2xl px-4 relative z-10">
                                    <div className="mb-5 inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm">
                                      {getSegmentIcon(activeSegment.type)}
                                    </div>
                                    {activeSegment.title && <h3 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 drop-shadow-lg">{activeSegment.title}</h3>}
                                    {activeSegment.content && <p className="text-base sm:text-lg md:text-xl opacity-80 leading-relaxed font-light">{activeSegment.content}</p>}
                                  </div>
                                )}

                                {hasMedia && hasText && (
                                  <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
                                    className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none">
                                    <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent px-5 pb-5 pt-14 sm:px-8 sm:pb-6 sm:pt-20">
                                      {activeSegment.title && <h3 className="text-lg sm:text-2xl font-bold text-white mb-1 drop-shadow-lg">{activeSegment.title}</h3>}
                                      {activeSegment.content && <p className="text-sm sm:text-base text-white/80 leading-relaxed font-light line-clamp-2">{activeSegment.content}</p>}
                                    </div>
                                  </motion.div>
                                )}
                              </div>
                            );
                          })()}
                        </div>

                        {/* Graphics Layer */}
                        <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none">
                          {activeSegment.edits?.graphics?.filter((g: any) => currentLocalTime >= g.startTime && currentLocalTime <= g.endTime).map((g: any) => (
                            <div key={g.id} className="absolute" style={{
                              left: `${g.x}%`, top: `${g.y}%`,
                              width: `${g.width}px`, height: `${g.height}px`,
                              transform: `translate(-50%, -50%) rotate(${g.rotation}deg) scale(${g.scale})`,
                              transformOrigin: 'center'
                            }}>
                              {g.url && <img src={g.url} className="w-full h-full object-contain drop-shadow-lg" alt="" />}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      /* Idle / Start State */
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-white px-6 py-10 flex flex-col items-center justify-center h-full relative">
                        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                        <motion.div
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                          className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/[0.08] backdrop-blur-md flex items-center justify-center mb-6 ring-1 ring-white/10"
                        >
                          <div className="absolute inset-0 rounded-full bg-white/5 animate-ping" style={{ animationDuration: '2.5s' }} />
                          <Film className="w-9 h-9 sm:w-11 sm:h-11 text-white/80" />
                        </motion.div>
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 relative z-10 tracking-tight">
                          {data?.content?.title || 'In Loving Memory'}
                        </h2>
                        <p className="text-sm sm:text-base md:text-lg text-white/50 mb-8 relative z-10 max-w-md">
                          {data?.content?.subtitle || 'Press play to begin the memorial'}
                        </p>
                        <button
                          onClick={handleStartSegments}
                          className="relative z-10 group inline-flex items-center gap-3 px-8 py-4 bg-white text-[#2a3a5c] rounded-full font-semibold text-base hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 shadow-xl"
                        >
                          <Play className="w-5 h-5 fill-current" />
                          Watch Memorial
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* ── Segment Controls Overlay ── */}
                  <AnimatePresence>
                    {isPlayingSegments && showControls && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 z-40 pointer-events-none"
                      >
                        {/* Top info bar */}
                        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/60 to-transparent p-4 pointer-events-auto">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-white/50 uppercase tracking-wider">Segment {currentSegmentIndex + 1}/{segmentsList.length}</span>
                              {activeSegment?.title && (
                                <>
                                  <span className="text-white/20">|</span>
                                  <span className="text-sm text-white/70 font-medium truncate max-w-[200px]">{activeSegment.title}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Center play/pause tap area */}
                        <button onClick={handleToggleSegments} className="absolute inset-0 w-full h-full pointer-events-auto cursor-pointer z-0" />

                        {/* Center pause indicator on tap */}
                        <AnimatePresence>
                          {isPausedSegments && (
                            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                              <div className="w-20 h-20 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center ring-1 ring-white/10">
                                <Pause className="w-9 h-9 text-white" />
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Bottom controls */}
                        <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
                          <div className="bg-gradient-to-t from-black/80 via-black/50 to-transparent px-4 pt-10 pb-4">
                            {/* Segment dots */}
                            <div className="flex items-center justify-center gap-1 mb-3">
                              {segmentsList.map((_: any, i: number) => {
                                const segStart = segmentStartTimes[i];
                                const segEnd = segStart + (segmentsList[i].duration || 5);
                                const isActive = i === currentSegmentIndex;
                                const isComplete = currentGlobalTime >= segEnd;
                                return (
                                  <button key={i} onClick={() => playSegment(i)}
                                    className={`h-1 rounded-full transition-all duration-300 ${isActive ? 'w-8 bg-white' : isComplete ? 'w-4 bg-white/50' : 'w-4 bg-white/20'}`}
                                  />
                                );
                              })}
                            </div>

                            {/* Progress bar */}
                            <div
                              ref={progressBarRef}
                              className="w-full h-1 bg-white/15 rounded-full cursor-pointer group/prog mb-3 relative"
                              onClick={handleSegmentSeek}
                              onMouseEnter={() => setIsHoveringProgress(true)}
                              onMouseLeave={() => setIsHoveringProgress(false)}
                            >
                              <div className="absolute inset-0 rounded-full overflow-hidden">
                                <div ref={segProgressFillRef} className="h-full bg-white rounded-full"
                                  style={{ width: `${segmentProgressPct}%` }} />
                              </div>
                              <div ref={segSeekKnobRef} className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg transition-opacity duration-150 ${isHoveringProgress ? 'opacity-100' : 'opacity-0'}`}
                                style={{ left: `calc(${segmentProgressPct}% - 6px)` }} />
                            </div>

                            {/* Control buttons row */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <button onClick={() => currentSegmentIndex > 0 && playSegment(currentSegmentIndex - 1)}
                                  disabled={currentSegmentIndex <= 0}
                                  className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                  <SkipBack className="w-4 h-4 text-white" />
                                </button>
                                <button onClick={handleToggleSegments}
                                  className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors mx-1">
                                  {isPausedSegments
                                    ? <Play className="w-5 h-5 text-white ml-0.5" />
                                    : <Pause className="w-5 h-5 text-white" />}
                                </button>
                                <button onClick={() => currentSegmentIndex < segmentsList.length - 1 ? playSegment(currentSegmentIndex + 1) : handleStopSegments()}
                                  disabled={currentSegmentIndex >= segmentsList.length - 1}
                                  className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                                  <SkipForward className="w-4 h-4 text-white" />
                                </button>

                                {/* Volume */}
                                <div className="relative ml-1 group/vol"
                                  onMouseEnter={() => setShowVolumeSlider(true)}
                                  onMouseLeave={() => setShowVolumeSlider(false)}>
                                  <button onClick={toggleMute} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                                    {isMuted || volume === 0
                                      ? <VolumeX className="w-4 h-4 text-white/70" />
                                      : <Volume2 className="w-4 h-4 text-white/70" />}
                                  </button>
                                  <AnimatePresence>
                                    {showVolumeSlider && (
                                      <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 80 }} exit={{ opacity: 0, width: 0 }}
                                        className="absolute left-full top-1/2 -translate-y-1/2 ml-1 overflow-hidden">
                                        <input type="range" min="0" max="1" step="0.05" value={volume} onChange={handleVolumeChange}
                                          className="w-20 h-1 accent-white cursor-pointer" />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span ref={segTimeDisplayRef} className="text-xs text-white/50 font-mono tabular-nums mr-1">
                                  {formatTime(currentGlobalTime)} / {formatTime(totalDuration)}
                                </span>
                                <button onClick={handleFullscreen} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                                  {isFullscreen ? <Minimize className="w-4 h-4 text-white/70" /> : <Maximize className="w-4 h-4 text-white/70" />}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : videoUrl ? (
                /* ─── Single Video Player ─── */
                <>
                  <video ref={videoRef} src={videoUrl} className="w-full h-full object-contain" onClick={handlePlayPause} playsInline />

                  <AnimatePresence>
                    {showControls && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                        className="absolute inset-0 pointer-events-none">

                        {/* Top bar */}
                        <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto">
                          <div className="flex items-center justify-between p-3 sm:p-4">
                            <div>
                              <h3 className="font-semibold text-white text-sm sm:text-base">{userName}</h3>
                              <p className="text-[11px] sm:text-xs text-white/50">Memorial Video</p>
                            </div>
                            <div className="flex gap-1.5">
                              <button onClick={handlePictureInPicture}
                                className="p-2 bg-white/10 backdrop-blur-sm rounded-lg hover:bg-white/20 transition-colors">
                                <PictureInPicture2 className="w-4 h-4 text-white/80" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Center play button */}
                        {!isPlaying && (
                          <button onClick={handlePlayPause}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 bg-white/15 backdrop-blur-md rounded-full flex items-center justify-center
                              hover:bg-white/25 transition-all duration-200 pointer-events-auto group ring-1 ring-white/20">
                            <Play className="w-7 h-7 sm:w-8 sm:h-8 text-white ml-1 group-hover:scale-110 transition-transform" />
                          </button>
                        )}

                        {/* Bottom controls */}
                        <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
                          <div className="bg-gradient-to-t from-black/80 via-black/50 to-transparent px-4 pt-10 pb-3 sm:pb-4">
                            {/* Progress bar */}
                            <div
                              ref={!hasSegments ? progressBarRef : undefined}
                              className="w-full h-1 bg-white/15 rounded-full cursor-pointer mb-3 relative group/prog"
                              onClick={handleSliderChange}
                              onMouseEnter={() => setIsHoveringProgress(true)}
                              onMouseLeave={() => setIsHoveringProgress(false)}
                            >
                              <div className="absolute inset-0 rounded-full overflow-hidden">
                                <div className="h-full bg-white rounded-full transition-[width] duration-100 ease-linear"
                                  style={{ width: `${progress}%` }} />
                              </div>
                              <div className={`absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg transition-opacity duration-150 ${isHoveringProgress ? 'opacity-100' : 'opacity-0'}`}
                                style={{ left: `calc(${progress}% - 6px)` }} />
                            </div>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleSkip(-10)} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                                  <RotateCcw className="w-4 h-4 text-white" />
                                </button>
                                <button onClick={handlePlayPause} className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-colors mx-1">
                                  {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white ml-0.5" />}
                                </button>
                                <button onClick={() => handleSkip(10)} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                                  <RotateCw className="w-4 h-4 text-white" />
                                </button>

                                {/* Volume */}
                                <div className="relative ml-1"
                                  onMouseEnter={() => setShowVolumeSlider(true)}
                                  onMouseLeave={() => setShowVolumeSlider(false)}>
                                  <button onClick={toggleMute} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                                    {isMuted || volume === 0
                                      ? <VolumeX className="w-4 h-4 text-white/70" />
                                      : <Volume2 className="w-4 h-4 text-white/70" />}
                                  </button>
                                  <AnimatePresence>
                                    {showVolumeSlider && (
                                      <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 80 }} exit={{ opacity: 0, width: 0 }}
                                        className="absolute left-full top-1/2 -translate-y-1/2 ml-1 overflow-hidden">
                                        <input type="range" min="0" max="1" step="0.05" value={volume} onChange={handleVolumeChange}
                                          className="w-20 h-1 accent-white cursor-pointer" />
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-xs text-white/50 font-mono tabular-nums mr-1">
                                  {formatTime(currentTime)} / {formatTime(duration)}
                                </span>
                                <button onClick={handlePictureInPicture} className="p-2 rounded-lg hover:bg-white/10 transition-colors hidden sm:block">
                                  <PictureInPicture2 className="w-4 h-4 text-white/70" />
                                </button>
                                <button onClick={handleFullscreen} className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                                  {isFullscreen ? <Minimize className="w-4 h-4 text-white/70" /> : <Maximize className="w-4 h-4 text-white/70" />}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                /* Empty state */
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950">
                  <div className="text-center text-white/50 p-8">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                      <Film className="w-8 h-8 opacity-40" />
                    </div>
                    <h3 className="text-lg font-medium mb-1">No Video Available</h3>
                    <p className="text-sm text-white/30">This memorial does not have a video attached yet.</p>
                  </div>
                </div>
              )}
              <BrandingWatermark className="absolute bottom-4 right-4 z-[100]" showMusicBlurb={true} />
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Content Section ── */}
      <div className="py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">

            {/* Left Column: Description */}
            <div className="lg:col-span-3 space-y-8">
              {description && (
                <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                      <Flower2 className="w-5 h-5 text-amber-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Life Journey</h2>
                  </div>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-[15px]">{description}</p>
                </motion.section>
              )}

              {data?._id && (
                <TributeSection obituaryId={data._id} currentUser={currentUser} showModal={showTributeModal} setShowModal={setShowTributeModal} />
              )}
            </div>

            {/* Right Column: Actions & QR */}
            <div className="lg:col-span-2 space-y-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Honor Their Memory</h3>
                <div className="space-y-3">
                  <button onClick={() => setShowShareModal(true)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors group">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <Share2 className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-sm">Share Memorial</p>
                      <p className="text-xs text-blue-500/70">Spread their story with loved ones</p>
                    </div>
                  </button>

                  <button onClick={() => setShowTributeModal(true)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 bg-emerald-50 text-emerald-700 rounded-xl hover:bg-emerald-100 transition-colors group">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-sm">Leave a Tribute</p>
                      <p className="text-xs text-emerald-500/70">Share your thoughts and memories</p>
                    </div>
                  </button>
                </div>
              </motion.div>

              {/* QR Code */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Scan to Visit</h3>
                <p className="text-xs text-gray-400 mb-4">Share this QR code to remember them</p>
                <div className="inline-block p-3 bg-gray-50 rounded-xl">
                  <QRCode
                    value={data?.publicSlug && data?.type
                      ? urlService.getObituaryUrl(data.publicSlug, data.type)
                      : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data._id || 'preview'}`}
                    size={130}
                    level="H"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Share Modal ── */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowShareModal(false)} />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-2xl w-full max-w-sm p-6 relative z-10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-xl font-bold text-gray-900">Share Memorial</h3>
                <button onClick={() => setShowShareModal(false)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="space-y-3">
                <button onClick={handleShare}
                  className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Copy className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900 text-sm">Copy Link</p>
                    <p className="text-xs text-gray-400">Copy memorial URL to clipboard</p>
                  </div>
                </button>
                <button
                  onClick={() => {
                    const url = data?.publicSlug && data?.type
                      ? urlService.getObituaryUrl(data.publicSlug, data.type)
                      : window.location.href;
                    urlService.shareUrl(url, `Memorial for ${userName}`, description);
                  }}
                  className="w-full flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
                    <Share2 className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900 text-sm">Share via System</p>
                    <p className="text-xs text-gray-400">Use your device's share options</p>
                  </div>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
