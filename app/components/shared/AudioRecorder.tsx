import React, { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, Download } from 'lucide-react';
import Button from '../ui/Button';

const AudioCapture = ({ setOpenCaptureType, setCapturedFile }: CaptureMediaTypes) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedAudio, setRecordedAudio] = useState<string | null>(null);
    const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);
    const chunksRef = useRef<Blob[]>([]);

    console.log(stream,isPlaying);

    const startRecording = useCallback(async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            setStream(mediaStream);
            const mediaRecorder = new MediaRecorder(mediaStream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(blob);
                setRecordedAudio(url);
                setRecordedBlob(blob); // Store the blob persistently

                // Stop the stream
                mediaStream.getTracks().forEach(track => track.stop());
                setStream(null);
            };

            mediaRecorder.start();
            setIsRecording(true);

        } catch (error) {
            console.error('Error accessing microphone:', error);

        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    }, [isRecording]);

    // const playAudio = useCallback(() => {
    //     if (audioRef.current && recordedAudio) {
    //         if (isPlaying) {
    //             audioRef.current.pause();
    //             setIsPlaying(false);
    //         } else {
    //             audioRef.current.play();
    //             setIsPlaying(true);
    //         }
    //     }
    // }, [isPlaying, recordedAudio]);

    const downloadAudio = useCallback(() => {
        if (recordedAudio) {
            const a = document.createElement('a');
            a.href = recordedAudio;
            a.download = `recorded-audio-${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();
            // Safe removal - check if element is still a child before removing
            if (document.body.contains(a)) {
                document.body.removeChild(a);
            }


        }
    }, [recordedAudio]);

    const newRecording = useCallback(() => {
        setRecordedAudio(null);
        setRecordedBlob(null);
        setIsPlaying(false);
    }, []);

    return ( 
        <div className="space-y-6">
            <div className=" bg-gray-100 border-white/20  rounded-2xl">
                <div className="p-6">
                    <div className="flex flex-col items-center justify-center w-full h-[280px] md:h-[300px] space-y-6">
                        <div className={`md:w-32 md:h-32 w-[80px] h-[80px] rounded-full flex items-center justify-center transition-all duration-300 ${isRecording
                            ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50'
                            : 'bg-gray-600'
                            }`}>
                            {isRecording ? (
                                <MicOff size={48} className="text-white" />
                            ) : (
                                <Mic size={48} className="text-white" />
                            )}
                        </div>

                        <div className="text-center">
                            <h3 className="text-black text-xl font-semibold mb-2">
                                {isRecording ? 'Recording...' : 'Ready to Record'}
                            </h3>
                            <p className="text-gray-700">
                                {isRecording
                                    ? 'Click stop when you\'re finished recording'
                                    : 'Click the microphone to start recording audio'
                                }
                            </p>
                        </div>

                        <div className="flex gap-4">
                            {!isRecording && !recordedAudio && (
                                <Button
                                    onClick={startRecording}
                                    className="bg-red-600 hover:bg-red-700 text-white"
                                    icon={<Mic className="mr-2" size={20} />}
                                >

                                    Start Recording
                                </Button>
                            )}

                            {isRecording && (
                                <Button
                                    onClick={stopRecording}
                                    className="bg-gray-600 hover:bg-gray-700 text-white"
                                    icon={<MicOff className="mr-2" size={20} />}
                                >

                                    Stop Recording
                                </Button>
                            )}




                            {recordedAudio && (
                                <Button
                                    onClick={newRecording}
                                    className="bg-blue-600 hover:bg-blue-700 flex text-white"
                                    icon={<Mic className="mr-2" size={20} />}
                                >

                                    New Recording
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
 
            {recordedAudio && (
                <div className="bg-green-900/20 border-green-500/30 rounded-2xl">
                    <div className="p-6">
                        <h3 className="text-white text-lg font-semibold mb-4">Recorded Audio</h3>

                        <div className="bg-black/30 rounded-lg p-4 mb-4">
                            <audio
                                ref={audioRef}
                                src={recordedAudio}
                                onEnded={() => setIsPlaying(false)}
                                className="w-full"
                                controls
                            />
                        </div>

                        <div className="flex flex-wrap gap-4">

                          
                            <Button
                                // icon={<Check className="mr-2" size={20} />}
                                onClick={() => {
                                    if (recordedBlob) {
                                        const file = new File([recordedBlob], `recorded-audio-${Date.now()}.webm`, {
                                            type: 'audio/webm',
                                        });
                                        setCapturedFile(file);
                                        console.log('Captured file set:', file);
                                    }
                                    setOpenCaptureType('');
                                }}
                                className="bg-green-600 hover:bg-green-700 flex-1 text-white"
                            >
                                🚀 Done
                            </Button>
                            <Button
                                onClick={downloadAudio}
                                className="bg-green-600 min-w-fit hover:bg-green-700 text-white flex-1"
                                icon={<Download className="mr-1" size={20} />}
                            >
                                Download Audio
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AudioCapture;