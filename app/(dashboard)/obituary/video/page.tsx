'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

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
    Clock, Calendar, Heart, Star, Film, Volume2, Eye, Sparkles,
    FileText, Share2, QrCode, Link, Maximize2, Minimize2, Check
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { urlService } from '@/app/utils/urlService';
import { ObituaryEditorShell } from '@/app/components/obituary/editor';
import { useObituaryKeyboardShortcuts } from '@/app/hooks/obituary/useObituaryKeyboardShortcuts';
import VideoTimelineEditor from '@/app/components/obituary/VideoTimelineEditor';
import { useResponsive } from '@/app/hooks/obituary/useResponsive';
import { useMediaRecorder } from '@/app/hooks/obituary/useMediaRecorder';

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

interface VideoSegment {
    id: string;
    type: 'intro' | 'photo' | 'video' | 'message' | 'outro';
    title: string;
    content: string;
    duration?: number;
    mediaUrl?: string;
    text?: string;
    transition?: 'fade' | 'slide' | 'zoom';
    edits?: {
        graphics?: Array<{
            id: string;
            url: string;
            startTime: number;
            endTime: number;
            x: number;
            y: number;
            width: number;
            height: number;
            rotation: number;
            scale: number;
        }>;
        frames?: Array<{
            id: string;
            frameShape: string;
            startTime: number;
            endTime: number;
        }>;
        backgrounds?: Array<{
            id: string;
            backgroundScreen: string;
            startTime: number;
            endTime: number;
        }>;
    };
}

interface VideoObituary {
    title: string;
    subtitle: string;
    segments: VideoSegment[];
    backgroundMusic?: string;
    totalDuration?: number;
    createdBy: string;
    theme: 'classic' | 'modern' | 'warm' | 'celebration';
    publicSlug?: string;
    type?: string;
}

// ─── Step Definitions ───────────────────────────────────────────────
const STEPS = [
    { id: 'details', label: 'Details', icon: FileText },
    { id: 'story',   label: 'Story',   icon: Film },
    { id: 'style',   label: 'Style',   icon: Sparkles },
    { id: 'music',   label: 'Music',   icon: Music },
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
                            <span className={`text-[10px] font-medium transition-colors ${
                                isCompleted ? 'text-indigo-600' : isActive ? 'text-indigo-600' : 'text-stone-400'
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
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                currentStep === 0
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

// ─── Video Preview Component ────────────────────────────────────────
const VideoPreview = ({ videoObituary, getThemeColors, getSegmentIcon, showLogo, isMobile, isTablet }: any) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentGlobalTime, setCurrentGlobalTime] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const playLoopRef = useRef<number | null>(null);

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

    useEffect(() => {
        if (isPlaying) {
            if (audioRef.current && audioRef.current.paused) {
                audioRef.current.play().catch(() => { });
            }
        } else {
            if (audioRef.current) audioRef.current.pause();
        }
    }, [isPlaying, videoObituary.backgroundMusic]);

    useEffect(() => {
        if (!isPlaying) {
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
                    setIsPlaying(false);
                    return 0;
                }
                return next;
            });

            if (isPlaying) playLoopRef.current = requestAnimationFrame(loop);
        };

        playLoopRef.current = requestAnimationFrame(loop);
        return () => {
            if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
        };
    }, [isPlaying, totalDuration]);

    const startPreview = () => { setCurrentGlobalTime(0); setIsPlaying(true); };
    const stopPreview = () => { setIsPlaying(false); setCurrentGlobalTime(0); };

    const formatTime = (time: number) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const isValidAudioUrl = videoObituary.backgroundMusic && (
        videoObituary.backgroundMusic.startsWith('http') ||
        videoObituary.backgroundMusic.startsWith('/') ||
        videoObituary.backgroundMusic.startsWith('data:')
    );

    return (
        <>
            <style jsx>{`
                .frame-square { aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; border-radius: 0; }
                .frame-rectangle { aspect-ratio: 16/9; width: 100%; height: auto; max-height: 100%; border-radius: 12px; }
                .frame-oval { aspect-ratio: 16/9; width: 100%; height: auto; max-height: 100%; border-radius: 100%; }
                .frame-circle { aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; border-radius: 50%; }
            `}</style>
            {isValidAudioUrl && (
                <audio ref={audioRef} src={videoObituary.backgroundMusic} loop preload="none"
                    onError={(e) => { console.warn('Audio loading error:', e); }}
                    onLoadedData={() => {}} />
            )}

            <div className={`aspect-video bg-gradient-to-r ${getThemeColors()} rounded-lg overflow-hidden relative z-0`}>
                {showLogo && (
                    <div className={`absolute ${isMobile ? 'top-2 right-2' : 'top-3 right-3'} z-10 opacity-80`}>
                        <img src="/img/logo.png" alt="My Life My Story" className={`${isMobile ? 'h-6' : 'h-10'} w-auto drop-shadow-lg`} />
                    </div>
                )}

                {isPlaying && currentSegment ? (
                    <div className="w-full h-full flex flex-col relative group/player">
                        {(() => {
                            const bg = currentSegment.edits?.backgrounds?.find((b: any) => currentLocalTime >= b.startTime && currentLocalTime <= b.endTime);
                            if (!bg || bg.backgroundScreen === 'none') return null;
                            return (
                                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                                    {bg.backgroundScreen.startsWith('/') ? (
                                        <div className="w-full h-full relative">
                                            <img src={bg.backgroundScreen} className="w-full h-full object-cover opacity-90" alt="Environment" />
                                            <div className="absolute inset-0 bg-black/40" />
                                        </div>
                                    ) : (
                                        <div className={`absolute inset-0 bg-${bg.backgroundScreen} opacity-50 transition-colors duration-500`} />
                                    )}
                                </div>
                            );
                        })()}

                        <div className={`flex-1 flex items-center justify-center overflow-hidden relative z-10 ${isMobile ? 'p-6' : 'p-16'}`}>
                            {(() => {
                                const f = currentSegment.type === 'photo'
                                    ? currentSegment.edits?.frames?.find((f: any) => currentLocalTime >= f.startTime && currentLocalTime <= f.endTime)
                                    : null;
                                const shapeClass = f && f.frameShape !== 'none' ? `frame-${f.frameShape} overflow-hidden` : '';
                                return (
                                    <div className={`relative w-full h-full flex items-center justify-center transition-all duration-500 ${shapeClass}`}>
                                        {currentSegment.type === 'photo' && currentSegment.mediaUrl ? (
                                            <img src={currentSegment.mediaUrl} alt={currentSegment.title}
                                                className={`${f && f.frameShape !== 'none' ? 'w-full h-full object-cover' : 'max-w-full max-h-full object-contain'} relative z-10 transition-all duration-500`} />
                                        ) : currentSegment.type === 'video' && currentSegment.mediaUrl ? (
                                            <video src={currentSegment.mediaUrl} autoPlay className="max-w-full max-h-full object-contain relative z-10" muted={false} playsInline />
                                        ) : (
                                            <div className={`text-center text-white ${isMobile ? 'max-w-xs px-4' : 'max-w-3xl'} relative z-10`}>
                                                <div className={`${isMobile ? 'mb-2' : 'mb-3'}`}>{getSegmentIcon(currentSegment.type)}</div>
                                                <h3 className={`${isMobile ? 'text-lg' : 'text-2xl'} font-bold mb-2`}>{currentSegment.title}</h3>
                                                <p className={`${isMobile ? 'text-xs' : 'text-base'} opacity-90`}>{currentSegment.content}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>

                        <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none">
                            {currentSegment.edits?.graphics?.filter((g: any) => currentLocalTime >= g.startTime && currentLocalTime <= g.endTime).map((g: any) => (
                                <div key={g.id} className="absolute"
                                    style={{ left: `${g.x}%`, top: `${g.y}%`, width: `${g.width}px`, height: `${g.height}px`,
                                        transform: `translate(-50%, -50%) rotate(${g.rotation}deg) scale(${g.scale})`, transformOrigin: 'center' }}>
                                    {g.url && <img src={g.url} className="w-full h-full object-contain" alt="graphic" />}
                                </div>
                            ))}
                        </div>

                        <div className={`bg-gradient-to-t from-black/60 to-transparent ${isMobile ? 'p-3' : 'p-4'} mt-auto`}>
                            <div className="flex items-center justify-between text-white mb-2">
                                <span className="text-[10px] font-semibold tracking-wide uppercase opacity-90">Tribute Preview</span>
                                <span className="text-[10px] font-mono">{formatTime(currentGlobalTime)} / {formatTime(totalDuration)}</span>
                            </div>
                            <div className="w-full bg-white/20 rounded-full h-1 mb-3 group-hover:h-2 transition-all duration-300 overflow-hidden">
                                <div className="bg-gradient-to-r from-indigo-400 to-indigo-300 h-full rounded-full transition duration-1000"
                                    style={{ width: `${(currentGlobalTime / totalDuration) * 100}%` }} />
                            </div>
                            <div className="flex items-center justify-center">
                                <button onClick={stopPreview}
                                    className="flex items-center gap-1.5 px-4 py-1.5 bg-red-600 text-white rounded-full text-xs font-bold hover:bg-red-700 transition-all shadow-lg active:scale-95">
                                    <Square className="w-3 h-3 fill-current" /> Stop
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className={`text-center text-white ${isMobile ? 'max-w-xs px-3' : 'max-w-xl px-4'}`}>
                            <div className={`${isMobile ? 'mb-3' : 'mb-4'}`}>
                                <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16'} mx-auto bg-white/10 backdrop-blur rounded-full flex items-center justify-center mb-2`}>
                                    <Film className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'}`} />
                                </div>
                                <h2 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold mb-1`}>{videoObituary.title}</h2>
                                <p className={`${isMobile ? 'text-xs' : 'text-sm'} opacity-90 mb-2`}>{videoObituary.subtitle}</p>
                            </div>
                            <div className={`bg-white/10 backdrop-blur rounded-lg ${isMobile ? 'p-2 mb-3' : 'p-3 mb-4'}`}>
                                <div className={`grid grid-cols-3 ${isMobile ? 'gap-2 text-[10px]' : 'gap-3 text-xs'}`}>
                                    <div><div className="font-semibold mb-0.5">Segments</div><div className="opacity-80">{videoObituary.segments?.length || 0}</div></div>
                                    <div><div className="font-semibold mb-0.5">Duration</div><div className="opacity-80">
                                        {Math.floor((videoObituary.segments?.reduce((acc: number, seg: any) => acc + (seg.duration || 5), 0) || 0) / 60)}:
                                        {((videoObituary.segments?.reduce((acc: number, seg: any) => acc + (seg.duration || 5), 0) || 0) % 60).toString().padStart(2, '0')}
                                    </div></div>
                                    <div><div className="font-semibold mb-0.5">Music</div><div className="opacity-80">{videoObituary.backgroundMusic ? '✓' : '✗'}</div></div>
                                </div>
                            </div>
                            <button onClick={startPreview}
                                className={`${isMobile ? 'px-4 py-2 text-xs' : 'px-6 py-2.5 text-sm'} bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
                                disabled={!videoObituary.segments || videoObituary.segments.length === 0}>
                                <Play className={`${isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} inline mr-1.5`} />
                                {isMobile ? 'Play' : 'Play Memorial Video'}
                            </button>
                            {(!videoObituary.segments || videoObituary.segments.length === 0) && (
                                <p className="text-[10px] opacity-75 mt-2">Add segments in the Story step to preview</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

// ─── Main Page Component ────────────────────────────────────────────
const VideoObituaryPage = () => {
    usePageAccess();

    const mutation = useObituaryMutation({ type: 'video', silentToasts: true });
    const { obituaryId, editingUserId, isSaving } = mutation;
    const videoRef = useRef<HTMLVideoElement>(null);
    const {
        isRecording,
        recordedBlob: recordedVideoBlob,
        recordedUrl: recordedVideoUrl,
        stream: recordingStream,
        startRecording: startMediaRecording,
        stopRecording,
        deleteRecording,
    } = useMediaRecorder({
        constraints: { video: true, audio: true },
        videoBitsPerSecond: 1500000,
        enableTimer: false,
        onError: (err) => {
            console.error('Error starting recording:', err);
            toast.error('Failed to start recording. Please check camera permissions.');
        },
    });

    const [isLoading, setIsLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [showMediaDialog, setShowMediaDialog] = useState(false);
    const [currentSegmentIndex, setCurrentSegmentIndex] = useState<number | null>(null);
    const [showVideoEditor, setShowVideoEditor] = useState(false);
    const [editingSegmentIndex, setEditingSegmentIndex] = useState<number | null>(null);
    const [isMusicUploading, setIsMusicUploading] = useState(false);
    const [musicDialogOpen, setMusicDialogOpen] = useState(false);
    const [isRecordingExpanded, setIsRecordingExpanded] = useState(false);
    const musicFileRef = useRef<HTMLInputElement>(null);

    const { isMobile, isTablet, isDesktop } = useResponsive();

    const [showLogo, setShowLogo] = useState(true);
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
        onUndo: () => {},
        onRedo: () => {},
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
        { id: 'peaceful', name: 'Peaceful Journey', url: '/music/peaceful.mp3', mood: 'calm' },
        { id: 'classical', name: 'Classical Tribute', url: '/music/classical.mp3', mood: 'elegant' },
        { id: 'spiritual', name: 'Amazing Grace', url: '/music/amazing-grace.mp3', mood: 'spiritual' },
        { id: 'uplifting', name: 'Celebration', url: '/music/celebration.mp3', mood: 'joyful' },
        { id: 'sample', name: 'Sample Music (Test)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', mood: 'neutral' },
    ];

    const themeOptions = [
        { id: 'classic', name: 'Classic', desc: 'Timeless grays', gradient: 'from-gray-700 to-gray-900' },
        { id: 'modern', name: 'Modern', desc: 'Blue-purple', gradient: 'from-blue-600 to-purple-700' },
        { id: 'warm', name: 'Warm', desc: 'Sunset tones', gradient: 'from-orange-500 to-red-600' },
        { id: 'celebration', name: 'Celebration', desc: 'Green vitality', gradient: 'from-green-500 to-teal-600' },
    ];

    useEffect(() => { if (videoRef.current) videoRef.current.srcObject = recordingStream; }, [recordingStream]);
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
                        backgroundMusic: '', createdBy: '', theme: 'classic',
                        publicSlug: record.publicSlug || '', type: record.type || 'video'
                    };
                }
                setVideoObituary(loadedData);
                savedSnapshotRef.current = JSON.stringify(loadedData);
            }
        } catch (err) { console.error('Error fetching video obituary:', err); }
        finally { setIsLoading(false); }
    };

    const startRecording = async () => {
        try { setIsRecordingExpanded(true); await startMediaRecording(); toast.success('Recording started'); }
        catch { /* Error handled by onError callback */ }
    };

    const handleSaveRecordedVideo = async () => {
        if (!recordedVideoBlob) return;
        try {
            const loadingToast = toast.loading('Uploading recorded video to gallery...');
            const file = new File([recordedVideoBlob], `memorial-message-${Date.now()}.webm`, { type: 'video/webm' });
            const formData = new FormData();
            formData.append("title", "Personal Memorial Message");
            formData.append("description", "Recorded via Video Memorial Creator");
            formData.append("contentType", "video");
            formData.append("file", file);
            const uploadResponse = await appServiceInstance.addMedia(formData);
            if (uploadResponse?.status === 201 || uploadResponse?.status === 200) {
                const uploadedMedia = uploadResponse.data.data;
                const mediaUrl = uploadedMedia?.downloadUrl || uploadedMedia?.url || uploadedMedia?.file?.downloadUrl;
                if (!mediaUrl) console.warn('Could not retrieve downloadUrl from response', uploadResponse);
                const newSegment: VideoSegment = {
                    id: Date.now().toString(), type: 'video', title: 'Personal Message',
                    content: 'Recorded personal message', duration: 30, mediaUrl: mediaUrl || recordedVideoUrl, transition: 'fade'
                };
                setVideoObituary(prev => ({ ...prev, segments: [...prev.segments, newSegment] }));
                toast.dismiss(loadingToast);
                toast.success('Video uploaded to gallery and added to timeline!');
                deleteRecording();
            } else { toast.dismiss(loadingToast); toast.error(uploadResponse?.data?.message || 'Failed to upload video to gallery'); }
        } catch (error) { console.error('Error uploading video:', error); toast.dismiss(); toast.error('Error uploading video'); }
    };

    const addSegment = (type: VideoSegment['type']) => {
        setVideoObituary(prev => ({ ...prev, segments: [...prev.segments, {
            id: Date.now().toString(), type, title: `New ${type} segment`, content: '', duration: 5, transition: 'fade'
        }] }));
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
        ${showLogo ? '<img src="/img/logo.png" alt="Logo" class="logo">' : ''}
        <div class="segment active title-screen" data-duration="5">
            <h1>${escapeHtml(videoObituary.title)}</h1>
            <h2>${escapeHtml(videoObituary.subtitle)}</h2>
        </div>
        ${processedSegments.map((segment) => `
        <div class="segment" data-duration="${Number(segment.duration) || 5}">
            ${segment.type === 'photo' && isSafeMediaUrl(segment.mediaUrl) ? `<img src="${escapeHtml(segment.mediaUrl!)}" alt="${escapeHtml(segment.title)}">` :
                segment.type === 'video' && isSafeMediaUrl(segment.mediaUrl) ? `<video controls autoplay playsinline muted><source src="${escapeHtml(segment.mediaUrl!)}" type="${segment.mediaUrl!.startsWith('data:video/webm') ? 'video/webm' : 'video/mp4'}"></video>` : ''}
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
    ${videoObituary.backgroundMusic && isSafeMediaUrl(videoObituary.backgroundMusic) ? `<audio id="bgMusic" loop><source src="${escapeHtml(videoObituary.backgroundMusic)}" type="audio/mpeg"></audio>` : ''}
    <script>
        let currentSegment=0,isPlaying=false,timer=null;
        const segments=document.querySelectorAll('.segment'),progressFill=document.querySelector('.progress-fill'),playBtn=document.getElementById('playBtn'),bgMusic=document.getElementById('bgMusic');
        function showSegment(i){segments.forEach(s=>s.classList.remove('active'));if(segments[i]){segments[i].classList.add('active');currentSegment=i;progressFill.style.width=((i+1)/segments.length*100)+'%';}}
        function nextSegment(){if(currentSegment<segments.length-1)showSegment(currentSegment+1);else stopPlay();}
        function previousSegment(){if(currentSegment>0)showSegment(currentSegment-1);}
        function play(){isPlaying=true;playBtn.textContent='⏸ Pause';if(bgMusic)bgMusic.play().catch(e=>console.error('Audio play failed:',e));const d=segments[currentSegment].dataset.duration*1000;timer=setTimeout(()=>{if(isPlaying){nextSegment();if(currentSegment<segments.length-1&&isPlaying)play();}},d);}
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
            case 'intro': return <Sparkles className="w-3.5 h-3.5" />;
            case 'photo': return <ImageIcon className="w-3.5 h-3.5" />;
            case 'video': return <Video className="w-3.5 h-3.5" />;
            case 'message': return <Heart className="w-3.5 h-3.5" />;
            case 'outro': return <Star className="w-3.5 h-3.5" />;
            default: return <Film className="w-3.5 h-3.5" />;
        }
    };

    const getThemeColors = () => {
        switch (videoObituary.theme) {
            case 'classic': return 'from-gray-700 to-gray-900';
            case 'modern': return 'from-blue-600 to-purple-700';
            case 'warm': return 'from-orange-500 to-red-600';
            case 'celebration': return 'from-green-500 to-teal-600';
            default: return 'from-gray-700 to-gray-900';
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
        <div className="space-y-3">
            <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Begin Your Memorial</h2>
                <span className="text-[10px] text-stone-400">Step 1 of 5</span>
            </div>

            {/* Title & Subtitle — side by side on desktop */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-2 gap-3'}`}>
                <div>
                    <label className="text-[10px] font-semibold text-stone-500 uppercase tracking-wide mb-1 block">Title</label>
                    <input type="text" value={videoObituary.title}
                        onChange={(e) => setVideoObituary(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-2.5 py-1.5 text-sm border border-stone-200 rounded-lg focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 outline-none transition-all"
                        placeholder="In Loving Memory" />
                </div>
                <div>
                    <label className="text-[10px] font-semibold text-stone-500 uppercase tracking-wide mb-1 block">Subtitle</label>
                    <input type="text" value={videoObituary.subtitle}
                        onChange={(e) => setVideoObituary(prev => ({ ...prev, subtitle: e.target.value }))}
                        className="w-full px-2.5 py-1.5 text-sm border border-stone-200 rounded-lg focus:border-indigo-400 focus:ring-1 focus:ring-indigo-200 outline-none transition-all text-stone-600"
                        placeholder="A Life Well Lived" />
                </div>
            </div>

            {/* Templates */}
            <div>
                <label className="text-[10px] font-semibold text-stone-500 uppercase tracking-wide mb-1.5 block">Quick Start Template</label>
                <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-3'} gap-2`}>
                    {templates.map((template, index) => (
                        <button key={index} onClick={() => applyTemplate(template)}
                            className="text-left p-2.5 rounded-lg border border-stone-200 hover:border-indigo-300 transition-all group"
                            style={{ boxShadow: 'var(--shadow-soft)' }}>
                            <div className={`h-1.5 w-full rounded-full bg-gradient-to-r ${template.gradient} mb-2`} />
                            <div className="flex items-center gap-1 mb-1">
                                {template.segments.slice(0, 4).map((seg, si) => {
                                    const Icon = seg.type === 'intro' ? Sparkles : seg.type === 'photo' ? ImageIcon : seg.type === 'video' ? Video : seg.type === 'message' ? Heart : Star;
                                    return <Icon key={si} className="w-2.5 h-2.5 text-stone-400" />;
                                })}
                                {template.segments.length > 4 && <span className="text-[9px] text-stone-400">+{template.segments.length - 4}</span>}
                            </div>
                            <div className="text-xs font-semibold text-stone-700 group-hover:text-indigo-600 transition-colors">{template.name}</div>
                            <div className="text-[10px] text-stone-500 leading-tight mt-0.5">{template.desc}</div>
                        </button>
                    ))}

                    <button onClick={() => { setVideoObituary(prev => ({ ...prev, segments: [] })); toast.info('Starting with a blank canvas'); }}
                        className="p-2.5 rounded-lg border border-dashed border-stone-200 hover:border-indigo-300 transition-all group flex flex-col items-center justify-center text-center">
                        <Plus className="w-4 h-4 text-stone-300 group-hover:text-indigo-500 transition-colors mb-1" />
                        <div className="text-xs font-medium text-stone-500 group-hover:text-indigo-600 transition-colors">Blank Canvas</div>
                    </button>
                </div>
            </div>
        </div>
    );

    const renderStepStory = () => (
        <div className="space-y-3">
            <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Tell Their Story</h2>
                <span className="text-[10px] text-stone-400">{videoObituary.segments.length} segment{videoObituary.segments.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Add Segment — compact row */}
            <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-stone-400 font-medium mr-1">Add:</span>
                {segmentTypes.map(({ type, label, icon: Icon, bg }) => (
                    <button key={type} onClick={() => addSegment(type)}
                        className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[10px] font-semibold ${bg} transition-all hover:shadow-sm active:scale-95`}>
                        <Icon className="w-3 h-3" /> {label}
                    </button>
                ))}
            </div>

            {/* Segment List */}
            <div className="space-y-1.5">
                <AnimatePresence>
                    {videoObituary.segments && videoObituary.segments.length > 0 ? (
                        videoObituary.segments.map((segment, index) => (
                            <motion.div key={segment.id}
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                                className="p-2.5 bg-white rounded-lg border border-stone-100"
                                style={{ boxShadow: 'var(--shadow-soft)' }}>
                                <div className="flex items-start gap-2">
                                    <div className="p-1.5 rounded-md bg-indigo-50 text-indigo-500 shrink-0 mt-0.5">
                                        {getSegmentIcon(segment.type)}
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <input type="text" value={segment.title}
                                                onChange={(e) => updateSegment(segment.id, { title: e.target.value })}
                                                className="flex-1 text-xs font-medium text-stone-800 bg-transparent border-b border-transparent focus:border-indigo-300 outline-none transition-colors min-w-0"
                                                placeholder="Segment title" />
                                            <span className="text-[9px] text-stone-400 capitalize shrink-0">{segment.type}</span>
                                        </div>

                                        <textarea value={segment.content}
                                            onChange={(e) => updateSegment(segment.id, { content: e.target.value })}
                                            className="w-full p-1.5 text-[11px] text-stone-600 bg-stone-50 border border-stone-100 rounded resize-none focus:border-indigo-300 outline-none transition-colors"
                                            placeholder="Description" rows={1} />

                                        <div className="flex items-center gap-2 flex-wrap">
                                            <div className="flex items-center gap-1 bg-stone-50 px-1.5 py-1 rounded border border-stone-100">
                                                <Clock className="w-3 h-3 text-stone-400" />
                                                <input type="number" value={segment.duration || 5}
                                                    onChange={(e) => updateSegment(segment.id, { duration: parseInt(e.target.value) })}
                                                    className="w-8 text-[10px] text-center font-semibold text-stone-700 bg-transparent outline-none" min="1" max="60" />
                                                <span className="text-[9px] text-stone-400">s</span>
                                            </div>

                                            {(segment.type === 'photo' || segment.type === 'video') && (
                                                <button onClick={() => { setCurrentSegmentIndex(index); setShowMediaDialog(true); }}
                                                    className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-600 rounded border border-indigo-200/60 font-semibold hover:bg-indigo-100 transition-all active:scale-95">
                                                    {segment.mediaUrl ? 'Change Media' : 'Add Media'}
                                                </button>
                                            )}
                                            {segment.type === 'video' && segment.mediaUrl && (
                                                <button onClick={() => { setEditingSegmentIndex(index); setShowVideoEditor(true); }}
                                                    className="text-[10px] px-2 py-1 bg-indigo-50 text-indigo-600 rounded border border-indigo-200/60 font-semibold hover:bg-indigo-100 transition-all active:scale-95">
                                                    Edit Video
                                                </button>
                                            )}

                                            {/* Frame selection for photos with media */}
                                            {segment.type === 'photo' && segment.mediaUrl && (
                                                <div className="flex items-center gap-1">
                                                    <Sparkles className="w-2.5 h-2.5 text-stone-400" />
                                                    {['square', 'rectangle', 'oval', 'circle'].map(shape => {
                                                        const activeFrame = segment.edits?.frames?.[0]?.frameShape || 'square';
                                                        return (
                                                            <button key={shape}
                                                                onClick={() => { updateSegment(segment.id, { edits: { ...(segment.edits || {}), frames: [{ id: `f-${Date.now()}`, frameShape: shape, startTime: 0, endTime: segment.duration || 5 }] } }); }}
                                                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold capitalize transition-all border ${activeFrame === shape
                                                                    ? 'bg-indigo-500 text-white border-indigo-500'
                                                                    : 'bg-white text-stone-500 border-stone-200 hover:border-indigo-300'}`}>
                                                                {shape}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Segment actions */}
                                    <div className="flex items-center gap-0.5 shrink-0">
                                        <button onClick={() => moveSegment(index, 'up')} disabled={index === 0} className="p-0.5 text-stone-400 hover:text-stone-600 disabled:opacity-25">
                                            <ChevronUp className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => moveSegment(index, 'down')} disabled={index === videoObituary.segments.length - 1} className="p-0.5 text-stone-400 hover:text-stone-600 disabled:opacity-25">
                                            <ChevronDown className="w-3.5 h-3.5" />
                                        </button>
                                        <button onClick={() => removeSegment(segment.id)} className="p-0.5 text-red-400 hover:text-red-600">
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-6 text-stone-400">
                            <Film className="w-8 h-8 mx-auto mb-2 opacity-30" />
                            <p className="text-xs">No segments yet — tap the buttons above</p>
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Recording — compact collapsible */}
            <div className="bg-white rounded-lg border border-stone-100" style={{ boxShadow: 'var(--shadow-soft)' }}>
                <button onClick={() => setIsRecordingExpanded(prev => !prev)}
                    className="w-full flex items-center justify-between px-2.5 py-2 cursor-pointer hover:bg-stone-50/50 transition-colors rounded-lg">
                    <div className="flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-red-500" />
                        <span className="text-xs font-semibold text-stone-700">Record Message</span>
                        {isRecording && (
                            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-red-100 text-red-600 rounded-full text-[9px] font-bold uppercase animate-pulse">
                                <span className="w-1 h-1 bg-red-500 rounded-full" /> REC
                            </span>
                        )}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${isRecordingExpanded ? 'rotate-180' : ''}`} />
                </button>

                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isRecordingExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="px-2.5 pb-2.5 space-y-2">
                        <div className="aspect-video bg-black rounded-lg overflow-hidden">
                            {recordedVideoUrl ? (
                                <video src={recordedVideoUrl} controls playsInline className="w-full h-full"
                                    onError={() => { toast.error('Video format not supported. Try recording again.'); }} />
                            ) : (
                                <video ref={videoRef} autoPlay muted playsInline className="w-full h-full" />
                            )}
                        </div>
                        <div className="flex justify-center gap-1.5">
                            {!isRecording ? (
                                <button onClick={startRecording}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 shadow-sm transition">
                                    <Circle className="w-3 h-3" /> Record
                                </button>
                            ) : (
                                <button onClick={stopRecording}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-stone-700 text-white rounded-lg hover:bg-stone-800 shadow-sm transition">
                                    <Square className="w-3 h-3" /> Stop
                                </button>
                            )}
                            {recordedVideoUrl && (
                                <>
                                    <button onClick={deleteRecording}
                                        className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-white text-stone-600 border border-stone-200 rounded-lg hover:bg-stone-50 transition">
                                        <RotateCcw className="w-3 h-3" /> Redo
                                    </button>
                                    <button onClick={handleSaveRecordedVideo}
                                        className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 shadow-sm transition">
                                        <Save className="w-3 h-3" /> Use Video
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderStepStyle = () => (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h2 className="text-base font-semibold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Set the Mood</h2>
                <p className="text-xs text-stone-400 mt-0.5">Choose a theme that reflects their personality</p>
            </div>

            {/* Theme Selection — two-row layout: swatches + live preview */}
            <div className={`${isMobile ? 'space-y-4' : 'grid grid-cols-[1fr_auto] gap-5 items-start'}`}>
                {/* Theme Swatches */}
                <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-2'} gap-3`}>
                    {themeOptions.map((theme) => {
                        const isSelected = videoObituary.theme === theme.id;
                        return (
                            <button key={theme.id}
                                onClick={() => { setVideoObituary(prev => ({ ...prev, theme: theme.id as any })); toast.success(`Theme: ${theme.name}`); }}
                                className={`relative text-left rounded-xl overflow-hidden border-2 transition-all duration-200 group ${
                                    isSelected
                                        ? 'border-indigo-500 ring-2 ring-indigo-200 shadow-md'
                                        : 'border-stone-200 hover:border-stone-300 hover:shadow-sm'
                                }`}>
                                {/* Gradient preview — taller for visual impact */}
                                <div className={`h-16 w-full bg-gradient-to-r ${theme.gradient} transition-all duration-300 ${isSelected ? '' : 'group-hover:h-20'}`} />
                                {/* Label area */}
                                <div className={`px-3 py-2.5 ${isSelected ? 'bg-indigo-50/50' : 'bg-white'}`}>
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm font-semibold text-stone-800">{theme.name}</div>
                                        {isSelected && (
                                            <div className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                                                <Check className="w-3 h-3 text-white" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-[11px] text-stone-500 mt-0.5">{theme.desc}</div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Live mini preview of selected theme */}
                {!isMobile && (
                    <div className="w-56 shrink-0">
                        <div className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide mb-2">Preview</div>
                        <div className={`aspect-video rounded-xl overflow-hidden bg-gradient-to-r ${getThemeColors()} relative`}
                            style={{ boxShadow: 'var(--shadow-soft)' }}>
                            {showLogo && (
                                <div className="absolute top-2 right-2 z-10 opacity-70">
                                    <img src="/img/logo.png" alt="Logo" className="h-5 w-auto drop-shadow" />
                                </div>
                            )}
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-3">
                                <Film className="w-5 h-5 mb-1.5 opacity-80" />
                                <div className="text-xs font-bold truncate w-full">{videoObituary.title || 'Your Title'}</div>
                                <div className="text-[9px] opacity-80 mt-0.5">{videoObituary.subtitle || 'Subtitle'}</div>
                            </div>
                        </div>
                        <div className="mt-2 text-center">
                            <span className="text-[10px] text-stone-400">
                                Theme: <strong className="text-stone-600 capitalize">{videoObituary.theme}</strong>
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Logo Toggle — slightly more spacious */}
            <label className="flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-stone-150 cursor-pointer hover:bg-stone-50/50 transition-colors"
                style={{ boxShadow: 'var(--shadow-soft)' }}>
                <input type="checkbox" checked={showLogo} onChange={(e) => setShowLogo(e.target.checked)}
                    className="w-4 h-4 rounded accent-indigo-500 shrink-0" />
                <div>
                    <span className="text-sm font-medium text-stone-700">Show Logo Watermark</span>
                    <p className="text-[11px] text-stone-400 mt-0.5">Display the My Life My Story logo in the video corner</p>
                </div>
            </label>

            {/* Timeline Editor */}
            {videoObituary.segments?.length > 0 && (
                <div className="bg-white rounded-xl border border-stone-150 overflow-hidden" style={{ boxShadow: 'var(--shadow-soft)' }}>
                    <div className="flex items-center gap-2 px-4 py-3 border-b border-stone-100 bg-stone-50/50">
                        <Film className="w-4 h-4 text-indigo-500" />
                        <span className="text-xs font-semibold text-stone-600 uppercase tracking-wide">Graphics & Timeline</span>
                        <span className="text-[10px] text-stone-400 ml-auto">{videoObituary.segments.length} segment{videoObituary.segments.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="p-3">
                        <VideoTimelineEditor segments={videoObituary.segments} onUpdateSegment={updateSegment}
                            isFullscreen={isFullscreen} onToggleFullscreen={() => setIsFullscreen(!isFullscreen)} />
                    </div>
                </div>
            )}
        </div>
    );

    const renderStepMusic = () => (
        <div className="space-y-3">
            <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Choose the Music</h2>
                <span className="text-[10px] text-stone-400">{videoObituary.backgroundMusic ? 'Music selected' : 'No music'}</span>
            </div>

            {/* Music Grid */}
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-3'} gap-2`}>
                {/* No Music */}
                <button onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: '' })); toast.info('Music removed'); }}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                        !videoObituary.backgroundMusic ? 'border-indigo-400 bg-indigo-50/30 ring-1 ring-indigo-200' : 'border-stone-200 bg-white hover:border-stone-300'
                    }`} style={{ boxShadow: 'var(--shadow-soft)' }}>
                    <div className="flex items-center gap-2">
                        <div className={`w-7 h-7 rounded-md flex items-center justify-center ${!videoObituary.backgroundMusic ? 'bg-indigo-100 text-indigo-500' : 'bg-stone-100 text-stone-400'}`}>
                            <X className="w-3.5 h-3.5" />
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-stone-700">No Music</div>
                            <div className="text-[10px] text-stone-400">Silent</div>
                        </div>
                    </div>
                </button>

                {musicOptions.map(music => {
                    const isSelected = videoObituary.backgroundMusic === music.url;
                    return (
                        <button key={music.id}
                            onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: music.url })); toast.success(`Selected "${music.name}"`); }}
                            className={`p-2.5 rounded-lg border text-left transition-all ${
                                isSelected ? 'border-indigo-400 bg-indigo-50/30 ring-1 ring-indigo-200' : 'border-stone-200 bg-white hover:border-stone-300'
                            }`} style={{ boxShadow: 'var(--shadow-soft)' }}>
                            <div className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-md flex items-center justify-center ${isSelected ? 'bg-indigo-100 text-indigo-500' : 'bg-stone-100 text-stone-400'}`}>
                                    <Music className="w-3.5 h-3.5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-xs font-semibold text-stone-700 truncate">{music.name}</div>
                                    <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded-full mt-0.5 ${isSelected ? 'bg-indigo-100 text-indigo-600' : 'bg-stone-100 text-stone-500'}`}>{music.mood}</span>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-indigo-500 shrink-0" />}
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Upload & Gallery */}
            <div className="flex items-center gap-2">
                <div className="flex-1 h-px bg-stone-200" />
                <span className="text-[9px] text-stone-400 font-medium uppercase tracking-wider">or add your own</span>
                <div className="flex-1 h-px bg-stone-200" />
            </div>

            <div className="flex gap-2">
                <input ref={musicFileRef} type="file" accept="audio/*" className="hidden" onChange={handleMusicUpload} />
                <button onClick={() => musicFileRef.current?.click()} disabled={isMusicUploading}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-200/60 text-xs font-semibold hover:bg-indigo-100 transition-all disabled:opacity-50">
                    {isMusicUploading ? (<><div className="w-3 h-3 border-2 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" /> Uploading...</>)
                    : (<><Upload className="w-3.5 h-3.5" /> Upload</>)}
                </button>
                <button onClick={() => setMusicDialogOpen(true)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-stone-50 text-stone-600 rounded-lg border border-stone-200 text-xs font-semibold hover:bg-stone-100 transition-all">
                    <Music className="w-3.5 h-3.5" /> Gallery
                </button>
            </div>

            {/* Audio Preview */}
            {videoObituary.backgroundMusic && isSafeMediaUrl(videoObituary.backgroundMusic) && (
                <div className="p-2.5 bg-white rounded-lg border border-stone-100" style={{ boxShadow: 'var(--shadow-soft)' }}>
                    <div className="flex items-center justify-between mb-1.5">
                        <p className="text-[10px] text-emerald-600 flex items-center gap-1 font-semibold">
                            <Volume2 className="w-3 h-3" /> Playing
                        </p>
                        <button onClick={() => { setVideoObituary(prev => ({ ...prev, backgroundMusic: '' })); toast.info('Music removed'); }}
                            className="text-[10px] text-red-400 hover:text-red-600 flex items-center gap-0.5 transition-colors">
                            <X className="w-2.5 h-2.5" /> Remove
                        </button>
                    </div>
                    <audio controls src={videoObituary.backgroundMusic} className="w-full h-7" preload="metadata" />
                </div>
            )}
        </div>
    );

    const renderStepPreview = () => (
        <div className="space-y-3">
            <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-semibold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>Preview Your Memorial</h2>
                <span className="text-[10px] text-stone-400">{videoObituary.segments?.length || 0} segments, {videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0}s total</span>
            </div>

            {/* Preview Player */}
            <VideoPreview videoObituary={videoObituary} getThemeColors={getThemeColors} getSegmentIcon={getSegmentIcon}
                showLogo={showLogo} isMobile={isMobile} isTablet={isTablet} />

            {/* Info + Share — compact 3-column */}
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'} gap-3`}>
                {/* QR + Share */}
                <div className="bg-white p-3 rounded-lg border border-stone-100" style={{ boxShadow: 'var(--shadow-soft)' }}>
                    <div className="flex items-center gap-1.5 mb-2">
                        <QrCode className="w-3.5 h-3.5 text-indigo-500" />
                        <h3 className="text-xs font-semibold text-stone-700">Share</h3>
                    </div>
                    <div className="bg-stone-50 p-3 rounded text-center mb-2">
                        <QRCode
                            value={videoObituary?.publicSlug && videoObituary?.type
                                ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${obituaryId || 'preview'}`}
                            size={140} style={{ height: "auto", maxWidth: "100%", width: "100%" }} viewBox="0 0 256 256"
                            fgColor="#6366f1" bgColor="#ffffff" />
                        <p className="text-[10px] text-stone-400 mt-1.5">Scan to view</p>
                    </div>
                    <div className="space-y-1.5">
                        <button onClick={async () => {
                                try {
                                    const url = videoObituary?.publicSlug && videoObituary?.type
                                        ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                        : `${window.location.origin}/memorial/${obituaryId || 'preview'}`;
                                    await urlService.copyToClipboard(url); toast.success('Link copied!');
                                } catch { toast.error('Failed to copy link'); }
                            }}
                            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg text-xs font-medium hover:from-indigo-600 hover:to-indigo-700 transition shadow-sm">
                            <Link className="w-3 h-3" /> Copy Link
                        </button>
                        <button onClick={async () => {
                                try {
                                    const url = videoObituary?.publicSlug && videoObituary?.type
                                        ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                        : `${window.location.origin}/memorial/${obituaryId || 'preview'}`;
                                    await urlService.shareUrl(url, videoObituary.title, videoObituary.subtitle); toast.success('Shared!');
                                } catch { toast.error('Failed to share'); }
                            }}
                            className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white text-stone-600 border border-stone-200 rounded-lg text-xs font-medium hover:bg-stone-50 transition">
                            <Share2 className="w-3 h-3" /> Share
                        </button>
                    </div>
                </div>

                {/* Info + Timeline + Export */}
                <div className="lg:col-span-2 space-y-2">
                    {/* Memorial Info */}
                    <div className="bg-white p-3 rounded-lg border border-stone-100" style={{ boxShadow: 'var(--shadow-soft)' }}>
                        <div className="flex items-center justify-between mb-2">
                            <div>
                                <h3 className="text-sm font-bold text-stone-800" style={{ fontFamily: 'var(--font-playfair-display)' }}>{videoObituary.title}</h3>
                                <p className="text-[10px] text-stone-500">{videoObituary.subtitle}</p>
                            </div>
                            <img src="/img/logo.png" alt="My Life My Story" className="h-7 w-auto opacity-50" />
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-[10px]">
                            <div><span className="text-stone-400">Theme</span><div className="font-medium text-stone-700 capitalize">{videoObituary.theme}</div></div>
                            <div><span className="text-stone-400">Segments</span><div className="font-medium text-stone-700">{videoObituary.segments?.length || 0}</div></div>
                            <div><span className="text-stone-400">Duration</span><div className="font-medium text-stone-700">{videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0}s</div></div>
                            <div><span className="text-stone-400">Music</span><div className="font-medium text-stone-700">{videoObituary.backgroundMusic ? 'Yes' : 'No'}</div></div>
                        </div>
                    </div>

                    {/* Timeline Strip */}
                    <div className="bg-white p-2.5 rounded-lg border border-stone-100" style={{ boxShadow: 'var(--shadow-soft)' }}>
                        <div className="flex gap-1.5 overflow-x-auto pb-1">
                            {videoObituary.segments?.length > 0 ? videoObituary.segments.map((segment) => (
                                <div key={segment.id} className="flex-shrink-0 w-20 p-2 bg-stone-50 rounded text-center">
                                    <div className="mb-1 flex justify-center text-indigo-500">{getSegmentIcon(segment.type)}</div>
                                    <div className="text-[10px] font-medium text-stone-700 truncate">{segment.title}</div>
                                    <div className="text-[9px] text-stone-400">{segment.duration}s</div>
                                </div>
                            )) : (
                                <p className="text-[10px] text-stone-400 text-center w-full py-2">No segments</p>
                            )}
                        </div>
                    </div>

                    {/* Export Row */}
                    <div className="flex gap-1.5">
                        <button onClick={generateDownloadableVideo}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg text-xs font-medium hover:from-indigo-600 hover:to-indigo-700 transition shadow-sm">
                            <Download className="w-3 h-3" /> Download
                        </button>
                        <button onClick={() => exportVideoObituary('json')}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white text-stone-600 border border-stone-200 rounded-lg text-xs font-medium hover:bg-stone-50 transition">
                            <FileText className="w-3 h-3" /> Export
                        </button>
                        <button onClick={generateVideoSummary}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white text-stone-600 border border-stone-200 rounded-lg text-xs font-medium hover:bg-stone-50 transition">
                            <Edit3 className="w-3 h-3" /> Script
                        </button>
                    </div>
                </div>
            </div>

            {obituaryId && (
                <div className="p-2.5 bg-indigo-50 border border-indigo-200/60 rounded-lg">
                    <p className="text-[10px] text-indigo-700">
                        <strong>Note:</strong> Save your changes to enable sharing via QR code or link.
                    </p>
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
                headerActions={
                    <>
                        {currentStep === 4 && (
                            <button onClick={() => setCurrentStep(1)}
                                className="flex items-center gap-1 px-2 py-1 text-stone-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all text-xs font-medium">
                                <Edit3 className="w-3 h-3" />
                                <span className="hidden sm:inline">Edit</span>
                            </button>
                        )}
                        {currentStep < 4 && (videoObituary?.segments?.some(seg => seg.mediaUrl) || recordedVideoUrl) && (
                            <button onClick={() => setCurrentStep(4)}
                                className="flex items-center gap-1 px-2 py-1 text-stone-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all text-xs font-medium">
                                <Eye className="w-3 h-3" />
                                <span className="hidden sm:inline">Preview</span>
                            </button>
                        )}
                    </>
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
                        setSelectedMediaId={(media: any) => {
                            if (currentSegmentIndex !== null) updateSegment(videoObituary.segments[currentSegmentIndex].id, { mediaUrl: media?.downloadUrl || '' });
                            setShowMediaDialog(false); setCurrentSegmentIndex(null);
                        }}
                        allowedTabs={['video', 'image']} forSlideshow={true} />
                )}

                {musicDialogOpen && (
                    <AllMediaDialog open={musicDialogOpen} setOpen={setMusicDialogOpen}
                        setSelectedMediaId={(media: any) => {
                            if (media?.downloadUrl) { setVideoObituary(prev => ({ ...prev, backgroundMusic: media.downloadUrl })); toast.success('Music selected from gallery!'); }
                            setMusicDialogOpen(false);
                        }}
                        allowedTabs={['audio']} forSlideshow={true} />
                )}

                {showVideoEditor && editingSegmentIndex !== null && (
                    <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl">
                            <div className="flex items-center justify-between p-3 border-b border-stone-200">
                                <h3 className="text-sm font-semibold text-stone-800 flex items-center gap-2">
                                    <Film className="w-4 h-4 text-indigo-500" />
                                    Edit Video — {videoObituary.segments[editingSegmentIndex]?.title || 'Segment'}
                                </h3>
                                <button onClick={() => { setShowVideoEditor(false); setEditingSegmentIndex(null); }}
                                    className="p-1.5 hover:bg-stone-100 rounded-lg transition-colors">
                                    <X className="w-4 h-4 text-stone-500" />
                                </button>
                            </div>
                            <div className="p-3">
                                <VideoEditorInterface
                                    videoUrl={videoObituary.segments[editingSegmentIndex]?.mediaUrl || ''}
                                    initialEdits={(() => {
                                        const seg = videoObituary.segments[editingSegmentIndex];
                                        if (!seg?.edits) return undefined;
                                        return {
                                            graphics: (seg.edits.graphics || []).map(({ startTime, endTime, ...rest }) => rest),
                                            frameShape: seg.edits.frames?.[0]?.frameShape || 'none',
                                            backgroundScreen: seg.edits.backgrounds?.[0]?.backgroundScreen || 'none',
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
                                            }
                                        });
                                        setShowVideoEditor(false); setEditingSegmentIndex(null);
                                        toast.success('Video edits saved!');
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </ObituaryEditorShell>
        </FeatureGate>
    );
};

export default VideoObituaryPage;
