"use client"

import type React from "react"
import { useEffect, useState, useRef, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react"
import AudioPlayer from "./AudioPlayer"
import { PanInfo } from "framer-motion";

interface MediaItem {
    _id: string
    downloadUrl: string
    title: string
    textContent?: string
    slideText?: string // Optional text for image slides
    fileType: "image" | "audio" | "video" | "text"
    animation?: "fade" | "slide" | "zoom" | "flip"
    frameShape?: string
    graphics?: any[]
    imageSettings?: {
        zoom: number
        rotation: number
        pan: { x: number; y: number }
    }
}

interface SlideshowMetaData {
    duration: string
    transition: string
    backgroundMusic?: MediaItem[]
    textBackgroundColor?: string
    media?: Array<{
        mediaId: string | { _id: string } | { $oid: string }
        order?: number
        duration?: string
        transition?: string
        text?: string
        frameShape?: string
        graphics?: any[]
        imageSettings?: {
            zoom: number
            rotation: number
            pan: { x: number; y: number }
        }
    }>
}

interface SlideshowData {
    title: string
    description: string
    mediaIds: MediaItem[]
    slideShowMetaData: SlideshowMetaData
}

// Utility function to map media with text from slideshowMetaData.media
const mapMediaWithText = (
    mediaIds: MediaItem[],
    slideshowMetaData?: SlideshowMetaData
): MediaItem[] => {
    if (!slideshowMetaData?.media || !Array.isArray(slideshowMetaData.media)) {
        return mediaIds
    }

    return mediaIds.map((media: MediaItem) => {
        // Find the corresponding media entry in slideshowMetaData.media
        const mediaMeta = slideshowMetaData.media?.find((m: any) => {
            const mediaIdValue = typeof m.mediaId === 'object'
                ? (m.mediaId?._id || m.mediaId?.$oid || m.mediaId)
                : m.mediaId
            const mediaId = typeof mediaIdValue === 'object'
                ? mediaIdValue?.toString()
                : mediaIdValue?.toString()
            const currentMediaId = media._id?.toString()

            return mediaId === currentMediaId
        })

        return {
            ...media,
            slideText: mediaMeta?.text || media.slideText || '',
            frameShape: mediaMeta?.frameShape || media.frameShape,
            graphics: mediaMeta?.graphics || media.graphics,
            imageSettings: mediaMeta?.imageSettings || media.imageSettings,
        }
    })
}

interface PreviewSlideshowModalProps {
    isOpen: boolean
    onClose: () => void
    slideshowData: SlideshowData
    currentSlides: MediaItem[]
    backgroundMusic: MediaItem[]
}

const animationVariants: Record<string, any> = {
    fade: {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.6, ease: "easeInOut" },
    },
    zoom: {
        initial: { scale: 0.7, opacity: 0, filter: "blur(5px)" },
        animate: { scale: 1, opacity: 1, filter: "blur(0px)" },
        exit: { scale: 1.2, opacity: 0, filter: "blur(5px)" },
        transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] },
    },
    rotate: {
        initial: { rotate: -180, scale: 0.4, opacity: 0, filter: "brightness(0.5)" },
        animate: { rotate: 0, scale: 1, opacity: 1, filter: "brightness(1)" },
        exit: { rotate: 180, scale: 0.4, opacity: 0, filter: "brightness(0.5)" },
        transition: { duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] },
    },
    flip: {
        initial: { rotateY: -90, opacity: 0, scale: 0.8 },
        animate: { rotateY: 0, opacity: 1, scale: 1 },
        exit: { rotateY: 90, opacity: 0, scale: 0.8 },
        transition: { duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] },
    },
    slide: {
        initial: { x: "100%", opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: "-100%", opacity: 0 },
        transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
    },
}

// Frame types matching booklet
type ImageFrameType =
    | 'none'
    | 'square'
    | 'rounded'
    | 'oval'
    | 'circle'
    | 'roundedRectangle'
    | 'vignette'
    | 'featheredEdge'
    | 'cathedral'
    | 'cross'
    | 'halo'
    | 'arched';

