'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';

import {
    Play, Pause,
    Frame, Sparkles, Layers, Trash2, Image as ImageIcon,
    Maximize, Maximize2, ZoomIn, ZoomOut, GripVertical, Copy,
    ArrowRightLeft, Film, Video, X, Minimize2, Type

} from 'lucide-react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
// import { GRAPHIC_ASSETS } from './assets/GraphicAssets';

// --- Background Assets ---
const BACKGROUND_IMAGES = [
    { name: 'Paradise', path: '/backgroundImages/Praradise.png' },
    { name: 'Paradise 2', path: '/backgroundImages/Paradise 2.png' },
    { name: 'Heavenly Church', path: '/backgroundImages/Church.jpg' },
    { name: 'Church Interior', path: '/backgroundImages/Church 2.jpg' },
    { name: 'Beautiful Cross', path: '/backgroundImages/Cross.jpg' },
    { name: 'Cross & Sky', path: '/backgroundImages/Cross 2.png' },
    { name: 'Library', path: '/backgroundImages/Library.jpg' },
    { name: 'Classic Library', path: '/backgroundImages/Lib 2.jpg' },
    { name: 'Office View', path: '/backgroundImages/Office 1.jpg' },
    { name: 'Modern Office', path: '/backgroundImages/Office 2.jpg' },
    { name: 'Cute Angels', path: '/backgroundImages/cute-angels.jpg' },
];

// --- Interfaces ---
export interface TimelineGraphic {
    id: string;
    url: string;
    startTime: number;
    endTime: number; // Duration is endTime - startTime
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    scale: number;
}

export interface TimelineFrame {
    id: string;
    frameShape: string;
    startTime: number;
    endTime: number;
}

export interface TimelineBackground {
    id: string;
    backgroundScreen: string;
    startTime: number;
    endTime: number;
}

export interface VideoSegment {
    id: string;
    type: 'intro' | 'photo' | 'video' | 'message' | 'outro';
    title: string;
    content: string;
    duration?: number;
    mediaUrl?: string;
    transition?: 'fade' | 'slide' | 'zoom' | 'none';
    edits?: {
        graphics?: TimelineGraphic[];
        frames?: TimelineFrame[];
        backgrounds?: TimelineBackground[];
        mediaTransform?: {
            scale: number;
            positionX: number;
            positionY: number;
        };
    };
}

interface VideoTimelineEditorProps {
    segments: VideoSegment[];
    onUpdateSegment: (segmentId: string, updates: Partial<VideoSegment>) => void;
    isFullscreen?: boolean;
    onToggleFullscreen?: () => void;
}

interface SelectionState {
    id: string;
    type: 'graphics' | 'frames' | 'backgrounds' | 'segment' | 'transition';
    segmentId: string;
}

