import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, Check, Download } from 'lucide-react';
import Button from '../ui/Button';
import LazyImg from '@/app/components/shared/LazyImg';

const ImageCapture = ({ setOpenCaptureType, setCapturedFile }: CaptureMediaTypes) => {
    const webcamRef = useRef(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);

    const captureImage = useCallback(() => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            setCapturedImage(imageSrc);

            // Convert to file
            fetch(imageSrc)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], `captured_${Date.now()}.png`, { type: 'image/png' });
                    setCapturedFile(file);
                    console.log('Captured file:', file);
                });
        }
    }, [setCapturedFile]);

    const retakeImage = useCallback(() => {
        setCapturedImage(null);
    }, []);

    const downloadImage = useCallback(() => {
        if (capturedImage) {
            const a = document.createElement('a');
            a.href = capturedImage;
            a.download = `captured-image-${Date.now()}.png`;
            a.click();
        }
    }, [capturedImage]);

    return (
        <div className="">
            <div className="bg-gray-100 border-white/20 rounded-2xl">
                <div className="p-4 flex flex-col justify-center">
                    <div className="aspect-video md:h-[calc(100vh-300px)] h-[280px] bg-black rounded-lg overflow-hidden mb-4 relative">
                        {!capturedImage ? (
                            <Webcam
                                ref={webcamRef}
                                screenshotFormat="image/png"
                                videoConstraints={{
                                    facingMode: 'environment',
                                    width: { ideal: 1280 },
                                    height: { ideal: 720 }
                                }}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <LazyImg src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
                        )}
                    </div>

                    <div className="flex gap-4 justify-center">
                        {!capturedImage && (
                            <Button
                                onClick={captureImage}
                                className="bg-green-600 hover:bg-green-700 text-white"
                                icon={<Camera className="mr-2" size={20} />}
                            >
                                Capture Image
                            </Button>
                        )}
                        {capturedImage && (
                            <>
                                <Button
                                    onClick={retakeImage}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                    icon={<Camera className="mr-2" size={20} />}
                                >
                                    Retake
                                </Button>
                                <Button
                                    onClick={() => setOpenCaptureType('')}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    icon={<Check className="mr-2" size={20} />}
                                >
                                    🚀 Done
                                </Button>
                                <Button
                                    onClick={downloadImage}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    icon={<Download className="mr-2" size={20} />}
                                >
                                    Download
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageCapture;
