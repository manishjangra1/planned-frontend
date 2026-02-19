'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
    Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
    Maximize2, Frame, Sparkles, Palette, Image as ImageIcon,
    Layers, Settings, X, Check, Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import { GRAPHIC_ASSETS, GraphicAsset } from './assets/GraphicAssets';

interface VideoEditorProps {
    videoUrl: string;
    onSave?: (edits: VideoEdits) => void;
    initialEdits?: VideoEdits;
}

interface VideoEdits {
    graphics: GraphicElement[];
    frameShape?: string;
    backgroundScreen?: string;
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

const VideoEditorInterface: React.FC<VideoEditorProps> = ({ videoUrl, onSave, initialEdits }) => {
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

    // UI state
    const [showGraphicsPanel, setShowGraphicsPanel] = useState(false);
    const [showFramesPanel, setShowFramesPanel] = useState(false);
    const [showBackgroundsPanel, setShowBackgroundsPanel] = useState(false);
    const [showFiltersPanel, setShowFiltersPanel] = useState(false);

    // Global template graphics (from Manage Templates → Graphics Library)
    const [templateGraphics, setTemplateGraphics] = useState<{ name: string; path: string }[]>([]);
    const [templateGraphicsLoading, setTemplateGraphicsLoading] = useState(false);

    // Frame options
    const frameOptions = [
        { value: 'none', label: 'None', icon: '□' },
        { value: 'rounded', label: 'Rounded', icon: '▢' },
        { value: 'circle', label: 'Circle', icon: '●' },
        { value: 'vignette', label: 'Vignette', icon: '◉' },
        { value: 'cross', label: 'Cross', icon: '✝' },
        { value: 'halo', label: 'Halo', icon: '◯' },
    ];

    // Background screen options
    const backgroundScreens = [
        { value: 'none', label: 'None', preview: '/img/backgrounds/none.jpg' },
        { value: 'library', label: 'Library/Office', preview: '/img/backgrounds/library.jpg' },
        { value: 'sky-angels', label: 'Sky with Angels', preview: '/img/backgrounds/sky-angels.jpg' },
        { value: 'cross-church', label: 'Cross/Church', preview: '/img/backgrounds/church.jpg' },
        { value: 'paradise', label: 'Paradise', preview: '/img/backgrounds/paradise.jpg' },
    ];

    // Video controls
    // Fetch global template graphics when Graphics panel is opened
    useEffect(() => {
        if (!showGraphicsPanel) return;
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
    }, [showGraphicsPanel]);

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
        if (videoRef.current) {
            setDuration(videoRef.current.duration);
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
        toast.success('Graphic added to video');
    };

    const removeGraphic = (id: string) => {
        setGraphics(graphics.filter(g => g.id !== id));
        setSelectedGraphic(null);
        toast.success('Graphic removed');
    };

    const updateGraphic = (id: string, updates: Partial<GraphicElement>) => {
        setGraphics(graphics.map(g => g.id === id ? { ...g, ...updates } : g));
    };

    // Save edits
    const handleSave = () => {
        const edits: VideoEdits = {
            graphics,
            frameShape,
            backgroundScreen,
        };
        onSave?.(edits);
        toast.success('Video edits saved!');
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="bg-gray-900 rounded-xl overflow-hidden shadow-2xl">
            {/* Video Preview Area */}
            <div className="relative bg-black aspect-video" ref={containerRef}>
                {/* Background Screen Layer */}
                {backgroundScreen !== 'none' && (
                    <div
                        className="absolute inset-0 z-0"
                        style={{
                            backgroundImage: `url(${backgroundScreens.find(b => b.value === backgroundScreen)?.preview})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            opacity: 0.3,
                        }}
                    />
                )}

                {/* Video Layer */}
                <video
                    ref={videoRef}
                    src={videoUrl}
                    className={`w-full h-full object-contain relative z-10 ${frameShape !== 'none' ? `frame-${frameShape}` : ''
                        }`}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onClick={togglePlayPause}
                />

                {/* Graphics Overlay Layer */}
                <div className="absolute inset-0 z-20 pointer-events-none">
                    {graphics.map((graphic) => (
                        <div
                            key={graphic.id}
                            className={`absolute pointer-events-auto cursor-move ${selectedGraphic === graphic.id ? 'ring-2 ring-blue-500' : ''
                                }`}
                            style={{
                                left: `${graphic.x}%`,
                                top: `${graphic.y}%`,
                                width: `${graphic.width}px`,
                                height: `${graphic.height}px`,
                                transform: `rotate(${graphic.rotation}deg) scale(${graphic.scale})`,
                                transformOrigin: 'center',
                            }}
                            onClick={() => setSelectedGraphic(graphic.id)}
                        >
                            <img
                                src={graphic.url}
                                alt="Graphic"
                                className="w-full h-full object-contain"
                                draggable={false}
                            />
                            {selectedGraphic === graphic.id && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        removeGraphic(graphic.id);
                                    }}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {/* Play/Pause Overlay */}
                <AnimatePresence>
                    {!isPlaying && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none"
                        >
                            <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                                <Play className="w-10 h-10 text-white ml-1" />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Timeline Controls */}
            <div className="bg-gray-800 p-4">
                {/* Seekbar */}
                <div className="mb-4">
                    <input
                        type="range"
                        min="0"
                        max={duration || 0}
                        value={currentTime}
                        onChange={handleSeek}
                        className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Playback Controls */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => skip(-10)}
                            className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
                        >
                            <SkipBack className="w-5 h-5" />
                        </button>
                        <button
                            onClick={togglePlayPause}
                            className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                        </button>
                        <button
                            onClick={() => skip(10)}
                            className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
                        >
                            <SkipForward className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={toggleMute}
                            className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
                        >
                            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={volume}
                            onChange={handleVolumeChange}
                            className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* Editor Toolbar */}
            <div className="bg-gray-800 border-t border-gray-700 p-4">
                <div className="flex items-center gap-2 flex-wrap">
                    <button
                        onClick={() => {
                            setShowGraphicsPanel(!showGraphicsPanel);
                            setShowFramesPanel(false);
                            setShowBackgroundsPanel(false);
                            setShowFiltersPanel(false);
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${showGraphicsPanel
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                    >
                        <Sparkles className="w-4 h-4" />
                        <span className="text-sm font-medium">Graphics</span>
                    </button>

                    <button
                        onClick={() => {
                            setShowFramesPanel(!showFramesPanel);
                            setShowGraphicsPanel(false);
                            setShowBackgroundsPanel(false);
                            setShowFiltersPanel(false);
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${showFramesPanel
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                    >
                        <Frame className="w-4 h-4" />
                        <span className="text-sm font-medium">Frames</span>
                    </button>

                    <button
                        onClick={() => {
                            setShowBackgroundsPanel(!showBackgroundsPanel);
                            setShowGraphicsPanel(false);
                            setShowFramesPanel(false);
                            setShowFiltersPanel(false);
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${showBackgroundsPanel
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                    >
                        <Layers className="w-4 h-4" />
                        <span className="text-sm font-medium">Backgrounds</span>
                    </button>

                    <button
                        onClick={handleSave}
                        className="ml-auto flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                        <Check className="w-4 h-4" />
                        <span className="text-sm font-medium">Save Edits</span>
                    </button>
                </div>
            </div>

            {/* Editor Panels */}
            <AnimatePresence>
                {/* Graphics Panel */}
                {showGraphicsPanel && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-gray-800 border-t border-gray-700 overflow-hidden"
                    >
                        <div className="p-4">
                            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                                <Sparkles className="w-5 h-5" />
                                Add Graphics & Stickers
                            </h3>
                            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 max-h-64 overflow-y-auto">
                                {templateGraphicsLoading ? (
                                    <div className="col-span-full flex items-center justify-center py-6">
                                        <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                                        <span className="ml-2 text-sm text-gray-400">Loading graphics...</span>
                                    </div>
                                ) : (
                                    [...templateGraphics.map((g) => ({ name: g.name, path: g.path })), ...GRAPHIC_ASSETS.map((a) => ({ name: a.name, path: a.path }))].map((graphic) => (
                                        <button
                                            key={`${graphic.path}-${graphic.name}`}
                                            onClick={() => addGraphic(graphic.path)}
                                            className="aspect-square bg-gray-700 rounded-lg p-2 hover:bg-gray-600 transition group"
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
                        </div>
                    </motion.div>
                )}

                {/* Frames Panel */}
                {showFramesPanel && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-gray-800 border-t border-gray-700 overflow-hidden"
                    >
                        <div className="p-4">
                            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                                <Frame className="w-5 h-5" />
                                Video Frames
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                                {frameOptions.map((frame) => (
                                    <button
                                        key={frame.value}
                                        onClick={() => {
                                            setFrameShape(frame.value);
                                            toast.success(`Frame applied: ${frame.label}`);
                                        }}
                                        className={`p-4 rounded-lg border-2 transition ${frameShape === frame.value
                                            ? 'border-blue-500 bg-blue-600/20'
                                            : 'border-gray-600 bg-gray-700 hover:bg-gray-600'
                                            }`}
                                    >
                                        <div className="text-3xl text-center mb-2">{frame.icon}</div>
                                        <div className="text-xs text-white text-center">{frame.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Backgrounds Panel */}
                {showBackgroundsPanel && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-gray-800 border-t border-gray-700 overflow-hidden"
                    >
                        <div className="p-4">
                            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                                <Layers className="w-5 h-5" />
                                Background Screens
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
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
                                                <X className="w-8 h-8 text-gray-500" />
                                            </div>
                                        )}
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs py-1 px-2 text-center">
                                            {bg.label}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Frame Styles */}
            <style jsx>{`
        .frame-rounded {
          border-radius: 1rem;
        }
        .frame-circle {
          border-radius: 50%;
          object-fit: cover;
        }
        .frame-vignette {
          box-shadow: inset 0 0 100px rgba(0, 0, 0, 0.5);
        }
        .frame-cross {
          clip-path: polygon(
            40% 0%, 60% 0%, 60% 40%, 100% 40%, 100% 60%, 60% 60%,
            60% 100%, 40% 100%, 40% 60%, 0% 60%, 0% 40%, 40% 40%
          );
        }
        .frame-halo {
          border-radius: 50%;
          box-shadow: 0 0 30px 10px rgba(255, 255, 255, 0.5);
        }
      `}</style>
        </div>
    );
};

export default VideoEditorInterface;