// --- Component ---
const VideoTimelineEditor: React.FC<VideoTimelineEditorProps> = ({
    segments,
    onUpdateSegment,
    isFullscreen = false,
    onToggleFullscreen
}) => {
    // Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null); // Preview Container
    const timelineRef = useRef<HTMLDivElement>(null); // Timeline Scroll Container
    const trackRef = useRef<HTMLDivElement>(null);   // Timeline Inner Track (Width source)
    const playLoopRef = useRef<number | null>(null); // For non-video playback loop
    const prevSegmentIndexRef = useRef<number>(-1); // Track previous segment for transitions

    // Playback State
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentGlobalTime, setCurrentGlobalTime] = useState(0);
    const [mounted, setMounted] = useState(false);

    // Transition animation state
    const [transitionClass, setTransitionClass] = useState<string>('');
    const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch global template graphics when graphics tab is shown
    useEffect(() => {
        if (!mounted) return;
        const fetchGraphics = async () => {
            setTemplateGraphicsLoading(true);
            try {
                const response = await appServiceInstance.getAllTemplateGraphics({ templateType: 'global' });
                if (response?.status === 200 && response.data?.data?.graphics) {
                    setTemplateGraphics(
                        response.data.data.graphics.map((g: { name?: string; originalName?: string; fileName?: string; url?: string }) => ({
                            name: g.name ?? g.originalName ?? g.fileName ?? 'Graphic',
                            path: g.url ?? '',
                        })).filter((g: { path: string }) => g.path)
                    );
                } else {
                    setTemplateGraphics([]);
                }
            } catch (error) {
                console.error('Failed to fetch template graphics:', error);
                setTemplateGraphics([]);
            } finally {
                setTemplateGraphicsLoading(false);
            }
        };
        fetchGraphics();
    }, [mounted]);

    const [zoomLevel, setZoomLevel] = useState(1);
    const [activeToolTab, setActiveToolTab] = useState<'graphics' | 'backgrounds'>('graphics');

    // Global template graphics (from Manage Templates → Graphics Library)
    const [templateGraphics, setTemplateGraphics] = useState<{ name: string; path: string }[]>([]);
    const [templateGraphicsLoading, setTemplateGraphicsLoading] = useState(false);

    // Selection State
    const [selection, setSelection] = useState<SelectionState | null>(null);

    // Drag State
    const [dragPreview, setDragPreview] = useState<{
        itemId: string;
        globalStartTime: number;  // Global Start Time
        duration: number;         // Duration
        trackType: 'graphics' | 'frames' | 'backgrounds';
    } | null>(null);

    // For Preview Canvas Dragging (Graphics Position)
    const [canvasDragPreview, setCanvasDragPreview] = useState<{
        itemId: string;
        x: number;
        y: number;
        scale: number;
    } | null>(null);

    // Ref to track drag operation details directly without triggering re-renders for logic
    const dragRef = useRef<{
        mode: 'timeline-move' | 'timeline-resize-left' | 'timeline-resize-right' | 'canvas-move' | 'canvas-resize';
        itemId: string;
        segmentId: string;
        itemType: 'graphics' | 'frames' | 'backgrounds';
        startX: number;       // Mouse X
        startY: number;       // Mouse Y
        initialGlobalStartTime: number; // Global Start Time
        initialDuration?: number; // Duration
        initialX?: number;
        initialY?: number;
        initialScale?: number;
    } | null>(null);

    // --- Derived State Calculations ---
    const segmentStartTimes = useMemo(() => {
        let t = 0;
        return segments.map(s => {
            const start = t;
            t += (s.duration || 5);
            return start;
        });
    }, [segments]);

    const totalDuration = useMemo(() => {
        return segments.reduce((acc, s) => acc + (s.duration || 5), 0);
    }, [segments]);

    const activeSegmentIndex = useMemo(() => {
        if (currentGlobalTime >= totalDuration && totalDuration > 0) return segments.length - 1;
        const idx = segmentStartTimes.findIndex((start, i) => {
            const end = start + (segments[i].duration || 5);
            return currentGlobalTime >= start && currentGlobalTime < end;
        });
        return idx >= 0 ? idx : 0;
    }, [currentGlobalTime, segmentStartTimes, segments, totalDuration]);

    const activeSegment = segments[activeSegmentIndex];
    const activeSegmentStartTime = segmentStartTimes[activeSegmentIndex] || 0;
    const currentLocalTime = Math.max(0, currentGlobalTime - activeSegmentStartTime);
    const activeSegmentDuration = activeSegment?.duration || 5;

    // --- Transition Detection: fire CSS animation when active segment changes ---
    useEffect(() => {
        if (prevSegmentIndexRef.current === -1) {
            // First render — just record, no animation
            prevSegmentIndexRef.current = activeSegmentIndex;
            return;
        }
        if (activeSegmentIndex !== prevSegmentIndexRef.current && isPlaying) {
            const seg = segments[activeSegmentIndex];
            const transitionType = seg?.transition || 'none';
            if (transitionType !== 'none') {
                // Apply the CSS animation class
                setTransitionClass(`vte-transition-${transitionType}`);
                // Clear the class after the animation completes
                if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
                transitionTimerRef.current = setTimeout(() => {
                    setTransitionClass('');
                }, 600); // Match the animation duration
            }
            prevSegmentIndexRef.current = activeSegmentIndex;
        } else if (!isPlaying) {
            prevSegmentIndexRef.current = activeSegmentIndex;
        }
    }, [activeSegmentIndex, isPlaying, segments]);

    // --- Playback Logic (Hybrid Engine) ---

    // 1. Handle Active Segment Changes & Video Sync
    useEffect(() => {
        // If it's a video segment, we need to sync the video element
        if (activeSegment?.type === 'video' && videoRef.current) {
            const vid = videoRef.current;

            // If the deviation is large (seek/segment jump), strictly set currentTime
            if (Math.abs(vid.currentTime - currentLocalTime) > 0.5) {
                vid.currentTime = currentLocalTime;
            }

            // Sync Play State
            if (isPlaying && vid.paused) {
                vid.play().catch(() => setIsPlaying(false));
            } else if (!isPlaying && !vid.paused) {
                vid.pause();
            }
        }
    }, [activeSegment, isPlaying, currentLocalTime]); // Check on time update too to keep sync if drifting? Mainly on segment/seek.

    // 2. Playback Loop Driver
    useEffect(() => {
        if (!isPlaying) {
            if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
            return;
        }

        const isVideoSegment = activeSegment?.type === 'video';
        let lastTime = performance.now();

        const loop = (time: number) => {
            const delta = (time - lastTime) / 1000;
            lastTime = time;

            if (isVideoSegment && videoRef.current) {
                // Synchronize global time with video's internal clock
                const vid = videoRef.current;
                const newGlobalTime = activeSegmentStartTime + vid.currentTime;

                // Only update if it's a significant change to avoid unnecessary re-renders
                // or if we are very close to the end
                setCurrentGlobalTime(newGlobalTime);

                // Handle segment transition or end
                if (vid.ended || vid.currentTime >= activeSegmentDuration - 0.05) {
                    const nextTime = activeSegmentStartTime + activeSegmentDuration + 0.01;
                    if (nextTime >= totalDuration) {
                        setIsPlaying(false);
                        setCurrentGlobalTime(0); // Reset to start
                        if (videoRef.current) videoRef.current.currentTime = 0;
                    } else {
                        setCurrentGlobalTime(nextTime);
                    }
                }
            } else {
                // Manual Drive (Images/Text)
                setCurrentGlobalTime(prev => {
                    const next = prev + delta;
                    if (next >= totalDuration) {
                        setIsPlaying(false);
                        return 0; // Reset to start
                    }
                    return next;
                });
            }



            if (isPlaying) playLoopRef.current = requestAnimationFrame(loop);
        };

        playLoopRef.current = requestAnimationFrame(loop);
        return () => {
            if (playLoopRef.current) cancelAnimationFrame(playLoopRef.current);
        };
    }, [isPlaying, activeSegment, activeSegmentDuration, activeSegmentStartTime, totalDuration]);


    // --- Helper Functions ---
    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const getLeftPercent = (globalTime: number) => {
        if (totalDuration === 0) return 0;
        return (globalTime / totalDuration) * 100;
    };
    const getWidthPercent = (duration: number) => {
        if (totalDuration === 0) return 0;
        return (duration / totalDuration) * 100;
    };

    // --- Update Methods (Commit) ---
    // Handles complex moves across segments
    const commitTimelineMove = (sourceSegId: string, type: 'graphics' | 'frames' | 'backgrounds', id: string, newGlobalStart: number, duration: number) => {
        // 1. Find Target Segment
        const targetSegIndex = segmentStartTimes.findIndex((start, i) => {
            const end = start + (segments[i].duration || 5);
            return newGlobalStart >= start && newGlobalStart < end;
        });

        // If dropped past end, snap to last segment
        const safeTargetIndex = targetSegIndex >= 0 ? targetSegIndex : (newGlobalStart >= totalDuration ? segments.length - 1 : 0);
        const targetSeg = segments[safeTargetIndex];
        const targetSegStart = segmentStartTimes[safeTargetIndex];

        if (!targetSeg) return;

        // 2. Calculate Local Time
        const localStartTime = Math.max(0, newGlobalStart - targetSegStart);
        // Clamp localized end time to segment duration
        const safeDuration = Math.min(duration, (targetSeg.duration || 5) - localStartTime);

        // 3. Check if we moved to a new segment
        if (sourceSegId !== targetSeg.id) {
            // MOVE: Remove from Source, Add to Target
            const sourceSeg = segments.find(s => s.id === sourceSegId);
            if (!sourceSeg) return;
            const sourceList = (sourceSeg.edits?.[type] || []) as any[];
            const item = sourceList.find(i => i.id === id);

            if (!item) return;

            // Remove from Source
            const updatedSourceList = sourceList.filter(i => i.id !== id);
            onUpdateSegment(sourceSegId, { edits: { ...(sourceSeg.edits || {}), [type]: updatedSourceList } });

            // Add to Target (with NEW ID)
            const newItem = { ...item, id: `${id.split('-')[0]}-${Date.now()}`, startTime: localStartTime, endTime: localStartTime + safeDuration };
            const targetList = (targetSeg.edits?.[type] || []) as any[];

            onUpdateSegment(targetSeg.id, { edits: { ...(targetSeg.edits || {}), [type]: [...targetList, newItem] } });

            setSelection({ id: newItem.id, type, segmentId: targetSeg.id });
        } else {
            // SAME SEGMENT: Just update times
            const seg = segments.find(s => s.id === sourceSegId);
            if (!seg) return;
            const list = (seg.edits?.[type] || []) as any[];
            const updatedList = list.map(item => item.id === id ? { ...item, startTime: localStartTime, endTime: localStartTime + safeDuration } : item);
            onUpdateSegment(sourceSegId, { edits: { ...(seg.edits || {}), [type]: updatedList } });
        }
    };

    const commitCanvasUpdate = (segId: string, id: string, updates: any) => {
        const seg = segments.find(s => s.id === segId);
        if (!seg) return;
        const list = (seg.edits?.graphics || []);
        const updatedList = list.map(item => item.id === id ? { ...item, ...updates } : item);
        onUpdateSegment(segId, { edits: { ...(seg.edits || {}), graphics: updatedList } });
    };

    const removeItem = (segId: string, type: 'graphics' | 'frames' | 'backgrounds', id: string) => {
        const seg = segments.find(s => s.id === segId);
        if (!seg) return;
        const list = (seg.edits?.[type] || []) as any[];
        const updated = list.filter(item => item.id !== id);
        onUpdateSegment(segId, { edits: { ...seg.edits, [type]: updated } });
        if (selection?.id === id) setSelection(null);
    };

    const applyToAllSegments = (type: 'backgrounds', value: string) => {
        segments.forEach(seg => {
            const newItem: TimelineBackground = {
                id: `bg-${Date.now()}-${Math.random()}`,
                backgroundScreen: value,
                startTime: 0,
                endTime: seg.duration || 5
            };
            onUpdateSegment(seg.id, {
                edits: { ...(seg.edits || {}), backgrounds: [newItem] }
            });
        });
        toast.success(`Applied Background to ENTIRE Video!`);
    };

    // --- Drag Handlers ---
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!dragRef.current) return;
            const { mode, startX, startY, initialGlobalStartTime, initialDuration, itemId, segmentId, itemType, initialScale, initialX, initialY } = dragRef.current;

            if (mode === 'timeline-move') {
                if (!trackRef.current) return;
                const trackWidth = trackRef.current.getBoundingClientRect().width;
                const pixelDelta = e.clientX - startX;
                const timeDelta = (pixelDelta / trackWidth) * totalDuration;

                let newGlobalStart = initialGlobalStartTime + timeDelta;
                newGlobalStart = Math.max(0, Math.min(newGlobalStart, totalDuration - (initialDuration || 1)));
                setDragPreview({ itemId, trackType: itemType, globalStartTime: newGlobalStart, duration: initialDuration || 1 });

            } else if (mode === 'timeline-resize-left') {
                if (!trackRef.current) return;
                const trackWidth = trackRef.current.getBoundingClientRect().width;
                const pixelDelta = e.clientX - startX;
                const timeDelta = (pixelDelta / trackWidth) * totalDuration;

                let newGlobalStart = initialGlobalStartTime + timeDelta;
                let newDuration = (initialDuration || 1) - timeDelta;

                // Collision/Min duration check
                if (newDuration < 0.2) {
                    newDuration = 0.2;
                    newGlobalStart = initialGlobalStartTime + (initialDuration || 1) - 0.2;
                }

                // Don't drag start before 0
                if (newGlobalStart < 0) {
                    newGlobalStart = 0;
                    newDuration = initialGlobalStartTime + (initialDuration || 1);
                }

                setDragPreview({ itemId, trackType: itemType, globalStartTime: newGlobalStart, duration: newDuration });

            } else if (mode === 'timeline-resize-right') {
                if (!trackRef.current) return;
                const trackWidth = trackRef.current.getBoundingClientRect().width;
                const pixelDelta = e.clientX - startX;
                const timeDelta = (pixelDelta / trackWidth) * totalDuration;

                let newDuration = (initialDuration || 1) + timeDelta;
                newDuration = Math.max(0.2, newDuration);

                // Don't exceed total duration
                if (initialGlobalStartTime + newDuration > totalDuration) {
                    newDuration = totalDuration - initialGlobalStartTime;
                }

                setDragPreview({ itemId, trackType: itemType, globalStartTime: initialGlobalStartTime, duration: newDuration });

            } else if (mode === 'canvas-move') {
                if (!containerRef.current) return;
                const rect = containerRef.current.getBoundingClientRect();
                const deltaX = ((e.clientX - startX) / rect.width) * 100;
                const deltaY = ((e.clientY - startY) / rect.height) * 100;

                const newX = Math.min(100, Math.max(0, (initialX || 0) + deltaX));
                const newY = Math.min(100, Math.max(0, (initialY || 0) + deltaY));

                setCanvasDragPreview({ itemId, x: newX, y: newY, scale: initialScale || 1 });

            } else if (mode === 'canvas-resize') {
                const delta = e.clientX - startX;
                const scaleDelta = delta / 100;
                const newScale = Math.max(0.2, (initialScale || 1) + scaleDelta);

                setCanvasDragPreview({ itemId, x: initialX || 50, y: initialY || 50, scale: newScale });
            }
        };

        const handleMouseUp = () => {
            if (!dragRef.current) return;
            const { mode, segmentId, itemType, itemId } = dragRef.current;

            if (['timeline-move', 'timeline-resize-left', 'timeline-resize-right'].includes(mode) && dragPreview) {
                commitTimelineMove(segmentId, itemType, itemId, dragPreview.globalStartTime, dragPreview.duration);
                setDragPreview(null);
            }
            else if (['canvas-move', 'canvas-resize'].includes(mode) && canvasDragPreview) {
                commitCanvasUpdate(segmentId, itemId, { x: canvasDragPreview.x, y: canvasDragPreview.y, scale: canvasDragPreview.scale });
                setCanvasDragPreview(null);
            }

            dragRef.current = null;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [dragPreview, canvasDragPreview, totalDuration, segments, segmentStartTimes]);


    // --- Adding Helpers ---
    const addItem = (type: 'graphics' | 'frames' | 'backgrounds', val: string) => {
        // Auto-apply Frames and Backgrounds to ALL segments to treat video as "One"
        if (type === 'backgrounds') {
            applyToAllSegments(type, val);
            return;
        }

        // Graphics are dragged to specific time, so we add to active segment primarily
        if (!activeSegment) return;
        const startTime = currentLocalTime;
        const endTime = Math.min(currentLocalTime + 3, activeSegment.duration || 5);
        const currentEdits = activeSegment.edits || {};

        const newG: TimelineGraphic = { id: `g-${Date.now()}`, url: val, startTime, endTime, x: 50, y: 50, width: 100, height: 100, rotation: 0, scale: 1 };
        const updated = [...(currentEdits.graphics || []), newG];
        onUpdateSegment(activeSegment.id, { edits: { ...currentEdits, graphics: updated } });
        setSelection({ id: newG.id, type: 'graphics', segmentId: activeSegment.id });
        toast.success('Added graphic');
    };

    // --- Main Render ---
    const editorContent = (
        <div className={`flex flex-col gap-0 select-none transition-all duration-500 rounded-xl border ${isFullscreen ? 'fixed inset-0 z-[999999] p-0 bg-gray-50 border-none rounded-none overflow-hidden h-screen w-screen' : 'bg-gray-50 p-4 border-gray-200 relative z-0'}`}>
            {/* Header for Fullscreen */}
            {isFullscreen && (
                <div className="w-full bg-gradient-to-r from-white via-blue-50/50 to-purple-50/50 border-b border-blue-100 px-6 py-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-gradient-to-br from-indigo-600 to-blue-500 rounded-xl text-white shadow-lg shadow-indigo-200">
                            <Film className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold bg-gradient-to-r from-[#425586] to-[#4A90E2] bg-clip-text text-transparent">Memorial Video Studio</h2>
                            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">Professional Production Mode</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6">

                        <button
                            onClick={onToggleFullscreen}
                            className="p-2.5 bg-white hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-all border border-gray-200 hover:border-red-100 shadow-sm"
                            title="Exit Studio"
                        >
                            <Minimize2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* TOP: Split View */}
            <div className={`flex flex-col lg:flex-row transition-all duration-500 ${isFullscreen ? 'flex-1 min-h-0' : 'h-[400px] gap-6'}`}>

                {/* 1. ASSET LIBRARY */}
                <div className={`flex flex-col overflow-hidden transition-all duration-500 ${isFullscreen ? 'w-[320px] bg-white border-r border-blue-100' : 'w-full lg:w-1/3 bg-white rounded-lg border border-gray-200 shadow-sm'}`}>

                    <div className={`flex border-b border-gray-100`}>
                        {(['graphics', 'backgrounds'] as const).map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveToolTab(tab)}
                                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all ${activeToolTab === tab
                                    ? 'bg-blue-50/50 text-blue-600 border-b-2 border-blue-600'
                                    : 'text-gray-500 hover:bg-gray-50'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    <div className={`flex-1 overflow-y-auto p-4 custom-scrollbar bg-gray-50/30`}>
                        {activeToolTab === 'graphics' && (
                            <div className={`grid ${isFullscreen ? 'grid-cols-2' : 'grid-cols-3'} gap-3`}>
                                {templateGraphicsLoading ? (
                                    <div className="col-span-full flex items-center justify-center py-8">
                                        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                        <span className="ml-2 text-xs text-gray-500">Loading graphics...</span>
                                    </div>
                                ) : (
                                    [...templateGraphics.map((g) => ({ name: g.name, path: g.path }))].map((asset) => (
                                        <button
                                            key={`${asset.path}-${asset.name}`}
                                            onClick={() => addItem('graphics', asset.path)}
                                            className="aspect-square bg-white rounded-lg border border-gray-200 hover:border-blue-500 p-1 group relative transition-all shadow-sm hover:shadow-md"
                                        >
                                            <img src={asset.path} className="w-full h-full object-contain group-hover:scale-105 transition-transform" alt={asset.name} referrerPolicy="no-referrer" crossOrigin="anonymous" />
                                            <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded shadow-lg">+</span>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                        )}

                        {activeToolTab === 'backgrounds' && (
                            <div className="grid grid-cols-1 gap-3">
                                <button
                                    onClick={() => addItem('backgrounds', 'none')}
                                    className="p-3 border border-gray-200 rounded-lg text-[10px] font-bold uppercase tracking-wider text-left bg-white text-gray-600 hover:text-red-500 hover:border-red-100 flex items-center gap-2 group transition-all shadow-sm"
                                >



                                    <X className="w-3 h-3 text-red-500" />
                                    <span>No Background</span>
                                </button>
                                {BACKGROUND_IMAGES.map(bg => (
                                    <button
                                        key={bg.path}
                                        onClick={() => addItem('backgrounds', bg.path)}
                                        className={`relative ${isFullscreen ? 'h-24' : 'h-20'} border rounded overflow-hidden group hover:border-indigo-500 transition-all shadow-sm`}
                                    >

                                        <img src={bg.path} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={bg.name} />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                                            <span className="text-[10px] text-white font-medium">{bg.name}</span>
                                        </div>
                                        <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-white bg-indigo-600 px-2 py-0.5 rounded-full text-[9px] shadow-lg font-bold">USE</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. PLAYER & CANVAS */}
                <div className={`flex-1 flex flex-col min-h-0 ${isFullscreen ? 'p-0' : 'gap-2'}`}>
                    <div ref={containerRef} className={`relative bg-black/90 overflow-hidden flex-1 shadow-2xl group/player ${isFullscreen ? 'rounded-none border-none' : 'rounded-xl ring-1 ring-black/5'}`}>

                        {/* Transition CSS Keyframes (injected once) */}
                        <style>{`
                            @keyframes vteFadeIn {
                                0% { opacity: 0; }
                                100% { opacity: 1; }
                            }
                            @keyframes vteSlideIn {
                                0% { transform: translateX(100%); opacity: 0; }
                                100% { transform: translateX(0); opacity: 1; }
                            }
                            @keyframes vteZoomIn {
                                0% { transform: scale(1.4); opacity: 0; }
                                100% { transform: scale(1); opacity: 1; }
                            }
                            .vte-transition-fade { animation: vteFadeIn 0.6s ease-out forwards; }
                            .vte-transition-slide { animation: vteSlideIn 0.6s ease-out forwards; }
                            .vte-transition-zoom { animation: vteZoomIn 0.6s ease-out forwards; }
                        `}</style>

                        {/* A. MEDIA LAYER (Video/Image/Background) - Clipped by Frame Shape */}
                        {(() => {
                            if (!activeSegment) return <div className="text-gray-500 absolute inset-0 flex items-center justify-center">No media</div>;

                            // Find active frame to determine shape/clip (Photos and Videos)
                            const f = (activeSegment.type === 'photo' || activeSegment.type === 'video')
                                ? activeSegment.edits?.frames?.find(f => currentLocalTime >= f.startTime && currentLocalTime <= f.endTime)
                                : null;
                            // Apply clipping shapes to this container
                            const shapeClass = f && f.frameShape !== 'none'
                                ? `frame-${f.frameShape} overflow-hidden`
                                : '';

                            // Find active background
                            const bg = activeSegment.edits?.backgrounds?.find(b => currentLocalTime >= b.startTime && currentLocalTime <= b.endTime);

                            return (
                                <div key={activeSegmentIndex} className={`absolute inset-0 ${transitionClass}`}>
                                    {/* 1. Background Layer (Environment - Behind everything) */}
                                    {bg && bg.backgroundScreen !== 'none' && (
                                        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                                            {bg.backgroundScreen.startsWith('/') || bg.backgroundScreen.startsWith('http') ? (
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
                                                    style={{ backgroundColor: bg.backgroundScreen }}
                                                />
                                            )}
                                        </div>
                                    )}

                                    {/* 2. Media Layer (Clipped by Frame Shape) */}
                                    <div className="absolute inset-0 z-10 flex items-center justify-center transition-all duration-700">

                                        <div className={`relative flex items-center justify-center transition-all duration-500 ${shapeClass ? 'max-w-full max-h-full self-center overflow-hidden' : 'w-full h-full'} ${shapeClass}`}>
                                            {activeSegment.mediaUrl ? (
                                                (() => {
                                                    const mt = activeSegment.edits?.mediaTransform ?? { scale: 1, positionX: 50, positionY: 50 };
                                                    return activeSegment.type === 'video' ? (
                                                        <div className="w-full h-full overflow-hidden relative z-10">
                                                            <video
                                                                ref={videoRef}
                                                                src={activeSegment.mediaUrl}
                                                                className={`w-full h-full object-cover relative z-10 transition-all duration-500 ${f && f.frameShape !== 'none' ? 'rounded-[inherit]' : ''}`}
                                                                style={{ transform: `scale(${mt.scale})`, transformOrigin: `${mt.positionX}% ${mt.positionY}%`, objectPosition: `${mt.positionX}% ${mt.positionY}%`, ...(f && f.frameShape !== 'none' ? { borderRadius: 'inherit' } : {}) }}
                                                                onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
                                                                playsInline
                                                                muted={false}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="w-full h-full overflow-hidden relative z-10">
                                                            <img
                                                                src={activeSegment.mediaUrl}
                                                                className={`w-full h-full object-cover relative z-10 transition-all duration-500 ${f && f.frameShape !== 'none' ? 'rounded-[inherit]' : ''}`}
                                                                style={{ transform: `scale(${mt.scale})`, transformOrigin: `${mt.positionX}% ${mt.positionY}%`, objectPosition: `${mt.positionX}% ${mt.positionY}%` }}
                                                                alt="Segment Media"
                                                            />
                                                        </div>
                                                    );
                                                })()
                                            ) : (
                                                /* Fallback for segments without media */
                                                activeSegment.type === 'intro' || activeSegment.type === 'message' || activeSegment.type === 'outro' ? (
                                                    /* Text-based segments: show content (stars and heading commented out for now) */
                                                    <div className="z-10 flex flex-col items-center justify-center text-center px-8 max-w-xl">
                                                        {/* Stars/icon — hidden for now
                                                        <div className="mb-4 p-3 rounded-full bg-white/10 backdrop-blur-sm">
                                                            {activeSegment.type === 'intro' ? (
                                                                <Sparkles className="w-10 h-10 text-amber-400" />
                                                            ) : activeSegment.type === 'message' ? (
                                                                <Type className="w-10 h-10 text-pink-400" />
                                                            ) : (
                                                                <Sparkles className="w-10 h-10 text-blue-400" />
                                                            )}
                                                        </div>
                                                        */}
                                                        {/* Heading — hidden for now
                                                        {activeSegment.title ? (
                                                            <h3 className="text-xl md:text-2xl font-bold text-white mb-2 drop-shadow-lg">
                                                                {activeSegment.title}
                                                            </h3>
                                                        ) : (
                                                            <h3 className="text-lg text-white/40 italic mb-2">
                                                                No title set
                                                            </h3>
                                                        )}
                                                        */}
                                                        {activeSegment.content ? (
                                                            <p className="text-sm md:text-base text-white/80 leading-relaxed line-clamp-4">
                                                                {activeSegment.content}
                                                            </p>
                                                        ) : (
                                                            <p className="text-xs text-white/30 italic">
                                                                Add content in the Story step
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    /* Photo/Video without media: prompt to add */
                                                    <div className="z-10 text-gray-400 flex flex-col items-center gap-2">
                                                        <Video className="w-8 h-8 opacity-20" />
                                                        <span className="text-xs font-medium">No media selected</span>
                                                    </div>
                                                )
                                            )}

                                            {/* Text overlay for photo/video segments with media */}
                                            {(activeSegment.type === 'photo' || activeSegment.type === 'video') && activeSegment.mediaUrl && (activeSegment.title || activeSegment.content) && (
                                                <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none">
                                                    <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 pb-6 pt-16 lg:px-10 lg:pb-8 lg:pt-20 text-center">
                                                        {activeSegment.title && (
                                                            <h3 className="text-lg md:text-xl font-bold text-white mb-1 drop-shadow-lg">
                                                                {activeSegment.title}
                                                            </h3>
                                                        )}
                                                        {activeSegment.content && (
                                                            <p className="text-xs md:text-sm text-white/90 leading-relaxed font-light line-clamp-2 drop-shadow-md">
                                                                {activeSegment.content}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* B. FRAME OVERLAY LAYER (Shadows/Vignettes) - Sits ON TOP */}
                        {(() => {
                            if (!activeSegment) return null;
                            const f = activeSegment.edits?.frames?.find(f => currentLocalTime >= f.startTime && currentLocalTime <= f.endTime);
                            if (!f || f.frameShape === 'none') return null;

                            // Only apply visual overlays here
                            const overlayClass = ['vignette', 'halo'].includes(f.frameShape) ? `overlay-${f.frameShape}` : '';

                            if (!overlayClass) return null;

                            return (
                                <div className="absolute inset-0 z-15 pointer-events-none p-6 lg:p-12 transition-all duration-700">
                                    <div className={`w-full h-full ${overlayClass}`} />
                                </div>
                            );
                        })()}

                        {/* C. GRAPHICS CANVAS - Topmost Interactive Layer */}
                        <div className="absolute inset-0 z-30 overflow-hidden pointer-events-none">
                            {activeSegment?.edits?.graphics?.filter(g => currentLocalTime >= g.startTime && currentLocalTime <= g.endTime).map(g => {
                                const isDragging = canvasDragPreview?.itemId === g.id;
                                const displayScale = isDragging ? (canvasDragPreview?.scale ?? 1) : g.scale;
                                const displayX = isDragging ? (canvasDragPreview?.x ?? 50) : g.x;
                                const displayY = isDragging ? (canvasDragPreview?.y ?? 50) : g.y;

                                return (
                                    <div
                                        key={g.id}
                                        onMouseDown={(e) => {
                                            e.stopPropagation();
                                            if (activeSegment) {
                                                setSelection({ id: g.id, type: 'graphics', segmentId: activeSegment.id });
                                                dragRef.current = { mode: 'canvas-move', itemId: g.id, segmentId: activeSegment.id, itemType: 'graphics', startX: e.clientX, startY: e.clientY, initialScale: g.scale, initialX: g.x, initialY: g.y, initialGlobalStartTime: 0 };
                                            }
                                        }}
                                        className={`absolute cursor-move pointer-events-auto group/graphic ${selection?.id === g.id ? 'z-50' : 'z-20 hover:ring-1 hover:ring-white/30'}`}
                                        style={{
                                            left: `${displayX}%`, top: `${displayY}%`,
                                            width: `${g.width}px`, height: `${g.height}px`,
                                            transform: `translate(-50%, -50%) rotate(${g.rotation}deg) scale(${displayScale})`,
                                            transformOrigin: 'center'
                                        }}
                                    >
                                        {g.url && (
                                            <img src={g.url} className={`w-full h-full object-contain pointer-events-none ${selection?.id === g.id ? 'ring-2 ring-blue-500 rounded-sm' : ''}`} alt="Graphic" />
                                        )}

                                        {/* Resize Handle */}
                                        {selection?.id === g.id && (
                                            <div
                                                className="absolute -right-3 -bottom-3 w-6 h-6 bg-white border-2 border-blue-500 rounded-full cursor-se-resize flex items-center justify-center shadow-lg z-50 hover:scale-110 transition-transform"
                                                onMouseDown={(e) => {
                                                    e.stopPropagation();
                                                    if (activeSegment) {
                                                        dragRef.current = { mode: 'canvas-resize', itemId: g.id, segmentId: activeSegment.id, itemType: 'graphics', startX: e.clientX, startY: e.clientY, initialScale: g.scale, initialX: g.x, initialY: g.y, initialGlobalStartTime: 0 };
                                                    }
                                                }}
                                            >
                                                <Maximize className="w-3 h-3 text-blue-600" />
                                            </div>
                                        )}

                                        {/* Delete Handle */}
                                        {selection?.id === g.id && (
                                            <div
                                                className="absolute -left-3 -top-3 w-6 h-6 bg-white border-2 border-red-500 rounded-full cursor-pointer flex items-center justify-center shadow-lg z-50 hover:bg-red-50 hover:scale-110 transition-all"
                                                onMouseDown={(e) => {
                                                    e.stopPropagation();
                                                    if (activeSegment) {
                                                        removeItem(activeSegment.id, 'graphics', g.id);
                                                    }
                                                }}
                                            >
                                                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Playback Controls */}
                    <div className="bg-white p-3 rounded-lg border border-gray-200 flex items-center justify-between shadow-sm">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => {
                                    if (currentGlobalTime >= totalDuration - 0.1) {
                                        setCurrentGlobalTime(0);
                                        if (videoRef.current) videoRef.current.currentTime = 0;
                                    }
                                    setIsPlaying(!isPlaying);
                                }}
                                className={`p-2.5 rounded-full shadow-sm text-white transition-all ${isPlaying ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'}`}
                            >
                                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                            </button>

                            <div className="flex flex-col">
                                <span className="text-sm font-bold text-gray-700 font-mono">{formatTime(currentGlobalTime)}</span>
                                <span className="text-[10px] text-gray-400 font-medium tracking-wide">TOTAL: {formatTime(totalDuration)}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-lg border border-gray-100">
                                <button onClick={() => setZoomLevel(Math.max(1, zoomLevel - 0.5))} className="p-1.5 hover:bg-white rounded text-gray-500 transition-colors shadow-sm" title="Zoom Out"><ZoomOut className="w-3.5 h-3.5" /></button>
                                <span className="text-[10px] font-bold text-[#425586] w-9 text-center tabular-nums">{Math.round(zoomLevel * 100)}%</span>
                                <button onClick={() => setZoomLevel(Math.min(4, zoomLevel + 0.5))} className="p-1.5 hover:bg-white rounded text-gray-500 transition-colors shadow-sm" title="Zoom In"><ZoomIn className="w-3.5 h-3.5" /></button>
                            </div>
                            <button
                                onClick={onToggleFullscreen}
                                className="p-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:text-[#425586] hover:border-[#425586] transition-all shadow-sm flex items-center justify-center group"
                                title={isFullscreen ? "Exit Studio Mode" : "Expand to Studio Mode"}
                            >
                                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4 group-hover:scale-110 transition-transform" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* BOTTOM: Timeline Track Editor */}
            <div className={`flex flex-col shadow-2xl overflow-hidden relative group/timeline transition-all duration-500 ${isFullscreen ? 'h-[300px] bg-white border-t border-blue-100' : 'h-[400px] bg-white rounded-lg border border-gray-200 shadow-sm'}`}>


                {/* 1. Toolbar */}
                <div className={`h-10 border-b flex items-center px-4 justify-between z-20 ${isFullscreen ? 'bg-gray-50 border-gray-100' : 'bg-gray-50/80 backdrop-blur border-gray-100'}`}>
                    <div className="flex items-center gap-4">
                        <span className={`text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 text-gray-600`}>
                            <Layers className="w-3 h-3 text-blue-500" /> Timeline
                        </span>
                        <div className={`h-4 w-px bg-gray-300`} />
                        {selection && (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-[#425586] animate-pulse">
                                Selected: {(() => {


                                    if (selection.type === 'segment') {
                                        const seg = segments.find(s => s.id === selection.id);
                                        return `Segment: ${seg?.title || 'Untitled'}`;
                                    }
                                    if (selection.type === 'transition') return 'Transition Overlay';

                                    // Search in all segments for the edit item
                                    for (const seg of segments) {
                                        const g = seg.edits?.graphics?.find(x => x.id === selection.id);
                                        if (g) {
                                            // const asset = GRAPHIC_ASSETS.find(a => a.path === g.url);
                                            return `Graphic: ${g.url || 'Sticker'}`;
                                        }
                                        const f = seg.edits?.frames?.find(x => x.id === selection.id);
                                        if (f) return `Frame: ${f.frameShape}`;
                                        const b = seg.edits?.backgrounds?.find(x => x.id === selection.id);
                                        if (b) return `Background: ${b.backgroundScreen}`;
                                    }
                                    return 'Edit Item';
                                })()}
                            </span>
                        )}

                        {/* Transition Editor in Toolbar */}
                        {selection?.type === 'transition' && (
                            <div className="flex items-center gap-2 ml-4">
                                {(['none', 'fade', 'slide', 'zoom'] as const).map(t => (
                                    <button
                                        key={t}
                                        onClick={() => {
                                            onUpdateSegment(selection.segmentId, { transition: t === 'none' ? undefined : t });
                                            setSelection(null);
                                        }}
                                        className="px-2 py-1 bg-white border rounded text-[10px] hover:bg-blue-50 hover:border-blue-300 uppercase"
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => selection && selection.type !== 'transition' && removeItem(selection.segmentId, selection.type as any, selection.id)}
                        disabled={!selection || selection.type === 'segment' || selection.type === 'transition'}
                        className="text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:hover:text-gray-400 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>

                {/* 2. Tracks Container */}
                <div
                    className="flex-1 overflow-x-auto overflow-y-auto relative scrollbar-none"
                    ref={timelineRef}
                >
                    <div
                        ref={trackRef}
                        style={{ width: `${zoomLevel * 100}%`, minWidth: '100%' }}
                        className="relative h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-opacity-5"
                        onClick={(e) => {
                            // Seek Logic
                            if (!trackRef.current) return;
                            const rect = trackRef.current.getBoundingClientRect();
                            const clickX = e.clientX - rect.left;
                            const percentage = clickX / rect.width;
                            setCurrentGlobalTime(percentage * totalDuration);
                        }}
                    >

                        {/* Time Ruler & Grid */}
                        <div className="absolute inset-0 pointer-events-none">
                            {Array.from({ length: Math.ceil(totalDuration) }).map((_, i) => (
                                <div key={i} className="absolute top-0 bottom-0 border-l border-gray-100" style={{ left: `${getLeftPercent(i)}%` }}>
                                    {i % 5 === 0 && <span className="pl-1 pt-1 text-[9px] text-gray-300 block">{formatTime(i)}</span>}
                                </div>
                            ))}
                        </div>

                        {/* Tracks */}
                        <div className="pt-8 pb-4 px-2 space-y-3 relative z-10">

                            {/* Track 1: Unified Video Tape (One Segment Visual) */}
                            <div className="h-20 relative group/track select-none">
                                {/* Underlying Continuous Tape Background */}
                                <div className="absolute inset-0 top-1 bottom-1 bg-gray-100 border border-gray-300 rounded-lg flex items-center overflow-hidden">
                                    <div className="w-full h-full opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
                                </div>

                                {segments.map((seg, i) => {
                                    const start = segmentStartTimes[i];
                                    const width = getWidthPercent(seg.duration || 5);
                                    const isSelected = selection?.id === seg.id;
                                    const isLast = i === segments.length - 1;

                                    return (
                                        <React.Fragment key={seg.id}>
                                            <div
                                                className={`absolute top-0 bottom-0 cursor-pointer overflow-hidden
                                                    ${isSelected ? 'bg-blue-500/10 ring-2 ring-blue-500/50 z-10 rounded-md' : 'hover:bg-gray-500/5'}
                                                    transition-all
                                                `}
                                                style={{ left: `${getLeftPercent(start)}%`, width: `${width}%` }}
                                                onClick={(e) => { e.stopPropagation(); setSelection({ id: seg.id, type: 'segment', segmentId: seg.id }); }}
                                            >
                                                {/* Content Labels */}
                                                <div className="w-full h-full flex flex-col justify-center px-2 relative">
                                                    <span className="text-[10px] font-bold text-gray-600 truncate opacity-40 group-hover:opacity-100 transition-opacity select-none">{seg.title}</span>
                                                    {/* Vertical Cut Line */}
                                                    {!isLast && <div className="absolute right-0 top-2 bottom-2 w-px bg-gray-300 opacity-50" />}
                                                </div>
                                            </div>

                                            {/* Transition Handle (Floating on top) */}
                                            {i < segments.length - 1 && (
                                                <div
                                                    className="absolute top-1/2 -mt-2 w-4 -ml-2 z-30 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
                                                    style={{ left: `${getLeftPercent(start + (seg.duration || 5))}%` }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelection({ id: `trans-${seg.id}`, type: 'transition', segmentId: seg.id });
                                                    }}
                                                >
                                                    <div className={`w-4 h-4 rounded-full shadow-sm flex items-center justify-center border ${seg.transition ? 'bg-blue-50 border-blue-400 text-blue-600' : 'bg-white border-gray-300 text-gray-300 scale-75 opacity-0 group-hover/track:opacity-100 group-hover/track:scale-100 transition-all'}`}>
                                                        <ArrowRightLeft className="w-2.5 h-2.5" />
                                                    </div>
                                                </div>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </div>

                            {/* Track 2: Graphics */}
                            <div className="h-16 relative group/track">
                                <div className="absolute -left-2 top-0 bottom-0 flex items-center"><Sparkles className="w-3 h-3 text-blue-300 opacity-50" /></div>
                                {segments.flatMap((seg, index) => {
                                    const segStart = segmentStartTimes[index];
                                    return (seg.edits?.graphics || []).map(g => ({ ...g, segId: seg.id, segStart }));
                                }).map(g => {
                                    const isOptimistic = dragPreview?.itemId === g.id;
                                    const displayStart = isOptimistic ? dragPreview!.globalStartTime : (g.segStart || 0) + g.startTime;
                                    const displayDuration = isOptimistic ? dragPreview!.duration : g.endTime - g.startTime;

                                    return (
                                        <div
                                            key={g.id}
                                            className={`absolute top-1 bottom-1 rounded bg-blue-100 border border-blue-300 flex items-center px-2 cursor-grab active:cursor-grabbing group/clip ${selection?.id === g.id ? 'ring-2 ring-blue-500 bg-blue-200 z-20' : 'hover:bg-blue-150'}`}
                                            style={{ left: `${getLeftPercent(displayStart)}%`, width: `${getWidthPercent(displayDuration)}%` }}
                                            onMouseDown={(e) => {
                                                e.stopPropagation();
                                                setSelection({ id: g.id, type: 'graphics', segmentId: g.segId });
                                                dragRef.current = { mode: 'timeline-move', itemId: g.id, segmentId: g.segId, itemType: 'graphics', startX: e.clientX, startY: e.clientY, initialGlobalStartTime: (g.segStart || 0) + g.startTime, initialDuration: g.endTime - g.startTime };
                                            }}
                                            title={`${g.url || 'Graphic'} sticker`}
                                        >
                                            <div className="w-full h-full flex flex-col justify-between px-2 py-0.5">
                                                <div className="flex items-center overflow-hidden">
                                                    <ImageIcon className="w-3 h-3 text-blue-500 mr-1 opacity-70 flex-shrink-0" />
                                                    <span className="text-[9px] text-blue-800 font-medium truncate">
                                                        {g.url ?? 'Graphic'}
                                                    </span>
                                                </div>
                                                <div className="text-[10px] text-blue-600/90 font-mono font-bold self-end whitespace-nowrap">
                                                    {formatTime(displayStart)} - {formatTime(displayStart + displayDuration)}
                                                </div>
                                            </div>

                                            {/* Left Resize Handle */}
                                            <div
                                                className="absolute left-0 top-0 bottom-0 w-3 cursor-w-resize hover:bg-blue-500/20 group-hover/clip:bg-blue-500/10 flex items-center justify-center opacity-0 group-hover/clip:opacity-100 z-30"
                                                onMouseDown={(e) => {
                                                    e.stopPropagation(); // Stop move
                                                    dragRef.current = { mode: 'timeline-resize-left', itemId: g.id, segmentId: g.segId, itemType: 'graphics', startX: e.clientX, startY: e.clientY, initialGlobalStartTime: (g.segStart || 0) + g.startTime, initialDuration: g.endTime - g.startTime };
                                                }}
                                            >
                                                <GripVertical className="w-2 h-2 text-blue-500 opacity-50" />
                                            </div>

                                            {/* Right Resize Handle */}
                                            <div
                                                className="absolute right-0 top-0 bottom-0 w-3 cursor-e-resize hover:bg-blue-500/20 group-hover/clip:bg-blue-500/10 flex items-center justify-center opacity-0 group-hover/clip:opacity-100 z-30"
                                                onMouseDown={(e) => {
                                                    e.stopPropagation(); // Stop move
                                                    dragRef.current = { mode: 'timeline-resize-right', itemId: g.id, segmentId: g.segId, itemType: 'graphics', startX: e.clientX, startY: e.clientY, initialGlobalStartTime: (g.segStart || 0) + g.startTime, initialDuration: g.endTime - g.startTime };
                                                }}
                                            >
                                                <GripVertical className="w-2 h-2 text-blue-500 opacity-50" />
                                            </div>

                                            {/* Floating Delete Button */}
                                            {selection?.id === g.id && (
                                                <button
                                                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-red-600 transition-all z-50 hover:scale-110 active:scale-95"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeItem(g.segId, 'graphics', g.id);
                                                    }}
                                                    title="Delete Graphic"
                                                >
                                                    <Trash2 className="w-2.5 h-2.5" />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>



                            {/* Track 3: Backgrounds */}
                            <div className="h-16 relative group/track">
                                <div className="absolute -left-2 top-0 bottom-0 flex items-center" title="Backgrounds Track">
                                    <ImageIcon className="w-3 h-3 text-indigo-300 opacity-50" />
                                </div>
                                {segments.flatMap((seg, index) => {
                                    const segStart = segmentStartTimes[index];
                                    return (seg.edits?.backgrounds || []).map(b => ({ ...b, type: 'backgrounds' as const, segId: seg.id, segStart }));
                                }).map(item => {
                                    const isOptimistic = dragPreview?.itemId === item.id;
                                    const displayStart = isOptimistic ? dragPreview!.globalStartTime : (item.segStart || 0) + item.startTime;
                                    const displayDuration = isOptimistic ? dragPreview!.duration : item.endTime - item.startTime;

                                    return (
                                        <div
                                            key={item.id}
                                            className={`absolute top-1 bottom-1 rounded border flex flex-col justify-between px-2 py-0.5 cursor-grab active:cursor-grabbing group/clip bg-indigo-100 border-indigo-300 ${selection?.id === item.id ? 'ring-2 ring-blue-500 z-20' : 'hover:opacity-90'}`}
                                            style={{ left: `${getLeftPercent(displayStart)}%`, width: `${getWidthPercent(displayDuration)}%` }}
                                            onMouseDown={(e) => {
                                                e.stopPropagation();
                                                setSelection({ id: item.id, type: item.type, segmentId: item.segId });
                                                dragRef.current = { mode: 'timeline-move', itemId: item.id, segmentId: item.segId, itemType: item.type, startX: e.clientX, startY: e.clientY, initialGlobalStartTime: (item.segStart || 0) + item.startTime, initialDuration: item.endTime - item.startTime };
                                            }}
                                            title={`Background: ${item.backgroundScreen}`}
                                        >
                                            <span className="text-[9px] font-medium truncate text-indigo-800 capitalize leading-tight">
                                                {item.backgroundScreen}
                                            </span>
                                            <div className="text-[10px] text-indigo-600/90 font-mono font-bold self-end whitespace-nowrap">
                                                {formatTime(displayStart)} - {formatTime(displayStart + displayDuration)}
                                            </div>

                                            {/* Left Resize Handle */}
                                            <div
                                                className="absolute left-0 top-0 bottom-0 w-3 cursor-w-resize hover:bg-black/10 group-hover/clip:bg-black/5 flex items-center justify-center opacity-0 group-hover/clip:opacity-100 z-30"
                                                onMouseDown={(e) => {
                                                    e.stopPropagation();
                                                    dragRef.current = { mode: 'timeline-resize-left', itemId: item.id, segmentId: item.segId, itemType: item.type, startX: e.clientX, startY: e.clientY, initialGlobalStartTime: (item.segStart || 0) + item.startTime, initialDuration: item.endTime - item.startTime };
                                                }}
                                            >
                                                <GripVertical className="w-2 h-2 text-black/30" />
                                            </div>

                                            {/* Right Resize Handle */}
                                            <div
                                                className="absolute right-0 top-0 bottom-0 w-3 cursor-e-resize hover:bg-black/10 group-hover/clip:bg-black/5 flex items-center justify-center opacity-0 group-hover/clip:opacity-100 z-30"
                                                onMouseDown={(e) => {
                                                    e.stopPropagation();
                                                    dragRef.current = { mode: 'timeline-resize-right', itemId: item.id, segmentId: item.segId, itemType: item.type, startX: e.clientX, startY: e.clientY, initialGlobalStartTime: (item.segStart || 0) + item.startTime, initialDuration: item.endTime - item.startTime };
                                                }}
                                            >
                                                <GripVertical className="w-2 h-2 text-black/30" />
                                            </div>

                                            {/* Floating Delete Button */}
                                            {selection?.id === item.id && (
                                                <button
                                                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-red-600 transition-all z-50 hover:scale-110 active:scale-95"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeItem(item.segId, item.type, item.id);
                                                    }}
                                                    title="Delete Background"
                                                >
                                                    <Trash2 className="w-2.5 h-2.5" />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Global Playhead (Interactive) */}
                        <div
                            className="absolute top-0 bottom-0 z-40 pointer-events-none"
                            style={{ left: `${getLeftPercent(currentGlobalTime)}%` }}
                        >
                            <div className="h-full w-px bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]" />
                            <div className="w-3 h-3 bg-red-500 rounded-full -ml-[5px] mt-0 shadow-sm border border-white top-0 absolute" />
                        </div>

                    </div>
                </div>
            </div>

            <style jsx>{`
                :global(.frame-square) { aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; border-radius: 0; }
                :global(.frame-rectangle) { aspect-ratio: 16/9; width: 100%; height: auto; max-height: 100%; border-radius: 12px; }
                :global(.frame-oval) { aspect-ratio: 16/9; width: 100%; height: auto; max-height: 100%; border-radius: 100%; }
                :global(.frame-circle) { aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; border-radius: 50%; }
            `}</style>
        </div>
    );

    if (isFullscreen && mounted) {
        return createPortal(editorContent, document.body);
    }

    return editorContent;
};

export default VideoTimelineEditor;
