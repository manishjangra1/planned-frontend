'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

// ─── Background images (same as VideoTimelineEditor / VideoEditorInterface) ─────
export const VIRTUAL_BACKGROUNDS = [
    { name: 'None', path: 'none', preview: '' },
    { name: 'Library', path: '/backgroundImages/Library.jpg', preview: '/backgroundImages/Library.jpg' },
    { name: 'Church', path: '/backgroundImages/Church.jpg', preview: '/backgroundImages/Church.jpg' },
    { name: 'Paradise', path: '/backgroundImages/Praradise.png', preview: '/backgroundImages/Praradise.png' },
    { name: 'Cross', path: '/backgroundImages/Cross.jpg', preview: '/backgroundImages/Cross.jpg' },
    { name: 'Cross & Sky', path: '/backgroundImages/Cross 2.png', preview: '/backgroundImages/Cross 2.png' },
    { name: 'Angels', path: '/backgroundImages/cute-angels.jpg', preview: '/backgroundImages/cute-angels.jpg' },
    { name: 'Office', path: '/backgroundImages/Office 1.jpg', preview: '/backgroundImages/Office 1.jpg' },
    { name: 'Classic Library', path: '/backgroundImages/Lib 2.jpg', preview: '/backgroundImages/Lib 2.jpg' },
    { name: 'Modern Office', path: '/backgroundImages/Office 2.jpg', preview: '/backgroundImages/Office 2.jpg' },
    { name: 'Paradise 2', path: '/backgroundImages/Paradise 2.png', preview: '/backgroundImages/Paradise 2.png' },
    { name: 'Church Interior', path: '/backgroundImages/Church 2.jpg', preview: '/backgroundImages/Church 2.jpg' },
    { name: 'Blur', path: '__blur__', preview: '' },
];

interface UseVirtualBackgroundOptions {
    /** The raw camera MediaStream from getUserMedia */
    stream: MediaStream | null;
    /** Currently selected background path ('none', '__blur__', or an image path) */
    backgroundPath: string;
    /** Target width for the canvas output (defaults to 640) */
    width?: number;
    /** Target height for the canvas output (defaults to 480) */
    height?: number;
}

interface UseVirtualBackgroundReturn {
    /** Ref to attach to a <canvas> element for displaying the composited output */
    canvasRef: React.RefObject<HTMLCanvasElement>;
    /** The composited MediaStream (from canvas.captureStream) to use for recording */
    outputStream: MediaStream | null;
    /** Ref mirroring outputStream so callers can read it after awaiting waitUntilReady */
    outputStreamRef: React.MutableRefObject<MediaStream | null>;
    /** Whether the segmentation model is still loading */
    isModelLoading: boolean;
    /** True when output stream is available and any background image is loaded */
    isGraphicsReady: boolean;
    /** Any error from model initialization */
    error: string | null;
    /** Resolves when graphics are ready, or after timeoutMs. Use before starting recording. */
    waitUntilReady: (timeoutMs?: number) => Promise<void>;
}

/**
 * Real-time virtual background replacement hook.
 *
 * Uses MediaPipe SelfieSegmentation to separate the person from the background,
 * then composites the camera feed onto a selected background image via a <canvas>.
 *
 * Returns:
 * - `canvasRef` – attach to a <canvas> element that shows the live preview
 * - `outputStream` – the MediaStream from that canvas (for recording)
 * - `isModelLoading` – true while the ML model is loading
 */
