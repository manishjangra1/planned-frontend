import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Video, Square, RotateCcw, Check, X, Camera, Loader2, Eye, ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVirtualBackground, VIRTUAL_BACKGROUNDS } from '@/app/hooks/obituary/useVirtualBackground';

interface VideoCaptureProps {
    setOpenCaptureType: (value: string) => void;
    setCapturedFile: (file: File | Blob | null) => void;
    maxDuration?: number;
}

const MAX_RECORDING_DURATION = 10 * 60; // 10 minutes in seconds

const VideoCaptureEnhanced: React.FC<VideoCaptureProps> = ({ setOpenCaptureType, setCapturedFile, maxDuration = MAX_RECORDING_DURATION }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [selectedBackground, setSelectedBackground] = useState<string>('none');
    const [showBgSelector, setShowBgSelector] = useState(false);
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const countdownRef = useRef<NodeJS.Timeout | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const hasVirtualBg = selectedBackground !== 'none';

    // Only provide the stream to the VB hook when a background is actually
    // selected. The hook's main effect keys on `stream` — passing null when
    // background is 'none' means no processing runs. Switching to a real
    // background passes the actual stream, triggering segmentation init with
    // the correct backgroundPath already set.
    const {
        canvasRef: vbCanvasRef,
        outputStream: vbOutputStream,
        isModelLoading: isVBModelLoading,
        error: vbError,
    } = useVirtualBackground({
        stream: hasVirtualBg ? stream : null,
        backgroundPath: selectedBackground,
    });

    // Keep refs in sync so startActualRecording (called from stale countdown
    // closure) always reads the latest virtual-background state.
    const vbOutputStreamRef = useRef<MediaStream | null>(null);
    const selectedBgRef = useRef<string>(selectedBackground);
    useEffect(() => { vbOutputStreamRef.current = vbOutputStream; }, [vbOutputStream]);
    useEffect(() => { selectedBgRef.current = selectedBackground; }, [selectedBackground]);

    // Function to detect browser codec support
    const detectCodecSupport = useCallback(() => {
        const codecs = [
            "video/webm;codecs=vp9,opus",
            "video/webm;codecs=vp8,opus", 
            "video/webm;codecs=vp9",
            "video/webm;codecs=vp8",
            "video/webm",
            "video/mp4;codecs=h264,aac",
            "video/mp4;codecs=h264",
            "video/mp4"
        ];
        
        const supported = codecs.filter(codec => MediaRecorder.isTypeSupported(codec));
        return supported;
    }, []);

    // Timer for recording duration with auto-stop at maxDuration
    useEffect(() => {
        if (isRecording) {
            timerRef.current = setInterval(() => {
                setDuration(prev => {
                    const next = prev + 1;
                    if (next >= maxDuration) {
                        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                            mediaRecorderRef.current.stop();
                        }
                        setIsRecording(false);
                        if (stream) {
                            stream.getTracks().forEach(track => track.stop());
                            setStream(null);
                        }
                        if (timerRef.current) clearInterval(timerRef.current);
                    }
                    return next;
                });
            }, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRecording, maxDuration, stream]);

    const startCapture = useCallback(async () => {
        try {
            setError(null);
            setIsLoading(true);

            if (videoRef.current?.srcObject) {
                (videoRef.current.srcObject as MediaStream)
                    .getTracks()
                    .forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }

            let mediaStream: MediaStream;
            
            try {
                // Try to get both video and audio first
                mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { 
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: 'user'
                    },
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    },
                });
            } catch (audioError) {
                console.warn("Audio access failed, trying video only:", audioError);
                // Fallback to video only if audio fails
                mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { 
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: 'user'
                    }
                });
            }

            streamRef.current = mediaStream; // keep in ref
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                await new Promise(resolve => {
                    videoRef.current!.onloadedmetadata = resolve;
                });
                await videoRef.current.play();
            }
            setIsLoading(false);
        } catch (err) {
            setIsLoading(false);
            let errorMessage = 'Failed to access camera or microphone.';
            if (err instanceof Error) {
                switch (err.name) {
                    case 'NotAllowedError':
                        errorMessage = 'Camera or microphone access denied. Please allow permissions.';
                        break;
                    case 'NotFoundError':
                        errorMessage = 'No camera or microphone found on this device.';
                        break;
                    default:
                        errorMessage = `Error: ${err.message}`;
                }
            }
            setError(errorMessage);
            setStream(null);
            streamRef.current = null;
        }
    }, []);

    const startCountdown = useCallback(() => {
        setCountdown(3);
        let count = 3;
        
        countdownRef.current = setInterval(() => {
            count--;
            if (count === 0) {
                clearInterval(countdownRef.current!);
                setCountdown(null);
                startActualRecording();
            } else {
                setCountdown(count);
            }
        }, 1000);
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
        }
    }, [isRecording, stream]);

    const startActualRecording = useCallback(() => {
        // Read from refs to always get the latest virtual-background state,
        // even when called from the stale startCountdown interval closure.
        const currentBg = selectedBgRef.current;
        const currentVbStream = vbOutputStreamRef.current;
        const useVB = currentBg !== 'none' && !!currentVbStream;

        const activeStream = useVB ? currentVbStream : streamRef.current;
        if (!activeStream) return;

        const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
        if (isSafari) {
            setError("Safari does not support in-browser video recording. Please use Chrome or Firefox.");
            return;
        }

        const hasAudio = activeStream.getAudioTracks().length > 0;
        const hasVideo = activeStream.getVideoTracks().length > 0;

        let options: MediaRecorderOptions = {};
        const supportedCodecs = detectCodecSupport();
        
        if (supportedCodecs.length === 0) {
            setError("This browser does not support video recording. Please use a modern browser like Chrome or Firefox.");
            return;
        }

        let selectedCodec: string;
        if (hasAudio && hasVideo) {
            selectedCodec = supportedCodecs.find(codec => 
                codec.includes('opus') || codec.includes('aac')
            ) || supportedCodecs[0];
        } else if (hasVideo && !hasAudio) {
            selectedCodec = supportedCodecs.find(codec => 
                !codec.includes('opus') && !codec.includes('aac')
            ) || supportedCodecs[0];
        } else {
            selectedCodec = supportedCodecs[0];
        }

        if (!selectedCodec) {
            setError("This browser does not support video recording. Please use a modern browser like Chrome or Firefox.");
            return;
        }

        options = { mimeType: selectedCodec };

        try {
            const mediaRecorder = new MediaRecorder(activeStream, options);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];
            setDuration(0);

            mediaRecorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: options.mimeType });
                if (recordedVideo) {
                    URL.revokeObjectURL(recordedVideo);
                }
                const url = URL.createObjectURL(blob);
                setRecordedVideo(url);
                setRecordedBlob(blob);
            };

            mediaRecorder.onerror = (event) => {
                console.error("MediaRecorder error:", event.error);
                setError(`Recording error: ${event.error.name} - ${event.error.message}`);
            };

            mediaRecorder.start(100);
            setIsRecording(true);
        } catch (err) {
            console.error("Failed to start MediaRecorder:", err);
            let errorMessage = "Recording could not start.";
            if (err instanceof Error) {
                if (err.message.includes("codec")) {
                    errorMessage = `Codec not supported: ${err.message}. Please try a different browser.`;
                } else {
                    errorMessage = `Recording error: ${err.message}`;
                }
            }
            setError(errorMessage);
        }
    }, [recordedVideo]);

    const resetRecording = useCallback(() => {
        if (recordedVideo) {
            URL.revokeObjectURL(recordedVideo);
        }
        setRecordedVideo(null);
        setRecordedBlob(null);
        setDuration(0);
        startCapture();
    }, [recordedVideo, startCapture]);

    const confirmRecording = useCallback(() => {
        if (recordedBlob) {
            const file = new File([recordedBlob], `video-${Date.now()}.webm`, {
                type: 'video/webm',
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

    useEffect(() => {
        startCapture();
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            if (recordedVideo) {
                URL.revokeObjectURL(recordedVideo);
            }
            if (countdownRef.current) {
                clearInterval(countdownRef.current);
            }
        };
    }, []);

    return (
        <div className="w-full max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-6">
                {/* Video Preview Area */}
                <div className="relative bg-black rounded-xl overflow-hidden mb-6" style={{ aspectRatio: '16/9' }}>
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                            <div className="text-center">
                                <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-3" />
                                <p className="text-white">Initializing camera...</p>
                            </div>
                        </div>
                    )}

                    {error && !stream && !recordedVideo ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                            <div className="text-center p-6">
                                <Camera className="w-16 h-16 text-red-400 mx-auto mb-4" />
                                <p className="text-red-400 font-semibold mb-4">{error}</p>
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={startCapture}
                                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-semibold"
                                >
                                    Try Again
                                </motion.button>
                            </div>
                        </div>
                    ) : recordedVideo ? (
                        <video
                            key={recordedVideo}
                            src={recordedVideo}
                            controls
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <>
                            {/* Canvas for virtual background composited preview */}
                            <canvas
                                ref={vbCanvasRef}
                                className={`absolute inset-0 w-full h-full object-cover ${hasVirtualBg ? 'block' : 'hidden'}`}
                                style={{ zIndex: 1 }}
                            />
                            {/* Raw video when no virtual background */}
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                                className={`absolute inset-0 w-full h-full object-cover ${hasVirtualBg ? 'hidden' : 'block'}`}
                                style={{ transform: 'scaleX(-1)', zIndex: 1 }}
                            />

                            {/* VB model loading overlay */}
                            {hasVirtualBg && isVBModelLoading && (
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center" style={{ zIndex: 2 }}>
                                    <div className="text-center">
                                        <Loader2 className="w-10 h-10 text-white animate-spin mx-auto mb-2" />
                                        <p className="text-white text-sm">Loading background model...</p>
                                    </div>
                                </div>
                            )}
                            
                            {/* Recording Indicator */}
                            {isRecording && (
                                <div className="absolute top-4 left-4 right-4 flex items-center justify-between" style={{ zIndex: 3 }}>
                                    <div className="flex items-center gap-2 bg-red-500 text-white px-3 py-2 rounded-lg">
                                        <motion.div
                                            className="w-3 h-3 bg-white rounded-full"
                                            animate={{ opacity: [1, 0, 1] }}
                                            transition={{ duration: 1, repeat: Infinity }}
                                        />
                                        <span className="font-semibold">REC</span>
                                        <span className="font-mono">{formatTime(duration)}</span>
                                        <span className="text-white/70 font-mono">/ {formatTime(maxDuration)}</span>
                                    </div>
                                    {maxDuration - duration <= 60 && (
                                        <div className="bg-yellow-500 text-white px-3 py-2 rounded-lg text-sm font-semibold">
                                            {formatTime(maxDuration - duration)} left
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Countdown Display */}
                            <AnimatePresence>
                                {countdown !== null && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: [1, 1.2, 1] }}
                                        exit={{ scale: 0 }}
                                        className="absolute inset-0 flex items-center justify-center bg-black/50"
                                        style={{ zIndex: 3 }}
                                    >
                                        <div className="text-white text-8xl font-bold">
                                            {countdown}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Frame Overlay */}
                            <div className="absolute inset-4 border-2 border-white/20 rounded-lg pointer-events-none" style={{ zIndex: 2 }} />
                        </>
                    )}
                </div>

                {/* Recording Info */}
                {(isRecording || recordedVideo) && (
                    <div className="bg-white rounded-xl p-4 mb-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-gray-500">Duration</p>
                                <p className="text-2xl font-bold text-gray-800">
                                    {formatTime(duration)}
                                    <span className="text-base font-normal text-gray-400"> / {formatTime(maxDuration)}</span>
                                </p>
                            </div>
                            {recordedVideo && (
                                <div className="text-right">
                                    <p className="text-sm text-gray-500">Status</p>
                                    <p className="text-lg font-semibold text-green-600">
                                        {duration >= maxDuration ? 'Max duration reached' : 'Recording Complete'}
                                    </p>
                                </div>
                            )}
                        </div>
                        {isRecording && (
                            <div className="mt-3">
                                <div className="w-full bg-gray-200 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full transition-all duration-1000 ${
                                            duration / maxDuration > 0.9 ? 'bg-red-500' : duration / maxDuration > 0.75 ? 'bg-yellow-500' : 'bg-green-500'
                                        }`}
                                        style={{ width: `${Math.min((duration / maxDuration) * 100, 100)}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Virtual Background Selector */}
                {stream && !recordedVideo && (
                    <div className="mb-6">
                        <button
                            onClick={() => setShowBgSelector(!showBgSelector)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                                showBgSelector
                                    ? 'bg-indigo-50 border-2 border-indigo-300 text-indigo-700'
                                    : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-indigo-300'
                            }`}
                        >
                            <div className="flex items-center gap-2">
                                <ImageIcon className="w-4 h-4" />
                                <span>Virtual Background</span>
                                {hasVirtualBg && (
                                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-semibold">
                                        {VIRTUAL_BACKGROUNDS.find(bg => bg.path === selectedBackground)?.name || 'Active'}
                                    </span>
                                )}
                            </div>
                            <motion.span
                                animate={{ rotate: showBgSelector ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                                className="text-gray-400"
                            >
                                ▼
                            </motion.span>
                        </button>

                        <AnimatePresence>
                            {showBgSelector && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden"
                                >
                                    <div className="bg-white rounded-xl border border-gray-200 p-4 mt-2">
                                        {vbError && (
                                            <p className="text-amber-600 text-xs mb-3 bg-amber-50 p-2 rounded-lg">
                                                {vbError}
                                            </p>
                                        )}
                                        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2">
                                            {VIRTUAL_BACKGROUNDS.map((bg) => (
                                                <button
                                                    key={bg.path}
                                                    onClick={() => setSelectedBackground(bg.path)}
                                                    disabled={isRecording}
                                                    className={`relative rounded-xl overflow-hidden border-2 transition-all duration-200 group ${
                                                        selectedBackground === bg.path
                                                            ? 'border-indigo-500 ring-2 ring-indigo-300 scale-105 shadow-lg'
                                                            : 'border-gray-200 hover:border-indigo-300 hover:shadow-md'
                                                    } ${isRecording ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                >
                                                    {bg.path === 'none' ? (
                                                        <div className="aspect-video bg-gray-200 flex items-center justify-center">
                                                            <X className="w-4 h-4 text-gray-400" />
                                                        </div>
                                                    ) : bg.path === '__blur__' ? (
                                                        <div className="aspect-video bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
                                                            <Eye className="w-4 h-4 text-white" />
                                                        </div>
                                                    ) : (
                                                        <img
                                                            src={bg.preview}
                                                            alt={bg.name}
                                                            className="w-full aspect-video object-cover group-hover:scale-110 transition-transform duration-300"
                                                        />
                                                    )}
                                                    {selectedBackground === bg.path && (
                                                        <div className="absolute inset-0 bg-indigo-500/20 flex items-center justify-center">
                                                            <Check className="w-4 h-4 text-white drop-shadow-lg" />
                                                        </div>
                                                    )}
                                                    <p className="text-[10px] text-center text-gray-600 py-0.5 truncate px-1">{bg.name}</p>
                                                </button>
                                            ))}
                                        </div>
                                        {isRecording && (
                                            <p className="text-xs text-gray-400 mt-2 text-center">
                                                Background cannot be changed while recording
                                            </p>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* Control Buttons */}
                <div className="flex flex-wrap gap-3 justify-center">
                    {!stream && !recordedVideo && !error && !isLoading && (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={startCapture}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                        >
                            <Camera className="w-5 h-5" />
                            Enable Camera
                        </motion.button>
                    )}

                    {stream && !isRecording && !recordedVideo && !isLoading && (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={startCountdown}
                            disabled={countdown !== null || (hasVirtualBg && isVBModelLoading)}
                            className={`px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-3 ${
                                (hasVirtualBg && isVBModelLoading) ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
                            {hasVirtualBg && isVBModelLoading ? (
                                <>
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    Loading Background...
                                </>
                            ) : (
                                <>
                                    <Video className="w-6 h-6" />
                                    Start Recording
                                </>
                            )}
                        </motion.button>
                    )}

                    {isRecording && (
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={stopRecording}
                            className="px-8 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-3"
                        >
                            <Square className="w-6 h-6" />
                            Stop Recording
                        </motion.button>
                    )}

                    {recordedVideo && (
                        <>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={resetRecording}
                                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                            >
                                <RotateCcw className="w-5 h-5" />
                                Retake Video
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={confirmRecording}
                                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                            >
                                <Check className="w-5 h-5" />
                                Use This Video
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
                <div className="mt-6 bg-white/50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 text-center">
                        {isLoading ? "Preparing camera..." :
                         countdown !== null ? "Get ready! Recording will start soon..." :
                         isRecording ? "Recording in progress. Click stop when you're finished." :
                         recordedVideo ? "Review your video and click 'Use This Video' to save it." :
                         stream ? `Position yourself in the frame and click 'Start Recording' when ready. Max ${Math.floor(maxDuration / 60)} min.` :
                         "Click 'Enable Camera' to begin. Make sure your camera and microphone are enabled."}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default VideoCaptureEnhanced;