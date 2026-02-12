'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import appServiceInstance from '@/app/services/AppServices';
import dynamic from 'next/dynamic';
const AllMediaDialog = dynamic(() => import('@/app/components/obituary/AllMediaDialog'), { ssr: false });
import QRCode from '@/app/components/shared/LazyQRCode';
import FeatureGate from '@/app/components/packages/FeatureGate';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import {
    Video, Upload, Mic, MicOff, Camera, CameraOff, Square, Circle,
    Play, Pause, RotateCcw, Download, Music, Image as ImageIcon,
    Plus, Trash2, Edit3, Save, X, ChevronUp, ChevronDown,
    Clock, Calendar, Heart, Star, Film, Volume2, Eye, Sparkles,
    FileText, Share2, QrCode, Link, Maximize2, Minimize2
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { urlService } from '@/app/utils/urlService';
import VideoTimelineEditor from '@/app/components/obituary/VideoTimelineEditor';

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

// Video Preview Component
const VideoPreview = ({ videoObituary, getThemeColors, getSegmentIcon, showLogo, isMobile, isTablet }: any) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentGlobalTime, setCurrentGlobalTime] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const playLoopRef = useRef<number | null>(null);

    const segmentStartTimes = useMemo(() => {
        let t = 0;
        return (videoObituary.segments || []).map(s => {
            const start = t;
            t += (s.duration || 5);
            return start;
        });
    }, [videoObituary.segments]);

    const totalDuration = useMemo(() => {
        return (videoObituary.segments || []).reduce((acc, s) => acc + (s.duration || 5), 0);
    }, [videoObituary.segments]);

    const currentSegmentIndex = useMemo(() => {
        if (!videoObituary.segments?.length) return 0;
        if (currentGlobalTime >= totalDuration) return videoObituary.segments.length - 1;
        const idx = segmentStartTimes.findIndex((start, i) => {
            const end = start + (videoObituary.segments[i].duration || 5);
            return currentGlobalTime >= start && currentGlobalTime < end;
        });
        return idx >= 0 ? idx : 0;
    }, [currentGlobalTime, segmentStartTimes, videoObituary.segments, totalDuration]);

    const currentSegment = videoObituary.segments?.[currentSegmentIndex];
    const currentSegmentStartTime = segmentStartTimes[currentSegmentIndex] || 0;
    const currentLocalTime = Math.max(0, currentGlobalTime - currentSegmentStartTime);

    // Sync Audio/Video Playback
    useEffect(() => {
        if (isPlaying) {
            if (audioRef.current && audioRef.current.paused) {
                audioRef.current.play().catch(() => { });
            }
        } else {
            if (audioRef.current) audioRef.current.pause();
        }
    }, [isPlaying, videoObituary.backgroundMusic]);


    // Playback Loop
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
                    return 0; // Loop or stop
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

    const startPreview = () => {
        setCurrentGlobalTime(0);
        setIsPlaying(true);
    };

    const stopPreview = () => {
        setIsPlaying(false);
        setCurrentGlobalTime(0);
    };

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
                <audio
                    ref={audioRef}
                    src={videoObituary.backgroundMusic}
                    loop
                    preload="none"
                    onError={(e) => {
                        console.warn('Audio loading error:', e);
                        // Don't show error toast, just log it
                    }}
                    onLoadedData={() => {
                    }}
                />
            )}

            <div className={`${isMobile ? 'aspect-video' : 'aspect-video'} bg-gradient-to-r ${getThemeColors()} rounded-lg overflow-hidden relative z-0`}>

                {/* Logo Overlay */}
                {showLogo && (
                    <div className={`absolute ${isMobile ? 'top-2 right-2' : 'top-4 right-4'} z-10 opacity-80`}>
                        <img
                            src="/img/logo.png"
                            alt="My Life My Story"
                            className={`${isMobile ? 'h-8' : 'h-12'} w-auto drop-shadow-lg`}
                        />
                    </div>
                )}

                {isPlaying && currentSegment ? (
                    <div className="w-full h-full flex flex-col relative group/player">

                        {/* 1. Background Layer */}
                        {(() => {
                            const bg = currentSegment.edits?.backgrounds?.find((b: any) => currentLocalTime >= b.startTime && currentLocalTime <= b.endTime);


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
                                        <div className={`absolute inset-0 bg-${bg.backgroundScreen} opacity-50 transition-colors duration-500`} />
                                    )}
                                </div>
                            );
                        })()}

                        {/* 2. Media Content & Clipping Frames */}
                        <div className={`flex-1 flex items-center justify-center overflow-hidden relative z-10 ${isMobile ? 'p-8' : 'p-20'}`}>
                            {(() => {
                                const f = currentSegment.type === 'photo'
                                    ? currentSegment.edits?.frames?.find((f: any) => currentLocalTime >= f.startTime && currentLocalTime <= f.endTime)

                                    : null;
                                const shapeClass = f && f.frameShape !== 'none'
                                    ? `frame-${f.frameShape} overflow-hidden`
                                    : '';

                                return (
                                    <div className={`relative w-full h-full flex items-center justify-center transition-all duration-500 ${shapeClass}`}>
                                        {currentSegment.type === 'photo' && currentSegment.mediaUrl ? (
                                            <img
                                                src={currentSegment.mediaUrl}
                                                alt={currentSegment.title}
                                                className={`${f && f.frameShape !== 'none' ? 'w-full h-full object-cover' : 'max-w-full max-h-full object-contain'} relative z-10 transition-all duration-500`}
                                            />
                                        ) : currentSegment.type === 'video' && currentSegment.mediaUrl ? (
                                            <video src={currentSegment.mediaUrl} autoPlay className="max-w-full max-h-full object-contain relative z-10" muted={false} playsInline />
                                        ) : (

                                            <div className={`text-center text-white ${isMobile ? 'max-w-xs px-4' : 'max-w-3xl'} relative z-10`}>
                                                <div className={`${isMobile ? 'mb-2' : 'mb-4'}`}>{getSegmentIcon(currentSegment.type)}</div>
                                                <h3 className={`${isMobile ? 'text-xl' : 'text-3xl'} font-bold ${isMobile ? 'mb-2' : 'mb-4'}`}>{currentSegment.title}</h3>
                                                <p className={`${isMobile ? 'text-sm' : 'text-xl'} opacity-90`}>{currentSegment.content}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>

                        {/* 3. Overlay Frames Removed */}

                        {/* 4. Graphics Layer */}
                        <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none">
                            {(() => {
                                return currentSegment.edits?.graphics?.filter((g: any) => currentLocalTime >= g.startTime && currentLocalTime <= g.endTime).map((g: any) => (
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
                                            <img src={g.url} className="w-full h-full object-contain" alt="graphic" />
                                        )}
                                    </div>
                                ));
                            })()}
                        </div>

                        {/* Progress Bar and Controls */}
                        <div className={`bg-gradient-to-t from-black/60 to-transparent ${isMobile ? 'p-4' : 'p-6'} mt-auto`}>
                            <div className="flex items-center justify-between text-white mb-3">
                                <span className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold tracking-wide uppercase opacity-90`}>
                                    Tribute Preview
                                </span>
                                <span className={`${isMobile ? 'text-xs' : 'text-sm'} font-mono`}>{formatTime(currentGlobalTime)} / {formatTime(totalDuration)}</span>
                            </div>

                            <div className={`w-full bg-white/20 rounded-full ${isMobile ? 'h-1.5' : 'h-2'} mb-6 group-hover:h-3 transition-all duration-300 overflow-hidden`}>
                                <div
                                    className="bg-gradient-to-r from-[#425586] to-[#4A90E2] h-full rounded-full transition duration-1000"
                                    style={{
                                        width: `${(currentGlobalTime / totalDuration) * 100}%`
                                    }}
                                />
                            </div>

                            <div className="flex items-center justify-center">
                                <button
                                    onClick={stopPreview}
                                    className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-full font-bold hover:bg-red-700 transition-all shadow-lg active:scale-95"
                                >
                                    <Square className="w-4 h-4 fill-current" />
                                    Stop Feature
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (

                    <div className="w-full h-full flex items-center justify-center">
                        <div className={`text-center text-white ${isMobile ? 'max-w-xs px-4' : 'max-w-2xl px-6'}`}>
                            <div className={`${isMobile ? 'mb-4' : 'mb-6'}`}>
                                <div className={`${isMobile ? 'w-16 h-16' : 'w-24 h-24'} mx-auto bg-white/10 backdrop-blur rounded-full flex items-center justify-center ${isMobile ? 'mb-3' : 'mb-4'}`}>
                                    <Film className={`${isMobile ? 'w-8 h-8' : 'w-12 h-12'}`} />
                                </div>
                                <h2 className={`${isMobile ? 'text-2xl' : 'text-4xl'} font-bold ${isMobile ? 'mb-2' : 'mb-3'}`}>{videoObituary.title}</h2>
                                <p className={`${isMobile ? 'text-sm' : 'text-xl'} opacity-90 ${isMobile ? 'mb-3' : 'mb-4'}`}>{videoObituary.subtitle}</p>
                            </div>

                            <div className={`bg-white/10 backdrop-blur rounded-lg ${isMobile ? 'p-3 mb-4' : 'p-4 mb-6'}`}>
                                <div className={`grid ${isMobile ? 'grid-cols-3 gap-2' : 'grid-cols-3 gap-4'} ${isMobile ? 'text-xs' : 'text-sm'}`}>
                                    <div>
                                        <div className="font-semibold mb-1">Segments</div>
                                        <div className="opacity-80">{videoObituary.segments?.length || 0}</div>
                                    </div>
                                    <div>
                                        <div className="font-semibold mb-1">Duration</div>
                                        <div className="opacity-80">
                                            {Math.floor((videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0) / 60)}:
                                            {((videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0) % 60).toString().padStart(2, '0')}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="font-semibold mb-1">Music</div>
                                        <div className="opacity-80">{videoObituary.backgroundMusic ? '✓' : '✗'}</div>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={startPreview}
                                className={`${isMobile ? 'px-6 py-3 text-sm' : 'px-8 py-4'} bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg hover:from-[#3a4a76] hover:to-[#3d7dc9] transition duration-300 shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
                                disabled={!videoObituary.segments || videoObituary.segments.length === 0}
                            >
                                <Play className={`${isMobile ? 'w-4 h-4' : 'w-6 h-6'} inline ${isMobile ? 'mr-2' : 'mr-3'}`} />
                                {isMobile ? 'Play Video' : 'Play Full Memorial Video'}
                            </button>

                            {(!videoObituary.segments || videoObituary.segments.length === 0) && (
                                <p className={`${isMobile ? 'text-xs' : 'text-sm'} opacity-75 ${isMobile ? 'mt-3' : 'mt-4'}`}>
                                    Add segments in the Create tab to preview the memorial video
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div >
        </>
    );
};

const VideoObituaryPage = () => {
    usePageAccess(); // This will handle the access check and redirect

    const router = useRouter();
    const searchParams = useSearchParams();
    const editingUserId = searchParams.get('userId'); // Get userId from query params for trustee editing
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const [obituaryId, setObituaryId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'create' | 'preview'>('create');
    const [isRecording, setIsRecording] = useState(false);
    const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
    const recordedVideoUrlRef = useRef<string | null>(null);
    const [showMediaDialog, setShowMediaDialog] = useState(false);
    const [currentSegmentIndex, setCurrentSegmentIndex] = useState<number | null>(null);
    const [showVideoEditor, setShowVideoEditor] = useState(false);
    const [editingSegmentIndex, setEditingSegmentIndex] = useState<number | null>(null);

    // Responsive state management
    const [isMobile, setIsMobile] = useState(false);
    const [isTablet, setIsTablet] = useState(false);
    const [isDesktop, setIsDesktop] = useState(false);

    // Video obituary data
    const [showLogo, setShowLogo] = useState(true);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsFullscreen(false);
        };
        if (isFullscreen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleEsc);
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => {
            document.body.style.overflow = 'auto';
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isFullscreen]);
    const [videoObituary, setVideoObituary] = useState<VideoObituary>({
        title: 'In Loving Memory',
        subtitle: 'A Life Well Lived',
        segments: [
            {
                id: '1',
                type: 'intro',
                title: 'Opening',
                content: 'A beautiful life remembered',
                duration: 5,
                transition: 'fade'
            }
        ],
        backgroundMusic: '',
        createdBy: '',
        theme: 'classic'
    });

    // Predefined templates
    const templates = [
        {
            name: 'Classic Memorial',
            theme: 'classic',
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
            theme: 'celebration',
            segments: [
                { type: 'intro', title: 'Celebrating Life', content: 'Joy and memories' },
                { type: 'photo', title: 'Adventures', content: 'Life\'s journey' },
                { type: 'video', title: 'Happy Moments', content: 'Laughter and love' },
                { type: 'message', title: 'Legacy', content: 'Impact and inspiration' },
                { type: 'outro', title: 'Live On', content: 'In our hearts forever' }
            ]
        }
    ];

    // Background music options
    const musicOptions = [
        { id: 'peaceful', name: 'Peaceful Journey', url: '/music/peaceful.mp3' },
        { id: 'classical', name: 'Classical Tribute', url: '/music/classical.mp3' },
        { id: 'spiritual', name: 'Amazing Grace', url: '/music/amazing-grace.mp3' },
        { id: 'uplifting', name: 'Celebration', url: '/music/celebration.mp3' },
        { id: 'sample', name: 'Sample Music (Test)', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
        { id: 'custom', name: 'Upload Custom', url: '' }
    ];

    // Responsive detection
    useEffect(() => {
        const checkScreenSize = () => {
            const width = window.innerWidth;
            setIsMobile(width < 768);
            setIsTablet(width >= 768 && width < 1024);
            setIsDesktop(width >= 1024);
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    useEffect(() => {
        let cancelled = false;
        const loadData = async () => {
            await fetchVideoObituaryData();
        };
        loadData();
        return () => {
            cancelled = true;
            // Clean up media stream on unmount
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            // Revoke blob URL on unmount
            if (recordedVideoUrlRef.current) {
                URL.revokeObjectURL(recordedVideoUrlRef.current);
                recordedVideoUrlRef.current = null;
            }
        };
    }, []);

    const fetchVideoObituaryData = async () => {
        try {
            setIsLoading(true);
            let response;
            // Check if editing as trustee
            if (editingUserId) {
                response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
            } else {
                response = await appServiceInstance.getObituaryContent('video');
            }
            if (response?.status === 200) {
                const obituaries = response?.data?.data?.obituaries;
                // Filter for video type if editing as trustee (since trustee API returns all types)
                const data = editingUserId
                    ? obituaries?.filter((obit: any) => obit.type === 'video')
                    : obituaries;
                if (data && data[0]?.content) {
                    // Ensure the content has the correct structure
                    const content = data[0].content;

                    // Handle old format (simple video/description) vs new format (segments)
                    if (content.segments && Array.isArray(content.segments)) {
                        setVideoObituary({
                            title: content.title || 'In Loving Memory',
                            subtitle: content.subtitle || 'A Life Well Lived',
                            segments: content.segments,
                            backgroundMusic: content.backgroundMusic || '',
                            createdBy: content.createdBy || '',
                            theme: content.theme || 'classic',
                            publicSlug: data[0].publicSlug || '',
                            type: data[0].type || 'video'
                        });
                    } else {
                        // Convert old format to new format
                        const defaultSegment: VideoSegment = {
                            id: '1',
                            type: 'video',
                            title: 'Memorial Video',
                            content: content.description || '',
                            duration: 30,
                            mediaUrl: content.selectedMedia?.downloadUrl || '',
                            transition: 'fade'
                        };

                        setVideoObituary({
                            title: 'In Loving Memory',
                            subtitle: 'A Life Well Lived',
                            segments: [defaultSegment],
                            backgroundMusic: '',
                            createdBy: '',
                            theme: 'classic',
                            publicSlug: data[0].publicSlug || '',
                            type: data[0].type || 'video'
                        });
                    }
                    setObituaryId(data[0]._id);
                }
            }
        } catch (err) {
            console.error('Error fetching video obituary:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Start video recording
    const startRecording = async () => {
        try {
            // Check if MediaRecorder is supported
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera access is not supported in this browser');
            }

            if (typeof MediaRecorder === 'undefined') {
                throw new Error('Video recording is not supported in this browser');
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });

            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            // Determine the best supported MIME type
            let mimeType = 'video/webm';
            const possibleTypes = [
                'video/webm;codecs=vp9,opus',
                'video/webm;codecs=vp8,opus',
                'video/webm;codecs=h264,opus',
                'video/webm',
                'video/mp4'
            ];

            let supportedType = false;
            for (const type of possibleTypes) {
                if (MediaRecorder.isTypeSupported(type)) {
                    mimeType = type;
                    supportedType = true;
                    break;
                }
            }

            if (!supportedType) {
                console.warn('No specific codec support detected, using default');
            }

            const mediaRecorder = new MediaRecorder(stream, {
                mimeType,
                videoBitsPerSecond: 1500000 // 1.5 Mbps for optimization
            });
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: mimeType });
                // Revoke previous blob URL before creating new one
                if (recordedVideoUrlRef.current) {
                    URL.revokeObjectURL(recordedVideoUrlRef.current);
                }
                const url = URL.createObjectURL(blob);
                setRecordedVideoUrl(url);
                recordedVideoUrlRef.current = url;

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
                streamRef.current = null;
                if (videoRef.current) {
                    videoRef.current.srcObject = null;
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
            toast.success('Recording started');
        } catch (err) {
            // Clean up the stream if MediaRecorder creation or start failed
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }
            console.error('Error starting recording:', err);
            toast.error('Failed to start recording. Please check camera permissions.');
        }
    };

    // Stop recording
    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            toast.success('Recording stopped');
        }
    };

    const handleSaveRecordedVideo = async () => {
        if (!recordedVideoUrl) return;

        try {
            const loadingToast = toast.loading('Uploading recorded video to gallery...');

            // Convert blob URL to File object
            const response = await fetch(recordedVideoUrl);
            const blob = await response.blob();
            const file = new File([blob], `memorial-message-${Date.now()}.webm`, { type: 'video/webm' });

            // Create FormData
            const formData = new FormData();
            formData.append("title", "Personal Memorial Message");
            formData.append("description", "Recorded via Video Memorial Creator");
            formData.append("contentType", "video");
            formData.append("file", file);

            // Upload to Media library
            const uploadResponse = await appServiceInstance.addMedia(formData);

            if (uploadResponse?.status === 201 || uploadResponse?.status === 200) {
                // Try to find the URL in various possible locations in the response
                const uploadedMedia = uploadResponse.data.data;
                const mediaUrl = uploadedMedia?.downloadUrl || uploadedMedia?.url || uploadedMedia?.file?.downloadUrl;

                if (!mediaUrl) {
                    console.warn('Could not retrieve downloadUrl from response', uploadResponse);
                }

                const newSegment: VideoSegment = {
                    id: Date.now().toString(),
                    type: 'video',
                    title: 'Personal Message',
                    content: 'Recorded personal message',
                    duration: 30, // Default duration
                    mediaUrl: mediaUrl || recordedVideoUrl, // Use uploaded URL if available
                    transition: 'fade'
                };

                setVideoObituary(prev => ({
                    ...prev,
                    segments: [...prev.segments, newSegment]
                }));

                toast.dismiss(loadingToast);
                toast.success('Video uploaded to gallery and added to timeline!');
                setRecordedVideoUrl(null);
                recordedVideoUrlRef.current = null;
                chunksRef.current = [];
            } else {
                toast.dismiss(loadingToast);
                toast.error(uploadResponse?.data?.message || 'Failed to upload video to gallery');
            }
        } catch (error) {
            console.error('Error uploading video:', error);
            toast.dismiss();
            toast.error('Error uploading video');
        }
    };

    // Add segment
    const addSegment = (type: VideoSegment['type']) => {
        const newSegment: VideoSegment = {
            id: Date.now().toString(),
            type,
            title: `New ${type} segment`,
            content: '',
            duration: 5,
            transition: 'fade'
        };

        setVideoObituary(prev => ({
            ...prev,
            segments: [...prev.segments, newSegment]
        }));
    };

    // Remove segment
    const removeSegment = (id: string) => {
        setVideoObituary(prev => ({
            ...prev,
            segments: prev.segments.filter(seg => seg.id !== id)
        }));
    };

    // Update segment
    const updateSegment = (id: string, updates: Partial<VideoSegment>) => {
        setVideoObituary(prev => ({
            ...prev,
            segments: prev.segments.map(seg =>
                seg.id === id ? { ...seg, ...updates } : seg
            )
        }));
    };

    // Move segment
    const moveSegment = (index: number, direction: 'up' | 'down') => {
        const newSegments = [...videoObituary.segments];
        const newIndex = direction === 'up' ? index - 1 : index + 1;

        if (newIndex >= 0 && newIndex < newSegments.length) {
            [newSegments[index], newSegments[newIndex]] =
                [newSegments[newIndex], newSegments[index]];

            setVideoObituary(prev => ({ ...prev, segments: newSegments }));
        }
    };

    // Apply template
    const applyTemplate = (template: typeof templates[0]) => {
        const newSegments = template.segments.map((seg, index) => ({
            id: Date.now().toString() + index,
            type: seg.type as VideoSegment['type'],
            title: seg.title,
            content: seg.content,
            duration: 5,
            transition: 'fade' as const
        }));

        setVideoObituary(prev => ({
            ...prev,
            theme: template.theme as VideoObituary['theme'],
            segments: newSegments
        }));

        toast.success(`Applied "${template.name}" template`);
    };

    // Export video obituary data as JSON
    const exportVideoObituary = (format: 'json' | 'text') => {
        try {
            if (format === 'json') {
                const dataStr = JSON.stringify(videoObituary, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `video-obituary-${obituaryId || 'draft'}.json`;
                link.click();
                URL.revokeObjectURL(url);
                toast.success('Video obituary data exported successfully!');
            }
        } catch (error) {
            console.error('Export error:', error);
            toast.error('Failed to export video obituary');
        }
    };

    // Generate video summary/script
    const generateVideoSummary = () => {
        try {
            let script = `VIDEO OBITUARY SCRIPT\n`;
            script += `========================\n\n`;
            script += `Title: ${videoObituary.title}\n`;
            script += `Subtitle: ${videoObituary.subtitle}\n`;
            script += `Theme: ${videoObituary.theme}\n`;
            script += `Background Music: ${videoObituary.backgroundMusic ? 'Yes' : 'No'}\n\n`;
            script += `SEGMENTS:\n`;
            script += `---------\n\n`;

            videoObituary.segments.forEach((segment, index) => {
                script += `Segment ${index + 1}: ${segment.title}\n`;
                script += `Type: ${segment.type}\n`;
                script += `Duration: ${segment.duration} seconds\n`;
                script += `Content: ${segment.content}\n`;
                if (segment.mediaUrl) {
                    script += `Media: ${segment.mediaUrl}\n`;
                }
                script += `\n---\n\n`;
            });

            const totalDuration = videoObituary.segments.reduce((acc, seg) => acc + (seg.duration || 5), 0);
            script += `\nTOTAL DURATION: ${Math.floor(totalDuration / 60)}:${(totalDuration % 60).toString().padStart(2, '0')}\n`;

            const blob = new Blob([script], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `video-obituary-script-${obituaryId || 'draft'}.txt`;
            link.click();
            URL.revokeObjectURL(url);
            toast.success('Video script generated successfully!');
        } catch (error) {
            console.error('Generate script error:', error);
            toast.error('Failed to generate video script');
        }
    };

    // Convert blob URL to base64 data URL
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
        } catch (error) {
            console.error('Error converting blob to base64:', error);
            return blobUrl; // Return original URL as fallback
        }
    };

    // Generate downloadable video presentation
    const generateDownloadableVideo = async () => {
        try {
            toast.loading('Generating video presentation...');

            // Convert blob URLs to base64 for videos
            const processedSegments = await Promise.all(
                videoObituary.segments.map(async (segment) => {
                    if (segment.type === 'video' && segment.mediaUrl?.startsWith('blob:')) {
                        const base64Url = await blobUrlToBase64(segment.mediaUrl);
                        return { ...segment, mediaUrl: base64Url };
                    }
                    return segment;
                })
            );

            // Create an HTML5 presentation that plays like a video
            const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(videoObituary.title)} - ${escapeHtml(videoObituary.subtitle)}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #000;
            color: white;
            overflow: hidden;
            position: relative;
        }
        
        .video-container {
            width: 100vw;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            background: linear-gradient(135deg, ${videoObituary.theme === 'classic' ? '#1e3c72, #2a5298' :
                    videoObituary.theme === 'modern' ? '#667eea, #764ba2' :
                        videoObituary.theme === 'warm' ? '#f093fb, #f5576c' :
                            '#fa709a, #fee140'
                });
        }
        
        .segment {
            display: none;
            animation: fadeIn 0.5s ease-in;
            text-align: center;
            padding: 2rem;
            max-width: 90%;
        }
        
        .segment.active {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        
        .segment h2 {
            font-size: 3rem;
            margin-bottom: 1rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        }
        
        .segment p {
            font-size: 1.5rem;
            max-width: 800px;
            line-height: 1.6;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
        }
        
        .segment img, .segment video {
            max-width: 80%;
            max-height: 70vh;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            margin-bottom: 20px;
        }
        
        .logo {
            position: absolute;
            top: 20px;
            right: 20px;
            height: 60px;
            opacity: 0.8;
            z-index: 10;
        }
        
        .controls {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 10px;
            z-index: 10;
        }
        
        .controls button {
            padding: 10px 20px;
            background: rgba(255, 255, 255, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.3);
            color: white;
            border-radius: 5px;
            cursor: pointer;
            backdrop-filter: blur(10px);
            transition: background-color 0.3s, opacity 0.3s;
            font-size: 14px;
        }
        
        .controls button:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .progress-bar {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 4px;
            background: rgba(255, 255, 255, 0.2);
        }
        
        .progress-fill {
            height: 100%;
            background: white;
            transition: width 1s linear;
            width: 0;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        .title-screen {
            text-align: center;
        }
        
        .title-screen h1 {
            font-size: 4rem;
            margin-bottom: 1rem;
        }
        
        .title-screen h2 {
            font-size: 2rem;
            opacity: 0.9;
        }
    </style>
</head>
<body>
    <div class="video-container">
        ${showLogo ? '<img src="/img/logo.png" alt="Logo" class="logo">' : ''}
        
        <!-- Title Screen -->
        <div class="segment active title-screen" data-duration="5">
            <h1>${escapeHtml(videoObituary.title)}</h1>
            <h2>${escapeHtml(videoObituary.subtitle)}</h2>
        </div>
        
        <!-- Segments -->
        ${processedSegments.map((segment) => `
        <div class="segment" data-duration="${Number(segment.duration) || 5}">
            ${segment.type === 'photo' && isSafeMediaUrl(segment.mediaUrl) ?
                        `<img src="${escapeHtml(segment.mediaUrl!)}" alt="${escapeHtml(segment.title)}">` :
                        segment.type === 'video' && isSafeMediaUrl(segment.mediaUrl) ?
                            `<video controls autoplay playsinline muted>
                    <source src="${escapeHtml(segment.mediaUrl!)}" type="${segment.mediaUrl!.startsWith('data:video/webm') ? 'video/webm' : 'video/mp4'}">
                    Your browser does not support the video tag.
                </video>` :
                            ''
                    }
            <h2>${escapeHtml(segment.title)}</h2>
            <p>${escapeHtml(segment.content)}</p>
        </div>
        `).join('')}
        
        <!-- End Screen -->
        <div class="segment" data-duration="5">
            <h2>In Loving Memory</h2>
            <p>Forever in our hearts</p>
        </div>
        
        <div class="progress-bar">
            <div class="progress-fill"></div>
        </div>
        
        <div class="controls">
            <button onclick="previousSegment()">← Previous</button>
            <button onclick="togglePlay()" id="playBtn">▶ Play</button>
            <button onclick="nextSegment()">Next →</button>
            <button onclick="restart()">↺ Restart</button>
            <button onclick="toggleFullscreen()">⛶ Fullscreen</button>
        </div>
    </div>
    
    ${videoObituary.backgroundMusic && isSafeMediaUrl(videoObituary.backgroundMusic) ? `
    <audio id="bgMusic" loop>
        <source src="${escapeHtml(videoObituary.backgroundMusic)}" type="audio/mpeg">
    </audio>
    ` : ''}
    
    <script>
        let currentSegment = 0;
        let isPlaying = false;
        let timer = null;
        const segments = document.querySelectorAll('.segment');
        const progressFill = document.querySelector('.progress-fill');
        const playBtn = document.getElementById('playBtn');
        const bgMusic = document.getElementById('bgMusic');
        
        function showSegment(index) {
            segments.forEach(s => s.classList.remove('active'));
            if (segments[index]) {
                segments[index].classList.add('active');
                currentSegment = index;
                
                // Update progress
                const progress = ((index + 1) / segments.length) * 100;
                progressFill.style.width = progress + '%';
            }
        }
        
        function nextSegment() {
            if (currentSegment < segments.length - 1) {
                showSegment(currentSegment + 1);
            } else {
                stopPlay();
            }
        }
        
        function previousSegment() {
            if (currentSegment > 0) {
                showSegment(currentSegment - 1);
            }
        }
        
        function play() {
            isPlaying = true;
            playBtn.textContent = '⏸ Pause';
            if (bgMusic) bgMusic.play().catch(e => console.error('Audio play failed:', e));
            
            const duration = segments[currentSegment].dataset.duration * 1000;
            timer = setTimeout(() => {
                if (isPlaying) {
                    nextSegment();
                    if (currentSegment < segments.length - 1 && isPlaying) {
                        play();
                    }
                }
            }, duration);
        }
        
        function pause() {
            isPlaying = false;
            playBtn.textContent = '▶ Play';
            if (bgMusic) bgMusic.pause();
            if (timer) clearTimeout(timer);
        }
        
        function togglePlay() {
            if (isPlaying) {
                pause();
            } else {
                play();
            }
        }
        
        function stopPlay() {
            pause();
            showSegment(segments.length - 1);
        }
        
        function restart() {
            pause();
            showSegment(0);
        }
        
        function toggleFullscreen() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        }
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case ' ':
                    e.preventDefault();
                    togglePlay();
                    break;
                case 'ArrowLeft':
                    previousSegment();
                    break;
                case 'ArrowRight':
                    nextSegment();
                    break;
                case 'f':
                    toggleFullscreen();
                    break;
                case 'Escape':
                    if (document.fullscreenElement) {
                        document.exitFullscreen();
                    }
                    break;
            }
        });
        
        // Show instructions on load
    </script>
</body>
</html>`;

            // Create and download the HTML file
            const blob = new Blob([htmlContent], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${videoObituary.title.replace(/[^a-zA-Z0-9\s-]/g, '').replace(/\s+/g, '-').toLowerCase()}-memorial.html`;
            link.click();
            URL.revokeObjectURL(url);

            toast.dismiss();
            toast.success('Video presentation downloaded! Open the HTML file in any browser to view.');

        } catch (error) {
            console.error('Video generation error:', error);
            toast.dismiss();
            toast.error('Failed to generate video presentation');
        }
    };

    // Save video obituary
    const saveVideoObituary = async () => {
        if (videoObituary.segments.length === 0) {
            toast.error('Please add at least one segment');
            return;
        }

        const payload = {
            type: 'video',
            content: videoObituary
        };

        try {
            setIsSaving(true);
            let response;

            // Check if editing as trustee
            if (editingUserId) {
                // Trustee editing another user's obituary
                if (obituaryId) {
                    response = await appServiceInstance.updateObituaryByTrustee(editingUserId, obituaryId, payload);
                } else {
                    response = await appServiceInstance.createObituaryByTrustee(editingUserId, payload);
                }
            } else {
                // User editing their own obituary
                if (obituaryId) {
                    response = await appServiceInstance.updateObituary(obituaryId, payload);
                } else {
                    response = await appServiceInstance.createObituary(payload);
                }
            }

            if (response?.status === 200 || response?.status === 201) {
                toast.success(obituaryId ? 'Video obituary updated!' : 'Video obituary created!');
                if (!obituaryId && response?.data?.data?.obituary?._id) {
                    setObituaryId(response.data.data.obituary._id);
                }
            } else {
                toast.error('Failed to save video obituary');
            }
        } catch (err) {
            console.error('Error saving video obituary:', err);
            toast.error('Failed to save video obituary');
        } finally {
            setIsSaving(false);
        }
    };

    // Get segment icon
    const getSegmentIcon = (type: VideoSegment['type']) => {
        switch (type) {
            case 'intro': return <Sparkles className="w-4 h-4" />;
            case 'photo': return <ImageIcon className="w-4 h-4" />;
            case 'video': return <Video className="w-4 h-4" />;
            case 'message': return <Heart className="w-4 h-4" />;
            case 'outro': return <Star className="w-4 h-4" />;
            default: return <Film className="w-4 h-4" />;
        }
    };

    // Get theme colors
    const getThemeColors = () => {
        switch (videoObituary.theme) {
            case 'classic': return 'from-gray-700 to-gray-900';
            case 'modern': return 'from-blue-600 to-purple-700';
            case 'warm': return 'from-orange-500 to-red-600';
            case 'celebration': return 'from-green-500 to-teal-600';
            default: return 'from-gray-700 to-gray-900';
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <FeatureGate feature="videoRecording" bypass={!!editingUserId}>
            <div className={isMobile ? 'p-3' : isTablet ? 'p-4' : 'p-6'}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`bg-gradient-to-r from-white via-blue-50/50 to-purple-50/50 rounded-xl shadow-xl border border-blue-100 ${isMobile ? 'p-4' : 'p-6'} mb-6`}
                >
                    <div className={`flex ${isMobile ? 'flex-col' : 'justify-between items-center'} flex-wrap gap-4`}>
                        <div className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-4`}>
                            <img src="/img/logo.png" alt="My Life My Story" className={`${isMobile ? 'h-10' : 'h-14'} w-auto drop-shadow-md`} />
                            <div className={isMobile ? 'text-center' : ''}>
                                <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold bg-gradient-to-r from-[#425586] to-[#4A90E2] bg-clip-text text-transparent flex items-center gap-2 ${isMobile ? 'justify-center' : ''}`}>
                                    <Video className={`${isMobile ? 'w-5 h-5' : 'w-6 h-6'} text-[#425586]`} />
                                    <span className={isMobile ? 'text-lg' : ''}>Video Memorial Creator</span>
                                </h1>
                                <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600 mt-1`}>
                                    Create an inspiring video tribute to celebrate a beautiful life
                                </p>
                            </div>
                        </div>

                        {/* <div className="flex gap-2">
                        <button
                            onClick={() => setActiveTab('create')}
                            className={`px-5 py-2.5 rounded-lg font-medium transition duration-200 shadow-sm ${
                                activeTab === 'create' 
                                    ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white shadow-lg transform scale-105' 
                                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                            }`}
                        >
                            <Edit3 className="w-4 h-4 inline mr-2" />
                            Create
                        </button> 
                        <button
                            onClick={() => setActiveTab('preview')}
                            className={`${videoObituary.segments && videoObituary.segments.length > 0 && videoObituary.segments[0].mediaUrl ? 'block' : 'hidden'} px-5 py-2.5 rounded-lg font-medium transition duration-200 shadow-sm ${
                                activeTab === 'preview' 
                                    ? 'bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white shadow-lg transform scale-105' 
                                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
                            }`}
                        >
                            <Eye className="w-4 h-4 inline mr-2" />
                            Preview
                        </button>
                    </div> */}
                        <div className={`flex gap-2 ${isMobile ? 'w-full justify-center' : ''}`}>
                            <button
                                onClick={saveVideoObituary}
                                disabled={isSaving}
                                className={`${isMobile ? 'px-4 py-2 text-sm flex-1' : 'px-6 py-2.5'} bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold rounded-lg hover:from-[#3a4a76] hover:to-[#3d7dc9] transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2`}
                            >
                                {isSaving ? (
                                    <>
                                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        {isMobile ? '...' : 'Saving...'}
                                    </>
                                ) : (
                                    <>
                                        <Save className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
                                        {obituaryId ? 'Update Video' : 'Save Video'}
                                    </>
                                )}
                            </button>

                            {activeTab === 'preview' && (
                                <button
                                    onClick={() => setActiveTab('create')}
                                    className={`${isMobile ? 'px-4 py-2 text-sm' : 'px-5 py-2.5'} rounded-lg font-medium transition duration-200 shadow-sm bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 ${isMobile ? 'flex-1' : ''}`}
                                >
                                    <Edit3 className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} inline mr-2`} />
                                    Create
                                </button>
                            )}

                            {activeTab === 'create' && (
                                (videoObituary?.segments?.some(seg => seg.mediaUrl) || recordedVideoUrl) && (
                                    <button
                                        onClick={() => setActiveTab('preview')}
                                        className={`${isMobile ? 'px-4 py-2 text-sm' : 'px-5 py-2.5'} rounded-lg font-medium transition duration-200 shadow-sm bg-white text-gray-700 hover:bg-gray-50 border border-gray-200 ${isMobile ? 'flex-1' : ''}`}
                                    >
                                        <Eye className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'} inline mr-2`} />
                                        Preview
                                    </button>
                                )
                            )}

                        </div>
                    </div>
                </motion.div>

                {
                    activeTab === 'create' ? (
                        <div className={`grid ${isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-1 lg:grid-cols-3' : 'grid-cols-1 lg:grid-cols-3'} gap-6`}>
                            {/* Left Column - Templates & Settings */}
                            <div className={`space-y-6 ${isMobile ? 'order-2' : isTablet ? 'order-2 lg:order-1' : 'order-1'}`}>
                                {/* Templates */}
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                                >
                                    <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800 ${isMobile ? 'mb-3' : 'mb-4'}`}>
                                        Quick Templates
                                    </h2>
                                    <div className={`${isMobile ? 'grid grid-cols-1 gap-2' : 'space-y-2'}`}>
                                        {templates.map((template, index) => (
                                            <button
                                                key={index}
                                                onClick={() => applyTemplate(template)}
                                                className={`w-full text-left ${isMobile ? 'p-3' : 'p-3'} bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors`}
                                            >
                                                <div className={`${isMobile ? 'text-sm' : 'font-medium'} text-gray-800`}>
                                                    {template.name}
                                                </div>
                                                <div className={`${isMobile ? 'text-xs' : 'text-xs'} text-gray-600 ${isMobile ? 'mt-1' : 'mt-1'}`}>
                                                    {template.segments.length} segments
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>

                            {/* Theme Selection */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 }}
                                className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                            >
                                <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800 ${isMobile ? 'mb-3' : 'mb-4'}`}>
                                    Visual Theme
                                </h2>
                                <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-2'} gap-2`}>
                                    {['classic', 'modern', 'warm', 'celebration'].map((theme) => (
                                        <button
                                            key={theme}
                                            onClick={() => setVideoObituary(prev => ({ ...prev, theme: theme as any }))}
                                            className={`${isMobile ? 'p-2 text-xs' : 'p-3'} rounded-lg capitalize transition duration-200 ${videoObituary.theme === theme
                                                ? 'bg-gradient-to-r from-[#425586]/10 to-[#4A90E2]/10 text-[#425586] border-2 border-[#425586] shadow-md'
                                                : 'bg-gray-50 text-gray-700 border-2 border-transparent hover:bg-gray-100'
                                                }`}
                                        >
                                            {theme}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Logo Settings */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.15 }}
                                className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                            >
                                <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800 ${isMobile ? 'mb-3' : 'mb-4'} flex items-center gap-2`}>
                                    <ImageIcon className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-indigo-600`} />
                                    Logo Settings
                                </h2>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showLogo}
                                        onChange={(e) => setShowLogo(e.target.checked)}
                                        className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'} text-indigo-600 rounded`}
                                    />
                                    <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-700`}>Show logo in video</span>
                                </label>
                            </motion.div>

                            {/* Background Music */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                                className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                            >
                                <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800 ${isMobile ? 'mb-3' : 'mb-4'} flex items-center gap-2`}>
                                    <Music className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-purple-600`} />
                                    Background Music
                                </h2>
                                <select
                                    className={`w-full ${isMobile ? 'p-3 text-sm' : 'p-2'} border border-gray-300 rounded-lg`}
                                    value={videoObituary.backgroundMusic || ''}
                                    onChange={(e) => {
                                        setVideoObituary(prev => ({
                                            ...prev,
                                            backgroundMusic: e.target.value
                                        }));
                                        if (e.target.value) {
                                            toast.success('Background music selected!');
                                        }
                                    }}
                                >
                                    <option value="">No music</option>
                                    {musicOptions.map(music => (
                                        <option key={music.id} value={music.url}>
                                            {music.name}
                                        </option>
                                    ))}
                                </select>
                                {videoObituary.backgroundMusic && (
                                    <p className={`${isMobile ? 'text-xs' : 'text-xs'} text-green-600 ${isMobile ? 'mt-2' : 'mt-2'} flex items-center gap-1`}>
                                        <Volume2 className={`${isMobile ? 'w-3 h-3' : 'w-3 h-3'}`} />
                                        Music selected
                                    </p>
                                )}
                            </motion.div>
                        </div>

                        {/* Middle Column - Timeline Editor */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`${isMobile ? 'col-span-1 order-1' : isTablet ? 'col-span-1 lg:col-span-2 order-1 lg:order-2' : 'lg:col-span-2'} space-y-6`}
                        >
                            {/* Video Info */}
                            <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}>
                                <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
                                    <div>
                                        <label className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700`}>Title</label>
                                        <input
                                            type="text"
                                            value={videoObituary.title}
                                            onChange={(e) => setVideoObituary(prev => ({
                                                ...prev,
                                                title: e.target.value
                                            }))}
                                            className={`w-full mt-1 ${isMobile ? 'p-3 text-sm' : 'p-2'} border border-gray-300 rounded-lg`}
                                            placeholder="Enter memorial title"
                                        />
                                    </div>
                                    <div>
                                        <label className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700`}>Subtitle</label>
                                        <input
                                            type="text"
                                            value={videoObituary.subtitle}
                                            onChange={(e) => setVideoObituary(prev => ({
                                                ...prev,
                                                subtitle: e.target.value
                                            }))}
                                            className={`w-full mt-1 ${isMobile ? 'p-3 text-sm' : 'p-2'} border border-gray-300 rounded-lg`}
                                            placeholder="Enter subtitle"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Timeline Segments */}
                            <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}>
                                <div className={`flex ${isMobile ? 'flex-col gap-3' : 'justify-between items-center'} ${isMobile ? 'mb-3' : 'mb-4'}`}>
                                    <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800`}>
                                        Video Timeline
                                    </h2>
                                    <div className={`flex ${isMobile ? 'justify-center gap-3' : 'gap-2'}`}>
                                        <button
                                            onClick={() => addSegment('photo')}
                                            className={`${isMobile ? 'p-3' : 'p-2'} bg-gradient-to-r from-[#425586]/10 to-[#4A90E2]/10 text-[#425586] rounded-lg hover:from-[#425586]/20 hover:to-[#4A90E2]/20 transition duration-200`}
                                            title="Add Photo Segment"
                                        >
                                            <ImageIcon className={`${isMobile ? 'w-5 h-5' : 'w-4 h-4'}`} />
                                        </button>
                                        <button
                                            onClick={() => addSegment('video')}
                                            className={`${isMobile ? 'p-3' : 'p-2'} bg-gradient-to-r from-emerald-500/10 to-teal-500/10 text-emerald-600 rounded-lg hover:from-emerald-500/20 hover:to-teal-500/20 transition duration-200`}
                                            title="Add Video Segment"
                                        >
                                            <Video className={`${isMobile ? 'w-5 h-5' : 'w-4 h-4'}`} />
                                        </button>
                                        <button
                                            onClick={() => addSegment('message')}
                                            className={`${isMobile ? 'p-3' : 'p-2'} bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-purple-600 rounded-lg hover:from-purple-500/20 hover:to-pink-500/20 transition duration-200`}
                                            title="Add Message Segment"
                                        >
                                            <Heart className={`${isMobile ? 'w-5 h-5' : 'w-4 h-4'}`} />
                                        </button>
                                    </div>
                                </div>

                                    <div className={`${isMobile ? 'space-y-2' : 'space-y-3'}`}>
                                        <AnimatePresence>
                                            {videoObituary.segments && videoObituary.segments.length > 0 ? (
                                                videoObituary.segments.map((segment, index) => (
                                                    <motion.div
                                                        key={segment.id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 20 }}
                                                        className={`${isMobile ? 'p-3' : 'p-4'} bg-gray-50 rounded-lg`}
                                                    >
                                                        <div className={`flex items-start ${isMobile ? 'gap-2' : 'gap-3'}`}>
                                                            <div className={`${isMobile ? 'p-1.5' : 'p-2'} rounded-lg bg-gradient-to-r ${getThemeColors()} text-white`}>
                                                                {getSegmentIcon(segment.type)}
                                                            </div>

                                                            <div className="flex-1">
                                                                <input
                                                                    type="text"
                                                                    value={segment.title}
                                                                    onChange={(e) => updateSegment(segment.id, {
                                                                        title: e.target.value
                                                                    })}
                                                                    className={`w-full ${isMobile ? 'text-sm' : 'font-medium'} text-gray-800 bg-transparent border-b border-gray-300 focus:border-blue-500 outline-none`}
                                                                    placeholder="Segment title"
                                                                />

                                                                <textarea
                                                                    value={segment.content}
                                                                    onChange={(e) => updateSegment(segment.id, {
                                                                        content: e.target.value
                                                                    })}
                                                                    className={`w-full ${isMobile ? 'mt-1' : 'mt-2'} ${isMobile ? 'p-2 text-xs' : 'p-2 text-sm'} text-gray-600 bg-white border border-gray-200 rounded`}
                                                                    placeholder="Description or text content"
                                                                    rows={isMobile ? 1 : 2}
                                                                />

                                                                <div className="mt-4 space-y-4">
                                                                    {/* Row 1: Time & Primary Action */}
                                                                    <div className="flex items-center justify-between gap-4">
                                                                        <div className="flex items-center gap-2 bg-white px-2 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                                                                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                                            <input
                                                                                type="number"
                                                                                value={segment.duration || 5}
                                                                                onChange={(e) => updateSegment(segment.id, {
                                                                                    duration: parseInt(e.target.value)
                                                                                })}
                                                                                className="w-10 text-xs text-center font-semibold text-gray-700 bg-transparent outline-none"
                                                                                min="1"
                                                                                max="60"
                                                                            />
                                                                            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">sec</span>
                                                                        </div>

                                                                        {(segment.type === 'photo' || segment.type === 'video') && (
                                                                            <button
                                                                                onClick={() => {
                                                                                    setCurrentSegmentIndex(index);
                                                                                    setShowMediaDialog(true);
                                                                                }}
                                                                                className="text-xs px-4 py-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 font-semibold hover:bg-blue-100 transition-all shadow-sm active:scale-95"
                                                                            >
                                                                                {segment.mediaUrl ? 'Change Media' : 'Add Media'}
                                                                            </button>
                                                                        )}
                                                                    </div>

                                                                    {/* Row 2: Frame Selection (Photos with Media only) */}
                                                                    {segment.type === 'photo' && segment.mediaUrl && (
                                                                        <div className="bg-gradient-to-br from-gray-50 to-white p-3 rounded-xl border border-gray-200 shadow-inner">
                                                                            <div className="flex items-center gap-2 mb-2.5">
                                                                                <Sparkles className="w-3 h-3 text-indigo-500" />
                                                                                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Photo Frame Style</span>
                                                                            </div>
                                                                            <div className="flex flex-wrap gap-2">
                                                                                {['square', 'rectangle', 'oval', 'circle'].map(shape => {
                                                                                    const activeFrame = segment.edits?.frames?.[0]?.frameShape || 'square';
                                                                                    return (
                                                                                        <button
                                                                                            key={shape}
                                                                                            onClick={() => {
                                                                                                const newFrame = {
                                                                                                    id: `f-${Date.now()}`,
                                                                                                    frameShape: shape,
                                                                                                    startTime: 0,
                                                                                                    endTime: segment.duration || 5
                                                                                                };
                                                                                                updateSegment(segment.id, {
                                                                                                    edits: { ...(segment.edits || {}), frames: [newFrame] }
                                                                                                });
                                                                                            }}
                                                                                            className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-bold capitalize transition-all border ${activeFrame === shape
                                                                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105'
                                                                                                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                                                                                                }`}
                                                                                        >
                                                                                            {shape}
                                                                                        </button>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className={`flex ${isMobile ? 'flex-row gap-1' : 'flex-col gap-1'}`}>
                                                                <button
                                                                    onClick={() => moveSegment(index, 'up')}
                                                                    disabled={index === 0}
                                                                    className={`${isMobile ? 'p-1' : 'p-1'} text-gray-500 hover:text-gray-700 disabled:opacity-30`}
                                                                >
                                                                    <ChevronUp className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
                                                                </button>
                                                                <button
                                                                    onClick={() => moveSegment(index, 'down')}
                                                                    disabled={index === videoObituary.segments.length - 1}
                                                                    className={`${isMobile ? 'p-1' : 'p-1'} text-gray-500 hover:text-gray-700 disabled:opacity-30`}
                                                                >
                                                                    <ChevronDown className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
                                                                </button>
                                                                <button
                                                                    onClick={() => removeSegment(segment.id)}
                                                                    className={`${isMobile ? 'p-1' : 'p-1'} text-red-500 hover:text-red-700`}
                                                                >
                                                                    <X className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                ))
                                            ) : (
                                                <div className={`text-center ${isMobile ? 'py-6' : 'py-8'} text-gray-500`}>
                                                    <Film className={`${isMobile ? 'w-10 h-10' : 'w-12 h-12'} mx-auto ${isMobile ? 'mb-2' : 'mb-2'} text-gray-400`} />
                                                    <p className={isMobile ? 'text-sm' : ''}>No segments added yet</p>
                                                    <p className={`${isMobile ? 'text-xs' : 'text-sm'} ${isMobile ? 'mt-1' : 'mt-1'}`}>Click the buttons above to add segments</p>
                                                </div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                {/* Logo Settings */}
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                                >
                                    <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800 ${isMobile ? 'mb-3' : 'mb-4'} flex items-center gap-2`}>
                                        <ImageIcon className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-indigo-600`} />
                                        Logo Settings
                                    </h2>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={showLogo}
                                            onChange={(e) => setShowLogo(e.target.checked)}
                                            className={`${isMobile ? 'w-4 h-4' : 'w-4 h-4'} text-indigo-600 rounded`}
                                        />
                                        <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-700`}>Show logo in video</span>
                                    </label>
                                </motion.div>

                                {/* Background Music */}
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                                >
                                    <h2 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-800 ${isMobile ? 'mb-3' : 'mb-4'} flex items-center gap-2`}>
                                        <Music className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-purple-600`} />
                                        Background Music
                                    </h2>
                                    <select
                                        className={`w-full ${isMobile ? 'p-3 text-sm' : 'p-2'} border border-gray-300 rounded-lg`}
                                        value={videoObituary.backgroundMusic || ''}
                                        onChange={(e) => {
                                            setVideoObituary(prev => ({
                                                ...prev,
                                                backgroundMusic: e.target.value
                                            }));
                                            if (e.target.value) {
                                                toast.success('Background music selected!');
                                            }
                                        }}
                                    >
                                        <option value="">No music</option>
                                        {musicOptions.map(music => (
                                            <option key={music.id} value={music.url}>
                                                {music.name}
                                            </option>
                                        ))}
                                    </select>
                                    {videoObituary.backgroundMusic && (
                                        <p className={`${isMobile ? 'text-xs' : 'text-xs'} text-green-600 ${isMobile ? 'mt-2' : 'mt-2'} flex items-center gap-1`}>
                                            <Volume2 className={`${isMobile ? 'w-3 h-3' : 'w-3 h-3'}`} />
                                            Music selected
                                        </p>
                                    )}
                                </motion.div>
                            </div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`${isMobile ? 'col-span-1 order-1' : isTablet ? 'col-span-1 lg:col-span-2 order-1 lg:order-2' : 'lg:col-span-2'} space-y-6`}
                            >
                                {/* Global Video Timeline Editor */}
                                {videoObituary.segments?.length > 0 && (
                                    <VideoTimelineEditor
                                        segments={videoObituary.segments}
                                        onUpdateSegment={updateSegment}
                                        isFullscreen={isFullscreen}
                                        onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}

                                    />
                                )}
                                {/* Video Info */}
                                <div className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}>
                                    <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-4`}>
                                        <div>
                                            <label className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700`}>Title</label>
                                            <input
                                                type="text"
                                                value={videoObituary.title}
                                                onChange={(e) => setVideoObituary(prev => ({
                                                    ...prev,
                                                    title: e.target.value
                                                }))}
                                                className={`w-full mt-1 ${isMobile ? 'p-3 text-sm' : 'p-2'} border border-gray-300 rounded-lg`}
                                                placeholder="Enter memorial title"
                                            />
                                        </div>
                                        <div>
                                            <label className={`${isMobile ? 'text-xs' : 'text-sm'} font-semibold text-gray-700`}>Subtitle</label>
                                            <input
                                                type="text"
                                                value={videoObituary.subtitle}
                                                onChange={(e) => setVideoObituary(prev => ({
                                                    ...prev,
                                                    subtitle: e.target.value
                                                }))}
                                                className={`w-full mt-1 ${isMobile ? 'p-3 text-sm' : 'p-2'} border border-gray-300 rounded-lg`}
                                                placeholder="Enter subtitle"
                                            />
                                        </div>
                                    </div>
                                </div>



                                {/* Video Recording Section */}
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                                        <Camera className="w-5 h-5 text-red-600" />
                                        Record Personal Message
                                    </h2>

                                    <div className="space-y-4">
                                        <div className="aspect-video bg-black rounded-lg overflow-hidden">
                                            {recordedVideoUrl ? (
                                                <video
                                                    src={recordedVideoUrl}
                                                    controls
                                                    playsInline
                                                    className="w-full h-full"
                                                    onError={(e) => {
                                                        console.error('Video playback error:', e);
                                                        toast.error('Video format not supported. Try recording again.');
                                                    }}
                                                />
                                            ) : (
                                                <video
                                                    ref={videoRef}
                                                    autoPlay
                                                    muted
                                                    playsInline
                                                    className="w-full h-full"
                                                />
                                            )}
                                        </div>

                                    <div className="flex justify-center gap-3">
                                        {!isRecording ? (
                                            <button
                                                onClick={startRecording}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 shadow-md hover:shadow-lg transition duration-200"
                                            >
                                                <Circle className="w-4 h-4" />
                                                Start Recording
                                            </button>
                                        ) : (
                                            <button
                                                onClick={stopRecording}
                                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 shadow-md hover:shadow-lg transition duration-200"
                                            >
                                                <Square className="w-4 h-4" />
                                                Stop Recording
                                            </button>
                                        )}

                                        {recordedVideoUrl && (
                                            <>
                                                <button
                                                    onClick={() => {
                                                        setRecordedVideoUrl(null);
                                                        chunksRef.current = [];
                                                    }}
                                                    className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition duration-200"
                                                >
                                                    <RotateCcw className="w-4 h-4" />
                                                    Re-record
                                                </button>
                                                <button
                                                    onClick={handleSaveRecordedVideo}
                                                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg hover:from-[#425586]/90 hover:to-[#4A90E2]/90 shadow-md hover:shadow-lg transition duration-200"
                                                >
                                                    <Save className="w-4 h-4" />
                                                    Use This Video
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                ) : (
                    // Preview Tab
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`bg-white rounded-xl shadow-sm border border-gray-200 ${isMobile ? 'p-4' : 'p-6'}`}
                    >
                        <VideoPreview
                            videoObituary={videoObituary}
                            getThemeColors={getThemeColors}
                            getSegmentIcon={getSegmentIcon}
                            showLogo={showLogo}
                            isMobile={isMobile}
                            isTablet={isTablet}
                        />

                        {/* Share and QR Code Section */}
                        <div className={`${isMobile ? 'mt-4' : 'mt-6'} grid ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'} gap-6`}>
                            {/* QR Code for Sharing */}
                            <div className={`bg-gradient-to-br from-white to-blue-50 ${isMobile ? 'p-4' : 'p-6'} rounded-xl shadow-sm border border-gray-200`}>
                                <div className="flex items-center gap-2 mb-4">
                                    <QrCode className="w-5 h-5 text-[#425586]" />
                                    <h3 className="text-lg font-semibold text-gray-800">Share Memorial</h3>
                                </div>
                                <div className="bg-white p-4 rounded-lg text-center">
                                    <QRCode
                                        value={videoObituary?.publicSlug && videoObituary?.type
                                            ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                            : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${obituaryId || 'preview'}`
                                        }
                                        size={180}
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                        viewBox={`0 0 256 256`}
                                        fgColor="#425586"
                                        bgColor="#ffffff"
                                    />
                                    <p className="text-xs text-gray-600 mt-3">
                                        Scan to view memorial video
                                    </p>
                                </div>
                                <div className="mt-4 space-y-2">
                                    <button
                                        onClick={async () => {
                                            try {
                                                const url = videoObituary?.publicSlug && videoObituary?.type
                                                    ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                                    : `${window.location.origin}/memorial/${obituaryId || 'preview'}`;
                                                await urlService.copyToClipboard(url);
                                                toast.success('Memorial link copied to clipboard!');
                                            } catch (error) {
                                                console.error('Copy failed:', error);
                                                toast.error('Failed to copy link');
                                            }
                                        }}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg hover:from-[#3a4a76] hover:to-[#3d7dc9] transition duration-200"
                                    >
                                        <Link className="w-4 h-4" />
                                        Copy Link
                                    </button>
                                    <button
                                        onClick={async () => {
                                            try {
                                                const url = videoObituary?.publicSlug && videoObituary?.type
                                                    ? urlService.getObituaryUrl(videoObituary.publicSlug, videoObituary.type)
                                                    : `${window.location.origin}/memorial/${obituaryId || 'preview'}`;
                                                await urlService.shareUrl(url, videoObituary.title, videoObituary.subtitle);
                                                toast.success('Link shared successfully!');
                                            } catch (error) {
                                                console.error('Share failed:', error);
                                                toast.error('Failed to share link');
                                            }
                                        }}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition duration-200"
                                    >
                                        <Share2 className="w-4 h-4" />
                                        Share
                                    </button>
                                </div>
                            </div>

                                {/* Memorial Info */}
                                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-800">{videoObituary.title}</h3>
                                            <p className="text-sm text-gray-600 mt-1">{videoObituary.subtitle}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <img src="/img/logo.png" alt="My Life My Story" className="h-10 w-auto" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-500">Theme:</span>
                                            <span className="ml-2 font-medium text-gray-800 capitalize">{videoObituary.theme}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Segments:</span>
                                            <span className="ml-2 font-medium text-gray-800">{videoObituary.segments?.length || 0}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Duration:</span>
                                            <span className="ml-2 font-medium text-gray-800">
                                                {videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0}s
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Music:</span>
                                            <span className="ml-2 font-medium text-gray-800">
                                                {videoObituary.backgroundMusic ? 'Yes' : 'No'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                                        <p className="text-xs text-blue-700">
                                            <strong>Note:</strong> This memorial video will be viewable at the link above once saved.
                                            Share the QR code or link with family and friends to let them view the memorial.
                                        </p>
                                    </div>
                                </div>
                            </div>

                        {/* Timeline Preview */}
                        <div className="mt-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-3">Video Timeline</h3>
                            <div className="flex gap-2 overflow-x-auto pb-2">
                                {videoObituary.segments && videoObituary.segments.length > 0 ? (
                                    videoObituary.segments.map((segment, index) => (
                                        <div
                                            key={segment.id}
                                            className="flex-shrink-0 w-32 p-3 bg-gray-50 rounded-lg text-center"
                                        >
                                            <div className="mb-2">{getSegmentIcon(segment.type)}</div>
                                            <div className="text-xs font-medium text-gray-800 truncate">
                                                {segment.title}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {segment.duration}s
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-4 text-gray-500">
                                        <p className="text-sm">No segments in timeline</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Save Button and Publishing Note */}
                <div className={`${isMobile ? 'mt-4' : 'mt-6'}`}>
                    {obituaryId && (
                        <div className={`${isMobile ? 'mb-3 p-3' : 'mb-4 p-4'} bg-blue-50 border border-blue-200 rounded-lg`}>
                            <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-blue-700`}>
                                <strong>Note:</strong> After saving, your memorial will be accessible via the shared link.
                                Make sure to save your changes to enable sharing via QR code or link.
                            </p>
                        </div>
                    )}
                    <div className={`flex ${isMobile ? 'justify-center' : 'justify-end'} items-center`}>
                        <button
                            onClick={saveVideoObituary}
                            disabled={isSaving}
                            className={`${isMobile ? 'px-6 py-3 text-sm w-full' : 'px-6 py-3'} bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white font-semibold rounded-lg hover:from-[#3a4a76] hover:to-[#3d7dc9] transition duration-300 shadow-lg disabled:opacity-50`}
                        >
                            {isSaving ? 'Saving...' : (obituaryId ? 'Update Video' : 'Save Video')}
                        </button>
                    </div>
                </div>

                {/* Media Dialog */}
                {
                    showMediaDialog && (
                        <AllMediaDialog
                            open={showMediaDialog}
                            setOpen={setShowMediaDialog}
                            setSelectedMediaId={(media: any) => {
                                if (currentSegmentIndex !== null) {
                                    updateSegment(
                                        videoObituary.segments[currentSegmentIndex].id,
                                        { mediaUrl: media?.downloadUrl || '' }
                                    );
                                }
                                setShowMediaDialog(false);
                                setCurrentSegmentIndex(null);
                            }}
                            allowedTabs={['video', 'image']}
                            forSlideshow={true}
                        />
                    )
                }


            </div >
        </FeatureGate >
    );
};

export default VideoObituaryPage;