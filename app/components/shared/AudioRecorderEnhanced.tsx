import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, Play, Pause, RotateCcw, Check, X, Volume2, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AudioCaptureProps {
    setOpenCaptureType: (value: string) => void;
    setCapturedFile: (file: File | Blob | null) => void;
}

const AudioCaptureEnhanced: React.FC<AudioCaptureProps> = ({ setOpenCaptureType, setCapturedFile }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedAudio, setRecordedAudio] = useState<string | null>(null);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [audioLevel, setAudioLevel] = useState(0);
    
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    const chunksRef = useRef<Blob[]>([]);
    const animationRef = useRef<number | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Timer for recording duration
    useEffect(() => {
        if (isRecording) {
            timerRef.current = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRecording]);

    // Audio level visualization
    const visualizeAudio = useCallback(() => {
        if (analyserRef.current && isRecording) {
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
            setAudioLevel(average / 255);
            animationRef.current = requestAnimationFrame(visualizeAudio);
        }
    }, [isRecording]);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Setup audio context for visualization
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            const source = audioContextRef.current.createMediaStreamSource(stream);
            source.connect(analyserRef.current);
            analyserRef.current.fftSize = 256;
            
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];
            setDuration(0);

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(blob);
                setRecordedAudio(url);
                setRecordedBlob(blob);
                
                stream.getTracks().forEach(track => track.stop());
                if (audioContextRef.current) {
                    audioContextRef.current.close();
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
            visualizeAudio();
        } catch (error) {
            console.error('Error accessing microphone:', error);
        }
    }, [visualizeAudio]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setAudioLevel(0);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        }
    }, [isRecording]);

    const togglePlayback = useCallback(() => {
        if (audioRef.current && recordedAudio) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    }, [isPlaying, recordedAudio]);

    const resetRecording = useCallback(() => {
        setRecordedAudio(null);
        setRecordedBlob(null);
        setIsPlaying(false);
        setDuration(0);
        setCurrentTime(0);
    }, []);

    const confirmRecording = useCallback(() => {
        if (recordedBlob) {
            const file = new File([recordedBlob], `audio-${Date.now()}.webm`, {
                type: 'audio/webm',
            });
            setCapturedFile(file);
            setOpenCaptureType('');
        }
    }, [recordedBlob, setCapturedFile, setOpenCaptureType]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8">
                {/* Main Recording Area */}
                <div className="flex flex-col items-center justify-center space-y-8">
                    {/* Microphone Visualization */}
                    <div className="relative">
                        <motion.div
                            className={`w-40 h-40 rounded-full flex items-center justify-center relative ${
                                isRecording ? 'bg-gradient-to-br from-red-500 to-pink-500' : 
                                recordedAudio ? 'bg-gradient-to-br from-green-500 to-emerald-500' :
                                'bg-gradient-to-br from-purple-500 to-pink-500'
                            }`}
                            animate={{
                                scale: isRecording ? [1, 1.1, 1] : 1,
                            }}
                            transition={{
                                duration: 2,
                                repeat: isRecording ? Infinity : 0,
                            }}
                        >
                            {/* Audio Level Rings */}
                            {isRecording && (
                                <>
                                    <motion.div
                                        className="absolute inset-0 rounded-full border-4 border-white/30"
                                        animate={{
                                            scale: [1, 1.2, 1],
                                            opacity: [0.5, 0, 0.5],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                        }}
                                    />
                                    <motion.div
                                        className="absolute inset-0 rounded-full border-4 border-white/20"
                                        animate={{
                                            scale: [1, 1.4, 1],
                                            opacity: [0.3, 0, 0.3],
                                        }}
                                        transition={{
                                            duration: 2,
                                            repeat: Infinity,
                                            delay: 0.5,
                                        }}
                                    />
                                </>
                            )}
                            
                            {/* Audio Level Bar */}
                            {isRecording && (
                                <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-8 h-32 bg-gray-200 rounded-full overflow-hidden">
                                    <motion.div
                                        className="absolute bottom-0 w-full bg-gradient-to-t from-yellow-400 to-red-500"
                                        animate={{
                                            height: `${audioLevel * 100}%`,
                                        }}
                                        transition={{ duration: 0.1 }}
                                    />
                                    <Activity className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-4 text-gray-500" />
                                </div>
                            )}
                            
                            {isRecording ? (
                                <MicOff className="w-16 h-16 text-white" />
                            ) : (
                                <Mic className="w-16 h-16 text-white" />
                            )}
                        </motion.div>
                    </div>

                    {/* Status and Timer */}
                    <div className="text-center space-y-2">
                        <h3 className="text-2xl font-bold text-gray-800">
                            {isRecording ? 'Recording...' : 
                             recordedAudio ? 'Recording Complete' : 
                             'Ready to Record'}
                        </h3>
                        <div className="text-4xl font-mono font-bold text-gray-700">
                            {formatTime(duration)}
                        </div>
                        {recordedAudio && (
                            <p className="text-sm text-gray-600">
                                Duration: {formatTime(duration)}
                            </p>
                        )}
                    </div>

                    {/* Audio Player */}
                    {recordedAudio && (
                        <div className="w-full bg-white rounded-xl p-4 shadow-md">
                            <audio
                                ref={audioRef}
                                src={recordedAudio}
                                onEnded={() => setIsPlaying(false)}
                                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                                className="w-full"
                                controls
                            />
                        </div>
                    )}

                    {/* Control Buttons */}
                    <div className="flex flex-wrap gap-4 justify-center">
                        {!isRecording && !recordedAudio && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={startRecording}
                                className="px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-3"
                            >
                                <Mic className="w-5 h-5" />
                                Start Recording
                            </motion.button>
                        )}

                        {isRecording && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={stopRecording}
                                className="px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-3"
                            >
                                <MicOff className="w-5 h-5" />
                                Stop Recording
                            </motion.button>
                        )}

                        {recordedAudio && (
                            <>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={resetRecording}
                                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                                >
                                    <RotateCcw className="w-5 h-5" />
                                    New Recording
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={confirmRecording}
                                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                                >
                                    <Check className="w-5 h-5" />
                                    Use This Recording
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setOpenCaptureType('')}
                                    className="px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                                >
                                    <X className="w-5 h-5" />
                                    Cancel
                                </motion.button>
                            </>
                        )}
                    </div>

                    {/* Instructions */}
                    <div className="bg-white/50 rounded-lg p-4 max-w-md">
                        <p className="text-sm text-gray-600 text-center">
                            {isRecording ? 
                                "Speak clearly into your microphone. Click stop when you're finished." :
                             recordedAudio ? 
                                "Review your recording and click 'Use This Recording' to save it." :
                                "Click 'Start Recording' to begin. Make sure your microphone is enabled."}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudioCaptureEnhanced;