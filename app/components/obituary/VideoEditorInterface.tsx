'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
    Maximize2, Frame, Sparkles, Layers, X, Check
} from 'lucide-react';
import { BrandingWatermark } from '../shared/Watermark';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { getAccurateVideoDuration } from '@/app/utils/helpers';
// import { GRAPHIC_ASSETS, GraphicAsset } from './assets/GraphicAssets';

interface VideoEditorProps {
    videoUrl: string;
    mediaType?: 'video' | 'photo';
    onSave?: (edits: VideoEdits) => void;
    initialEdits?: VideoEdits;
}

interface VideoEdits {
    graphics: GraphicElement[];
    frameShape?: string;
    backgroundScreen?: string;
    mediaTransform?: {
        scale: number;
        positionX: number;
        positionY: number;
    };
    filters?: {
        brightness: number;
        contrast: number;
        saturation: number;
    };
}

interface GraphicElement {
    id: string;
    url: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    scale: number;
}

const VideoEditorInterface: React.FC<VideoEditorProps> = ({ videoUrl, mediaType = 'video', onSave, initialEdits }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Video playback state
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);

    // Editor state
    const [graphics, setGraphics] = useState<GraphicElement[]>(initialEdits?.graphics || []);
    const [selectedGraphic, setSelectedGraphic] = useState<string | null>(null);
    const [frameShape, setFrameShape] = useState<string>(initialEdits?.frameShape || 'none');
    const [backgroundScreen, setBackgroundScreen] = useState<string>(initialEdits?.backgroundScreen || 'none');
    const [mediaTransform, setMediaTransform] = useState<{ scale: number; positionX: number; positionY: number }>(
        initialEdits?.mediaTransform ?? { scale: 1, positionX: 50, positionY: 50 }
    );

    // Drag & Interaction state
    const [dragging, setDragging] = useState<{ id: string; mode: 'move' | 'resize'; startX: number; startY: number; initialX: number; initialY: number; initialWidth: number; initialHeight: number } | null>(null);
    const dragRef = useRef<typeof dragging>(null);

    // Global template graphics (from Manage Templates → Graphics Library)
    const [templateGraphics, setTemplateGraphics] = useState<{ name: string; path: string }[]>([]);
    const [templateGraphicsLoading, setTemplateGraphicsLoading] = useState(false);

    // Effect for dragging
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!dragRef.current || !containerRef.current) return;
            const { mode, id, startX, startY, initialX, initialY, initialWidth, initialHeight } = dragRef.current;
            const rect = containerRef.current.getBoundingClientRect();

            if (mode === 'move') {
                const deltaX = ((e.clientX - startX) / rect.width) * 100;
                const deltaY = ((e.clientY - startY) / rect.height) * 100;
                updateGraphic(id, { x: Math.max(0, Math.min(100, initialX + deltaX)), y: Math.max(0, Math.min(100, initialY + deltaY)) });
            } else if (mode === 'resize') {
                const deltaX = e.clientX - startX;
                const newWidth = Math.max(20, initialWidth + deltaX);
                const aspectRatio = initialWidth / initialHeight;
                updateGraphic(id, { width: newWidth, height: newWidth / aspectRatio });
            }
        };

        const handleMouseUp = () => {
            if (dragRef.current) {
                setDragging(null);
                dragRef.current = null;
            }
        };

        if (dragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [dragging]);

    // Frame options
    const frameOptions = [
        { value: 'none', label: 'None', icon: '□' },
        { value: 'rounded', label: 'Rounded', icon: '▢' },
        { value: 'circle', label: 'Circle', icon: '●' },
        { value: 'vignette', label: 'Vignette', icon: '◉' },
        { value: 'cross', label: 'Cross', icon: '✝' },
        { value: 'halo', label: 'Halo', icon: '◯' },
    ];

    // Background screen options — values are stored as the image path for consistency
    const backgroundScreens = [
        { value: 'none', label: 'None', preview: '' },
        { value: '/backgroundImages/Library.jpg', label: 'Library/Office', preview: '/backgroundImages/Library.jpg' },
        { value: '/backgroundImages/Church.jpg', label: 'Cross/Church', preview: '/backgroundImages/Church.jpg' },
        { value: '/backgroundImages/Praradise.png', label: 'Paradise', preview: '/backgroundImages/Praradise.png' },
        { value: '/backgroundImages/Cross.jpg', label: 'Beautiful Cross', preview: '/backgroundImages/Cross.jpg' },
        { value: '/backgroundImages/Cross 2.png', label: 'Cross & Sky', preview: '/backgroundImages/Cross 2.png' },
        { value: '/backgroundImages/cute-angels.jpg', label: 'Sky with Angels', preview: '/backgroundImages/cute-angels.jpg' },
        { value: '/backgroundImages/Office 1.jpg', label: 'Office View', preview: '/backgroundImages/Office 1.jpg' },
    ];

    // Fetch global template graphics on mount (sidebar is always visible)
    useEffect(() => {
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
    }, []);

    const togglePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            setCurrentTime(videoRef.current.currentTime);
        }
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current && videoRef.current.src) {
            getAccurateVideoDuration(videoRef.current.src).then((d) => {
                if (d > 0) setDuration(d);
            });
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const vol = parseFloat(e.target.value);
        setVolume(vol);
        if (videoRef.current) {
            videoRef.current.volume = vol;
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    const skip = (seconds: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime += seconds;
        }
    };

    // Graphics management
    const addGraphic = (graphicUrl: string) => {
        const newGraphic: GraphicElement = {
            id: `graphic-${Date.now()}`,
            url: graphicUrl,
            x: 50,
            y: 50,
            width: 100,
            height: 100,
            rotation: 0,
            scale: 1,
        };
        setGraphics([...graphics, newGraphic]);
        setSelectedGraphic(newGraphic.id);
        toast.success('Graphic added to video');
    };

    const removeGraphic = (id: string) => {
        setGraphics(graphics.filter((g) => g.id !== id));
        if (selectedGraphic === id) setSelectedGraphic(null);
        toast.success('Graphic removed');
    };

    const updateGraphic = (id: string, updates: Partial<GraphicElement>) => {
        setGraphics(prev => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
    };

    // Save edits
    const handleSave = () => {
        const edits: VideoEdits = {
            graphics,
            frameShape,
            backgroundScreen,
            mediaTransform,
        };
        onSave?.(edits);
        toast.success(`${mediaType === 'video' ? 'Video' : 'Photo'} edits saved!`);
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex flex-col lg:flex-row h-full min-h-0 bg-gray-900">
            {/* Left sidebar: Graphics, Frames, Backgrounds — three equal columns in same flex */}
            <aside className="w-full lg:w-[480px] lg:shrink-0 bg-gray-800 border-b lg:border-b-0 lg:border-r border-gray-700 flex flex-row items-stretch">
                {/* Graphics */}
                <section className="flex-1 min-w-0 flex flex-col p-4 border-r border-gray-700 shrink-0">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 shrink-0 text-sm truncate">
                        <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
                        <span className="truncate">Graphics</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-2 min-h-0 overflow-y-auto flex-1 content-start">
                        {templateGraphicsLoading ? (
                            <div className="col-span-full flex items-center justify-center py-4">
                                <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                <span className="ml-2 text-xs text-gray-400">Loading...</span>
                            </div>
                        ) : (
                            [...templateGraphics.map((g) => ({ name: g.name, path: g.path }))].map((graphic) => (
                                <button
                                    key={`${graphic.path}-${graphic.name}`}
                                    onClick={() => addGraphic(graphic.path)}
                                    className="aspect-square bg-gray-700 rounded-lg p-1.5 hover:bg-gray-600 transition group"
                                    title={graphic.name}
                                >
                                    <img
                                        src={graphic.path}
                                        alt={graphic.name}
                                        className="w-full h-full object-contain group-hover:scale-110 transition"
                                        referrerPolicy="no-referrer"
                                        crossOrigin="anonymous"
                                    />
                                </button>
                            ))
                        )}
                    </div>
                </section>
                {/* Frames */}
                <section className="flex-1 min-w-0 flex flex-col p-4 border-r border-gray-700 shrink-0">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 shrink-0 text-sm truncate">
                        <Frame className="w-5 h-5 text-indigo-400 shrink-0" />
                        <span className="truncate">Frames</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-2 min-h-0 overflow-y-auto flex-1 content-start">
                        {frameOptions.map((frame) => (
                            <button
                                key={frame.value}
                                onClick={() => {
                                    setFrameShape(frame.value);
                                    toast.success(`Frame applied: ${frame.label}`);
                                }}
                                className={`p-3 rounded-lg border-2 transition ${frameShape === frame.value
                                    ? 'border-blue-500 bg-blue-600/20'
                                    : 'border-gray-600 bg-gray-700 hover:bg-gray-600'
                                    }`}
                            >
                                <div className="text-2xl text-center mb-1 text-white">{frame.icon}</div>
                                <div className="text-[10px] text-gray-300 text-center truncate">{frame.label}</div>
                            </button>
                        ))}
                    </div>
                </section>
                {/* Backgrounds */}
                <section className="flex-1 min-w-0 flex flex-col p-4 shrink-0">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 shrink-0 text-sm truncate">
                        <Layers className="w-5 h-5 text-indigo-400 shrink-0" />
                        <span className="truncate">Backgrounds</span>
                    </h3>
                    <div className="grid grid-cols-2 gap-2 min-h-0 overflow-y-auto flex-1 content-start">
                        {backgroundScreens.map((bg) => (
                            <button
                                key={bg.value}
                                onClick={() => {
                                    setBackgroundScreen(bg.value);
                                    toast.success(`Background applied: ${bg.label}`);
                                }}
                                className={`relative aspect-video rounded-lg border-2 overflow-hidden transition ${backgroundScreen === bg.value
                                    ? 'border-blue-500 ring-2 ring-blue-500'
                                    : 'border-gray-600 hover:border-gray-500'
                                    }`}
                            >
                                {bg.value !== 'none' ? (
                                    <img
                                        src={bg.preview}
                                        alt={bg.label}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                                        <X className="w-6 h-6 text-gray-500" />
                                    </div>
                                )}
                                <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[10px] py-0.5 px-1 text-center truncate">
                                    {bg.label}
                                </div>
                            </button>
                        ))}
                    </div>
                </section>
            </aside>

            {/* Right: small 16:9 video + controls + Save */}
            <div className="flex-1 min-w-0 flex flex-col items-center justify-start lg:justify-center p-4 overflow-y-auto">
                <div className="w-full max-w-3xl flex flex-col items-center gap-4">
                    {/* Video Preview — 16:9, small */}
                    <div className="relative bg-black aspect-video w-full rounded-lg overflow-hidden shadow-xl" ref={containerRef}>
                        {backgroundScreen !== 'none' && backgroundScreen && (
                            <div
                                className="absolute inset-0 z-0"
                                style={{
                                    backgroundImage: `url(${backgroundScreen})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    opacity: 0.3,
                                }}
                            />
                        )}
                        {mediaType === 'video' ? (
                            <div className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
                                <div className={`relative flex items-center justify-center transition-all duration-500 ${frameShape !== 'none' ? `frame-${frameShape} max-w-full max-h-full self-center overflow-hidden` : 'w-full h-full overflow-hidden'}`}>
                                    <video
                                        ref={videoRef}
                                        src={videoUrl}
                                        className={`w-full h-full object-cover relative z-10 ${frameShape !== 'none' ? 'rounded-[inherit]' : ''}`}
                                        style={{ transform: `scale(${mediaTransform.scale})`, transformOrigin: `${mediaTransform.positionX}% ${mediaTransform.positionY}%`, objectPosition: `${mediaTransform.positionX}% ${mediaTransform.positionY}%` }}
                                        onTimeUpdate={handleTimeUpdate}
                                        onLoadedMetadata={handleLoadedMetadata}
                                        onClick={togglePlayPause}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
                                <div className={`relative flex items-center justify-center transition-all duration-500 ${frameShape !== 'none' ? `frame-${frameShape} max-w-full max-h-full self-center overflow-hidden` : 'w-full h-full overflow-hidden'}`}>
                                    <img
                                        src={videoUrl}
                                        className={`w-full h-full object-cover relative z-10 ${frameShape !== 'none' ? 'rounded-[inherit]' : ''}`}
                                        style={{ transform: `scale(${mediaTransform.scale})`, transformOrigin: `${mediaTransform.positionX}% ${mediaTransform.positionY}%`, objectPosition: `${mediaTransform.positionX}% ${mediaTransform.positionY}%` }}
                                        alt="Preview"
                                    />
                                </div>
                            </div>
                        )}
                        <div className="absolute inset-0 z-20 pointer-events-none">
                            {graphics.map((graphic) => (
                                <div
                                    key={graphic.id}
                                    className={`absolute pointer-events-auto group/graphic ${selectedGraphic === graphic.id ? 'z-50' : 'z-20 hover:ring-1 hover:ring-white/30'}`}
                                    style={{
                                        left: `${graphic.x}%`,
                                        top: `${graphic.y}%`,
                                        width: `${graphic.width}px`,
                                        height: `${graphic.height}px`,
                                        transform: `translate(-50%, -50%) rotate(${graphic.rotation}deg) scale(${graphic.scale})`,
                                        transformOrigin: 'center',
                                        cursor: dragging?.id === graphic.id ? (dragging.mode === 'move' ? 'grabbing' : 'se-resize') : 'move'
                                    }}
                                    onMouseDown={(e) => {
                                        e.stopPropagation();
                                        setSelectedGraphic(graphic.id);
                                        const dragData = { mode: 'move' as const, id: graphic.id, startX: e.clientX, startY: e.clientY, initialX: graphic.x, initialY: graphic.y, initialWidth: graphic.width, initialHeight: graphic.height };
                                        setDragging(dragData);
                                        dragRef.current = dragData;
                                    }}
                                >
                                    <img
                                        src={graphic.url}
                                        alt="Graphic"
                                        className={`w-full h-full object-contain pointer-events-none ${selectedGraphic === graphic.id ? 'ring-2 ring-blue-500 rounded-sm' : ''}`}
                                        draggable={false}
                                    />
                                    {selectedGraphic === graphic.id && (
                                        <div
                                            className="absolute -right-2 -bottom-2 w-5 h-5 bg-white border-2 border-blue-500 rounded-full cursor-se-resize flex items-center justify-center shadow z-50"
                                            onMouseDown={(e) => {
                                                e.stopPropagation();
                                                const dragData = { mode: 'resize' as const, id: graphic.id, startX: e.clientX, startY: e.clientY, initialX: graphic.x, initialY: graphic.y, initialWidth: graphic.width, initialHeight: graphic.height };
                                                setDragging(dragData);
                                                dragRef.current = dragData;
                                            }}
                                        >
                                            <Maximize2 className="w-2.5 h-2.5 text-blue-600" />
                                        </div>
                                    )}
                                    {selectedGraphic === graphic.id && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); removeGraphic(graphic.id); }}
                                            className="absolute -left-2 -top-2 w-5 h-5 bg-white border-2 border-red-500 rounded-full text-red-500 flex items-center justify-center shadow z-50 hover:bg-red-50"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <AnimatePresence>
                            {mediaType === 'video' && !isPlaying && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
                                >
                                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                                        <Play className="w-8 h-8 text-white ml-0.5" />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <BrandingWatermark className="absolute top-4 right-4 z-[100]" showMusicBlurb={true} />
                    </div>

                    {/* Resize & crop */}
                    <div className="w-full bg-gray-800 rounded-lg p-3 space-y-3">
                        <h4 className="text-xs font-semibold text-gray-300 uppercase tracking-wider">Resize & crop</h4>
                        <div className="space-y-2">
                            <label className="flex items-center justify-between text-xs text-gray-400">
                                <span>Zoom</span>
                                <span className="font-mono tabular-nums">{Math.round(mediaTransform.scale * 100)}%</span>
                            </label>
                            <input
                                type="range"
                                min={0.5}
                                max={2}
                                step={0.05}
                                value={mediaTransform.scale}
                                onChange={(e) => setMediaTransform(prev => ({ ...prev, scale: parseFloat(e.target.value) }))}
                                className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-xs text-gray-400">Position X</label>
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={mediaTransform.positionX}
                                    onChange={(e) => setMediaTransform(prev => ({ ...prev, positionX: parseInt(e.target.value, 10) }))}
                                    className="w-full h-1.5 bg-gray-600 rounded accent-blue-500"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs text-gray-400">Position Y</label>
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={mediaTransform.positionY}
                                    onChange={(e) => setMediaTransform(prev => ({ ...prev, positionY: parseInt(e.target.value, 10) }))}
                                    className="w-full h-1.5 bg-gray-600 rounded accent-blue-500"
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                { label: 'Center', positionX: 50, positionY: 50 },
                                { label: 'Top', positionX: 50, positionY: 0 },
                                { label: 'Bottom', positionX: 50, positionY: 100 },
                                { label: 'Left', positionX: 0, positionY: 50 },
                                { label: 'Right', positionX: 100, positionY: 50 },
                                { label: 'Top-left', positionX: 0, positionY: 0 },
                                { label: 'Top-right', positionX: 100, positionY: 0 },
                                { label: 'Bottom-left', positionX: 0, positionY: 100 },
                                { label: 'Bottom-right', positionX: 100, positionY: 100 },
                            ].map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => setMediaTransform(prev => ({ ...prev, positionX: preset.positionX, positionY: preset.positionY }))}
                                    className="px-2 py-1 text-[10px] rounded bg-gray-700 text-gray-300 hover:bg-gray-600"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {mediaType === 'video' && (
                        <div className="w-full bg-gray-800 rounded-lg p-3 space-y-3">
                            <input
                                type="range"
                                min="0"
                                max={duration || 0}
                                value={currentTime}
                                onChange={handleSeek}
                                className="w-full h-1.5 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(duration)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    <button onClick={() => skip(-10)} className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"><SkipBack className="w-4 h-4" /></button>
                                    <button onClick={togglePlayPause} className="p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                                    </button>
                                    <button onClick={() => skip(10)} className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"><SkipForward className="w-4 h-4" /></button>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button onClick={toggleMute} className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600">
                                        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                    </button>
                                    <input type="range" min="0" max="1" step="0.1" value={volume} onChange={handleVolumeChange} className="w-16 h-1 bg-gray-600 rounded accent-blue-500" />
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={handleSave}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm"
                    >
                        <Check className="w-4 h-4" />
                        Save Edits
                    </button>
                </div>
            </div>

            <style jsx>{`
                .frame-rounded { border-radius: 1rem; }
                .frame-circle { border-radius: 50%; aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                .frame-vignette::after { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 80px rgba(0,0,0,0.8); pointer-events: none; z-index: 50; }
                .frame-cross { clip-path: polygon(40% 0%, 60% 0%, 60% 40%, 100% 40%, 100% 60%, 60% 60%, 60% 100%, 40% 100%, 40% 60%, 0% 60%, 0% 40%, 40% 40%); aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
                .frame-halo { border-radius: 50%; box-shadow: 0 0 30px 10px rgba(255,255,255,0.5); aspect-ratio: 1/1; height: 100%; width: auto; max-width: 100%; }
            `}</style>
        </div>
    );
};

export default VideoEditorInterface;