// Helper to get frame styles
const getFrameStyles = (frameShape?: string): React.CSSProperties => {
    switch (frameShape) {
        case 'square':
            return { borderRadius: '0', clipPath: 'none' };
        case 'rounded':
            return { borderRadius: '12px', clipPath: 'none' };
        case 'oval':
            return { borderRadius: '50%', clipPath: 'none' };
        case 'circle':
            return {
                borderRadius: '50%',
                clipPath: 'circle(50% at 50% 50%)',
                WebkitClipPath: 'circle(50% at 50% 50%)'
            };
        case 'roundedRectangle':
            return { borderRadius: '24px', clipPath: 'none' };
        case 'vignette':
            return {
                borderRadius: '8px',
                maskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
            };
        case 'featheredEdge':
            return {
                borderRadius: '16px',
                maskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
                boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)'
            };
        case 'cathedral':
            return {
                clipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
                WebkitClipPath: 'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
            };
        case 'cross':
            return {
                clipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
                WebkitClipPath: 'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
            };
        case 'halo':
            return {
                borderRadius: '50%',
                boxShadow: '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
                border: '2px solid rgba(255, 255, 255, 0.8)'
            };
        case 'arched':
            return { borderRadius: '50% 50% 8px 8px', clipPath: 'none' };
        case 'none':
        default:
            return { borderRadius: '0', clipPath: 'none' };
    }
};

const ImageWithTextAutoSize: React.FC<{ slide: MediaItem; textBackgroundColor?: string }> = ({ slide, textBackgroundColor = '#0d1324' }) => {
    const textRef = useRef<HTMLParagraphElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Get settings safely
    const frameShape = slide.frameShape || 'none';
    const graphics = slide.graphics || [];
    const savedSettings = slide.imageSettings;
    const settings = {
        zoom: savedSettings?.zoom ?? 1,
        rotation: savedSettings?.rotation ?? 0,
        pan: {
            x: savedSettings?.pan?.x ?? 0,
            y: savedSettings?.pan?.y ?? 0
        }
    };

    useEffect(() => {
        const adjustFontSize = () => {
            if (!textRef.current || !containerRef.current) return;

            const container = containerRef.current;
            const textElement = textRef.current;

            // Reset to base size
            textElement.style.fontSize = '';

            // Get container dimensions
            const containerHeight = container.clientHeight;
            const containerWidth = container.clientWidth;

            // Start with a reasonable font size
            let fontSize = Math.min(containerWidth * 0.1, containerHeight * 0.5);
            textElement.style.fontSize = `${fontSize}px`;

            // Check if text fits, if not, reduce font size
            while (textElement.scrollHeight > containerHeight && fontSize > 14) {
                fontSize -= 1;
                textElement.style.fontSize = `${fontSize}px`;
            }
        };

        adjustFontSize();
        window.addEventListener('resize', adjustFontSize);
        return () => window.removeEventListener('resize', adjustFontSize);
    }, [slide.slideText]);

    return (
        <div className="relative w-full h-full flex min-h-0 rounded-2xl overflow-hidden bg-black">
            {/* Read-Only Graphics Overlay */}
            {graphics?.map((g: any) => (
                <div
                    key={g.id}
                    style={{
                        position: 'absolute',
                        top: `${g.y}%`,
                        left: `${g.x}%`,
                        width: `${g.width}px`,
                        height: `${g.height}px`,
                        transform: `translate(-50%, -50%) rotate(${g.rotation || 0}deg)`,
                        zIndex: 20,
                        pointerEvents: 'none'
                    }}
                >
                    <img
                        src={g.url}
                        alt="Graphic"
                        className="w-full h-full object-contain"
                    />
                </div>
            ))}

            <div className="relative flex-[0_0_70%] h-full flex items-center justify-center p-4 overflow-hidden">
                <div 
                    className="relative w-full h-full transition duration-300 flex items-center justify-center"
                    style={{
                        ...getFrameStyles(frameShape),
                        width: frameShape !== 'none' ? '90%' : '100%',
                        height: frameShape !== 'none' ? '90%' : '100%',
                        aspectRatio: ['circle', 'square', 'halo'].includes(frameShape) ? '1/1' : 'auto',
                    }}
                >
                    <img
                        src={slide.downloadUrl || "/placeholder.svg"}
                        alt={slide.title || "Slide"}
                        className="transition"
                        crossOrigin="anonymous"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            minWidth: '100%',
                            minHeight: '100%',
                            width: 'auto',
                            height: 'auto',
                            maxWidth: 'none',
                            maxHeight: 'none',
                            transform: `translate(calc(-50% + ${settings.pan.x}px), calc(-50% + ${settings.pan.y}px)) scale(${settings.zoom}) rotate(${settings.rotation}deg)`,
                            objectFit: 'contain'
                        }}
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-black/25 pointer-events-none" />
            </div>

            <div
                ref={containerRef}
                className="flex-[0_0_30%] h-full flex items-center justify-center p-4 sm:p-6 md:p-8"
                style={{ backgroundColor: textBackgroundColor }}
            >
                <div className="w-full h-full rounded-2xl p-4 sm:p-6 md:p-8 overflow-hidden">
                    <p
                        ref={textRef}
                        className="text-white font-semibold leading-snug whitespace-pre-wrap break-words text-center tracking-wide drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
                        style={{
                            fontFamily: 'var(--font-custom-playfair), "Playfair Display", "Cormorant Garamond", serif',
                            lineHeight: '1.3',
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word',
                            hyphens: 'auto'
                        }}
                    >
                        {slide.slideText}
                    </p>
                </div>
            </div>
        </div>
    );
};