export function useVirtualBackground({
    stream,
    backgroundPath,
    width = 640,
    height = 480,
}: UseVirtualBackgroundOptions): UseVirtualBackgroundReturn {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const hiddenVideoRef = useRef<HTMLVideoElement | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const segmentationRef = useRef<any>(null);
    const animFrameRef = useRef<number | null>(null);
    const bgImageRef = useRef<HTMLImageElement | null>(null);
    const bgPathRef = useRef<string>(backgroundPath);
    const activeRef = useRef<boolean>(true);

    const [outputStream, setOutputStream] = useState<MediaStream | null>(null);
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [bgImageLoaded, setBgImageLoaded] = useState(false);

    const outputStreamRef = useRef<MediaStream | null>(null);
    const pendingReadyResolveRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        outputStreamRef.current = outputStream;
    }, [outputStream]);

    // Keep bgPathRef in sync
    useEffect(() => {
        bgPathRef.current = backgroundPath;
    }, [backgroundPath]);

    // Preload background image whenever backgroundPath changes
    useEffect(() => {
        if (!backgroundPath || backgroundPath === 'none' || backgroundPath === '__blur__') {
            bgImageRef.current = null;
            setBgImageLoaded(true);
            return;
        }
        setBgImageLoaded(false);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            bgImageRef.current = img;
            setBgImageLoaded(true);
        };
        img.onerror = () => {
            console.warn('Failed to load background image:', backgroundPath);
            bgImageRef.current = null;
            setBgImageLoaded(true);
        };
        img.src = backgroundPath;
    }, [backgroundPath]);

    // Draw raw camera feed (no segmentation needed)
    const drawRawFrame = useCallback(() => {
        const canvas = canvasRef.current;
        const video = hiddenVideoRef.current;
        if (!canvas || !video || video.readyState < 2) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.save();
        // Mirror the raw frame drawing
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
    }, []);

    // Handle segmentation results
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onResults = useCallback((results: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const currentBg = bgPathRef.current;

        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw the segmentation mask
        ctx.drawImage(results.segmentationMask, 0, 0, canvas.width, canvas.height);

        // Only draw the person (foreground)
        ctx.globalCompositeOperation = 'source-in';
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);

        // Draw the background behind the person
        ctx.globalCompositeOperation = 'destination-over';

        if (currentBg === '__blur__') {
            // Blur effect: draw the camera feed with CSS blur
            ctx.filter = 'blur(12px)';
            ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
            ctx.filter = 'none';
        } else if (bgImageRef.current) {
            // Custom background image
            const img = bgImageRef.current;
            // Cover-fit the background image
            const imgRatio = img.width / img.height;
            const canvasRatio = canvas.width / canvas.height;
            let sx = 0, sy = 0, sw = img.width, sh = img.height;
            if (imgRatio > canvasRatio) {
                sw = img.height * canvasRatio;
                sx = (img.width - sw) / 2;
            } else {
                sh = img.width / canvasRatio;
                sy = (img.height - sh) / 2;
            }
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        }

        ctx.restore();
    }, []);

    const isNoneBg = backgroundPath === 'none';

    // Initialize segmentation model and start processing loop
    useEffect(() => {
        if (!stream) {
            // No stream – clean up
            if (animFrameRef.current) {
                cancelAnimationFrame(animFrameRef.current);
                animFrameRef.current = null;
            }
            setOutputStream(null);
            return;
        }

        activeRef.current = true;

        // Create hidden video element to feed frames into the model
        const video = document.createElement('video');
        video.srcObject = stream;
        video.muted = true;
        video.playsInline = true;
        video.autoplay = true;
        video.width = width;
        video.height = height;
        hiddenVideoRef.current = video;

        video.play().catch(() => { /* autoplay might fail silently */ });

        const canvas = canvasRef.current;
        if (canvas) {
            canvas.width = width;
            canvas.height = height;
        }

        // If background is 'none', just pass through the raw stream
        const startRawDrawLoop = () => {
            const drawLoop = () => {
                if (!activeRef.current) return;
                drawRawFrame();
                animFrameRef.current = requestAnimationFrame(drawLoop);
            };
            drawLoop();
            // Capture canvas output as a MediaStream
            if (canvas) {
                const audioTracks = stream.getAudioTracks();
                const canvasStream = canvas.captureStream(30);
                // Add the audio tracks from the original stream
                audioTracks.forEach(track => canvasStream.addTrack(track));
                setOutputStream(canvasStream);
            }
        };

        if (isNoneBg) {
            if (video.readyState >= 2) {
                startRawDrawLoop();
            } else {
                video.onloadeddata = () => {
                    startRawDrawLoop();
                };
            }

            return () => {
                activeRef.current = false;
                if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
                video.srcObject = null;
                hiddenVideoRef.current = null;
            };
        }

        // Initialize MediaPipe SelfieSegmentation by loading the CDN script.
        // The npm package uses `(function(){...}).call(this)` with `var ya = this || self`,
        // which breaks in Webpack's ES module scope where `this` is undefined.
        // Loading via <script> tag ensures it sets window.SelfieSegmentation correctly.
        setIsModelLoading(true);
        setError(null);

        let selfieSegmentation: any = null;

        // Pin version for SRI; must match package.json @mediapipe/selfie_segmentation
        const MP_VERSION = '0.1.1675465747';
        const MP_CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@${MP_VERSION}`;
        // SRI (Subresource Integrity) SHA-384 for selfie_segmentation.js. To regenerate after upgrading the package:
        // curl -sL "https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@<VERSION>/selfie_segmentation.js" | openssl dgst -sha384 -binary | openssl base64 -A
        const MP_SCRIPT_SRI = 'sha384-J/3LshwuX+2viPOY3En4QiZvdvlffDhZYH5MsMuLGdwcoGcYSA7EV1jXFsys0gIb';

        const loadScript = (src: string, integrity?: string): Promise<void> => {
            return new Promise((resolve, reject) => {
                if (document.querySelector(`script[src="${src}"]`)) {
                    resolve();
                    return;
                }
                const script = document.createElement('script');
                script.src = src;
                script.crossOrigin = 'anonymous';
                if (integrity) script.integrity = integrity;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
                document.head.appendChild(script);
            });
        };

        const startSegmentationLoop = async () => {
            try {
                // Warm up the model
                if (video.readyState >= 2 && selfieSegmentation) {
                    await selfieSegmentation.send({ image: video });
                }
                setIsModelLoading(false);

                // Start the processing loop
                processFrame(0);

                // Capture canvas output as a MediaStream
                if (canvas) {
                    const audioTracks = stream.getAudioTracks();
                    const canvasStream = canvas.captureStream(30);
                    audioTracks.forEach(track => canvasStream.addTrack(track));
                    setOutputStream(canvasStream);
                }
            } catch (err: any) {
                console.error('Error initializing segmentation model:', err);
                setError('Failed to load background model. Recording without virtual background.');
                setIsModelLoading(false);

                // Fallback to raw frame drawing
                const fallbackLoop = () => {
                    if (!activeRef.current) return;
                    drawRawFrame();
                    animFrameRef.current = requestAnimationFrame(fallbackLoop);
                };
                fallbackLoop();

                if (canvas) {
                    const audioTracks = stream.getAudioTracks();
                    const canvasStream = canvas.captureStream(30);
                    audioTracks.forEach(track => canvasStream.addTrack(track));
                    setOutputStream(canvasStream);
                }
            }
        };

        let lastFrameTime = 0;
        const targetFPS = 24; // Process at ~24fps to balance quality and performance
        const frameInterval = 1000 / targetFPS;

        const processFrame = async (timestamp: number) => {
            if (!activeRef.current) return;

            if (timestamp - lastFrameTime >= frameInterval) {
                lastFrameTime = timestamp;

                if (video.readyState >= 2 && segmentationRef.current) {
                    try {
                        // If user switched to 'none' mid-loop, just draw raw frame
                        if (bgPathRef.current === 'none') {
                            drawRawFrame();
                        } else {
                            await segmentationRef.current.send({ image: video });
                        }
                    } catch (err) {
                        // Segmentation may fail intermittently – skip frame
                        console.warn('Segmentation frame error:', err);
                    }
                }
            }

            animFrameRef.current = requestAnimationFrame(processFrame);
        };

        const initSegmentation = async () => {
            try {
                // Load script with a 6-second timeout
                const loadPromise = loadScript(`${MP_CDN}/selfie_segmentation.js`, MP_SCRIPT_SRI);
                const timeoutPromise = new Promise<never>((_, reject) => 
                    setTimeout(() => reject(new Error('CDN Script load timeout')), 6000)
                );
                
                await Promise.race([loadPromise, timeoutPromise]);

                // After script loads, SelfieSegmentation is on window
                const SelfieSegmentation = (window as any).SelfieSegmentation;
                if (!SelfieSegmentation) {
                    throw new Error('SelfieSegmentation class not found on window after script load');
                }

                selfieSegmentation = new SelfieSegmentation({
                    locateFile: (file: string) => `${MP_CDN}/${file}`,
                });
                selfieSegmentation.setOptions({
                    modelSelection: 1, // 1 = landscape (general), 0 = short-range
                    selfieMode: true,
                });
                selfieSegmentation.onResults(onResults);
                segmentationRef.current = selfieSegmentation;

                if (video.readyState >= 2) {
                    await startSegmentationLoop();
                } else {
                    video.onloadeddata = async () => {
                        await startSegmentationLoop();
                    };
                }
            } catch (importErr: any) {
                console.error('Failed to import @mediapipe/selfie_segmentation:', importErr);
                setError('Failed to load background AI. Recording without virtual background.');
                setIsModelLoading(false);

                // Fallback to raw frame drawing
                const fallbackLoop = () => {
                    if (!activeRef.current) return;
                    drawRawFrame();
                    animFrameRef.current = requestAnimationFrame(fallbackLoop);
                };
                
                if (video.readyState >= 2) {
                    fallbackLoop();
                    if (canvas) {
                        const audioTracks = stream.getAudioTracks();
                        const canvasStream = canvas.captureStream(30);
                        audioTracks.forEach(track => canvasStream.addTrack(track));
                        setOutputStream(canvasStream);
                    }
                } else {
                    video.onloadeddata = () => {
                        fallbackLoop();
                        if (canvas) {
                            const audioTracks = stream.getAudioTracks();
                            const canvasStream = canvas.captureStream(30);
                            audioTracks.forEach(track => canvasStream.addTrack(track));
                            setOutputStream(canvasStream);
                        }
                    };
                }
            }
        };

        initSegmentation();

        return () => {
            activeRef.current = false;
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
            if (selfieSegmentation) {
                try { selfieSegmentation.close(); } catch { /* noop */ }
            }
            segmentationRef.current = null;
            video.srcObject = null;
            hiddenVideoRef.current = null;
        };
    }, [stream, width, height, drawRawFrame, onResults, isNoneBg]);

    // When background changes from/to 'none', we need to restart the processing
    // The stream dependency above handles full restarts. For switching backgrounds
    // mid-recording, the bgPathRef is already checked in the processing loop.

    const isGraphicsReady =
        !!outputStream &&
        !isModelLoading &&
        (backgroundPath === 'none' || backgroundPath === '__blur__' || bgImageLoaded);

    useEffect(() => {
        if (isGraphicsReady && pendingReadyResolveRef.current) {
            pendingReadyResolveRef.current();
            pendingReadyResolveRef.current = null;
        }
    }, [isGraphicsReady]);

    /** Resolves when the composited stream and any background image are ready, or after timeoutMs. Use before starting recording so graphics are in the first frame. */
    const waitUntilReady = useCallback((timeoutMs = 15000): Promise<void> => {
        if (isGraphicsReady) return Promise.resolve();
        return new Promise((resolve) => {
            const timeoutId = setTimeout(() => {
                if (pendingReadyResolveRef.current === resolve) {
                    pendingReadyResolveRef.current = null;
                }
                resolve();
            }, timeoutMs);
            pendingReadyResolveRef.current = () => {
                clearTimeout(timeoutId);
                resolve();
            };
        });
    }, [isGraphicsReady]);

    return {
        canvasRef: canvasRef as React.RefObject<HTMLCanvasElement>,
        outputStream,
        outputStreamRef,
        isModelLoading,
        isGraphicsReady,
        error,
        waitUntilReady,
    };
}

export default useVirtualBackground;
