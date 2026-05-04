"use client"

import type React from "react"
import { useEffect, useState, useRef, useCallback, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react"
import AudioPlayer from "./AudioPlayer"
import { PanInfo } from "framer-motion";
import type { SlideshowMediaItem as MediaItem, SlideshowData, SlideshowMetaData } from '@/app/types/slideshow.types';
import { getFrameStyles, getFrameSizePercent, mapMediaWithText, getTransitionVariant, getCroppedImageStyles } from '@/app/utils/slideshow.utils';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';
import SlideCanvas from "./canvas/SlideCanvas"
import { BrandingWatermark } from "../shared/Watermark"
import PlatformBranding from '@/app/components/common/PlatformBranding'

interface PreviewSlideshowModalProps {
    isOpen: boolean
    onClose: () => void
    slideshowData: SlideshowData
    currentSlides: MediaItem[]
    backgroundMusic: MediaItem[]
}

const ImageWithTextAutoSize: React.FC<{
    slide: MediaItem;
    textBackgroundColor?: string;
    fontFamily?: string;
    textColor?: string;
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
}> = ({ slide, textBackgroundColor = '#0d1324', fontFamily, textColor = '#ffffff', fontWeight = 'normal', fontStyle = 'normal' }) => {
    const textRef = useRef<HTMLParagraphElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Get settings safely
    const frameShape = slide.frameShape || 'none';
    const frameSize = slide.frameSize ?? 'medium';
    const framePercent = getFrameSizePercent(frameSize);
    const graphics = slide.graphics || [];
    const savedSettings = slide.imageSettings;
    const settings = {
        zoom: savedSettings?.zoom ?? 0.5,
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
        <div className="relative w-full h-full flex min-h-0 rounded-2xl overflow-hidden" style={{ background: slide.backgroundColor || 'white' }}>

            <div className="relative flex-[0_0_70%] h-full flex items-center justify-center p-4 overflow-hidden">
                <div
                    className="relative w-full h-full transition duration-300 flex items-center justify-center"
                    style={{
                        ...getFrameStyles(frameShape),
                        width: frameShape !== 'none' ? framePercent : '100%',
                        height: frameShape !== 'none' ? framePercent : '100%',
                        aspectRatio: ['circle', 'square', 'halo'].includes(frameShape) ? '1/1' : 'auto',
                    }}
                >
                    {slide.crop && slide.crop.width > 0 && slide.crop.height > 0 ? (
                        (() => {
                            const { wrapperStyle, innerStyle } = getCroppedImageStyles(slide.crop);
                            return (
                                <div style={wrapperStyle}>
                                    <div style={innerStyle}>
                                        <img
                                            src={getAccessibleImageUrl(slide.downloadUrl) || "/placeholder.svg"}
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
                                                objectFit: 'contain',
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })()
                    ) : (
                        <img
                            src={getAccessibleImageUrl(slide.downloadUrl) || "/placeholder.svg"}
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
                                objectFit: 'contain',
                            }}
                        />
                    )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-tr from-black/30 via-transparent to-black/25 pointer-events-none" />
            </div>

            <div
                ref={containerRef}
                className="flex-[0_0_30%] h-full flex items-center justify-center p-4 sm:p-6 md:p-8"
                style={{ backgroundColor: textBackgroundColor }}
            >
                <div className="w-full h-full rounded-2xl p-4 sm:p-6 md:p-8 overflow-y-auto custom-scrollbar pb-24">
                    <p
                        ref={textRef}
                        className="leading-snug whitespace-pre-wrap break-words text-center tracking-wide drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]"
                        style={{
                            color: textColor,
                            fontWeight,
                            fontStyle,
                            lineHeight: '1.3',
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word',
                            hyphens: 'auto',
                            fontFamily: fontFamily || 'var(--font-custom-playfair), "Playfair Display", "Cormorant Garamond", serif',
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
    const frameSize = slide.frameSize ?? 'medium';
    const framePercent = getFrameSizePercent(frameSize);
    const graphics = slide.graphics || [];
    const savedSettings = slide.imageSettings;
    const settings = {
        zoom: savedSettings?.zoom ?? 0.5,
        rotation: savedSettings?.rotation ?? 0,
        pan: {
            x: savedSettings?.pan?.x ?? 0,
            y: savedSettings?.pan?.y ?? 0
        }
    };

    return (
        <div className="relative w-full h-full flex items-center justify-center rounded-2xl overflow-hidden" style={{ background: slide.backgroundColor || 'white' }}>

            <div
                className="relative w-full h-full transition-all duration-300 flex items-center justify-center overflow-hidden"
                style={{
                    ...getFrameStyles(frameShape),
                    width: frameShape !== 'none' ? framePercent : '100%',
                    height: frameShape !== 'none' ? framePercent : '100%',
                    aspectRatio: ['circle', 'square', 'halo'].includes(frameShape) ? '1/1' : 'auto',
                }}
            >
                {slide.crop && slide.crop.width > 0 && slide.crop.height > 0 ? (
                    (() => {
                        const { wrapperStyle, innerStyle } = getCroppedImageStyles(slide.crop);
                        return (
                            <div style={wrapperStyle}>
                                <div style={innerStyle}>
                                    <img
                                        src={getAccessibleImageUrl(slide.downloadUrl) || "/placeholder.svg"}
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
                                            objectFit: 'contain',
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })()
                ) : (
                    <img
                        src={getAccessibleImageUrl(slide.downloadUrl) || "/placeholder.svg"}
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
                            objectFit: 'contain',
                        }}
                    />
                )}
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
    const [hasUserInteracted, setHasUserInteracted] = useState(false)
    const audioRef = useRef<HTMLAudioElement | null>(null)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const intervalRef = useRef<NodeJS.Timeout | null>(null)

    // Map media with text from slideshowMetaData.media
    const slidesWithText = useMemo(() => {
        const metaData = slideshowData.slideShowMetaData || (slideshowData as any).slideshowMetaData;
        return mapMediaWithText(currentSlides, metaData)
    }, [currentSlides, slideshowData.slideShowMetaData, (slideshowData as any).slideshowMetaData])

    // Add slides without hardcoded animations - use API transition
    const enhancedSlides = useMemo(() => {
        const metaData = slideshowData.slideShowMetaData || (slideshowData as any).slideshowMetaData;
        const baseSlides = slidesWithText.map((slide) => ({
            ...slide,
            animation: metaData?.transition || 'fade',
        }));
        
        // Add Disclaimer slide
        return [
            ...baseSlides,
            { 
                _id: 'disclaimer_slide', 
                fileType: 'disclaimer', 
                animation: metaData?.transition || 'fade' 
            } as any
        ];
    }, [slidesWithText, slideshowData.slideShowMetaData, (slideshowData as any).slideshowMetaData])

    const isFirstSlide = currentSlide === 0
    const isLastSlide = currentSlide === enhancedSlides.length - 1

    const nextSlide = useCallback(() => {
        setDirection(1)
        setCurrentSlide((prev) => (prev + 1) % enhancedSlides.length)
        setHasUserInteracted(true)
    }, [enhancedSlides.length])

    const prevSlide = useCallback(() => {
        setDirection(-1)
        setCurrentSlide((prev) => (prev - 1 + enhancedSlides.length) % enhancedSlides.length)
        setHasUserInteracted(true)
    }, [enhancedSlides.length])

    const goToSlide = useCallback(
        (slideIndex: number) => {
            setDirection(slideIndex > currentSlide ? 1 : -1)
            setCurrentSlide(slideIndex)
            setHasUserInteracted(true)
        },
        [currentSlide],
    )

    const togglePlayPause = useCallback(() => {
        setIsPlaying((prev) => !prev)
        setHasUserInteracted(true)
    }, [])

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
        }, Number.parseInt(slideshowData.slideShowMetaData?.duration || (slideshowData as any).slideshowMetaData?.duration || '3') * 1000)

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
            if (isPlaying && hasUserInteracted) {
                const playPromise = audioRef.current.play()
                if (playPromise !== undefined) {
                    playPromise.catch(() => {
                        // Autoplay prevented by browser policy
                    })
                }
            } else {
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
    }, [nextSlide, prevSlide, togglePlayPause, isOpen, onClose])

    if (!isOpen) return null

    const currentSlideData = enhancedSlides[currentSlide]
    const variant = getTransitionVariant(slideshowData.slideShowMetaData.transition || 'zoom')



    const renderMedia = (slide: MediaItem) => {
        return (
            <SlideCanvas
                templateId={slide.templateId}
                elements={slide.elements}
                graphics={slide.graphics}
                slideImageUrl={getAccessibleImageUrl(slide.downloadUrl) || ''}
                slideText={slide.slideText}
                backgroundColor={slide.backgroundColor}
                isPlaying={isPlaying}
            >
                {slide.fileType === "video" && (
                    <video
                        ref={videoRef}
                        src={getAccessibleImageUrl(slide.downloadUrl) || ''}
                        autoPlay={isPlaying}
                        onEnded={nextSlide}
                        className="w-full h-full object-contain"
                    />
                )}
                {slide.fileType === "text" && (
                    <div className="w-full h-full flex items-center justify-center p-4" style={{ background: slide.backgroundColor || 'transparent', color: slideshowData.slideShowMetaData.textColor || '#ffffff' }}>
                        <div
                            className="w-[80%]"
                            style={{
                                fontFamily: slideshowData.slideShowMetaData.fontFamily,
                                fontWeight: slideshowData.slideShowMetaData.fontWeight || 'normal',
                                fontStyle: slideshowData.slideShowMetaData.fontStyle || 'normal',
                            }}
                        >
                            <h2 className="text-4xl mb-5 font-bold">{slide.title ? slide.title : "Title for this Text"}</h2>
                            <p className="text-xl line-clamp-6">{slide.textContent}</p>
                        </div>
                    </div>
                )}
                {slide.fileType === "audio" && (
                    <div className="w-full h-full flex items-center justify-center">
                        <AudioPlayer item={slide} onEdit={() => { }} onDelete={() => { }} isPlaying={isPlaying} onEnded={nextSlide} />
                    </div>
                )}
                {slide.fileType === "disclaimer" && (
                    <div className="w-full h-full bg-white flex items-center justify-center">
                         <div className="w-full h-full overflow-hidden">
                            <PlatformBranding variant="page" showDisclaimer={true} />
                        </div>
                    </div>
                )}
                {slide.fileType === "image" && !slide.templateId && (
                    slide.slideText ? (
                        <ImageWithTextAutoSize
                            slide={slide}
                            textBackgroundColor={slideshowData.slideShowMetaData.textBackgroundColor}
                            fontFamily={slideshowData.slideShowMetaData.fontFamily}
                            textColor={slideshowData.slideShowMetaData.textColor}
                            fontWeight={slideshowData.slideShowMetaData.fontWeight}
                            fontStyle={slideshowData.slideShowMetaData.fontStyle}
                        />
                    ) : (
                        <ImageOnlySlide slide={slide} />
                    )
                )}
            </SlideCanvas>
        )
    }

    return (
        <div className="fixed inset-0 bg-black z-[500]">
            <div className="relative h-full max-w-[90%] px-[20px] md:px-[30px] w-full mx-auto flex flex-col">
                {backgroundMusic.length > 0 && (
                    <audio
                        ref={audioRef}
                        src={getAccessibleImageUrl(backgroundMusic[0].downloadUrl) || ''}
                        loop
                        playsInline
                        preload="metadata"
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
                {currentSlide >= slidesWithText.length && (
                    <BrandingWatermark className="absolute bottom-6 right-6 z-[600]" showMusicBlurb={true} />
                )}
            </div>
        </div>
    )
}

export default PreviewSlideshowModal