const ImageOnlySlide: React.FC<{ slide: MediaItem }> = ({ slide }) => {
    // Get settings safely
    const frameShape = slide.frameShape || 'none';
    const graphics = slide.graphics || [];
    const savedSettings = slide.imageSettings;
    const settings = {
        zoom: savedSettings?.zoom ?? 1,
        rotation: savedSettings?.rotation ?? 0,
        pan: {
            x: savedSettings?.pan?.x ?? 0,
            y: savedSettings?.pan?.y ?? 0
        }
    };

    return (
        <div className="relative w-full h-full flex items-center justify-center rounded-2xl overflow-hidden bg-black">
            {/* Read-Only Graphics Overlay */}
            {graphics?.map((g: any) => (
                <div
                    key={g.id}
                    style={{
                        position: 'absolute',
                        top: `${g.y}%`,
                        left: `${g.x}%`,
                        width: `${g.width}px`,
                        height: `${g.height}px`,
                        transform: `translate(-50%, -50%) rotate(${g.rotation || 0}deg)`,
                        zIndex: 20,
                        pointerEvents: 'none'
                    }}
                >
                    <img
                        src={g.url}
                        alt="Graphic"
                        className="w-full h-full object-contain"
                    />
                </div>
            ))}

            <div
                className="relative w-full h-full transition-all duration-300 flex items-center justify-center overflow-hidden"
                style={{
                    ...getFrameStyles(frameShape),
                    width: frameShape !== 'none' ? '90%' : '100%',
                    height: frameShape !== 'none' ? '90%' : '100%',
                    aspectRatio: ['circle', 'square', 'halo'].includes(frameShape) ? '1/1' : 'auto',
                }}
            >
                <img
                    src={slide.downloadUrl || "/placeholder.svg"}
                    alt={slide.title || "Slide"}
                    className=""
                    crossOrigin="anonymous"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        minWidth: '100%',
                        minHeight: '100%',
                        width: 'auto',
                        height: 'auto',
                        maxWidth: 'none',
                        maxHeight: 'none',
                        transform: `translate(calc(-50% + ${settings.pan.x}px), calc(-50% + ${settings.pan.y}px)) scale(${settings.zoom}) rotate(${settings.rotation}deg)`,
                        objectFit: 'contain'
                    }}
                />
            </div>
            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-black/10 pointer-events-none" />
        </div>
    );
};

