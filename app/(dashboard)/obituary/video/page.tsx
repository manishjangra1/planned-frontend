'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';

import appServiceInstance from '@/app/services/AppServices';
import { useObituaryMutation } from '@/app/hooks/obituary/useObituaryMutation';
import dynamic from 'next/dynamic';
const AllMediaDialog = dynamic(() => import('@/app/components/obituary/AllMediaDialog'), { ssr: false });
const VideoEditorInterface = dynamic(() => import('@/app/components/obituary/VideoEditorInterface'), { ssr: false });
import QRCode from '@/app/components/shared/LazyQRCode';
import FeatureGate from '@/app/components/packages/FeatureGate';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import {
    Video, Upload, Mic, MicOff, Camera, CameraOff, Square, Circle,
    Play, Pause, RotateCcw, Download, Music, Image as ImageIcon,
    Plus, Trash2, Edit3, Save, X, ChevronUp, ChevronDown,
    Clock, Calendar, Heart, Star, Film, Volume2, Eye, Sparkles, Layers,
    FileText, Share2, QrCode, Link, Maximize2, Minimize2, Check, Search,
    LayoutList, LayoutGrid
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { urlService } from '@/app/utils/urlService';
import { ObituaryEditorShell } from '@/app/components/obituary/editor';
import { useObituaryKeyboardShortcuts } from '@/app/hooks/obituary/useObituaryKeyboardShortcuts';
import VideoTimelineEditor from '@/app/components/obituary/VideoTimelineEditor';
import { useResponsive } from '@/app/hooks/obituary/useResponsive';
import { useMediaRecorder } from '@/app/hooks/obituary/useMediaRecorder';
import { useVirtualBackground, VIRTUAL_BACKGROUNDS } from '@/app/hooks/obituary/useVirtualBackground';
import { getAccurateVideoDuration } from '@/app/utils/helpers';
import { BrandingWatermark } from '@/app/components/shared/Watermark';

function escapeHtml(str: string): string {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function isSafeMediaUrl(url: string | undefined): boolean {
    if (!url) return false;
    return (
        url.startsWith('http://') ||
        url.startsWith('https://') ||
        url.startsWith('data:image/') ||
        url.startsWith('data:video/') ||
        url.startsWith('data:audio/')
    );
}

import type { VideoSegment, VideoObituary } from '@/app/types/obituary.types';

// ─── Step Definitions ───────────────────────────────────────────────
const STEPS = [
    { id: 'details', label: 'Details', icon: FileText },
    { id: 'story', label: 'Story', icon: Film },
    { id: 'style', label: 'Style', icon: Sparkles },
    { id: 'music', label: 'Music', icon: Music },
    { id: 'preview', label: 'Preview', icon: Eye },
] as const;

// ─── Compact Progress Bar ───────────────────────────────────────────
const StoryProgressBar = ({ currentStep, goToStep, isMobile }: { currentStep: number; goToStep: (s: number) => void; isMobile: boolean }) => (
    <div className={`flex items-center ${isMobile ? 'gap-0.5 px-1 py-2' : 'gap-1 px-4 py-2.5'}`}>
        {STEPS.map((step, i) => {
            const Icon = step.icon;
            const isCompleted = i < currentStep;
            const isActive = i === currentStep;
            return (
                <React.Fragment key={step.id}>
                    {i > 0 && (
                        <div className={`flex-1 h-px transition-colors duration-300 ${isCompleted ? 'bg-indigo-400' : 'bg-stone-200'}`} />
                    )}
                    <button
                        onClick={() => goToStep(i)}
                        className="flex items-center gap-1 group shrink-0"
                        title={step.label}
                    >
                        <div className={`
                            w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 border
                            ${isCompleted
                                ? 'bg-indigo-500 border-indigo-500 text-white'
                                : isActive
                                    ? 'bg-indigo-50 border-indigo-400 text-indigo-600'
                                    : 'bg-white border-stone-200 text-stone-400 group-hover:border-indigo-200'
                            }
                        `}>
                            {isCompleted ? <Check className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                        </div>
                        {!isMobile && (
                            <span className={`text-[10px] font-medium transition-colors ${isCompleted ? 'text-indigo-600' : isActive ? 'text-indigo-600' : 'text-stone-400'
                                }`}>
                                {step.label}
                            </span>
                        )}
                    </button>
                </React.Fragment>
            );
        })}
    </div>
);

// ─── Compact Nav Buttons ────────────────────────────────────────────
const StoryNavButtons = ({ currentStep, goNext, goPrev, onSave, isSaving, isMobile }: {
    currentStep: number; goNext: () => void; goPrev: () => void; onSave: () => void; isSaving: boolean; isMobile: boolean;
}) => (
    <div className={`flex items-center justify-between ${isMobile ? 'mt-3 pt-3' : 'mt-4 pt-3'} border-t border-stone-100`}>
        <button
            onClick={goPrev}
            disabled={currentStep === 0}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${currentStep === 0
                ? 'text-stone-300 cursor-not-allowed'
                : 'text-stone-500 hover:bg-stone-100 border border-stone-200'
                }`}
        >
            Back
        </button>
        {currentStep < 4 ? (
            <button
                onClick={goNext}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-semibold rounded-lg transition-all shadow-sm active:scale-[0.97]"
            >
                Continue
            </button>
        ) : (
            <button
                onClick={onSave}
                disabled={isSaving}
                className="px-4 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-semibold rounded-lg transition-all shadow-sm disabled:opacity-50 active:scale-[0.97]"
            >
                {isSaving ? 'Saving...' : 'Save Memorial'}
            </button>
        )}
    </div>
);

// ─── Background Color Map ───────────────────────────────────────────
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

// ─── VideoPreview Props ─────────────────────────────────────────────
interface VideoPreviewProps {
    videoObituary: VideoObituary;
    getThemeColors: () => string;
    getSegmentIcon: (type: VideoSegment['type']) => React.ReactNode;
    isMobile: boolean;
    isTablet: boolean;
}

// ─── Video Preview Component ────────────────────────────────────────
const VideoPreview = ({ videoObituary, getThemeColors, getSegmentIcon, isMobile, isTablet }: VideoPreviewProps) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentGlobalTime, setCurrentGlobalTime] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const segmentVideoRef = useRef<HTMLVideoElement | null>(null);
    const playLoopRef = useRef<number | null>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const seekingRef = useRef(false);
    const currentTimeRef = useRef(0);
    const progressFillRef = useRef<HTMLDivElement>(null);
    const timeDisplayRef = useRef<HTMLSpanElement>(null);

    const segmentStartTimes = useMemo(() => {
        let t = 0;
        return (videoObituary.segments || []).map((s: any) => {
            const start = t;
            t += (s.duration || 5);
            return start;
        });
    }, [videoObituary.segments]);

    const totalDuration = useMemo(() => {
        return (videoObituary.segments || []).reduce((acc: number, s: any) => acc + (s.duration || 5), 0);
    }, [videoObituary.segments]);

    const currentSegmentIndex = useMemo(() => {
        if (!videoObituary.segments?.length) return 0;
        if (currentGlobalTime >= totalDuration) return videoObituary.segments.length - 1;
        const idx = segmentStartTimes.findIndex((start: number, i: number) => {
            const end = start + (videoObituary.segments[i].duration || 5);
            return currentGlobalTime >= start && currentGlobalTime < end;
        });
        return idx >= 0 ? idx : 0;
    }, [currentGlobalTime, segmentStartTimes, videoObituary.segments, totalDuration]);

    const currentSegment = videoObituary.segments?.[currentSegmentIndex];
    const currentSegmentStartTime = segmentStartTimes[currentSegmentIndex] || 0;
    const currentLocalTime = Math.max(0, currentGlobalTime - currentSegmentStartTime);
    const progressPercent = totalDuration > 0 ? (currentGlobalTime / totalDuration) * 100 : 0;
    const isVideoSegment = currentSegment?.type === 'video';

    const formatTime = useCallback((time: number) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }, []);

    const updateProgressDOM = useCallback((time: number) => {
        const pct = totalDuration > 0 ? (time / totalDuration) * 100 : 0;
        if (progressFillRef.current) {
            progressFillRef.current.style.width = `${pct}%`;
        }
        if (timeDisplayRef.current) {
            timeDisplayRef.current.textContent = `${formatTime(time)} / ${formatTime(totalDuration)}`;
        }
    }, [totalDuration, formatTime]);

    useEffect(() => {
        const vid = segmentVideoRef.current;
        if (!vid || !currentSegment || currentSegment.type !== 'video') {
            return;
        }

        // Only programmatically seek the video when the user is actively scrubbing
        if (seekingRef.current) {
            vid.currentTime = currentLocalTime;
            const onSeeked = () => { seekingRef.current = false; };
            vid.addEventListener('seeked', onSeeked, { once: true });
            setTimeout(() => { seekingRef.current = false; }, 500);
        }

        if (isPlaying) {
            vid.play().catch(() => setIsPlaying(false));
        } else {
            vid.pause();
        }
        const playVideoSound = videoObituary.audioMode === 'video' || videoObituary.audioMode === 'both';
        if (playVideoSound) vid.volume = Math.max(0, Math.min(1, videoObituary.videoVolume ?? 1));
    }, [isPlaying, currentSegment?.id, currentSegmentIndex, currentLocalTime, isVideoSegment, videoObituary.audioMode, videoObituary.videoVolume]);

    const audioMode = videoObituary.audioMode ?? 'music';
    const playMusic = audioMode === 'music' || audioMode === 'both';
    const playVideoSound = audioMode === 'video' || audioMode === 'both';
    const musicVol = Math.max(0, Math.min(1, videoObituary.musicVolume ?? 0.7));
    const videoVol = Math.max(0, Math.min(1, videoObituary.videoVolume ?? 1));

    useEffect(() => {
        if (isPlaying && playMusic) {
            if (audioRef.current) {
                audioRef.current.volume = musicVol;
                if (audioRef.current.paused) audioRef.current.play().catch(() => { });
            }
        } else {
            if (audioRef.current) audioRef.current.pause();
        }
    }, [isPlaying, videoObituary.backgroundMusic, playMusic, musicVol]);

    useEffect(() => {
        if (!isPlaying) {
            if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
            return;
        }

        let lastTime = performance.now();
        const loop = (time: number) => {
            const delta = (time - lastTime) / 1000;
            lastTime = time;

            const vid = segmentVideoRef.current;
            const seg = videoObituary.segments?.[currentSegmentIndex];
            const segStart = segmentStartTimes[currentSegmentIndex] ?? 0;
            const segDur = (seg?.duration ?? 5);

            if (seg?.type === 'video' && vid) {
                if (!seekingRef.current && !vid.seeking) {
                    currentTimeRef.current = segStart + vid.currentTime;
                }
                if (!vid.seeking && (vid.ended || vid.currentTime >= segDur - 0.05)) {
                    const nextTime = segStart + segDur + 0.01;
                    if (nextTime >= totalDuration) {
                        currentTimeRef.current = 0;
                        setIsPlaying(false);
                        setCurrentGlobalTime(0);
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
                    setIsPlaying(false);
                    setCurrentGlobalTime(0);
                    if (audioRef.current) {
                        audioRef.current.pause();
                        audioRef.current.currentTime = 0;
                    }
                } else {
                    setCurrentGlobalTime(currentTimeRef.current);
                }
            }

            updateProgressDOM(currentTimeRef.current);
            playLoopRef.current = requestAnimationFrame(loop);
        };

        playLoopRef.current = requestAnimationFrame(loop);
        return () => {
            if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
        };
    }, [isPlaying, totalDuration, currentSegmentIndex, videoObituary.segments, segmentStartTimes, updateProgressDOM]);

    const togglePlayPause = () => {
        if (!videoObituary.segments || videoObituary.segments.length === 0) return;
        if (isPlaying) {
            setIsPlaying(false);
            if (audioRef.current) {
                audioRef.current.pause();
            }
        } else {
            if (currentGlobalTime >= totalDuration) {
                currentTimeRef.current = 0;
                setCurrentGlobalTime(0);
            }
            setIsPlaying(true);
        }
    };

    const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!progressRef.current || totalDuration <= 0) return;
        const rect = progressRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const fraction = Math.max(0, Math.min(1, clickX / rect.width));
        const newTime = fraction * totalDuration;
        seekingRef.current = true;
        currentTimeRef.current = newTime;
        setCurrentGlobalTime(newTime);
        updateProgressDOM(newTime);
    };

    const jumpToSegment = (index: number) => {
        if (index < 0 || index >= (videoObituary.segments?.length || 0)) return;
        seekingRef.current = true;
        currentTimeRef.current = segmentStartTimes[index];
        setCurrentGlobalTime(segmentStartTimes[index]);
        updateProgressDOM(segmentStartTimes[index]);
        if (!isPlaying) setIsPlaying(true);
    };

    /** When the current segment's video ends, advance to next segment (or stop at end). */
    const handleSegmentVideoEnded = useCallback(() => {
        const segs = videoObituary.segments;
        if (!segs?.length) return;
        const segStart = segmentStartTimes[currentSegmentIndex] ?? 0;
        const segDur = (segs[currentSegmentIndex]?.duration ?? 5);
        const nextTime = segStart + segDur + 0.01;
        if (nextTime >= totalDuration) {
            currentTimeRef.current = 0;
            setCurrentGlobalTime(0);
            setIsPlaying(false);
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
            updateProgressDOM(0);
        } else {
            seekingRef.current = true;
            currentTimeRef.current = nextTime;
            setCurrentGlobalTime(nextTime);
            updateProgressDOM(nextTime);
        }
    }, [currentSegmentIndex, videoObituary.segments, segmentStartTimes, totalDuration]);

    const isValidAudioUrl = videoObituary.backgroundMusic && (
        videoObituary.backgroundMusic.startsWith('http') ||
        videoObituary.backgroundMusic.startsWith('/') ||
        videoObituary.backgroundMusic.startsWith('data:')
    );

    const hasSegments = videoObituary.segments && videoObituary.segments.length > 0;
    const showContent = isPlaying || currentGlobalTime > 0;

    const renderSegmentContent = () => {
        if (!currentSegment) return null;

        const bg = currentSegment.edits?.backgrounds?.find((b: any) => currentLocalTime >= b.startTime && currentLocalTime <= b.endTime);
        const f = (currentSegment.type === 'photo' || currentSegment.type === 'video')
            ? currentSegment.edits?.frames?.find((fr: any) => currentLocalTime >= fr.startTime && currentLocalTime <= fr.endTime)
            : null;
        const shapeClass = f && f.frameShape !== 'none' ? `frame-${f.frameShape} overflow-hidden` : '';

        return (
            <motion.div
                key={currentSegmentIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0"
            >
                {bg && bg.backgroundScreen !== 'none' && (
                    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                        {bg.backgroundScreen.startsWith('/') ? (
                            <div className="w-full h-full relative">
                                <img src={bg.backgroundScreen} className="w-full h-full object-cover opacity-90" alt="Environment" />
                                <div className="absolute inset-0 bg-black/40" />
                            </div>
                        ) : (
                            <div
                                className="absolute inset-0 opacity-50 transition-colors duration-500"
                                style={{ backgroundColor: BACKGROUND_COLOR_MAP[bg.backgroundScreen] || bg.backgroundScreen }}
                            />
                        )}
                    </div>
                )}

                <div className="absolute inset-0 z-10 flex items-center justify-center">
                    <div className={`relative flex items-center justify-center transition-all duration-500 ${shapeClass ? 'max-w-full max-h-full self-center overflow-hidden' : 'w-full h-full'} ${shapeClass}`}>
                        {currentSegment.type === 'photo' && currentSegment.mediaUrl ? (
                            (() => {
                                const mt = currentSegment.edits?.mediaTransform ?? { scale: 1, positionX: 50, positionY: 50 };
                                return (
                                    <div className="w-full h-full overflow-hidden relative z-10">
                                        <img src={currentSegment.mediaUrl} alt={currentSegment.title}
                                            className={`w-full h-full object-cover transition-all duration-500 ${f && f.frameShape !== 'none' ? 'rounded-[inherit]' : ''}`}
                                            style={{ transform: `scale(${mt.scale})`, transformOrigin: `${mt.positionX}% ${mt.positionY}%`, objectPosition: `${mt.positionX}% ${mt.positionY}%`, ...(f && f.frameShape !== 'none' ? { borderRadius: 'inherit' } : {}) }} />
                                    </div>
                                );
                            })()
                        ) : currentSegment.type === 'video' && currentSegment.mediaUrl ? (
                            (() => {
                                const mt = currentSegment.edits?.mediaTransform ?? { scale: 1, positionX: 50, positionY: 50 };
                                return (
                                    <div className="w-full h-full overflow-hidden relative z-10">
                                        <video
                                            key={`segment-video-${currentSegment.id}-${currentSegmentIndex}`}
                                            ref={segmentVideoRef}
                                            src={currentSegment.mediaUrl}
                                            className={`w-full h-full object-cover relative z-10 transition-all duration-500 ${f && f.frameShape !== 'none' ? 'rounded-[inherit]' : ''}`}
                                            style={{ transform: `scale(${mt.scale})`, transformOrigin: `${mt.positionX}% ${mt.positionY}%`, objectPosition: `${mt.positionX}% ${mt.positionY}%`, ...(f && f.frameShape !== 'none' ? { borderRadius: 'inherit' } : {}) }}
                                            muted={!playVideoSound}
                                            playsInline
                                            onEnded={handleSegmentVideoEnded}
                                        />
                                    </div>
                                );
                            })()
                        ) : (
                            <div className={`text-center text-white ${isMobile ? 'max-w-xs px-4' : 'max-w-3xl'} relative z-10`}>
                                {currentSegment.title && (
                                    <h3 className={`${isMobile ? 'text-lg' : 'text-3xl'} font-bold mb-2`}>{currentSegment.title}</h3>
                                )}
                                {currentSegment.content && (
                                    <p className={`${isMobile ? 'text-xs' : 'text-lg'} opacity-90 leading-relaxed`}>{currentSegment.content}</p>
                                )}
                            </div>
                        )}

                        {(currentSegment.type === 'photo' || currentSegment.type === 'video') && currentSegment.mediaUrl && (currentSegment.title || currentSegment.content) && (
                            <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none">
                                <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 pb-4 pt-12 lg:px-10 lg:pb-6 lg:pt-16">
                                    {currentSegment.title && (
                                        <h3 className="text-lg md:text-2xl font-bold text-white mb-1 drop-shadow-lg">{currentSegment.title}</h3>
                                    )}
                                    {currentSegment.content && (
                                        <p className="text-xs md:text-base text-white/90 leading-relaxed font-light line-clamp-2 drop-shadow-md">{currentSegment.content}</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none">
                    {currentSegment.edits?.graphics?.filter((g: any) => currentLocalTime >= g.startTime && currentLocalTime <= g.endTime).map((g: any) => (
                        <div key={g.id} className="absolute"
                            style={{
                                left: `${g.x}%`, top: `${g.y}%`, width: `${g.width}px`, height: `${g.height}px`,
                                transform: `translate(-50%, -50%) rotate(${g.rotation}deg) scale(${g.scale})`, transformOrigin: 'center'
                            }}>
                            {g.url && <img src={g.url} className="w-full h-full object-contain" alt="graphic" />}
                        </div>
                    ))}
                </div>
            </motion.div>
        );
    };

    return (
        <div className="flex flex-col">
            <style jsx>{`
                :global(.frame-rounded) { border-radius: 1rem; }
                :global(.frame-circle) { border-radius: 50%; aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                :global(.frame-vignette::after) { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 80px rgba(0,0,0,0.8); pointer-events: none; z-index: 50; }
                :global(.frame-cross) { clip-path: polygon(40% 0%, 60% 0%, 60% 40%, 100% 40%, 100% 60%, 60% 60%, 60% 100%, 40% 100%, 40% 60%, 0% 60%, 0% 40%, 40% 40%); aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                :global(.frame-halo) { border-radius: 50%; box-shadow: 0 0 30px 10px rgba(255,255,255,0.5); aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
            `}</style>
            {isValidAudioUrl && (
                <audio ref={audioRef} src={videoObituary.backgroundMusic} loop preload="none"
                    onError={() => { }} onLoadedData={() => { }} />
            )}

            {/* Viewport */}
            <div
                className={`aspect-video bg-gradient-to-br ${getThemeColors()} rounded-t-2xl overflow-hidden relative z-0 cursor-pointer`}
                onClick={togglePlayPause}
            >
                <AnimatePresence mode="wait">
                    {showContent && currentSegment ? (
                        renderSegmentContent()
                    ) : (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="w-full h-full flex items-center justify-center"
                        >
                            <div className={`text-center text-white ${isMobile ? 'max-w-xs px-3' : 'max-w-lg px-4'}`}>
                                <div className={`${isMobile ? 'w-14 h-14' : 'w-20 h-20'} mx-auto bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4 border border-white/10`}>
                                    <Film className={`${isMobile ? 'w-7 h-7' : 'w-10 h-10'} opacity-80`} />
                                </div>
                                <h2 className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold mb-2 tracking-tight`}>{videoObituary.title || 'In Loving Memory'}</h2>
                                <p className={`${isMobile ? 'text-xs' : 'text-base'} opacity-70 font-light`}>{videoObituary.subtitle || 'A life well lived'}</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <BrandingWatermark className="absolute bottom-4 right-4 z-[100]" showMusicBlurb={true} />
            </div>

            {/* Player Controls Bar */}
            <div className="bg-stone-900 rounded-b-2xl px-3 py-2.5 space-y-2">
                {/* Progress Bar */}
                <div
                    ref={progressRef}
                    className="group/progress w-full h-1.5 bg-white/10 rounded-full cursor-pointer relative hover:h-2.5 transition-all duration-200"
                    onClick={handleProgressClick}
                >
                    <div
                        ref={progressFillRef}
                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full relative"
                        style={{ width: `${progressPercent}%` }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover/progress:opacity-100 transition-opacity" />
                    </div>
                    {/* Segment markers */}
                    {(videoObituary.segments || []).map((_: any, i: number) => {
                        if (i === 0) return null;
                        const markerPos = totalDuration > 0 ? (segmentStartTimes[i] / totalDuration) * 100 : 0;
                        return (
                            <div key={i} className="absolute top-0 bottom-0 w-px bg-white/20" style={{ left: `${markerPos}%` }} />
                        );
                    })}
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        {/* Prev Segment */}
                        <button
                            onClick={(e) => { e.stopPropagation(); if (currentSegmentIndex > 0) jumpToSegment(currentSegmentIndex - 1); }}
                            disabled={!hasSegments || currentSegmentIndex <= 0}
                            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronUp className="-rotate-90 w-4 h-4" />
                        </button>

                        {/* Play/Pause */}
                        <button
                            onClick={(e) => { e.stopPropagation(); togglePlayPause(); }}
                            disabled={!hasSegments}
                            className={`${isMobile ? 'w-9 h-9' : 'w-10 h-10'} flex items-center justify-center rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed ${isPlaying
                                ? 'bg-white/15 hover:bg-white/25 text-white'
                                : 'bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/30'
                                }`}
                        >
                            {isPlaying ? (
                                <Pause className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'}`} />
                            ) : (
                                <Play className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} ml-0.5`} />
                            )}
                        </button>

                        {/* Next Segment */}
                        <button
                            onClick={(e) => { e.stopPropagation(); if (currentSegmentIndex < (videoObituary.segments?.length || 1) - 1) jumpToSegment(currentSegmentIndex + 1); }}
                            disabled={!hasSegments || currentSegmentIndex >= (videoObituary.segments?.length || 1) - 1}
                            className="p-1.5 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronDown className="-rotate-90 w-4 h-4" />
                        </button>

                        {/* Time Display */}
                        <span ref={timeDisplayRef} className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-white/50 font-mono ml-1.5 tabular-nums`}>
                            {formatTime(currentGlobalTime)} / {formatTime(totalDuration)}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        {/* Music Indicator */}
                        {videoObituary.backgroundMusic && (
                            <div className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded-md">
                                <Music className="w-3 h-3 text-indigo-400" />
                                <span className="text-[10px] text-white/40">Music</span>
                            </div>
                        )}

                        {/* Chapter Info */}
                        {hasSegments && (
                            <div className={`${isMobile ? 'text-[10px]' : 'text-xs'} text-white/40 px-2 py-1 bg-white/5 rounded-md`}>
                                Ch {currentSegmentIndex + 1}/{videoObituary.segments?.length || 0}
                            </div>
                        )}
                    </div>
                </div>

                {/* Chapter Thumbnails */}
                {hasSegments && (videoObituary.segments?.length || 0) > 1 && (
                    <div className="flex gap-1.5 pt-1 overflow-x-auto pb-0.5 scrollbar-none">
                        {videoObituary.segments?.map((seg: any, i: number) => {
                            const isActive = i === currentSegmentIndex;
                            const segProgress = (() => {
                                const segStart = segmentStartTimes[i];
                                const segDur = seg.duration || 5;
                                if (currentGlobalTime < segStart) return 0;
                                if (currentGlobalTime >= segStart + segDur) return 100;
                                return ((currentGlobalTime - segStart) / segDur) * 100;
                            })();
                            return (
                                <button
                                    key={seg.id}
                                    onClick={(e) => { e.stopPropagation(); jumpToSegment(i); }}
                                    className={`flex-shrink-0 relative rounded-lg overflow-hidden transition-all duration-200 ${isMobile ? 'w-16 h-10' : 'w-20 h-12'} ${isActive
                                        ? 'ring-2 ring-indigo-400 ring-offset-1 ring-offset-stone-900 scale-105'
                                        : 'opacity-50 hover:opacity-80'
                                        }`}
                                >
                                    <div className={`absolute inset-0 bg-gradient-to-br ${getThemeColors()} flex items-center justify-center`}>
                                        {getSegmentIcon(seg.type)}
                                    </div>
                                    {seg.mediaUrl && (seg.type === 'photo' || seg.type === 'video') && (
                                        <img
                                            src={seg.mediaUrl}
                                            className="absolute inset-0 w-full h-full object-cover z-[1]"
                                            alt=""
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                        />
                                    )}
                                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/30">
                                        <div className="h-full bg-indigo-400 transition-all duration-150" style={{ width: `${segProgress}%` }} />
                                    </div>
                                    {isActive && (
                                        <div className="absolute inset-0 bg-black/20" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}

                {!hasSegments && (
                    <p className="text-[10px] text-white/30 text-center py-1">Add segments in the Story step to preview</p>
                )}
            </div>
        </div>
    );
};

// ─── Main Page Component ────────────────────────────────────────────
const VideoObituaryPage = () => {
    usePageAccess();

    const mutation = useObituaryMutation({ type: 'video', silentToasts: true });
    const { obituaryId, editingUserId, isSaving } = mutation;
    const videoRef = useRef<HTMLVideoElement>(null);
    const recordedPreviewVideoRef = useRef<HTMLVideoElement>(null);
    const previewErrorRetryRef = useRef(0);

    // ─── Virtual background for recording ─────────────────────────────
    const [selectedRecordingBg, setSelectedRecordingBg] = useState<string>('none');
    const [isCameraActive, setIsCameraActive] = useState(false);

    const {
        isRecording,
        recordedBlob: recordedVideoBlob,
        recordedUrl: recordedVideoUrl,
        recordingTime,
        formatTime: formatRecordingTime,
        stream: recordingStream,
        startRecording: startMediaRecording,
        getStreamOnly,
        startRecordingWithStream,
        stopRecording,
        deleteRecording,
        swapRecordStream,
        stopPreview,
    } = useMediaRecorder({
        constraints: { video: true, audio: true },
        videoBitsPerSecond: 1500000,
        enableTimer: true,
        onError: (err) => {
            console.error('Error starting recording:', err);
            toast.error('Failed to start recording. Please check camera permissions.');
        },
    });

    // Virtual background compositing
    const {
        canvasRef: vbCanvasRef,
        outputStream: vbOutputStream,
        outputStreamRef: vbOutputStreamRef,
        isModelLoading: isVBModelLoading,
        isGraphicsReady: isVBGraphicsReady,
        error: vbError,
        waitUntilReady: vbWaitUntilReady,
    } = useVirtualBackground({
        stream: recordingStream,
        backgroundPath: selectedRecordingBg,
    });

    const startedWithVBStreamRef = useRef(false);
    // Fallback: only swap if we started with raw stream (e.g. graphics timed out) and VB stream appears later.
    useEffect(() => {
        if (isRecording && vbOutputStream && selectedRecordingBg !== 'none' && !startedWithVBStreamRef.current) {
            swapRecordStream(vbOutputStream);
            startedWithVBStreamRef.current = true;
        }
    }, [isRecording, vbOutputStream, selectedRecordingBg, swapRecordStream]);

    // Reset preview error retry when a new recording is shown
    useEffect(() => {
        previewErrorRetryRef.current = 0;
    }, [recordedVideoUrl]);

    const [isLoading, setIsLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [showMediaDialog, setShowMediaDialog] = useState(false);
    const [currentSegmentIndex, setCurrentSegmentIndex] = useState<number | null>(null);
    const [showVideoEditor, setShowVideoEditor] = useState(false);
    const [editingSegmentIndex, setEditingSegmentIndex] = useState<number | null>(null);
    const [isMusicUploading, setIsMusicUploading] = useState(false);
    const [musicDialogOpen, setMusicDialogOpen] = useState(false);
    const [musicViewMode, setMusicViewMode] = useState<'list' | 'cards'>('list');
    const [isRecordingExpanded, setIsRecordingExpanded] = useState(false);
    const musicFileRef = useRef<HTMLInputElement>(null);

    const { isMobile, isTablet, isDesktop } = useResponsive();


    const [isFullscreen, setIsFullscreen] = useState(false);

    const goToStep = (step: number) => { if (step >= 0 && step <= 4) setCurrentStep(step); };
    const goNext = () => goToStep(currentStep + 1);
    const goPrev = () => goToStep(currentStep - 1);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsFullscreen(false); };
        if (isFullscreen) { document.body.style.overflow = 'hidden'; window.addEventListener('keydown', handleEsc); }
        else { document.body.style.overflow = 'auto'; }
        return () => { document.body.style.overflow = 'auto'; window.removeEventListener('keydown', handleEsc); };
    }, [isFullscreen]);

    const [videoObituary, setVideoObituary] = useState<VideoObituary>({
        title: 'In Loving Memory',
        subtitle: 'A Life Well Lived',
        segments: [{ id: '1', type: 'intro', title: 'Opening', content: 'A beautiful life remembered', duration: 5, transition: 'fade' }],
        backgroundMusic: '',
        audioMode: 'both',
        musicVolume: 0.7,
        videoVolume: 1,
        createdBy: '',
        theme: 'classic'
    });

    const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
    const savedSnapshotRef = useRef<string | null>(null);

    useEffect(() => {
        const current = JSON.stringify(videoObituary);
        if (savedSnapshotRef.current === null) { savedSnapshotRef.current = current; return; }
        if (current !== savedSnapshotRef.current && saveStatus !== 'saving') { setSaveStatus('unsaved'); }
    }, [videoObituary]);

    useObituaryKeyboardShortcuts({
        onUndo: () => { },
        onRedo: () => { },
        onSave: () => { saveVideoObituary(); },
        onPreview: () => setCurrentStep(currentStep === 4 ? 0 : 4),
    });

    const templates = [
        {
            name: 'Classic Memorial',
            desc: 'Traditional tribute — opening, photos, messages, farewell',
            theme: 'classic',
            gradient: 'from-stone-600 to-stone-800',
            segments: [
                { type: 'intro', title: 'In Loving Memory', content: 'Celebrating a life well lived' },
                { type: 'photo', title: 'Early Years', content: 'Childhood memories' },
                { type: 'photo', title: 'Family Life', content: 'Cherished moments together' },
                { type: 'video', title: 'Messages', content: 'Words from loved ones' },
                { type: 'outro', title: 'Forever in Our Hearts', content: 'Rest in peace' }
            ]
        },
        {
            name: 'Celebration of Life',
            desc: 'Joyful celebration — adventures, happy moments, legacy',
            theme: 'celebration',
            gradient: 'from-emerald-500 to-teal-600',
            segments: [
                { type: 'intro', title: 'Celebrating Life', content: 'Joy and memories' },
                { type: 'photo', title: 'Adventures', content: 'Life\'s journey' },
                { type: 'video', title: 'Happy Moments', content: 'Laughter and love' },
                { type: 'message', title: 'Legacy', content: 'Impact and inspiration' },
                { type: 'outro', title: 'Live On', content: 'In our hearts forever' }
            ]
        }
    ];

    const musicOptions = [
        { id: 'peaceful', name: 'Peaceful Journey', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', mood: 'calm' },
        { id: 'classical', name: 'Classical Tribute', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', mood: 'elegant' },
        { id: 'spiritual', name: 'Amazing Grace', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', mood: 'spiritual' },
        { id: 'uplifting', name: 'Celebration', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', mood: 'joyful' },
        { id: 'reflective', name: 'Reflections', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', mood: 'serene' },
        { id: 'eternal', name: 'Eternal Rest', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', mood: 'solemn' },
        { id: 'nature', name: 'Natures Whispers', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', mood: 'peaceful' },
        { id: 'memory', name: 'Fond Memories', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', mood: 'nostalgic' },
    ];

    const themeOptions = [
        { id: 'classic', name: 'Classic', desc: 'Timeless grays', gradient: 'from-gray-700 to-gray-900' },
        { id: 'modern', name: 'Modern', desc: 'Blue-purple', gradient: 'from-blue-600 to-purple-700' },
        { id: 'warm', name: 'Warm', desc: 'Sunset tones', gradient: 'from-orange-500 to-red-600' },
        { id: 'celebration', name: 'Celebration', desc: 'Green vitality', gradient: 'from-green-500 to-teal-600' },
        { id: 'serene', name: 'Serene', desc: 'Calming teals', gradient: 'from-teal-600 to-emerald-800' },
        { id: 'twilight', name: 'Twilight', desc: 'Deep indigo', gradient: 'from-indigo-800 to-blue-900' },
        { id: 'midnight', name: 'Midnight', desc: 'Slate & onyx', gradient: 'from-slate-800 to-stone-950' },
        { id: 'rose', name: 'Rose', desc: 'Elegant pinks', gradient: 'from-rose-500 to-pink-700' },
        { id: 'ocean', name: 'Ocean', desc: 'Deep sea blues', gradient: 'from-cyan-600 to-blue-800' },
        { id: 'emerald', name: 'Emerald', desc: 'Rich greens', gradient: 'from-emerald-600 to-green-900' },
        { id: 'royal', name: 'Royal', desc: 'Purple & gold', gradient: 'from-purple-700 to-amber-600' },
        { id: 'ethereal', name: 'Ethereal', desc: 'Earthy slates', gradient: 'from-slate-400 via-stone-500 to-gray-600' },
    ];

    useEffect(() => { if (videoRef.current) videoRef.current.srcObject = recordingStream; }, [recordingStream]);

    // When showing recorded video, clear live preview so it doesn't hold a dead stream (avoids stuck state on quick start/stop).
    useEffect(() => {
        if (recordedVideoUrl && videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, [recordedVideoUrl]);

    useEffect(() => { fetchVideoObituaryData(); }, []);

    const fetchVideoObituaryData = async () => {
        try {
            setIsLoading(true);
            const record = await mutation.fetch();
            if (record?.content) {
                const content = record.content;
                let loadedData: VideoObituary;
                if (content.segments && Array.isArray(content.segments)) {
                    loadedData = {
                        title: content.title || 'In Loving Memory', subtitle: content.subtitle || 'A Life Well Lived',
                        segments: content.segments, backgroundMusic: content.backgroundMusic || '',
                        audioMode: content.audioMode ?? 'music',
                        musicVolume: content.musicVolume ?? 0.7,
                        videoVolume: content.videoVolume ?? 1,
                        createdBy: content.createdBy || '', theme: content.theme || 'classic',
                        publicSlug: record.publicSlug || '', type: record.type || 'video'
                    };
                } else {
                    const defaultSegment: VideoSegment = {
                        id: '1', type: 'video', title: 'Memorial Video', content: content.description || '',
                        duration: 30, mediaUrl: content.selectedMedia?.downloadUrl || '', transition: 'fade'
                    };
                    loadedData = {
                        title: 'In Loving Memory', subtitle: 'A Life Well Lived', segments: [defaultSegment],
                        backgroundMusic: '', audioMode: 'both', musicVolume: 0.7, videoVolume: 1,
                        createdBy: '', theme: 'classic',
                        publicSlug: record.publicSlug || '', type: record.type || 'video'
                    };
                }
                setVideoObituary(loadedData);
                savedSnapshotRef.current = JSON.stringify(loadedData);
            }
        } catch (err) { console.error('Error fetching video obituary:', err); }
        finally { setIsLoading(false); }
    };

    useEffect(() => {
        if (!recordingStream && !isRecording) {
            setIsCameraActive(false);
        }
    }, [recordingStream, isRecording]);

    const handleEnableCamera = async () => {
        try {
            setIsCameraActive(true);
            await getStreamOnly();
            toast.success('Camera preview enabled');
        } catch (err) {
            setIsCameraActive(false);
            console.error('Failed to enable camera:', err);
            toast.error('Failed to enable camera. Please check your browser camera permissions.');
        }
    };

    const handleDisableCamera = () => {
        stopPreview();
        setIsCameraActive(false);
        toast.info('Camera preview disabled');
    };

    const startRecording = async () => {
        try {
            let activeStream = recordingStream;
            if (!activeStream) {
                activeStream = await getStreamOnly();
                setIsCameraActive(true);
            }
            if (selectedRecordingBg === 'none') {
                startedWithVBStreamRef.current = false;
                startRecordingWithStream(activeStream);
                toast.success('Recording started');
                return;
            }
            const compositeStream = vbOutputStreamRef.current;
            if (compositeStream) {
                startedWithVBStreamRef.current = true;
                startRecordingWithStream(compositeStream);
                toast.success('Recording started');
            } else {
                startedWithVBStreamRef.current = false;
                startRecordingWithStream(activeStream);
                toast.warning('Virtual background not fully loaded. Recording with camera only.');
            }
        } catch (err) {
            console.error('Recording start failed:', err);
        }
    };

    const handleSaveRecordedVideo = async () => {
        if (!recordedVideoBlob) return;
        try {
            const loadingToast = toast.loading('Uploading recorded video to gallery...');
            const mimeType = recordedVideoBlob.type || 'video/webm';
            const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
            const file = new File([recordedVideoBlob], `memorial-message-${Date.now()}.${ext}`, { type: mimeType });

            // Get accurate duration via seek trick (WebM blobs report wrong metadata)
            let accurateDuration = recordingTime || 30;
            try {
                const realDur = await getAccurateVideoDuration(file);
                if (realDur > 0) accurateDuration = Math.ceil(realDur);
            } catch { /* fall back to timer value */ }

            const formData = new FormData();
            formData.append("title", "Personal Memorial Message");
            formData.append("description", "Recorded via Video Memorial Creator");
            formData.append("contentType", "video");
            formData.append("file", file);
            formData.append("clientDuration", String(accurateDuration));
            const uploadResponse = await appServiceInstance.addMedia(formData);
            if (uploadResponse?.status === 201 || uploadResponse?.status === 200) {
                const uploadedMedia = uploadResponse.data.data;
                const mediaUrl = uploadedMedia?.downloadUrl || uploadedMedia?.url || uploadedMedia?.file?.downloadUrl;
                if (!mediaUrl) console.warn('Could not retrieve downloadUrl from response', uploadResponse);
                const newSegment: VideoSegment = {
                    id: Date.now().toString(), type: 'video', title: 'Personal Message',
                    content: 'Recorded personal message', duration: accurateDuration, mediaUrl: mediaUrl || recordedVideoUrl, transition: 'fade'
                };
                setVideoObituary(prev => ({ ...prev, segments: [...prev.segments, newSegment] }));
                toast.dismiss(loadingToast);
                toast.success('Video uploaded to gallery and added to timeline!');
                deleteRecording();
            } else { toast.dismiss(loadingToast); toast.error(uploadResponse?.data?.message || 'Failed to upload video to gallery'); }
        } catch (error) { console.error('Error uploading video:', error); toast.dismiss(); toast.error('Error uploading video'); }
    };

    const addSegment = (type: VideoSegment['type']) => {
        setVideoObituary(prev => ({
            ...prev, segments: [...prev.segments, {
                id: Date.now().toString(), type, title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} segment`, content: '', duration: 5, transition: 'fade'
            }]
        }));
    };

    const removeSegment = (id: string) => {
        setVideoObituary(prev => ({ ...prev, segments: prev.segments.filter(seg => seg.id !== id) }));
    };

    const updateSegment = (id: string, updates: Partial<VideoSegment>) => {
        setVideoObituary(prev => ({ ...prev, segments: prev.segments.map(seg => seg.id === id ? { ...seg, ...updates } : seg) }));
    };

    const handleMusicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 50 * 1024 * 1024) { toast.error('Audio file must be under 50MB'); return; }
        if (!file.type.startsWith('audio/')) { toast.error('Please select an audio file'); return; }
        try {
            setIsMusicUploading(true);
            const loadingToast = toast.loading('Uploading audio...');
            const formData = new FormData();
            formData.append('title', file.name.replace(/\.[^/.]+$/, ''));
            formData.append('description', 'Custom background music for video obituary');
            formData.append('contentType', 'audio');
            formData.append('file', file);
            const uploadResponse = await appServiceInstance.addMedia(formData);
            if (uploadResponse?.status === 201 || uploadResponse?.status === 200) {
                const uploadedMedia = uploadResponse.data.data;
                const mediaUrl = uploadedMedia?.downloadUrl || uploadedMedia?.url || uploadedMedia?.file?.downloadUrl;
                if (mediaUrl) { setVideoObituary(prev => ({ ...prev, backgroundMusic: mediaUrl })); toast.success('Background music uploaded!', { id: loadingToast }); }
                else { toast.error('Upload succeeded but could not get file URL', { id: loadingToast }); }
            } else { toast.error('Failed to upload audio', { id: loadingToast }); }
        } catch { toast.error('Error uploading audio file'); }
        finally { setIsMusicUploading(false); if (musicFileRef.current) musicFileRef.current.value = ''; }
    };

    const moveSegment = (index: number, direction: 'up' | 'down') => {
        const newSegments = [...videoObituary.segments];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex >= 0 && newIndex < newSegments.length) {
            [newSegments[index], newSegments[newIndex]] = [newSegments[newIndex], newSegments[index]];
            setVideoObituary(prev => ({ ...prev, segments: newSegments }));
        }
    };

    const applyTemplate = (template: typeof templates[0]) => {
        const newSegments = template.segments.map((seg, index) => ({
            id: Date.now().toString() + index, type: seg.type as VideoSegment['type'],
            title: seg.title, content: seg.content, duration: 5, transition: 'fade' as const
        }));
        setVideoObituary(prev => ({ ...prev, theme: template.theme as VideoObituary['theme'], segments: newSegments }));
        toast.success(`Applied "${template.name}" template`);
    };

    const exportVideoObituary = (format: 'json' | 'text') => {
        try {
            if (format === 'json') {
                const dataStr = JSON.stringify(videoObituary, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url; link.download = `video-obituary-${obituaryId || 'draft'}.json`; link.click();
                URL.revokeObjectURL(url);
                toast.success('Video obituary data exported successfully!');
            }
        } catch (error) { console.error('Export error:', error); toast.error('Failed to export video obituary'); }
    };

    const generateVideoSummary = () => {
        try {
            let script = `VIDEO OBITUARY SCRIPT\n========================\n\nTitle: ${videoObituary.title}\nSubtitle: ${videoObituary.subtitle}\nTheme: ${videoObituary.theme}\nBackground Music: ${videoObituary.backgroundMusic ? 'Yes' : 'No'}\n\nSEGMENTS:\n---------\n\n`;
            videoObituary.segments.forEach((segment, index) => {
                script += `Segment ${index + 1}: ${segment.title}\nType: ${segment.type}\nDuration: ${segment.duration} seconds\nContent: ${segment.content}\n`;
                if (segment.mediaUrl) script += `Media: ${segment.mediaUrl}\n`;
                script += `\n---\n\n`;
            });
            const totalDuration = videoObituary.segments.reduce((acc, seg) => acc + (seg.duration || 5), 0);
            script += `\nTOTAL DURATION: ${Math.floor(totalDuration / 60)}:${(totalDuration % 60).toString().padStart(2, '0')}\n`;
            const blob = new Blob([script], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url; link.download = `video-obituary-script-${obituaryId || 'draft'}.txt`; link.click();
            URL.revokeObjectURL(url);
            toast.success('Video script generated successfully!');
        } catch (error) { console.error('Generate script error:', error); toast.error('Failed to generate video script'); }
    };

    const blobUrlToBase64 = async (blobUrl: string): Promise<string> => {
        try {
            const response = await fetch(blobUrl);
            const blob = await response.blob();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        } catch (error) { console.error('Error converting blob to base64:', error); return blobUrl; }
    };

    const generateDownloadableVideo = async () => {
        try {
            toast.loading('Generating video presentation...');
            const processedSegments = await Promise.all(
                videoObituary.segments.map(async (segment) => {
                    if (segment.type === 'video' && segment.mediaUrl?.startsWith('blob:')) {
                        const base64Url = await blobUrlToBase64(segment.mediaUrl);
                        return { ...segment, mediaUrl: base64Url };
                    }
                    return segment;
                })
            );

            const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(videoObituary.title)} - ${escapeHtml(videoObituary.subtitle)}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #000; color: white; overflow: hidden; position: relative; }
        .video-container { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; position: relative;
            background: linear-gradient(135deg, ${videoObituary.theme === 'classic' ? '#1e3c72, #2a5298' : videoObituary.theme === 'modern' ? '#667eea, #764ba2' : videoObituary.theme === 'warm' ? '#f093fb, #f5576c' : '#fa709a, #fee140'}); }
        .segment { display: none; animation: fadeIn 0.5s ease-in; text-align: center; padding: 2rem; max-width: 90%; }
        .segment.active { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; }
        .segment h2 { font-size: 3rem; margin-bottom: 1rem; text-shadow: 2px 2px 4px rgba(0,0,0,0.5); }
        .segment p { font-size: 1.5rem; max-width: 800px; line-height: 1.6; text-shadow: 1px 1px 2px rgba(0,0,0,0.5); }
        .segment img, .segment video { max-width: 80%; max-height: 70vh; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); margin-bottom: 20px; }
        .logo { position: absolute; top: 20px; right: 20px; height: 60px; opacity: 0.8; z-index: 10; }
        .controls { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 10px; z-index: 10; }
        .controls button { padding: 10px 20px; background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.3); color: white; border-radius: 5px; cursor: pointer; backdrop-filter: blur(10px); transition: background-color 0.3s; font-size: 14px; }
        .controls button:hover { background: rgba(255,255,255,0.3); }
        .progress-bar { position: absolute; bottom: 0; left: 0; width: 100%; height: 4px; background: rgba(255,255,255,0.2); }
        .progress-fill { height: 100%; background: white; transition: width 1s linear; width: 0; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .title-screen { text-align: center; }
        .title-screen h1 { font-size: 4rem; margin-bottom: 1rem; }
        .title-screen h2 { font-size: 2rem; opacity: 0.9; }
    </style>
</head>
<body>
    <div class="video-container">

        <div class="segment active title-screen" data-duration="5">
            <h1>${escapeHtml(videoObituary.title)}</h1>
            <h2>${escapeHtml(videoObituary.subtitle)}</h2>
        </div>
        ${processedSegments.map((segment) => `
        <div class="segment" data-duration="${Number(segment.duration) || 5}">
            ${segment.type === 'photo' && isSafeMediaUrl(segment.mediaUrl) ? `<img src="${escapeHtml(segment.mediaUrl!)}" alt="${escapeHtml(segment.title)}">` :
                    segment.type === 'video' && isSafeMediaUrl(segment.mediaUrl) ? `<video controls autoplay playsinline ${(videoObituary.audioMode === 'music') ? 'muted' : ''}><source src="${escapeHtml(segment.mediaUrl!)}" type="${segment.mediaUrl!.startsWith('data:video/webm') ? 'video/webm' : 'video/mp4'}"></video>` : ''}
            <h2>${escapeHtml(segment.title)}</h2>
            <p>${escapeHtml(segment.content)}</p>
        </div>`).join('')}
        <div class="segment" data-duration="5"><h2>In Loving Memory</h2><p>Forever in our hearts</p></div>
        <div class="progress-bar"><div class="progress-fill"></div></div>
        <div class="controls">
            <button onclick="previousSegment()">← Previous</button>
            <button onclick="togglePlay()" id="playBtn">▶ Play</button>
            <button onclick="nextSegment()">Next →</button>
            <button onclick="restart()">↺ Restart</button>
            <button onclick="toggleFullscreen()">⛶ Fullscreen</button>
        </div>
    </div>
    ${(videoObituary.audioMode === 'music' || videoObituary.audioMode === 'both') && videoObituary.backgroundMusic && isSafeMediaUrl(videoObituary.backgroundMusic) ? `<audio id="bgMusic" loop><source src="${escapeHtml(videoObituary.backgroundMusic)}" type="audio/mpeg"></audio>` : ''}
    <script>
        let currentSegment=0,isPlaying=false,timer=null;
        const segments=document.querySelectorAll('.segment'),progressFill=document.querySelector('.progress-fill'),playBtn=document.getElementById('playBtn'),bgMusic=document.getElementById('bgMusic');
        function showSegment(i){segments.forEach(s=>s.classList.remove('active'));if(segments[i]){segments[i].classList.add('active');currentSegment=i;progressFill.style.width=((i+1)/segments.length*100)+'%';}}
        function nextSegment(){if(currentSegment<segments.length-1)showSegment(currentSegment+1);else stopPlay();}
        function previousSegment(){if(currentSegment>0)showSegment(currentSegment-1);}
        function play(){isPlaying=true;playBtn.textContent='⏸ Pause';if(bgMusic){bgMusic.volume=${Math.max(0,Math.min(1,videoObituary.musicVolume??0.7))};bgMusic.play().catch(e=>console.error('Audio play failed:',e));}const d=segments[currentSegment].dataset.duration*1000;timer=setTimeout(()=>{if(isPlaying){nextSegment();if(currentSegment<segments.length-1&&isPlaying)play();}},d);}
        function pause(){isPlaying=false;playBtn.textContent='▶ Play';if(bgMusic)bgMusic.pause();if(timer)clearTimeout(timer);}
        function togglePlay(){isPlaying?pause():play();}
        function stopPlay(){pause();showSegment(segments.length-1);}
        function restart(){pause();showSegment(0);}
        function toggleFullscreen(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}
        document.addEventListener('keydown',e=>{switch(e.key){case ' ':e.preventDefault();togglePlay();break;case 'ArrowLeft':previousSegment();break;case 'ArrowRight':nextSegment();break;case 'f':toggleFullscreen();break;case 'Escape':if(document.fullscreenElement)document.exitFullscreen();break;}});
    </script>
</body>
</html>`;

            const blob = new Blob([htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${videoObituary.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-').toLowerCase()}-memorial.html`;
            link.click();
            URL.revokeObjectURL(url);
            toast.dismiss();
            toast.success('Video presentation downloaded! Open the HTML file in any browser to view.');
        } catch (error) { console.error('Video generation error:', error); toast.dismiss(); toast.error('Failed to generate video presentation'); }
    };

    const saveVideoObituary = async () => {
        if (videoObituary.segments.length === 0) { toast.error('Please add at least one segment'); return; }
        setSaveStatus('saving');
        const result = await mutation.save(videoObituary);
        if (result) { setSaveStatus('saved'); savedSnapshotRef.current = JSON.stringify(videoObituary); toast.success(result.isNew ? 'Video obituary created!' : 'Video obituary updated!'); }
        else { setSaveStatus('unsaved'); }
    };

    const getSegmentIcon = (type: VideoSegment['type']) => {
        switch (type) {
            case 'intro': return <Sparkles className="w-5 h-5" />;
            case 'photo': return <ImageIcon className="w-5 h-5" />;
            case 'video': return <Video className="w-5 h-5" />;
            case 'message': return <Heart className="w-5 h-5" />;
            case 'outro': return <Star className="w-5 h-5" />;
            default: return <Film className="w-5 h-5" />;
        }
    };

    const getThemeColors = () => {
        switch (videoObituary.theme) {
            case 'classic': return 'from-stone-700 via-stone-800 to-stone-950';
            case 'modern': return 'from-indigo-600 via-violet-700 to-purple-800';
            case 'warm': return 'from-orange-500 via-rose-500 to-red-600';
            case 'celebration': return 'from-emerald-500 via-teal-600 to-cyan-700';
            case 'serene': return 'from-teal-600 via-emerald-700 to-emerald-900';
            case 'twilight': return 'from-indigo-800 via-blue-900 to-slate-950';
            case 'midnight': return 'from-slate-800 via-stone-900 to-black';
            case 'rose': return 'from-rose-500 via-pink-600 to-pink-800';
            case 'ocean': return 'from-cyan-600 via-blue-700 to-blue-900';
            case 'emerald': return 'from-emerald-600 via-green-700 to-green-900';
            case 'royal': return 'from-purple-700 via-purple-800 to-amber-700';
            case 'ethereal': return 'from-slate-400 via-stone-500 to-gray-700';
            default: return 'from-stone-700 via-stone-800 to-stone-950';
        }
    };

    const segmentTypes: { type: VideoSegment['type']; label: string; icon: any; bg: string }[] = [
        { type: 'intro', label: 'Intro', icon: Sparkles, bg: 'bg-amber-50 text-amber-600 border-amber-200/60' },
        { type: 'photo', label: 'Photo', icon: ImageIcon, bg: 'bg-indigo-50 text-indigo-600 border-indigo-200/60' },
        { type: 'video', label: 'Video', icon: Video, bg: 'bg-emerald-50 text-emerald-600 border-emerald-200/60' },
        { type: 'message', label: 'Message', icon: Heart, bg: 'bg-rose-50 text-rose-600 border-rose-200/60' },
        { type: 'outro', label: 'Closing', icon: Star, bg: 'bg-sky-50 text-sky-600 border-sky-200/60' },
    ];

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    // ─── Step Renderers ─────────────────────────────────────────────

    const renderStepDetails = () => (
        <div className="space-y-8 max-w-6xl mx-auto py-4">
            <div className="flex items-baseline justify-between border-b border-stone-100 pb-4">
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Begin Your Memorial</h2>
                    <p className="text-sm text-stone-500">Set the foundation for your video tribute</p>
                </div>
                <span className="text-xs font-medium text-stone-400 bg-stone-100 px-2 py-1 rounded-full">Step 1 of 5</span>
            </div>

            {/* Title & Subtitle — side by side on desktop */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-2 gap-8'}`}>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-1 block">Memorial Title</label>
                    <input type="text" value={videoObituary.title}
                        onChange={(e) => setVideoObituary(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-4 py-3 text-lg border border-stone-200 rounded-xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/20 outline-none transition-all shadow-sm"
                        placeholder="In Loving Memory" />
                    <p className="text-[10px] text-stone-400">This will be the main title on the opening screen</p>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-stone-500 uppercase tracking-widest mb-1 block">Subtitle / Tagline</label>
                    <input type="text" value={videoObituary.subtitle}
                        onChange={(e) => setVideoObituary(prev => ({ ...prev, subtitle: e.target.value }))}
                        className="w-full px-4 py-3 text-lg border border-stone-200 rounded-xl focus:border-indigo-400 focus:ring-4 focus:ring-indigo-200/20 outline-none transition-all shadow-sm text-stone-600"
                        placeholder="A Life Well Lived" />
                    <p className="text-[10px] text-stone-400">Displayed below the title for additional context</p>
                </div>
            </div>

            {/* Templates */}
            <div className="space-y-4">
                <div className="flex items-center gap-3 mb-2">
                    <label className="text-xs font-bold text-stone-500 uppercase tracking-widest block">Quick Start Template</label>
                    <div className="h-px flex-1 bg-stone-100" />
                </div>

                <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-3'} gap-6`}>
                    {templates.map((template, index) => (
                        <button key={index} onClick={() => applyTemplate(template)}
                            className="text-left p-6 rounded-2xl border border-stone-200 hover:border-indigo-400 hover:shadow-xl transition-all group relative overflow-hidden bg-white"
                            style={{ boxShadow: 'var(--shadow-soft)' }}>
                            <div className={`h-2 w-full absolute top-0 left-0 bg-gradient-to-r ${template.gradient}`} />
                            <div className="mt-2">
                                <div className="flex items-center gap-1.5 mb-3">
                                    {template.segments.slice(0, 5).map((seg, si) => {
                                        const Icon = seg.type === 'intro' ? Sparkles : seg.type === 'photo' ? ImageIcon : seg.type === 'video' ? Video : seg.type === 'message' ? Heart : Star;
                                        return <Icon key={si} className="w-3.5 h-3.5 text-stone-300 group-hover:text-indigo-400 transition-colors" />;
                                    })}
                                    {template.segments.length > 5 && <span className="text-[10px] text-stone-400">+{template.segments.length - 5}</span>}
                                </div>
                                <div className="text-lg font-bold text-stone-800 group-hover:text-indigo-600 transition-colors mb-2">{template.name}</div>
                                <div className="text-sm text-stone-500 leading-relaxed">{template.desc}</div>
                            </div>
                        </button>
                    ))}

                    <button onClick={() => { setVideoObituary(prev => ({ ...prev, segments: [] })); toast.info('Starting with a blank canvas'); }}
                        className="p-6 rounded-2xl border-2 border-dashed border-stone-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all group flex flex-col items-center justify-center text-center bg-white/50">
                        <div className="w-12 h-12 rounded-full bg-stone-50 flex items-center justify-center mb-3 group-hover:bg-indigo-100 transition-colors">
                            <Plus className="w-6 h-6 text-stone-400 group-hover:text-indigo-600 transition-colors" />
                        </div>
                        <div className="text-lg font-bold text-stone-700 group-hover:text-indigo-600 transition-colors">Blank Canvas</div>
                        <p className="text-sm text-stone-500 mt-1">Build your own structure from scratch</p>
                    </button>
                </div>
            </div>
        </div>
    );

    const renderStepStory = () => (
        <div className="space-y-6 max-w-6xl mx-auto py-4">
            <div className="flex items-baseline justify-between border-b border-stone-100 pb-4">
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Tell Their Story</h2>
                    <p className="text-sm text-stone-500">Add photos, videos, and messages to build your timeline</p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full">
                    {videoObituary.segments.length} segment{videoObituary.segments.length !== 1 ? 's' : ''}
                </span>
            </div>

            {/* Add Segment — prominent row */}
            <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-400 uppercase tracking-widest">Add to your story</span>
                    <div className="h-px flex-1 bg-stone-100" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {segmentTypes.map(({ type, label, icon: Icon, bg }) => (
                        <button key={type} onClick={() => addSegment(type)}
                            className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all hover:scale-[1.02] active:scale-95 group shadow-sm ${bg}`}>
                            <div className="p-2 rounded-full bg-white shadow-sm transition-transform group-hover:rotate-6">
                                <Icon className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-bold uppercase tracking-tight">{label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Segment List */}
            <div className="space-y-4">
                <AnimatePresence>
                    {videoObituary.segments && videoObituary.segments.length > 0 ? (
                        videoObituary.segments.map((segment, index) => (
                            <motion.div key={segment.id}
                                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                                className="group relative bg-white rounded-2xl border border-stone-200 hover:border-indigo-400 p-5 transition-all shadow-sm hover:shadow-md">

                                {/* Drag/Index Indicator */}
                                <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-stone-800 text-white text-[10px] font-bold flex items-center justify-center shadow-lg border-2 border-white z-10">
                                    {index + 1}
                                </div>

                                <div className="flex items-start gap-5">
                                    {/* Icon Column */}
                                    <div className="p-4 rounded-xl bg-indigo-50 text-indigo-600 shrink-0 shadow-inner">
                                        {React.cloneElement(getSegmentIcon(segment.type) as React.ReactElement<{ className?: string }>, { className: "w-6 h-6" })}
                                    </div>

                                    {/* Main Content Column */}
                                    <div className="flex-1 min-w-0 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <input type="text" value={segment.title}
                                                onChange={(e) => updateSegment(segment.id, { title: e.target.value })}
                                                className="flex-1 text-lg font-bold text-stone-800 bg-transparent border-b-2 border-transparent focus:border-indigo-400 outline-none transition-all py-1"
                                                placeholder="Enter a title for this segment..." />
                                            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest bg-stone-50 px-2 py-1 rounded">{segment.type}</span>
                                        </div>

                                        <textarea value={segment.content}
                                            onChange={(e) => updateSegment(segment.id, { content: e.target.value })}
                                            className="w-full p-4 text-sm text-stone-600 bg-stone-50/50 border border-stone-100 rounded-xl resize-none focus:border-indigo-400 focus:bg-white outline-none transition-all leading-relaxed"
                                            placeholder="Tell the story or add a description for this part..." rows={2} />

                                        <div className="flex items-center gap-4 flex-wrap pt-1">
                                            {/* Duration Control */}
                                            <div className="flex items-center gap-2 bg-stone-100/50 px-3 py-2 rounded-lg border border-stone-200">
                                                <Clock className="w-4 h-4 text-stone-400" />
                                                <input
                                                    type="number"
                                                    value={segment.duration === undefined || isNaN(segment.duration) ? '' : segment.duration}
                                                    onChange={(e) => {
                                                        const val = e.target.value === '' ? 0 : parseInt(e.target.value);
                                                        updateSegment(segment.id, { duration: val });
                                                    }}
                                                    onBlur={(e) => {
                                                        if (e.target.value === '' || parseInt(e.target.value) < 1) {
                                                            updateSegment(segment.id, { duration: 5 });
                                                        }
                                                    }}
                                                    className="w-14 text-sm text-center font-bold text-indigo-600 bg-transparent outline-none"
                                                    min="1"
                                                    max="600"
                                                />
                                                <span className="text-xs font-bold text-stone-400">seconds</span>
                                            </div>

                                            {/* Media Buttons */}
                                            {(segment.type === 'photo' || segment.type === 'video') && (
                                                <button onClick={() => { setCurrentSegmentIndex(index); setShowMediaDialog(true); }}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-bold text-xs transition-all shadow-sm ${segment.mediaUrl
                                                        ? 'bg-white border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                                                        : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700'
                                                        }`}>
                                                    {segment.mediaUrl ? <ImageIcon className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                                    {segment.mediaUrl ? 'Change Media' : 'Add Gallery Media'}
                                                </button>
                                            )}

                                            {(segment.type === 'video' || segment.type === 'photo') && segment.mediaUrl && (
                                                <button onClick={() => { setEditingSegmentIndex(index); setShowVideoEditor(true); }}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 font-bold text-xs transition-all shadow-sm ${segment.type === 'video'
                                                        ? 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                                                        : 'border-indigo-200 text-indigo-600 hover:bg-indigo-50'
                                                        }`}>
                                                    {segment.type === 'video' ? <Video className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
                                                    {segment.type === 'video' ? 'Crop / Edit Video' : 'Crop / Edit Photo'}
                                                </button>
                                            )}


                                        </div>
                                    </div>

                                    {/* Actions Column */}
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <button onClick={() => moveSegment(index, 'up')} disabled={index === 0}
                                            className="p-2 text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-0 transition-colors">
                                            <ChevronUp className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => moveSegment(index, 'down')} disabled={index === videoObituary.segments.length - 1}
                                            className="p-2 text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg disabled:opacity-0 transition-colors">
                                            <ChevronDown className="w-5 h-5" />
                                        </button>
                                        <div className="flex-1" />
                                        <button onClick={() => removeSegment(segment.id)}
                                            className="p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors group/del">
                                            <X className="w-5 h-5 transition-transform group-hover/del:rotate-90" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-20 bg-stone-50/50 rounded-3xl border-2 border-dashed border-stone-200">
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-stone-100">
                                <Film className="w-10 h-10 text-stone-200" />
                            </div>
                            <h3 className="text-lg font-bold text-stone-700 mb-1">Your story is empty</h3>
                            <p className="text-sm text-stone-400 max-w-xs mx-auto">Use the buttons above to start adding chapters to your video memorial</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Recording — more prominent collapsible */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <button onClick={() => setIsRecordingExpanded(prev => {
                    const next = !prev;
                    if (!next && !isRecording) {
                        stopPreview();
                        setIsCameraActive(false);
                    }
                    return next;
                })}
                    className="w-full flex items-center justify-between px-6 py-5 cursor-pointer hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                            <Camera className="w-5 h-5 text-red-500" />
                        </div>
                        <div className="text-left">
                            <span className="block text-base font-bold text-stone-800">Record a Personal Message</span>
                            <span className="block text-xs text-stone-500">Add a direct video recording to your tribute</span>
                        </div>
                        {isRecording && (
                            <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1.5 px-3 py-1 bg-red-600 text-white rounded-full text-[10px] font-black uppercase animate-pulse shadow-sm">
                                    <span className="w-1.5 h-1.5 bg-white rounded-full" /> LIVE
                                </span>
                                <span className="text-xs font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                                    {formatRecordingTime(recordingTime)}
                                </span>
                            </div>
                        )}
                    </div>
                    <div className={`p-2 rounded-full border border-stone-100 transition-all duration-300 ${isRecordingExpanded ? 'bg-stone-800 text-white rotate-180' : 'text-stone-400'}`}>
                        <ChevronDown className="w-5 h-5" />
                    </div>
                </button>

                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isRecordingExpanded ? 'max-h-[1200px] opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="px-6 pb-6 space-y-5">

                        {/* Virtual Background Selector */}
                        <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                                    <Layers className="w-4 h-4 text-indigo-600" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-stone-800">Virtual Background</h4>
                                    <p className="text-[10px] text-stone-500">Choose a background for your recording — like Zoom!</p>
                                </div>
                                {isVBModelLoading && (
                                    <span className="ml-auto flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-bold">
                                        <div className="w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                                        Loading AI...
                                    </span>
                                )}
                                {vbError && (
                                    <span className="ml-auto text-[10px] text-red-500 font-medium">{vbError}</span>
                                )}
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2">
                                {VIRTUAL_BACKGROUNDS.map((bg) => (
                                    <button
                                        key={bg.path}
                                        onClick={async () => {
                                            setSelectedRecordingBg(bg.path);
                                            if (!isCameraActive) {
                                                setIsCameraActive(true);
                                                try {
                                                    await getStreamOnly();
                                                } catch {
                                                    setIsCameraActive(false);
                                                }
                                            }
                                        }}
                                        className={`relative rounded-xl overflow-hidden border-2 transition-all duration-200 group ${selectedRecordingBg === bg.path
                                            ? 'border-indigo-500 ring-2 ring-indigo-300 scale-105 shadow-lg'
                                            : 'border-stone-200 hover:border-indigo-300 hover:shadow-md'
                                            }`}
                                    >
                                        {bg.path === 'none' ? (
                                            <div className="aspect-video bg-stone-200 flex items-center justify-center">
                                                <X className="w-4 h-4 text-stone-400" />
                                            </div>
                                        ) : bg.path === '__blur__' ? (
                                            <div className="aspect-video bg-gradient-to-br from-stone-300 to-stone-400 flex items-center justify-center">
                                                <Eye className="w-4 h-4 text-white" />
                                            </div>
                                        ) : (
                                            <img
                                                src={bg.preview}
                                                alt={bg.name}
                                                className="w-full aspect-video object-cover group-hover:scale-110 transition-transform duration-300"
                                            />
                                        )}
                                        <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] font-bold text-center py-0.5 truncate px-1">
                                            {bg.name}
                                        </div>
                                        {selectedRecordingBg === bg.path && (
                                            <div className="absolute top-1 right-1 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center shadow-sm">
                                                <Check className="w-2.5 h-2.5 text-white" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Camera Preview */}
                        <div className="aspect-video bg-stone-900 rounded-3xl overflow-hidden shadow-2xl ring-8 ring-stone-900/5 relative">
                            {recordedVideoUrl ? (
                                <video
                                    key={recordedVideoUrl}
                                    ref={recordedPreviewVideoRef}
                                    controls
                                    playsInline
                                    className="w-full h-full object-contain"
                                    onError={() => {
                                        if (previewErrorRetryRef.current === 0) {
                                            previewErrorRetryRef.current = 1;
                                            const el = recordedPreviewVideoRef.current;
                                            if (el) {
                                                el.load();
                                                el.play().catch(() => {});
                                            }
                                        } else {
                                            toast.error('Preview may not be available in this browser. You can still use this recording.');
                                        }
                                    }}
                                    onStalled={() => {
                                        const el = recordedPreviewVideoRef.current;
                                        if (el) {
                                            el.load();
                                            el.play().catch(() => {});
                                        }
                                    }}
                                    onSuspend={() => {
                                        const el = recordedPreviewVideoRef.current;
                                        if (el && el.paused && el.readyState < 3) {
                                            el.load();
                                            el.play().catch(() => {});
                                        }
                                    }}
                                    onPlay={() => {
                                        const el = recordedPreviewVideoRef.current;
                                        if (!el) return;
                                        window.setTimeout(() => {
                                            if (el.paused && document.hasFocus()) {
                                                el.load();
                                                el.play().catch(() => {});
                                            }
                                        }, 400);
                                    }}
                                >
                                    <source src={recordedVideoUrl} type={recordedVideoBlob?.type || 'video/webm'} />
                                </video>
                            ) : !isCameraActive ? (
                                <div className="absolute inset-0 bg-stone-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
                                    <div className="w-16 h-16 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center shadow-inner">
                                        <CameraOff className="w-8 h-8 text-stone-600 animate-pulse" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-white text-base font-bold">Camera is Turned Off</h4>
                                        <p className="text-stone-500 text-xs max-w-sm">
                                            Your camera and microphone are inactive. Click below to enable preview before recording.
                                        </p>
                                    </div>
                                    <button
                                        onClick={handleEnableCamera}
                                        className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-lg hover:shadow-indigo-500/20"
                                    >
                                        Enable Camera Preview
                                    </button>
                                </div>
                            ) : (
                                <>
                                    {/* Canvas for virtual background composited preview */}
                                    <canvas
                                        ref={vbCanvasRef}
                                        className={`w-full h-full object-cover ${selectedRecordingBg !== 'none' ? 'block' : 'hidden'}`}
                                    />
                                    {/* Raw video fallback when no virtual background */}
                                    <video
                                        ref={videoRef}
                                        autoPlay muted playsInline
                                        className={`w-full h-full object-cover ${selectedRecordingBg === 'none' ? 'block' : 'hidden'}`}
                                    />
                                </>
                            )}

                            {/* Recording duration badge (during recording) */}
                            {isRecording && (
                                <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-full text-xs font-black uppercase shadow-lg animate-pulse">
                                        <span className="w-2 h-2 bg-white rounded-full" /> REC
                                    </span>
                                    <span className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-full text-sm font-mono font-bold shadow-lg">
                                        {formatRecordingTime(recordingTime)}
                                    </span>
                                </div>
                            )}

                            {/* Recording duration badge (after recording) */}
                            {recordedVideoUrl && recordingTime > 0 && (
                                <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-full text-xs font-bold shadow-lg">
                                        <Clock className="w-3 h-3" /> Recorded
                                    </span>
                                    <span className="px-3 py-1.5 bg-black/70 backdrop-blur-sm text-white rounded-full text-sm font-mono font-bold shadow-lg">
                                        {formatRecordingTime(recordingTime)}
                                    </span>
                                </div>
                            )}

                            {/* Model loading overlay */}
                            {isVBModelLoading && selectedRecordingBg !== 'none' && !recordedVideoUrl && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
                                    <div className="text-center">
                                        <div className="w-12 h-12 border-3 border-white border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                        <p className="text-white text-sm font-medium">Loading background AI model...</p>
                                        <p className="text-white/60 text-xs mt-1">This may take a moment on first use</p>
                                    </div>
                                </div>
                            )}

                            {!recordedVideoUrl && !isRecording && !isVBModelLoading && isCameraActive && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
                                    <p className="text-white text-sm font-medium">
                                        {selectedRecordingBg !== 'none' ? 'Virtual background active — Camera preview' : 'Camera preview active'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Recording info bar (after recording) */}
                        {recordedVideoUrl && recordingTime > 0 && (
                            <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                                        <Check className="w-4 h-4 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-green-800">Recording Complete</p>
                                        <p className="text-xs text-green-600">Duration: <span className="font-mono font-bold">{formatRecordingTime(recordingTime)}</span> ({recordingTime}s)</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-center items-center gap-4">
                            {recordedVideoUrl ? (
                                <div className="flex items-center gap-3">
                                    <button onClick={deleteRecording}
                                        className="px-6 py-3.5 bg-white text-stone-600 border-2 border-stone-200 rounded-2xl font-bold hover:bg-stone-50 transition-all flex items-center gap-2">
                                        <RotateCcw className="w-4 h-4" /> Try Again
                                    </button>
                                    <button onClick={handleSaveRecordedVideo}
                                        className="px-8 py-3.5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg hover:shadow-indigo-600/20 transition-all flex items-center gap-2 active:scale-95">
                                        <Save className="w-4 h-4" /> Use this recording
                                    </button>
                                </div>
                            ) : !isRecording ? (
                                <div className="flex gap-3">
                                    {!isCameraActive ? (
                                        <button onClick={handleEnableCamera}
                                            className="px-8 py-3.5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg hover:shadow-indigo-600/20 transition-all flex items-center gap-2 active:scale-95">
                                            <Camera className="w-4 h-4" /> Enable Camera Preview
                                        </button>
                                    ) : (
                                        <>
                                            <button onClick={handleDisableCamera}
                                                className="px-6 py-3.5 bg-white text-stone-600 border-2 border-stone-200 rounded-2xl font-bold hover:bg-stone-50 transition-all flex items-center gap-2 active:scale-95">
                                                <CameraOff className="w-4 h-4" /> Turn Off Camera
                                            </button>
                                            <button onClick={startRecording}
                                                disabled={isVBModelLoading && selectedRecordingBg !== 'none'}
                                                className="px-8 py-3.5 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 shadow-lg hover:shadow-red-600/20 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                                <div className="w-3 h-3 bg-white rounded-full animate-pulse" /> Start Recording
                                            </button>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <button onClick={stopRecording}
                                    className="px-8 py-3.5 bg-stone-800 text-white rounded-2xl font-bold hover:bg-stone-950 shadow-lg transition-all flex items-center gap-2 active:scale-95">
                                    <Square className="w-4 h-4 fill-current" /> Finish Recording
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderStepStyle = () => (
        <div className="space-y-8 max-w-6xl mx-auto py-4">
            <div className="flex items-baseline justify-between border-b border-stone-100 pb-4">
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Set the Mood</h2>
                    <p className="text-sm text-stone-500">Choose a theme that reflects their personality and legacy</p>
                </div>
            </div>

            {/* Theme Selection — Horizontal Layout */}
            <div className={`${isMobile ? 'space-y-4' : 'flex flex-col lg:flex-row gap-4 items-start'}`}>
                {/* Theme Swatches — compact cards */}
                <div className={`grid grid-cols-6 gap-2 flex-1 min-w-0`}>
                    {themeOptions.map((theme) => {
                        const isSelected = videoObituary.theme === theme.id;
                        return (
                            <button key={theme.id}
                                onClick={() => { setVideoObituary(prev => ({ ...prev, theme: theme.id as any })); toast.success(`Theme: ${theme.name}`); }}
                                className={`relative text-left rounded-xl overflow-hidden border transition-all duration-300 group ${isSelected
                                    ? 'border-indigo-500 bg-indigo-50/10 shadow-md scale-[1.02]'
                                    : 'border-transparent bg-white hover:bg-stone-50 shadow-sm hover:shadow-md'
                                    }`}>
                                <div className={`h-10 w-full bg-gradient-to-br ${theme.gradient} transition-all duration-500 relative overflow-hidden`}>
                                    <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity">
                                        <div className="absolute top-0 left-0 w-full h-full bg-white/20 -skew-y-12 translate-y-8" />
                                    </div>
                                    {isSelected && (
                                        <div className="absolute top-1 right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md animate-in zoom-in-50 duration-300">
                                            <Check className="w-3 h-3 text-indigo-600" />
                                        </div>
                                    )}
                                </div>
                                <div className="p-2">
                                    <div className="text-xs font-bold text-stone-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{theme.name}</div>
                                    <div className="text-[8px] text-stone-500 leading-tight line-clamp-1">{theme.desc}</div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Live mini preview — compact, limited height */}
                {!isMobile && (
                    <div className="w-full lg:w-32 xl:w-36 shrink-0 sticky top-4">
                        <div className="bg-stone-900 rounded-xl p-1.5 shadow-lg border-2 border-stone-800">
                            <div className="text-[8px] font-black text-stone-500 uppercase tracking-widest mb-1.5 text-center">Live Theme Preview</div>
                            <div className={`w-full aspect-9/16 max-h-44 rounded-lg overflow-hidden bg-gradient-to-br ${getThemeColors()} relative transition-all duration-700 shadow-inner`}
                                style={{ boxShadow: 'var(--shadow-soft)' }}>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-2">
                                    <div className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center mb-2 border border-white/20">
                                        <Film className="w-4 h-4 text-white animate-pulse" />
                                    </div>
                                    <div className="text-xs font-black truncate w-full mb-0.5" style={{ fontFamily: 'var(--font-playfair-display)' }}>{videoObituary.title || 'In Loving Memory'}</div>
                                    <div className="text-[8px] font-medium opacity-80 tracking-wide uppercase">{videoObituary.subtitle || 'Rajesh Kumar'}</div>
                                    <div className="mt-3 w-6 h-0.5 bg-white/30 rounded-full" />
                                </div>
                                <div className="absolute bottom-2 left-0 right-0 px-2">
                                    <div className="h-0.5 w-full bg-white/20 rounded-full overflow-hidden">
                                        <div className="h-full bg-white w-1/2" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-2 p-2 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center gap-1">
                            <Sparkles className="w-3 h-3 text-indigo-500" />
                            <span className="text-[9px] font-bold text-indigo-700 uppercase tracking-widest">
                                Current: <span className="text-stone-900">{videoObituary.theme}</span>
                            </span>
                        </div>
                    </div>
                )}
            </div>


            {/* Timeline Editor */}
            {videoObituary.segments?.length > 0 && (
                <div className="bg-white rounded-[2rem] border border-stone-200 overflow-hidden shadow-sm" style={{ boxShadow: 'var(--shadow-soft)' }}>
                    <div className="flex items-center gap-3 px-8 py-6 border-b border-stone-100 bg-stone-50/50">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <Film className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <span className="block text-lg font-bold text-stone-800 uppercase tracking-tight">Timeline & Graphics Editor</span>
                            <span className="text-xs text-stone-400">{videoObituary.segments.length} segment{videoObituary.segments.length !== 1 ? 's' : ''} total</span>
                        </div>
                        <button onClick={() => setIsFullscreen(!isFullscreen)}
                            className="ml-auto p-3 text-stone-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-stone-200 shadow-sm">
                            <Maximize2 className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-8">
                        <VideoTimelineEditor segments={videoObituary.segments} onUpdateSegment={updateSegment}
                            isFullscreen={isFullscreen} onToggleFullscreen={() => setIsFullscreen(!isFullscreen)} />
                    </div>
                </div>
            )}
        </div>
    );

    const renderStepMusic = () => (
        <div className="space-y-8 max-w-6xl mx-auto py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-stone-100 pb-4">
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Choose the Music</h2>
                    <p className="text-sm text-stone-500">Pick a background track that sets the right emotional tone</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-500 font-medium">View:</span>
                    <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50/80 p-0.5">
                        <button
                            type="button"
                            onClick={() => setMusicViewMode('list')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${musicViewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm border border-stone-200' : 'text-stone-500 hover:text-stone-700'}`}
                            aria-pressed={musicViewMode === 'list'}
                        >
                            <LayoutList className="w-3.5 h-3.5" /> List
                        </button>
                        <button
                            type="button"
                            onClick={() => setMusicViewMode('cards')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${musicViewMode === 'cards' ? 'bg-white text-indigo-600 shadow-sm border border-stone-200' : 'text-stone-500 hover:text-stone-700'}`}
                            aria-pressed={musicViewMode === 'cards'}
                        >
                            <LayoutGrid className="w-3.5 h-3.5" /> Cards
                        </button>
                    </div>
                    <span className={`text-xs font-bold px-4 py-1.5 rounded-full transition-all ${videoObituary.backgroundMusic ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-stone-50 text-stone-400 border border-stone-100'}`}>
                        {videoObituary.backgroundMusic ? 'Music selected' : 'No music'}
                    </span>
                </div>
            </div>

            {/* Audio mix: video sound vs music — saved with obituary, applies everywhere */}
            <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-5 space-y-4">
                <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-sm font-bold text-stone-800">Sound in final video</h3>
                </div>
                <p className="text-xs text-stone-500">Choose whether to hear recorded video sound, background music, or both. This setting is saved and used on the memorial page too.</p>
                <div className="flex flex-wrap gap-2">
                    {[
                        { id: 'video' as const, label: 'Video sound only', icon: Video },
                        { id: 'music' as const, label: 'Music only', icon: Music },
                        { id: 'both' as const, label: 'Video + Music', icon: Volume2 },
                    ].map(({ id, label, icon: Icon }) => {
                        const active = (videoObituary.audioMode ?? 'music') === id;
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => setVideoObituary(prev => ({ ...prev, audioMode: id }))}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${active ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-stone-200 bg-white text-stone-600 hover:border-indigo-200'}`}
                            >
                                <Icon className="w-4 h-4" />
                                {label}
                            </button>
                        );
                    })}
                </div>
                {(videoObituary.audioMode === 'both' || videoObituary.audioMode === 'music') && videoObituary.backgroundMusic && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        {videoObituary.audioMode === 'both' && (
                            <div>
                                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">Video volume</label>
                                <input type="range" min={0} max={100} value={Math.round((videoObituary.videoVolume ?? 1) * 100)}
                                    onChange={e => setVideoObituary(prev => ({ ...prev, videoVolume: Number(e.target.value) / 100 }))}
                                    className="w-full h-2 rounded-full appearance-none bg-stone-200 accent-indigo-600" />
                            </div>
                        )}
                        <div>
                            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">Music volume</label>
                            <input type="range" min={0} max={100} value={Math.round((videoObituary.musicVolume ?? 0.7) * 100)}
                                onChange={e => setVideoObituary(prev => ({ ...prev, musicVolume: Number(e.target.value) / 100 }))}
                                className="w-full h-2 rounded-full appearance-none bg-stone-200 accent-indigo-600" />
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-stretch lg:items-start">
                {/* Left Column: Music List or Grid */}
                <div className={`flex-1 w-full min-h-0 ${musicViewMode === 'list' ? 'flex flex-col max-h-[calc(100vh-24rem)]' : ''}`}>
                    {musicViewMode === 'list' ? (
                        <div className="flex flex-col min-h-0 overflow-y-auto overflow-x-hidden pr-1 -mr-1" style={{ scrollbarGutter: 'stable' }}>
                            <div className="flex flex-col gap-2 py-0.5">
                                {/* No Music — slim list row */}
                                <button onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: '' })); toast.info('Music removed'); }}
                                    className={`w-full py-2.5 px-3 rounded-lg border text-left transition-all group flex items-center gap-3 shrink-0 ${!videoObituary.backgroundMusic
                                        ? 'border-indigo-500 bg-indigo-50/20 shadow-sm'
                                        : 'border-stone-100 bg-white hover:border-indigo-200 hover:shadow-sm'
                                        }`}>
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${!videoObituary.backgroundMusic ? 'bg-indigo-600 text-white' : 'bg-stone-50 text-stone-400 group-hover:bg-indigo-50'}`}>
                                        <MicOff className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-xs font-bold text-stone-900">Silent Tribute</div>
                                        <div className="text-[9px] text-stone-500 uppercase tracking-wider font-bold">No Music</div>
                                    </div>
                                    {!videoObituary.backgroundMusic && (
                                        <div className="w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center shrink-0">
                                            <Check className="w-2.5 h-2.5 text-white" />
                                        </div>
                                    )}
                                </button>

                                {musicOptions.map(music => {
                                    const isSelected = videoObituary.backgroundMusic === music.url;
                                    return (
                                        <button key={music.id}
                                            onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: music.url })); toast.success(`Selected "${music.name}"`); }}
                                            className={`w-full py-2.5 px-3 rounded-lg border text-left transition-all group flex items-center gap-3 shrink-0 ${isSelected
                                                ? 'border-indigo-500 bg-indigo-50/20 shadow-sm'
                                                : 'border-stone-100 bg-white hover:border-indigo-200 hover:shadow-sm'
                                                }`}>
                                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all ${isSelected ? 'bg-indigo-600 text-white' : 'bg-stone-50 text-stone-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                                                {isSelected ? <Volume2 className="w-4 h-4 animate-pulse" /> : <Music className="w-4 h-4" />}
                                            </div>
                                            <div className="min-w-0 flex-1 text-left">
                                                <div className="text-xs font-bold text-stone-900 truncate group-hover:text-indigo-600 transition-colors">{music.name}</div>
                                                <div className={`text-[9px] font-black px-1 py-0.5 rounded inline-block mt-0.5 uppercase tracking-tighter ${isSelected ? 'bg-indigo-600 text-white' : 'bg-stone-50 text-stone-500 group-hover:bg-indigo-50'}`}>
                                                    {music.mood}
                                                </div>
                                            </div>
                                            {isSelected && (
                                                <div className="w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center shrink-0">
                                                    <Check className="w-2.5 h-2.5 text-white" />
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                    <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-2 xl:grid-cols-4'} gap-4`}>
                        {/* No Music Card */}
                        <button onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: '' })); toast.info('Music removed'); }}
                            className={`p-5 rounded-2xl border-2 text-left transition-all group relative overflow-hidden ${!videoObituary.backgroundMusic
                                ? 'border-indigo-500 bg-indigo-50/20 shadow-lg scale-[1.02]'
                                : 'border-stone-100 bg-white hover:border-indigo-200 hover:shadow-md'
                                }`}>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${!videoObituary.backgroundMusic ? 'bg-indigo-600 text-white shadow-lg' : 'bg-stone-50 text-stone-400 group-hover:bg-indigo-50'}`}>
                                    <MicOff className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-stone-900 truncate">Silent Tribute</div>
                                    <div className="text-[10px] text-stone-500 uppercase tracking-wider font-bold">No Music</div>
                                </div>
                            </div>
                        </button>

                        {musicOptions.map(music => {
                            const isSelected = videoObituary.backgroundMusic === music.url;
                            return (
                                <button key={music.id}
                                    onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: music.url })); toast.success(`Selected "${music.name}"`); }}
                                    className={`p-5 rounded-2xl border-2 text-left transition-all group relative overflow-hidden ${isSelected
                                        ? 'border-indigo-500 bg-indigo-50/20 shadow-lg scale-[1.02]'
                                        : 'border-stone-100 bg-white hover:border-indigo-200 hover:shadow-md'
                                        }`}>
                                    <div className="flex items-center gap-3 relative z-10">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${isSelected ? 'bg-indigo-600 text-white shadow-lg rotate-3' : 'bg-stone-50 text-stone-400 group-hover:bg-indigo-50 group-hover:text-indigo-600'}`}>
                                            {isSelected ? <Volume2 className="w-5 h-5 animate-pulse" /> : <Music className="w-5 h-5" />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-sm font-bold text-stone-900 truncate group-hover:text-indigo-600 transition-colors">{music.name}</div>
                                            <div className={`text-[10px] font-black px-1.5 py-0.5 rounded-md inline-block mt-1 uppercase tracking-tighter ${isSelected ? 'bg-indigo-600 text-white' : 'bg-stone-50 text-stone-500 group-hover:bg-indigo-50'}`}>
                                                {music.mood}
                                            </div>
                                        </div>
                                        {isSelected && (
                                            <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0 animate-in zoom-in-50 duration-200 shadow-sm border border-white">
                                                <Check className="w-3 h-3 text-white" />
                                            </div>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    )}
                </div>

                {/* Right Column: Gallery & Preview */}
                <div className="w-full lg:w-80 space-y-6 lg:sticky lg:top-4">
                    {/* Gallery Selection Button */}
                    <button onClick={() => setMusicDialogOpen(true)}
                        className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-dashed border-stone-200 hover:border-indigo-400 hover:bg-indigo-50/20 transition-all group shadow-sm">
                        <div className="w-12 h-12 rounded-xl bg-stone-50 flex items-center justify-center shadow-sm text-stone-400 group-hover:text-indigo-600 transition-colors border border-stone-100">
                            <Search className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                            <div className="text-sm font-bold text-stone-800">Gallery Selection</div>
                            <p className="text-[10px] text-stone-500">Add Your Own Media</p>
                        </div>
                    </button>

                    {/* Audio Preview Card */}
                    {videoObituary.backgroundMusic && isSafeMediaUrl(videoObituary.backgroundMusic) && (
                        <div className="relative group animate-in fade-in slide-in-from-right-4 duration-500">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[2rem] blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
                            <div className="relative p-6 bg-white rounded-[2rem] border border-stone-200 shadow-xl overflow-hidden">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative w-14 h-14 bg-stone-900 rounded-xl flex items-center justify-center shadow-lg overflow-hidden shrink-0">
                                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent" />
                                            <Music className="w-6 h-6 text-white animate-pulse" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Previewing</div>
                                            <h3 className="text-sm font-bold text-stone-900 truncate">
                                                {musicOptions.find(m => m.url === videoObituary.backgroundMusic)?.name || 'Custom track'}
                                            </h3>
                                        </div>
                                        <button onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: '' })); toast.info('Music removed'); }}
                                            className="p-2 text-stone-300 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="pt-2">
                                        <audio controls src={videoObituary.backgroundMusic} className="w-full h-8 custom-audio-player-small" preload="metadata" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style jsx global>{`
                .custom-audio-player-small::-webkit-media-controls-enclosure { background-color: #f6f8fa; border-radius: 8px; }
                @keyframes bounce-slow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
                .animate-bounce-slow { animation: bounce-slow 3s infinite ease-in-out; }
            `}</style>
        </div>
    );

    const renderStepPreview = () => (
        <div className="space-y-6 max-w-6xl mx-auto py-4">
            <div className="flex items-baseline justify-between border-b border-stone-100 pb-3">
                <div className="space-y-1">
                    <h2 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Preview Your Memorial</h2>
                    <p className="text-xs text-stone-500">Review your creation before sharing it with the world</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black px-2.5 py-1 bg-stone-100 text-stone-600 rounded-full uppercase tracking-widest">{videoObituary.segments?.length || 0} chapters</span>
                    <span className="text-[10px] font-black px-2.5 py-1 bg-stone-100 text-stone-600 rounded-full uppercase tracking-widest">{videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0}s Runtime</span>
                </div>
            </div>

            {/* Preview Player */}
            <div className="bg-stone-950 rounded-3xl p-2.5 shadow-2xl border border-stone-800/60 relative overflow-hidden">
                <VideoPreview videoObituary={videoObituary} getThemeColors={getThemeColors} getSegmentIcon={getSegmentIcon}
                    isMobile={isMobile} isTablet={isTablet} />
            </div>

            {/* Info + Share — 2 column expansive layout */}
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'} gap-6`}>
                {/* Share Column */}
                <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-5">
                    <div className="flex items-center gap-3 border-b border-stone-100 pb-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                            <QrCode className="w-4 h-4 text-indigo-600" />
                        </div>
                        <h3 className="text-lg font-bold text-stone-800">Share with Family</h3>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6 items-center">
                        <div className="bg-white p-4 rounded-2xl shadow-lg border border-stone-100 relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-10 group-hover:opacity-20 transition duration-1000"></div>
                            <div className="relative">
                                <QRCode
                                    value={videoObituary?.publicSlug && videoObituary?.type
                                        ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                        : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${obituaryId || 'preview'}`}
                                    size={140} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox="0 0 256 256"
                                    fgColor="#312e81" bgColor="#ffffff" />
                            </div>
                            <p className="text-[10px] font-black text-stone-400 mt-3 text-center uppercase tracking-[0.2em]">Scan QR Code</p>
                        </div>

                        <div className="flex-1 space-y-3 w-full">
                            <p className="text-xs text-stone-500 leading-relaxed mb-3">
                                Once saved, you can share this memorial link via text, email, or social media.
                                Family members can view the tribute on any device.
                            </p>
                            <button onClick={async () => {
                                try {
                                    const url = videoObituary?.publicSlug && videoObituary?.type
                                        ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                        : `${window.location.origin}/memorial/${obituaryId || 'preview'}`;
                                    await urlService.copyToClipboard(url); toast.success('Link copied to clipboard!');
                                } catch { toast.error('Failed to copy link'); }
                            }}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md hover:shadow-indigo-600/20 active:scale-[0.98]">
                                <Link className="w-4 h-4" /> Copy Shareable Link
                            </button>
                            <button onClick={async () => {
                                try {
                                    const url = videoObituary?.publicSlug && videoObituary?.type
                                        ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                        : `${window.location.origin}/memorial/${obituaryId || 'preview'}`;
                                    await urlService.shareUrl(url, videoObituary.title, videoObituary.subtitle); toast.success('Shared successfully!');
                                } catch { toast.error('Failed to share'); }
                            }}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white text-stone-700 border-2 border-stone-100 rounded-xl font-bold text-sm hover:bg-stone-50 transition-all active:scale-[0.98]">
                                <Share2 className="w-4 h-4" /> Universal Share
                            </button>
                        </div>
                    </div>
                </div>

                {/* Export Column */}
                <div className="space-y-6">
                    {/* Stats Card */}
                    <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>{videoObituary.title || 'In Loving Memory'}</h3>
                                <p className="text-[10px] text-stone-500 mt-0.5">{videoObituary.subtitle || 'A life of kindness, strength, and memories'}</p>
                            </div>
                            <div className="w-12 h-12 bg-stone-50 rounded-xl flex items-center justify-center border border-stone-100 p-2 opacity-50">
                                <img src="/img/logo1.png" alt="Logo" className="max-w-full grayscale" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-stone-50 p-3 rounded-xl border border-stone-100/50">
                                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-1">Theme</span>
                                <div className="text-base font-bold text-stone-700 capitalize">{videoObituary.theme}</div>
                            </div>
                            <div className={`bg-stone-50 p-3 rounded-xl border border-stone-100/50 ${videoObituary.backgroundMusic ? 'ring-2 ring-emerald-500/20 bg-emerald-50/10' : ''}`}>
                                <span className="text-[10px] font-black text-stone-400 uppercase tracking-widest block mb-1">Audio</span>
                                <div className="text-base font-bold text-stone-700 flex items-center gap-2">
                                    {videoObituary.backgroundMusic ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <MicOff className="w-4 h-4 text-stone-300" />}
                                    {videoObituary.backgroundMusic ? 'Musical Track' : 'None'}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {obituaryId && (
                <div className="p-4 bg-indigo-50 border-2 border-dashed border-indigo-200 rounded-2xl flex items-center gap-4 group mt-6">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm text-indigo-500 border border-indigo-100 group-hover:scale-110 transition-transform">
                        <Save className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-xs text-indigo-900 font-bold mb-0.5">Don't forget to save!</p>
                        <p className="text-[10px] text-indigo-700 opacity-80">Permanent changes require saving before they appear on the public memorial page.</p>
                    </div>
                </div>
            )}
        </div>
    );

    // ─── Return JSX ─────────────────────────────────────────────────

    return (
        <FeatureGate feature="videoRecording" bypass={!!editingUserId}>
            <ObituaryEditorShell
                type="video"
                isSaving={isSaving}
                saveStatus={saveStatus}
                onSave={saveVideoObituary}
                onPreview={() => setCurrentStep(currentStep === 4 ? 0 : 4)}
                previewButtonLabel={currentStep === 4 ? 'Editor' : 'Preview'}
                headerActions={
                    <div className="flex items-center gap-2">
                        <button onClick={generateDownloadableVideo}
                            title="Download video presentation"
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-all text-[10px] sm:text-xs font-bold shadow-sm active:scale-95">
                            <Download className="w-3 h-3 sm:w-3.5 h-3.5" />
                            <span>Download Obituary</span>
                        </button>
                    </div>
                }
            >
                <div className={`w-full ${isMobile ? 'p-2.5' : isTablet ? 'p-3' : 'px-4 py-3'}`}>
                    <StoryProgressBar currentStep={currentStep} goToStep={goToStep} isMobile={isMobile} />

                    <AnimatePresence mode="wait">
                        <motion.div key={currentStep}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2, ease: 'easeInOut' }}>
                            {currentStep === 0 && renderStepDetails()}
                            {currentStep === 1 && renderStepStory()}
                            {currentStep === 2 && renderStepStyle()}
                            {currentStep === 3 && renderStepMusic()}
                            {currentStep === 4 && renderStepPreview()}
                        </motion.div>
                    </AnimatePresence>

                    <StoryNavButtons currentStep={currentStep} goNext={goNext} goPrev={goPrev}
                        onSave={saveVideoObituary} isSaving={isSaving} isMobile={isMobile} />
                </div>

                {/* Modals */}
                {showMediaDialog && (
                    <AllMediaDialog open={showMediaDialog} setOpen={setShowMediaDialog}
                        setSelectedMediaId={async (media: any) => {
                            if (currentSegmentIndex !== null) {
                                const updates: Partial<VideoSegment> = { mediaUrl: media?.downloadUrl || '' };
                                if (videoObituary.segments[currentSegmentIndex].type === 'video' && media?.downloadUrl) {
                                    updateSegment(videoObituary.segments[currentSegmentIndex].id, updates);
                                    try {
                                        const realDuration = await getAccurateVideoDuration(media.downloadUrl);
                                        const duration = Math.ceil(realDuration);
                                        if (duration > 0) updateSegment(videoObituary.segments[currentSegmentIndex!].id, { ...updates, duration });
                                    } catch (err) {
                                        console.warn('Failed to get video duration:', err);
                                    }
                                } else {
                                    updateSegment(videoObituary.segments[currentSegmentIndex].id, updates);
                                }
                                setShowMediaDialog(false); setCurrentSegmentIndex(null);
                            }
                        }}
                        allowedTabs={['video', 'image']}
                        defaultTab={currentSegmentIndex !== null ? (videoObituary.segments[currentSegmentIndex].type === 'video' ? 'video' : 'image') : 'image'}
                        forSlideshow={true} />
                )}

                {musicDialogOpen && (
                    <AllMediaDialog open={musicDialogOpen} setOpen={setMusicDialogOpen}
                        setSelectedMediaId={(media: any) => {
                            if (media?.downloadUrl) {
                                setVideoObituary(prev => ({ ...prev, backgroundMusic: media.downloadUrl }));
                                toast.success('Music selected from gallery!');
                            }
                            setMusicDialogOpen(false);
                        }}
                        allowedTabs={['audio']} forSlideshow={true} />
                )}

                {showVideoEditor && editingSegmentIndex !== null && typeof document !== 'undefined' && createPortal(
                    <div
                        className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-black/70"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="video-editor-modal-title"
                    >
                        <div className="bg-white w-full h-full max-h-screen flex flex-col overflow-hidden rounded-none shadow-2xl">
                            <div className="flex items-center justify-between p-3 border-b border-stone-200 shrink-0">
                                <h3 id="video-editor-modal-title" className="text-sm font-semibold text-stone-800 flex items-center gap-2 truncate min-w-0">
                                    {videoObituary.segments[editingSegmentIndex]?.type === 'video' ? <Film className="w-4 h-4 text-indigo-500 shrink-0" /> : <ImageIcon className="w-4 h-4 text-indigo-500 shrink-0" />}
                                    <span className="truncate">{videoObituary.segments[editingSegmentIndex]?.type === 'video' ? 'Edit Video' : 'Edit Photo'} — {videoObituary.segments[editingSegmentIndex]?.title || 'Segment'}</span>
                                </h3>
                                <button onClick={() => { setShowVideoEditor(false); setEditingSegmentIndex(null); }}
                                    className="p-1.5 hover:bg-stone-100 rounded-lg transition-colors shrink-0"
                                    aria-label="Close"
                                >
                                    <X className="w-4 h-4 text-stone-500" />
                                </button>
                            </div>
                            <div className="flex-1 min-h-0 overflow-hidden">
                                <VideoEditorInterface
                                    videoUrl={videoObituary.segments[editingSegmentIndex]?.mediaUrl || ''}
                                    mediaType={videoObituary.segments[editingSegmentIndex]?.type === 'video' ? 'video' : 'photo'}
                                    initialEdits={(() => {
                                        const seg = videoObituary.segments[editingSegmentIndex];
                                        if (!seg?.edits) return undefined;
                                        return {
                                            graphics: (seg.edits.graphics || []).map(({ startTime, endTime, ...rest }) => rest),
                                            frameShape: seg.edits.frames?.[0]?.frameShape || 'none',
                                            backgroundScreen: seg.edits.backgrounds?.[0]?.backgroundScreen || 'none',
                                            mediaTransform: seg.edits.mediaTransform,
                                        };
                                    })()}
                                    onSave={(edits) => {
                                        const seg = videoObituary.segments[editingSegmentIndex];
                                        const dur = seg?.duration || 5;
                                        updateSegment(seg.id, {
                                            edits: {
                                                graphics: (edits.graphics || []).map(g => ({ ...g, startTime: 0, endTime: dur })),
                                                frames: edits.frameShape && edits.frameShape !== 'none'
                                                    ? [{ id: `f-${Date.now()}`, frameShape: edits.frameShape, startTime: 0, endTime: dur }] : [],
                                                backgrounds: edits.backgroundScreen && edits.backgroundScreen !== 'none'
                                                    ? [{ id: `bg-${Date.now()}`, backgroundScreen: edits.backgroundScreen, startTime: 0, endTime: dur }] : [],
                                                mediaTransform: edits.mediaTransform ?? { scale: 1, positionX: 50, positionY: 50 },
                                            }
                                        });
                                        setShowVideoEditor(false); setEditingSegmentIndex(null);
                                        toast.success('Video edits saved!');
                                    }}
                                />
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
            </ObituaryEditorShell>
        </FeatureGate>
    );
};

export default VideoObituaryPage;
