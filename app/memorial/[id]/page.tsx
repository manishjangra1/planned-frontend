'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import appServiceInstance from '@/app/services/AppServices';
import { Film, Play, Square, ChevronLeft, ChevronRight, Volume2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface VideoSegment {
    id: string;
    type: 'intro' | 'photo' | 'video' | 'message' | 'outro';
    title: string;
    content: string;
    duration?: number;
    mediaUrl?: string;
    transition?: 'fade' | 'slide' | 'zoom';
}

interface VideoObituary {
    title: string;
    subtitle: string;
    segments: VideoSegment[];
    backgroundMusic?: string;
    theme?: 'classic' | 'modern' | 'warm' | 'celebration';
}

const MemorialVideoPlayer = ({ videoObituary, showLogo }: { videoObituary: VideoObituary; showLogo: boolean }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const audioRef = React.useRef<HTMLAudioElement | null>(null);
    const intervalRef = React.useRef<NodeJS.Timeout | null>(null);

    const currentSegment = videoObituary.segments[currentSegmentIndex];

    React.useEffect(() => {
        if (videoObituary.segments && videoObituary.segments.length > 0) {
            setTimeLeft(videoObituary.segments[0]?.duration || 5);
        }
    }, [videoObituary.segments]);

    const getThemeColors = () => {
        switch (videoObituary.theme) {
            case 'modern': return 'from-purple-600 to-pink-600';
            case 'warm': return 'from-orange-500 to-red-500';
            case 'celebration': return 'from-yellow-500 to-pink-500';
            default: return 'from-[#425586] to-[#4A90E2]';
        }
    };

    const playSegment = (index: number) => {
        if (index >= videoObituary.segments.length) {
            stopPreview();
            return;
        }

        const segment = videoObituary.segments[index];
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

    const startPreview = () => {
        setIsPlaying(true);
        setCurrentSegmentIndex(0);
        
        if (videoObituary.backgroundMusic && audioRef.current) {
            const isValidUrl = videoObituary.backgroundMusic.startsWith('http') || 
                              videoObituary.backgroundMusic.startsWith('/') ||
                              videoObituary.backgroundMusic.startsWith('data:');
            
            if (isValidUrl) {
                audioRef.current.volume = 0.5;
                audioRef.current.play().catch(error => {
                    console.error('Error playing audio:', error);
                });
            }
        }

        playSegment(0);
    };

    const stopPreview = () => {
        setIsPlaying(false);
        setCurrentSegmentIndex(0);
        
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
    };

    return (
        <>
            {videoObituary.backgroundMusic && (
                <audio ref={audioRef} src={videoObituary.backgroundMusic} loop />
            )}
            
            <div className={`relative w-full aspect-video bg-gradient-to-br ${getThemeColors()} rounded-xl overflow-hidden shadow-2xl`}>
                {showLogo && (
                    <div className="absolute top-4 right-4 z-10 opacity-80">
                        <img 
                            src="/img/logo.png" 
                            alt="My Life My Story" 
                            className="h-12 w-auto drop-shadow-lg"
                        />
                    </div>
                )}
                
                {isPlaying && currentSegment ? (
                    <div className="w-full h-full flex flex-col">
                        <div className="flex-1 flex items-center justify-center p-8">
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
                                    playsInline
                                    muted
                                    className="max-w-full max-h-full rounded-lg shadow-2xl"
                                />
                            ) : (
                                <div className="text-center text-white max-w-3xl">
                                    <h3 className="text-3xl font-bold mb-4">{currentSegment.title}</h3>
                                    <p className="text-xl opacity-90">{currentSegment.content}</p>
                                </div>
                            )}
                        </div>
                        
                        <div className="bg-black/30 backdrop-blur p-4">
                            <div className="flex items-center justify-between text-white mb-2">
                                <span className="text-sm font-medium">
                                    {currentSegment.title} • Segment {currentSegmentIndex + 1} of {videoObituary.segments.length}
                                </span>
                                <span className="text-sm">{timeLeft}s remaining</span>
                            </div>
                            <div className="w-full bg-white/20 rounded-full h-2 mb-3">
                                <div 
                                    className="bg-gradient-to-r from-[#425586] to-[#4A90E2] h-2 rounded-full transition-all duration-1000"
                                    style={{ 
                                        width: `${((currentSegment.duration! - timeLeft) / currentSegment.duration!) * 100}%` 
                                    }}
                                />
                            </div>
                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={() => {
                                        if (currentSegmentIndex > 0) {
                                            playSegment(currentSegmentIndex - 1);
                                        }
                                    }}
                                    disabled={currentSegmentIndex === 0}
                                    className="px-3 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 disabled:opacity-50"
                                >
                                    <ChevronLeft className="w-4 h-4 inline mr-1" />
                                    Previous
                                </button>
                                <button
                                    onClick={stopPreview}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                                >
                                    <Square className="w-4 h-4 inline mr-2" />
                                    Stop
                                </button>
                                <button
                                    onClick={() => {
                                        if (currentSegmentIndex < videoObituary.segments.length - 1) {
                                            playSegment(currentSegmentIndex + 1);
                                        }
                                    }}
                                    disabled={currentSegmentIndex >= videoObituary.segments.length - 1}
                                    className="px-3 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 disabled:opacity-50"
                                >
                                    Next
                                    <ChevronRight className="w-4 h-4 inline ml-1" />
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="text-center text-white max-w-2xl px-6">
                            <div className="mb-6">
                                <div className="w-24 h-24 mx-auto bg-white/10 backdrop-blur rounded-full flex items-center justify-center mb-4">
                                    <Film className="w-12 h-12" />
                                </div>
                                <h2 className="text-4xl font-bold mb-3">{videoObituary.title}</h2>
                                <p className="text-xl opacity-90 mb-4">{videoObituary.subtitle}</p>
                            </div>
                            
                            <div className="bg-white/10 backdrop-blur rounded-lg p-4 mb-6">
                                <div className="grid grid-cols-3 gap-4 text-sm">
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
                                className="px-8 py-4 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg hover:from-[#3a4a76] hover:to-[#3d7dc9] transition-all duration-300 shadow-lg transform hover:scale-105"
                                disabled={!videoObituary.segments || videoObituary.segments.length === 0}
                            >
                                <Play className="w-6 h-6 inline mr-3" />
                                Play Memorial Video
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default function MemorialPage() {
    const { id } = useParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [obituary, setObituary] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchObituary = async () => {
            if (!id) return;
            
            setLoading(true);
            try {
                // First try to get it as a public obituary
                const response = await appServiceInstance.getObituaryContentPublic(id as string);

                if (response?.status === 200) {
                    const obituaryData = response.data?.data?.obituary;
                    
                    if (obituaryData) {                        
                        setObituary(obituaryData);
                        setLoading(false);
                        return;
                    }
                }
                
                // If public fetch fails, try to get user's own obituaries (for preview)
                try {
                    const userObituaries = await appServiceInstance.getObituaryContent('video');
                    if (userObituaries?.status === 200) {
                        const obituaries = userObituaries.data?.data?.obituaries || [];
                        const foundObituary = obituaries.find((ob: any) => ob._id === id);
                        if (foundObituary) {
                            setObituary(foundObituary);
                            setLoading(false);
                            return;
                        }
                    }
                } catch {
                    console.log('Not user\'s own obituary');
                }
                
                // If both fail, show appropriate error
                if (response?.status === 403) {
                    setError('This memorial is private or not yet published');
                } else {
                    setError('Memorial not found or not yet published');
                }
            } catch (err: any) {
                console.error('Error fetching memorial:', err);
                // Try one more time with user's obituaries
                try {
                    const userObituaries = await appServiceInstance.getObituaryContent('video');
                    if (userObituaries?.status === 200) {
                        const obituaries = userObituaries.data?.data?.obituaries || [];
                        const foundObituary = obituaries.find((ob: any) => ob._id === id);
                        if (foundObituary) {
                            setObituary(foundObituary);
                            setLoading(false);
                            return;
                        }
                    }
                } catch {
                    console.log('Failed to fetch user obituaries');
                }
                setError('Memorial not found. Please ensure it is saved and published.');
            } finally {
                setLoading(false);
            }
        };

        fetchObituary();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#425586] mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading memorial...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-center max-w-md">
                    <div className="mb-6">
                        <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                            <Film className="w-10 h-10 text-red-600" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">{error}</h2>
                    <p className="text-gray-600 mb-6">
                        If this is your memorial, please ensure it is saved and published in your dashboard. 
                        Memorials must be published to be viewable via shared links.
                    </p>
                    <div className="space-y-3">
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="w-full px-6 py-3 bg-[#425586] text-white rounded-lg hover:bg-[#3a4a76] transition-colors"
                        >
                            Go to Dashboard
                        </button>
                        <button
                            onClick={() => router.push('/')}
                            className="w-full px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Return Home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Check if it's a video obituary
    if (obituary?.type !== 'video') {
        // Redirect to the general obituary preview page for other types
        router.push(`/public/obituary/${id}`);
        return null;
    }

    const videoObituary = obituary.content as VideoObituary;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <img src="/img/logo.png" alt="My Life My Story" className="h-10" />
                            <div>
                                <h1 className="text-lg font-semibold text-gray-800">Memorial Video</h1>
                                <p className="text-xs text-gray-600">My Life, My Story</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <MemorialVideoPlayer 
                        videoObituary={videoObituary}
                        showLogo={true}
                    />

                    {/* Memorial Info */}
                    <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">{videoObituary.title}</h2>
                        <p className="text-gray-600 mb-4">{videoObituary.subtitle}</p>
                        
                        <div className="flex items-center gap-6 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                <span>
                                    Duration: {Math.floor((videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0) / 60)}:
                                    {((videoObituary.segments?.reduce((acc, seg) => acc + (seg.duration || 5), 0) || 0) % 60).toString().padStart(2, '0')}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Film className="w-4 h-4" />
                                <span>{videoObituary.segments?.length || 0} segments</span>
                            </div>
                            {videoObituary.backgroundMusic && (
                                <div className="flex items-center gap-2">
                                    <Volume2 className="w-4 h-4" />
                                    <span>Background music</span>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Footer */}
            <div className="mt-16 bg-white border-t">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="text-center text-sm text-gray-600">
                        © 2025 My Life, My Story Obituary Services. All rights reserved.
                    </div>
                </div>
            </div>
        </div>
    );
}