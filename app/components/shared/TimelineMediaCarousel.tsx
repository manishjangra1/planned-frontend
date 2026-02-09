"use client"
import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MoveLeft, MoveRight, Play } from 'lucide-react'
import LazyImg from './LazyImg'
import { getAccessibleImageUrl } from '@/app/utils/imageUtils'

interface TimelineMediaCarouselProps {
    images: Array<{
        url: string
        alt?: string
        fileType?: string
        mimeType?: string
    }>
    onImageClick: (index: number) => void
}

const TimelineMediaCarousel: React.FC<TimelineMediaCarouselProps> = ({ images, onImageClick }) => {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        if (images.length <= 1) return

        // Pause auto-advance if current item is video
        const isCurrentVideo = images[currentIndex]?.fileType === 'video' || images[currentIndex]?.mimeType?.startsWith('video/');

        if (!isPaused && !isCurrentVideo) {
            timerRef.current = setInterval(() => {
                setCurrentIndex((prev) => (prev + 1) % images.length)
            }, 3000)
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [images.length, isPaused, currentIndex])

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation()
        setCurrentIndex((prev) => (prev + 1) % images.length)
    }

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation()
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
    }

    if (images.length === 0) return null

    const renderMediaItem = (item: any) => {
        const isVideo = item.fileType === 'video' || item.mimeType?.startsWith('video/');
        const src = getAccessibleImageUrl(item.url);

        if (isVideo) {
            return (
                <div className="w-full h-full relative flex items-center justify-center bg-black">
                    <video
                        src={src}
                        className="w-full h-full object-cover opacity-80"
                        muted
                        playsInline
                        preload="metadata"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center border border-white/50 shadow-lg">
                            <Play className="w-8 h-8 text-white fill-white ml-1" />
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <LazyImg
                src={src}
                alt={item.alt || "Timeline Memory"}
                className="w-full h-full object-cover"
            />
        );
    };

    // Single image/video display
    if (images.length === 1) {
        return (
            <div
                className="relative rounded-lg overflow-hidden shadow-sm cursor-pointer group/img aspect-video max-h-[350px] mt-6"
                onClick={() => onImageClick(0)}
            >
                <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/10 transition-colors z-10" />
                {renderMediaItem(images[0])}
            </div>
        )
    }

    // Multiple images carousel
    return (
        <div
            className="relative rounded-lg overflow-hidden shadow-sm mt-6 aspect-video max-h-[400px] group/carousel"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div
                className="w-full h-full cursor-pointer relative"
                onClick={() => onImageClick(currentIndex)}
            >
                <AnimatePresence mode='wait'>
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full absolute inset-0 bg-gray-100" // Added bg-gray-100 placeholder
                    >
                        {renderMediaItem(images[currentIndex])}

                        {/* Gradient overlay for better text visibility (optional) */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Navigation Controls */}
            <button
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full opacity-0 group-hover/carousel:opacity-100 transition-all backdrop-blur-sm z-20"
                aria-label="Previous image"
            >
                <MoveLeft className="w-5 h-5" />
            </button>

            <button
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full opacity-0 group-hover/carousel:opacity-100 transition-all backdrop-blur-sm z-20"
                aria-label="Next image"
            >
                <MoveRight className="w-5 h-5" />
            </button>

            {/* Dots Indicator */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                {images.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={(e) => {
                            e.stopPropagation()
                            setCurrentIndex(idx)
                        }}
                        className={`w-2 h-2 rounded-full transition-all ${idx === currentIndex
                            ? "bg-white w-4"
                            : "bg-white/50 hover:bg-white/80"
                            }`}
                        aria-label={`Go to slide ${idx + 1}`}
                    />
                ))}
            </div>

            {/* Counter Badge */}
            <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md text-white text-xs font-medium px-2 py-1 rounded-md z-20 pointer-events-none">
                {currentIndex + 1} / {images.length}
            </div>
        </div>
    )
}

export default TimelineMediaCarousel