const PreviewSlideshowModal: React.FC<PreviewSlideshowModalProps> = ({
    isOpen,
    onClose,
    slideshowData,
    currentSlides,
    backgroundMusic,
}) => {
    const [currentSlide, setCurrentSlide] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [direction, setDirection] = useState(1)
    // const [imageLoaded, setImageLoaded] = useState(false)
    const [hasUserInteracted, setHasUserInteracted] = useState(false)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    // Use transition from API instead of hardcoded animations
    const getTransitionVariant = (transition: string) => {
        switch (transition.toLowerCase()) {
            case 'fade':
                return animationVariants.fade;
            case 'slide':
                return animationVariants.slide;
            case 'zoom':
                return animationVariants.zoom;
            case 'flip':
                return animationVariants.flip;
            default:
                return animationVariants.fade; // fallback
        }
    };

    // Map media with text from slideshowMetaData.media
    const slidesWithText = useMemo(() => {
        return mapMediaWithText(currentSlides, slideshowData.slideShowMetaData)
    }, [currentSlides, slideshowData.slideShowMetaData])

    // Add slides without hardcoded animations - use API transition
    const enhancedSlides = useMemo(() => slidesWithText.map((slide) => ({
        ...slide,
        animation: slideshowData.slideShowMetaData.transition || 'fade',
    })), [slidesWithText, slideshowData.slideShowMetaData.transition])

    const isFirstSlide = currentSlide === 0
    const isLastSlide = currentSlide === enhancedSlides.length - 1

    const nextSlide = useCallback(() => {
        setDirection(1)
        setCurrentSlide((prev) => (prev + 1) % enhancedSlides.length)
        setHasUserInteracted(true) // Mark user interaction for autoplay
        // setImageLoaded(false)
    }, [enhancedSlides.length])

    const prevSlide = useCallback(() => {
        setDirection(-1)
        setCurrentSlide((prev) => (prev - 1 + enhancedSlides.length) % enhancedSlides.length)
        setHasUserInteracted(true) // Mark user interaction for autoplay
        // setImageLoaded(false)
    }, [enhancedSlides.length])

    const goToSlide = useCallback(
        (slideIndex: number) => {
            setDirection(slideIndex > currentSlide ? 1 : -1)
            setCurrentSlide(slideIndex)
            setHasUserInteracted(true) // Mark user interaction for autoplay
            // setImageLoaded(false)
        },
        [currentSlide],
    )

    const togglePlayPause = () => {
        setIsPlaying((prev) => !prev)
        setHasUserInteracted(true) // Mark user interaction for autoplay
    }

    // Auto-advance slides
    useEffect(() => {
        if (!isPlaying) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
            return
        }

        intervalRef.current = setInterval(() => {
            nextSlide()
        }, Number.parseInt(slideshowData.slideShowMetaData.duration) * 1000)

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current)
                intervalRef.current = null
            }
        }
    }, [isPlaying, nextSlide, slideshowData.slideShowMetaData.duration])

    // Handle video playback
    useEffect(() => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.play()
            } else {
                videoRef.current.pause()
            }
        }
    }, [isPlaying, currentSlide])

    // Handle background music playback
    useEffect(() => {
        if (audioRef.current && backgroundMusic.length > 0) {
            console.log('Background music control:', { isPlaying, hasUserInteracted })
            if (isPlaying && hasUserInteracted) {
                // Try to play the audio, handle autoplay restrictions
                console.log('Attempting to play background music')
                const playPromise = audioRef.current.play()
                if (playPromise !== undefined) {
                    playPromise.catch((error) => {
                        console.log('Autoplay prevented:', error)
                        // If autoplay is prevented, we can show a user interaction prompt
                        // For now, we'll just log it
                    })
                }
            } else {
                // Always pause when not playing, regardless of user interaction
                console.log('Pausing background music')
                audioRef.current.pause()
            }
        }
    }, [isPlaying, hasUserInteracted, backgroundMusic.length])

    // Handle audio muting when current slide is audio/video
    useEffect(() => {
        if (audioRef.current && enhancedSlides.length > 0) {
            const currentSlideData = enhancedSlides[currentSlide]
            const shouldMute = currentSlideData?.fileType === "audio" || currentSlideData?.fileType === "video"
            audioRef.current.muted = shouldMute
        }
    }, [currentSlide, enhancedSlides])

    // Keyboard controls
    useEffect(() => {
        if (!isOpen) return

        const handleKeyPress = (e: KeyboardEvent) => {
            switch (e.key) {
                case "ArrowLeft":
                    prevSlide()
                    break
                case "ArrowRight":
                    nextSlide()
                    break
                case " ":
                    e.preventDefault()
                    togglePlayPause()
                    break
                case "Escape":
                    onClose()
                    break
            }
        }

        window.addEventListener("keydown", handleKeyPress)
        return () => window.removeEventListener("keydown", handleKeyPress)
    }, [nextSlide, prevSlide, isOpen, onClose])

    if (!isOpen) return null

    const currentSlideData = enhancedSlides[currentSlide]
    const variant = getTransitionVariant(slideshowData.slideShowMetaData.transition || 'zoom')



    const renderMedia = (slide: MediaItem) => {
        switch (slide.fileType) {
            case "image":
                return slide.slideText ? (
                    <ImageWithTextAutoSize slide={slide} textBackgroundColor={slideshowData.slideShowMetaData.textBackgroundColor} />
                ) : (
                    <ImageOnlySlide slide={slide} />
                )
            case "video":
                return (
                    <video
                        ref={videoRef}
                        src={slide.downloadUrl}
                        // controls
                        autoPlay={isPlaying}
                        onEnded={nextSlide}
                        // onLoadedData={() => setImageLoaded(true)}
                        className="w-full h-full object-contain"
                    />
                )
            case "text":
                return (
                    <div className="w-full h-full flex items-center justify-center text-white p-4">
                        <div className="w-[80%]">
                            <h2 className="text-4xl mb-5 font-bold">{slide.title ? slide.title : "Title for this Text"}</h2>
                            <p className="text-xl line-clamp-6">{slide.textContent}</p>
                        </div>
                    </div>
                )
            case "audio":
                return (
                    <AudioPlayer item={slide} onEdit={() => { }} onDelete={() => { }} isPlaying={isPlaying} onEnded={nextSlide} />
                )
            default:
                return null
        }
    }

    return (
        <div className="fixed inset-0 bg-black z-40">
            <div className="relative h-full max-w-[90%] px-[20px] md:px-[30px] w-full mx-auto flex flex-col">
                {backgroundMusic.length > 0 && (
                    <audio
                        ref={audioRef}
                        src={backgroundMusic[0].downloadUrl}
                        loop
                        playsInline
                        preload="metadata"
                        onError={(e) => {
                            console.error('Background music failed to load:', e)
                        }}
                        onCanPlayThrough={() => {
                            console.log('Background music ready to play')
                        }}
                    />
                )}

                {/* Top bar with enhanced animations */}
                <motion.div
                    className="absolute top-[50px] left-0 right-0 bg-gradient-to-b from-black/80 to-transparent md:py-6 py-4 md:px-14 px-8 z-10"
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    <div className="flex items-center justify-between">
                        <motion.div
                            className="text-white"
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <h3 className="text-2xl font-bold line-clamp-2">{slideshowData.title}</h3>
                            <p className="text-white/80 mt-1 line-clamp-5">{slideshowData.description}</p>
                        </motion.div>
                        <motion.button
                            onClick={onClose}
                            className="w-12 md:static absolute right-0 top-0 min-w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
                            aria-label="Close preview modal"
                            whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.3)" }}
                            whileTap={{ scale: 0.9 }}
                            initial={{ opacity: 0, rotate: -90 }}
                            animate={{ opacity: 1, rotate: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <X className="w-6 h-6" />
                        </motion.button>
                    </div>
                </motion.div>

                <div className="flex-1 flex items-center justify-center">
                    <div className="relative w-full h-full max-w-full mx-auto">
                        <div className="relative w-full h-[calc(100vh-100px)] top-[50px]">
                            <div className="h-full md:rounded-2xl rounded-[12px] overflow-hidden relative bg-gradient-to-br from-blue-400 to-purple-600">

                                {/* {!imageLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
                    <motion.div
                      className="w-6 h-6 border-2 border-white border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                    />
                  </div>
                )} */}

                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.div
                                        key={`${currentSlideData?._id}-${direction}`}
                                        variants={variant}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        transition={variant.transition}
                                        className="absolute w-full h-full flex items-center justify-center"
                                        style={{ willChange: "transform, opacity, filter" }}
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        dragElastic={0.5}
                                        // onDragEnd={(event, info) => {
                                        //   const swipePower = Math.abs(info.offset.x) * info.velocity.x
                                        //   if (swipePower < -1000) nextSlide()
                                        //   else if (swipePower > 1000) prevSlide()
                                        // }}
                                        onDragEnd={(event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
                                            const swipePower = Math.abs(info.offset.x) * info.velocity.x;
                                            if (swipePower < -1000) nextSlide();
                                            else if (swipePower > 1000) prevSlide();
                                        }}
                                    >
                                        {currentSlideData && renderMedia(currentSlideData as any)}


                                        {currentSlideData?.fileType === "image" && currentSlideData.title && !currentSlideData.slideText && (
                                            <AnimatePresence mode="wait">
                                                <motion.div
                                                    key={`title-${currentSlideData._id}-${direction}`}
                                                    className="absolute bottom-[100px] w-full md:max-w-fit max-w-[300px] left-1/2 -translate-x-1/2 bg-[#000]/50 rounded-[2px] right-0 flex items-center md:px-4 md:py-2 p-[5px_5px]"
                                                    variants={variant}
                                                    initial="initial"
                                                    animate="animate"
                                                    exit="exit"
                                                    transition={variant.transition}
                                                >
                                                    <h3 className="text-white text-[17px] leading-[24px] font-bold line-clamp-2 lg:max-w-[600px] max-w-[300px]">
                                                        {currentSlideData.title}
                                                    </h3>
                                                </motion.div>
                                            </AnimatePresence>
                                        )}
                                    </motion.div>
                                </AnimatePresence>

                                <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-20">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-blue-400 to-purple-400"
                                        initial={{ width: "0%" }}
                                        animate={{ width: `${((currentSlide + 1) / enhancedSlides.length) * 100}%` }}
                                        transition={{ duration: 0.5, ease: "easeOut" }}
                                    />
                                </div>
                                {/* 
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={`anim-${currentSlideData?._id}-${direction}`}
                                        className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium z-20"
                                        variants={variant}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        transition={variant.transition}
                                    >
                                        {slideshowData.slideShowMetaData.transition || 'zoom'}
                                    </motion.div>
                                </AnimatePresence> */}
                            </div>
                        </div>
                    </div>
                </div>

                <motion.div
                    className="absolute bottom-0 left-0 z-10 right-0 bg-gradient-to-t from-black/80 to-transparent p-6"
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-center justify-center space-x-6">
                            <motion.button
                                onClick={prevSlide}
                                disabled={isFirstSlide && !isPlaying}
                                className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition disabled:opacity-50"
                                aria-label="Previous slide"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </motion.button>

                            <motion.button
                                onClick={togglePlayPause}
                                className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition shadow-lg"
                                aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-0.5" />}
                            </motion.button>

                            <motion.button
                                onClick={nextSlide}
                                disabled={isLastSlide && !isPlaying}
                                className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition disabled:opacity-50"
                                aria-label="Next slide"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <ChevronRight className="w-6 h-6" />
                            </motion.button>
                        </div>

                        <div className="mt-6 flex items-center justify-center space-x-2">
                            {enhancedSlides.map((_, index) => (
                                <motion.button
                                    key={index}
                                    onClick={() => goToSlide(index)}
                                    className={`relative overflow-hidden rounded-full transition duration-300 ${index === currentSlide ? "w-8 h-2 bg-white" : "w-2 h-2 bg-white/40 hover:bg-white/60"
                                        }`}
                                    aria-label={`Go to slide ${index + 1}`}
                                    whileHover={{ scale: 1.2 }}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    {index === currentSlide && isPlaying && (
                                        <motion.div
                                            className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400"
                                            initial={{ width: "0%" }}
                                            animate={{ width: "100%" }}
                                            transition={{
                                                duration: Number.parseInt(slideshowData.slideShowMetaData.duration),
                                                ease: "linear",
                                            }}
                                        />
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

export default PreviewSlideshowModal

