'use client';

import React, { useState } from 'react';
import { Video, Play, Pause, Film } from 'lucide-react';

export default function SimpleVideoObituaryPage() {
    const [isPlaying, setIsPlaying] = useState(false);
    
    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <Video className="w-6 h-6 text-blue-600" />
                    Video Obituary Creator (Simplified)
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                    Testing if the page loads
                </p>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="aspect-video bg-black rounded-lg flex items-center justify-center">
                    <button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="p-4 bg-white/20 rounded-full hover:bg-white/30"
                    >
                        {isPlaying ? (
                            <Pause className="w-8 h-8 text-white" />
                        ) : (
                            <Play className="w-8 h-8 text-white" />
                        )}
                    </button>
                </div>
                
                <div className="mt-4">
                    <p className="text-gray-600">
                        Status: {isPlaying ? 'Playing' : 'Paused'}
                    </p>
                </div>
            </div>
        </div>
    );
}