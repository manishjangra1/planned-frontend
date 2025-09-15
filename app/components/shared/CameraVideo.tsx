import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Play, Square, Download, Video, Check } from 'lucide-react';
import Button from '../ui/Button';


const VideoCapture = ({ setOpenCaptureType, setCapturedFile }: CaptureMediaTypes) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedVideo, setRecordedVideo] = useState<string | null>(null);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null); // Store Blob for setCapturedFile
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    const startCapture = useCallback(async () => {
        try {
            setError(null);

            // Cleanup any existing stream
            if (videoRef.current?.srcObject) {
                (videoRef.current.srcObject as MediaStream)
                    .getTracks()
                    .forEach(track => track.stop());
                videoRef.current.srcObject = null;
            }

            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });

            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                await new Promise(resolve => {
                    videoRef.current!.onloadedmetadata = resolve;
                });
                await videoRef.current.play().catch(err =>
                    console.error('Video play error:', {
                        error: err,
                        srcObject: videoRef.current?.srcObject,
                        readyState: videoRef.current?.readyState,
                    })
                );
            }
        } catch (err) {
            let errorMessage = 'Failed to access camera or microphone.';
            if (err instanceof Error) {
                console.error('Capture error:', err.name, err.message);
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
        }
    }, []);


    const startRecording = useCallback(() => {
        if (!stream) return;

        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                chunksRef.current.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            if (recordedVideo) {
                URL.revokeObjectURL(recordedVideo); // revoke old URL if exists
            }
            const url = URL.createObjectURL(blob);
            setRecordedVideo(url);
            setRecordedBlob(blob);
        };

        mediaRecorder.start();
        setIsRecording(true);

    }, [stream]);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            // Stop the stream
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
                setStream(null);
            }
        }
    }, [isRecording, stream]);

    const downloadVideo = useCallback(() => {
        if (recordedVideo) {
            const a = document.createElement('a');
            a.href = recordedVideo;
            a.download = `recorded-video-${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();
            // Safe removal - check if element is still a child before removing
            if (document.body.contains(a)) {
                document.body.removeChild(a);
            }
        }
    }, [recordedVideo]);

    useEffect(() => {
        startCapture();
        return () => {
            // Cleanup on unmount
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            if (recordedVideo) {
                URL.revokeObjectURL(recordedVideo);
            }
        };
    }, [startCapture]);

    return (
        <div className="space-y-6">
            <div className="bg-gray-100 border-white/20  rounded-2xl">
                <div className="p-6">
                    <div className="aspect-video w-full h-[280px] md:h-[calc(100vh-300px)] bg-black rounded-lg overflow-hidden mb-4">
                        {error && !stream && !recordedVideo ? (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <div className="text-center">
                                    <Video size={48} className="mx-auto mb-2" />
                                    <p className="text-red-500">{error}</p>
                                    <Button
                                        onClick={startCapture}
                                        className="mt-2 bg-blue-600 hover:bg-blue-700 text-white"
                                        icon={<Video size={20} />}
                                    >
                                        Try Again
                                    </Button>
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
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                playsInline
                                className="w-full h-full object-cover"
                            />
                        )}
                    </div>

                    <div className="flex gap-4 justify-center">
                        {!stream && !recordedVideo && !error && (
                            <Button
                                onClick={startCapture}
                                className="bg-blue-600 flex hover:bg-blue-700 text-white"
                                icon={<Video className="mr-2" size={20} />}
                            >
                                Enable Camera
                            </Button>
                        )}
                        {stream && !isRecording && (
                            <Button
                                onClick={startRecording}
                                className="bg-red-600 hover:bg-red-700 text-white"
                                icon={<Play className="mr-2" size={20} />}
                            >
                                Start Recording
                            </Button>
                        )}
                        {isRecording && (
                            <Button
                                onClick={stopRecording}
                                className="bg-gray-600 hover:bg-gray-700 text-white"
                                icon={<Square className="mr-2" size={20} />}
                            >
                                Stop Recording
                            </Button>
                        )}
                        {recordedVideo && (
                            <>
                                <Button
                                    onClick={() => {
                                        setRecordedVideo(null);
                                        setRecordedBlob(null);
                                        startCapture();
                                    }}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                    icon={<Video className="mr-2" size={20} />}
                                >
                                    Retake
                                </Button>
                                <Button
                                    onClick={() => {
                                        if (recordedBlob) {
                                            const file = new File([recordedBlob], `recorded-video-${Date.now()}.webm`, {
                                                type: 'video/webm',
                                            });
                                            setCapturedFile(file);
                                            console.log('Captured file set:', file);
                                        }
                                        setOpenCaptureType('');
                                    }}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    icon={<Check className="mr-2" size={20} />}
                                >
                                    🚀 Done
                                </Button>
                                <Button
                                    onClick={downloadVideo}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    icon={<Download className="mr-2" size={20} />}
                                >
                                    Download Video
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VideoCapture;