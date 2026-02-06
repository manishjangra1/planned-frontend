'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { logger } from '@/app/utils/logger';
import {
  Plus,
  Edit2,
  Eye,
  Trash2,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Settings,
  Music,
  Image,
  Grid,
  Maximize2,
  Download,
  Share2,
  Sparkles,
  Clock,
  Camera,
  Film,
  Volume2,
  VolumeX,
  Loader2,
  Save
} from 'lucide-react';
import { GRAPHIC_ASSETS } from '@/app/components/obituary/assets/GraphicAssets';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
// NOTE: SlideViewer should be wrapped with React.memo if not already, to prevent unnecessary re-renders
// when parent state changes that don't affect SlideViewer's props
import SlideViewer from '@/app/components/slideshow/SlideViewer';
import { Skeleton, Chip, LinearProgress, Tooltip } from '@mui/material';
import CreateSlideshowModal from '@/app/components/slideshow/CreateSlideshowModal';
import EditSlideshowModal from '@/app/components/slideshow/EditSlideShowModal';
import PreviewSlideshowModal from '@/app/components/slideshow/PreviewSlideshowModal';
import GalleryDialog from '@/app/components/slideshow/GalleryDialog';
import DeleteConfirmationDialog from '@/app/components/slideshow/DeleteConfirmationDialog';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import {
  SlideshowMediaItem as MediaItem,
  SlideshowMetaData,
  SlideshowData,
} from '@/app/types/slideshow.types';

const SlideshowPage: React.FC = () => {
  usePageAccess(); // This will handle the access check and redirect

  // State declarations
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentSlides, setCurrentSlides] = useState<MediaItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [slideshowLoading, setSlideshowLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  // Error handling state
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [slideshowData, setSlideshowData] = useState<SlideshowData>({
    title: '',
    description: '',
    mediaIds: [],
    slideShowMetaData: {
      duration: '3',
      transition: 'fade',
      backgroundMusic: [],
      textBackgroundColor: '#0d1324',
    },
  });
  const [slideshowId, setSlideshowId] = useState('');
  const [editSlides, setEditSlides] = useState<MediaItem[]>([]);
  const [editMetadataSnapshot, setEditMetadataSnapshot] = useState<SlideshowMetaData | null>(null);
  const [selectMedia, setSelectMedia] = useState('image');
  const [allMedia, setAllMedia] = useState<MediaItem[]>([]);
  const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'filmstrip'>('filmstrip');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [backgroundAudioRef, setBackgroundAudioRef] = useState<HTMLAudioElement | null>(null);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeShortcut, setActiveShortcut] = useState<string | null>(null);
  const currentSlideRef = useRef(0);
  const slideshowContainerRef = useRef<HTMLDivElement>(null);
  const initialLoadRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Transition options - memoized since it's static and doesn't need to be recreated on every render
  const transitions = useMemo(() => [
    { value: 'fade', label: 'Fade', icon: Sparkles },
    { value: 'slide', label: 'Slide', icon: SkipForward },
    { value: 'zoom', label: 'Zoom', icon: Maximize2 },
    { value: 'flip', label: 'Flip', icon: Film },
  ], []);

  // Navigation handlers - wrapped in useCallback to avoid stale closures in handleKeyPress
  const handlePrevSlide = useCallback(() => {
    if (currentSlides.length === 0) return;
    setCurrentSlide((prev) => {
      const newIndex = prev === 0 ? currentSlides.length - 1 : prev - 1;
      currentSlideRef.current = newIndex;
      return newIndex;
    });
    setSlideProgress(0);
  }, [currentSlides.length]);

  const handleNextSlide = useCallback(() => {
    if (currentSlides.length === 0) return;
    setCurrentSlide((prev) => {
      const newIndex = prev === currentSlides.length - 1 ? 0 : prev + 1;
      currentSlideRef.current = newIndex;
      return newIndex;
    });
    setSlideProgress(0);
  }, [currentSlides.length]);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prevIsPlaying) => {
      const willPlay = !prevIsPlaying;
      setHasUserInteracted(true);

      if (willPlay && currentSlides.length > 0) {
        setCurrentSlide(0);
        currentSlideRef.current = 0;
        setSlideProgress(0);
        toast.success('Slideshow started');
      } else if (!willPlay) {
        toast.info('Slideshow paused');
      }
      return willPlay;
    });
  }, [currentSlides.length]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await slideshowContainerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      logger.error('Fullscreen API error:', error);
      toast.error('Fullscreen mode is not supported or was blocked by your browser');
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // const handleKeyPress = (e: KeyboardEvent) => {
  //   switch(e.key) {
  //     case 'ArrowLeft':
  //       handlePrevSlide();
  //       break;
  //     case 'ArrowRight':
  //       handleNextSlide();
  //       break;
  //     case ' ':
  //       e.preventDefault();
  //       togglePlayPause();
  //       break;
  //     case 'f':
  //       toggleFullscreen();
  //       break;
  //     case 'm':
  //       setIsMuted(!isMuted);
  //       break;
  //   }
  // };

  // Trigger visual feedback for keyboard shortcuts
  const triggerShortcutFeedback = useCallback((key: string) => {
    setActiveShortcut(key);
    setTimeout(() => setActiveShortcut(null), 200);
  }, []);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    const target = e.target as HTMLElement;

    // Ignore if typing inside input, textarea, or contenteditable
    if (
      target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable
    ) {
      return;
    }

    switch (e.key) {
      case "ArrowLeft":
        handlePrevSlide();
        triggerShortcutFeedback("ArrowLeft");
        break;
      case "ArrowRight":
        handleNextSlide();
        triggerShortcutFeedback("ArrowRight");
        break;
      case " ":
        e.preventDefault();
        togglePlayPause();
        triggerShortcutFeedback("Space");
        break;
      case "f":
        toggleFullscreen();
        triggerShortcutFeedback("f");
        break;
      case "m":
        setIsMuted(prev => !prev);
        triggerShortcutFeedback("m");
        break;
    }
  }, [currentSlides.length, triggerShortcutFeedback, handlePrevSlide, handleNextSlide, togglePlayPause, toggleFullscreen]);

  // Modal handlers
  const handleCreateSlideshow = () => {
    setShowCreateModal(true);
  };

  const handleEditSlideshow = () => {
    setEditSlides([...currentSlides]);
    // Snapshot metadata so we can revert on cancel
    setEditMetadataSnapshot(JSON.parse(JSON.stringify(slideshowData.slideShowMetaData)));
    setShowEditModal(true);
  };

  const handleViewSlideshow = () => {
    // Open full preview and stop inline slideshow/audio to avoid double playback
    setShowPreviewModal(true);
    setIsPlaying(false);
  };

  const deleteSlide = (index: number) => {
    const newSlides = [...editSlides];
    newSlides.splice(index, 1);
    setEditSlides(newSlides);
  };

  // Media handlers - only allow image and text for slides
  const handleAddSlide = (item: MediaItem) => {
    // Only allow image and text types for slides
    if (item.fileType !== 'image' && item.fileType !== 'text') {
      toast.error('Only images and text can be added as slides');
      return;
    }

    setSlideshowData((prev) => ({
      ...prev,
      mediaIds: prev.mediaIds.some((e) => e._id === item._id)
        ? prev.mediaIds.map((e) => e._id === item._id ? item : e) // Update existing item with new text
        : [...prev.mediaIds, item],
    }));
  };

  const handleAddMusic = (item: MediaItem) => {
    setSlideshowData((prev) => ({
      ...prev,
      slideShowMetaData: {
        ...prev.slideShowMetaData,
        backgroundMusic: prev.slideShowMetaData.backgroundMusic.some((e) => e._id === item._id)
          ? [] // deselect if it's already selected
          : [item], // replace with the new one
      },
    }));
  };

  // Clear error state helper
  const clearError = () => {
    setHasError(false);
    setErrorMessage('');
  };

  // Retry handler for failed API calls
  const handleRetry = async () => {
    clearError();
    await getAllMedia();
    await handleGetSlideShow();
  };

  // API calls
  const getAllMedia = async () => {
    setMediaLoading(true);
    try {
      // API supports server-side pagination via page/limit query params.
      // Backend returns response.data.data.pagination with:
      //   { currentPage, totalPages, totalFiles, hasNextPage, hasPrevPage }
      // Currently fetching first page with a large limit. For full pagination,
      // implement load-more or infinite scroll using response.data.data.pagination.
      const response = await appServiceInstance.getAllMedia({ limit: 200, page: 1 }, abortControllerRef.current?.signal);
      if (response?.status === 200) {
        setAllMedia(response?.data?.data?.files || []);
        clearError();
      } else {
        const errorMsg = response?.data?.message || 'Failed to fetch media. Please try again.';
        toast.error(errorMsg);
        logger.error('getAllMedia non-200 response:', response?.status, errorMsg);
        setHasError(true);
        setErrorMessage(errorMsg);
      }
    } catch (err: unknown) {
      // Ignore aborted requests (component unmount / StrictMode cleanup)
      if (err instanceof Error && err.name === 'CanceledError') return;
      // Don't show error for authentication issues (handled by interceptor)
      const axiosErr = err as { response?: { status?: number } };
      if (axiosErr?.response?.status !== 401 && axiosErr?.response?.status !== 403) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to fetch media';
        toast.error(errorMsg);
        setHasError(true);
        setErrorMessage(errorMsg);
      }
      logger.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setMediaLoading(false);
    }
  };

  const handleSubmitSlideshow = async () => {
    if (!slideshowData.title.trim()) {
      toast.error('Please enter a slideshow title');
      return;
    }
    if (slideshowData.mediaIds.length === 0) {
      toast.error('Please add at least one slide to your slideshow');
      return;
    }
    setLoading(true);
    const payload = {
      title: slideshowData.title,
      description: slideshowData.description,
      mediaIds: slideshowData.mediaIds.map((e) => ({
        _id: e._id,
        slideText: e.slideText || undefined,
        frameShape: e.frameShape || undefined,
        graphics: e.graphics || undefined,
        imageSettings: e.imageSettings || undefined,
      })),
      type: 'slideshow',
      slideshowMetaData: slideshowData.slideShowMetaData,
    };
    try {
      const response = await appServiceInstance.createSlideshow(payload);
      if (response?.status === 200) {
        toast.success('Slideshow created successfully!');
        await handleGetSlideShow();
        setShowCreateModal(false);
        clearError();
      } else {
        const errorMsg = response?.data?.message || 'Failed to create slideshow. Please try again.';
        toast.error(errorMsg);
        logger.error('handleSubmitSlideshow non-200 response:', response?.status, errorMsg);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create slideshow';
      toast.error(message);
      logger.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGetSlideShow = async () => {
    setSlideshowLoading(true);
    try {
      const response = await appServiceInstance.getContent(abortControllerRef.current?.signal);
      if (response?.status === 200) {
        const slideshow = response?.data?.data?.content?.find((e: any) => e.type === 'slideshow');
        if (slideshow) {
          // Backend already transforms and adds slideText to mediaIds
          // No need to re-merge from slideshowMetaData.media
          const mediaWithText = (slideshow.mediaIds || []).map((media: MediaItem) => ({
            ...media,
            // Trust the backend transformation - slideText should already be present
            slideText: media.slideText || '',
          }));

          setCurrentSlides(mediaWithText);
          setSlideshowId(slideshow._id || '');
          setSlideshowData((prev) => ({
            ...prev,
            title: slideshow.title || '',
            description: slideshow.description || '',
            mediaIds: mediaWithText,
            slideShowMetaData: {
              ...(slideshow.slideshowMetaData || prev.slideShowMetaData),
              textBackgroundColor: slideshow.slideshowMetaData?.textBackgroundColor || prev.slideShowMetaData?.textBackgroundColor || '#0d1324',
            },
          }));
          clearError();
        }
      } else {
        const errorMsg = response?.data?.message || 'Failed to fetch slideshow. Please try again.';
        toast.error(errorMsg);
        logger.error('handleGetSlideShow non-200 response:', response?.status, errorMsg);
        setHasError(true);
        setErrorMessage(errorMsg);
      }
    } catch (err: unknown) {
      // Ignore aborted requests (component unmount / StrictMode cleanup)
      if (err instanceof Error && err.name === 'CanceledError') return;
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch slideshow';
      toast.error(errorMsg);
      logger.error(errorMsg || 'Something went wrong');
      setHasError(true);
      setErrorMessage(errorMsg);
    } finally {
      setSlideshowLoading(false);
    }
  };

  const handleUpdateSlideShow = async () => {
    if (!slideshowId) return;
    setLoading(true);
    // Use editSlides (from edit modal) if available, otherwise fall back to currentSlides
    const slidesToSave = editSlides.length > 0 ? editSlides : currentSlides;
    const payload = {
      mediaIds: slidesToSave.map((e) => ({
        _id: e._id,
        slideText: e.slideText || undefined,
        frameShape: e.frameShape || undefined,
        graphics: e.graphics || undefined,
        imageSettings: e.imageSettings || undefined,
      })),
      type: 'slideshow',
      slideshowMetaData: slideshowData.slideShowMetaData,
    };
    try {
      const response = await appServiceInstance.updateContent(slideshowId, payload);
      if (response?.status === 200) {
        toast.success('Slideshow updated successfully!');
        setEditMetadataSnapshot(null);
        await handleGetSlideShow();
        setShowEditModal(false);
        clearError();
      } else {
        const errorMsg = response?.data?.message || 'Failed to update slideshow. Please try again.';
        toast.error(errorMsg);
        logger.error('handleUpdateSlideShow non-200 response:', response?.status, errorMsg);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update slideshow';
      toast.error(message);
      logger.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlideshow = async () => {
    if (!slideshowId) return;
    setLoading(true);
    try {
      const response = await appServiceInstance.deleteContent(slideshowId);
      if (response?.status === 200) {
        toast.success('Slideshow deleted successfully!');
        setShowDeleteDialog(false);
        setShowEditModal(false);
        setEditMetadataSnapshot(null);
        // Reset state instead of reloading the page
        setSlideshowId('');
        setCurrentSlides([]);
        setSlideshowData({
          title: '',
          description: '',
          mediaIds: [],
          slideShowMetaData: {
            duration: '3',
            transition: 'fade',
            backgroundMusic: [],
            textBackgroundColor: '#0d1324',
          },
        });
        setCurrentSlide(0);
        clearError();
      } else {
        const errorMsg = response?.data?.message || 'Failed to delete slideshow. Please try again.';
        toast.error(errorMsg);
        logger.error('handleDeleteSlideshow non-200 response:', response?.status, errorMsg);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete slideshow';
      toast.error(message);
      logger.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleShareSlideshow = () => {
    // Implement share functionality
    toast.info('Share functionality coming soon!');
  };

  const handleDownloadSlideshow = () => {
    // Implement download functionality
    toast.info('Download functionality coming soon!');
  };

  const handleUpdateGraphics = (graphics: any[]) => {
    // Update graphics for current slide
    if (currentSlides[currentSlide]) {
      const updatedSlides = [...currentSlides];
      updatedSlides[currentSlide] = { ...updatedSlides[currentSlide], graphics };
      setCurrentSlides(updatedSlides);
    }
  };

  const handleUpdateImageSettings = (settings: { zoom: number; rotation: number; pan: { x: number; y: number } }) => {
    // Update image display settings for current slide
    if (currentSlides[currentSlide]) {
      const updatedSlides = [...currentSlides];
      updatedSlides[currentSlide] = { ...updatedSlides[currentSlide], imageSettings: settings };
      setCurrentSlides(updatedSlides);
    }
  };

  // Calculate statistics - memoized to prevent recalculation on every render
  const stats = useMemo(() => {
    const imageCount = currentSlides.filter(s => s.fileType === 'image').length;
    const textCount = currentSlides.filter(s => s.fileType === 'text').length;
    const videoCount = currentSlides.filter(s => s.fileType === 'video').length;
    const audioCount = currentSlides.filter(s => s.fileType === 'audio').length;
    const parsedDuration = parseInt(slideshowData.slideShowMetaData.duration) || 5;
    const totalDuration = currentSlides.length * parsedDuration;

    return { imageCount, textCount, videoCount, audioCount, totalDuration };
  }, [currentSlides, slideshowData.slideShowMetaData.duration]);

  // Compute effective transition - use 'none' if user prefers reduced motion
  const effectiveTransition = useMemo(() => {
    return prefersReducedMotion ? 'none' : slideshowData.slideShowMetaData.transition;
  }, [prefersReducedMotion, slideshowData.slideShowMetaData.transition]);

  // Hydrate slides with fresh URLs from allMedia
  useEffect(() => {
    currentSlideRef.current = currentSlide;
  }, [currentSlide]);

  // Detect prefers-reduced-motion for accessibility
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Derive combined loading state from individual loaders
  useEffect(() => {
    setLoading(mediaLoading || slideshowLoading);
  }, [mediaLoading, slideshowLoading]);

  // Effects
  useEffect(() => {
    if (initialLoadRef.current) return;
    initialLoadRef.current = true;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let cancelled = false;

    const loadData = async () => {
      try {
        await Promise.all([getAllMedia(), handleGetSlideShow()]);
      } catch (err: unknown) {
        if (!cancelled && !controller.signal.aborted) {
          console.error('Failed to load slideshow data:', err);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // Abort in-flight requests on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Auto-play functionality with progress
  useEffect(() => {
    if (!isPlaying || currentSlides.length === 0) {
      setSlideProgress(0);
      return;
    }

    const duration = (parseInt(slideshowData.slideShowMetaData.duration) || 5) * 1000;
    const intervalTime = 100;

    let slideStartTime = Date.now();
    let lastKnownSlide = currentSlideRef.current;

    const progressInterval = setInterval(() => {
      const currentRefSlide = currentSlideRef.current;

      // Detect manual navigation: ref changed externally
      if (currentRefSlide !== lastKnownSlide) {
        lastKnownSlide = currentRefSlide;
        slideStartTime = Date.now();
        setSlideProgress(0);
        return;
      }

      const elapsed = Date.now() - slideStartTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setSlideProgress(newProgress);

      if (newProgress >= 100) {
        const nextIndex = currentRefSlide === currentSlides.length - 1 ? 0 : currentRefSlide + 1;

        currentSlideRef.current = nextIndex;
        lastKnownSlide = nextIndex;
        setCurrentSlide(nextIndex);
        setSlideProgress(0);
        slideStartTime = Date.now();
      }
    }, intervalTime);

    return () => {
      clearInterval(progressInterval);
    };
  }, [isPlaying, currentSlides.length, slideshowData.slideShowMetaData.duration]);

  // Handle background music playback
  useEffect(() => {
    if (backgroundAudioRef && slideshowData.slideShowMetaData.backgroundMusic.length > 0) {
      if (isPlaying && hasUserInteracted) {
        // Try to play the background music
        const playPromise = backgroundAudioRef.play();
        if (playPromise !== undefined) {
          playPromise.catch((error) => {
            logger.error('Background music playback error:', error);
            // Show user-friendly message based on error type
            if (error.name === 'NotAllowedError') {
              toast.error('Please click anywhere on the page first to enable background music');
            } else if (error.name === 'NotSupportedError') {
              toast.error('Background music format is not supported by your browser');
            } else if (error.name === 'AbortError') {
              // This often happens when switching tracks, no need to show error
              logger.log('Background music playback was aborted');
            } else {
              toast.error('Unable to play background music. Please try again.');
            }
          });
        }
      } else {
        backgroundAudioRef.pause();
      }
    }
  }, [isPlaying, hasUserInteracted, backgroundAudioRef, slideshowData.slideShowMetaData.backgroundMusic.length]);

  // Handle background music muting when current slide is audio/video
  useEffect(() => {
    if (backgroundAudioRef && currentSlides.length > 0) {
      const currentSlideData = currentSlides[currentSlide];
      const shouldMute = currentSlideData?.fileType === "audio" || currentSlideData?.fileType === "video" || isMuted;
      backgroundAudioRef.muted = shouldMute;
    }
  }, [currentSlide, currentSlides, isMuted, backgroundAudioRef]);

  // Preload next 1-2 slides' images to prevent flicker during transitions
  useEffect(() => {
    if (currentSlides.length === 0) return;

    const preloadedImages: HTMLImageElement[] = [];

    // Preload the next 1-2 image slides
    for (let offset = 1; offset <= 2; offset++) {
      const nextIndex = (currentSlide + offset) % currentSlides.length;
      const nextSlide = currentSlides[nextIndex];

      // Only preload for image type slides
      if (nextSlide?.fileType === 'image' && nextSlide.downloadUrl) {
        const img = new window.Image();
        img.src = nextSlide.downloadUrl;
        preloadedImages.push(img);
      }
    }

    // Cleanup: remove references and callbacks to allow garbage collection
    return () => {
      preloadedImages.forEach(img => {
        img.onload = null;
        img.onerror = null;
        img.src = ''; // Clear the source to stop any pending downloads
      });
      preloadedImages.length = 0;
    };
  }, [currentSlide, currentSlides]);

  return (
    <div className="min-h-screen bg-gray-50 p-3 sm:p-4 md:p-6">
      {/* Error Banner with Retry Button */}
      {hasError && (
        <div role="alert" aria-live="assertive" className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-100 rounded-full flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-red-800">Something went wrong</h3>
                <p className="text-sm text-red-600 mt-1">{errorMessage || 'An error occurred while loading the slideshow data.'}</p>
              </div>
            </div>
            <button
              onClick={handleRetry}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Retry loading data"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
              <span>{loading ? 'Retrying...' : 'Retry'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Background Music Audio Element */}
      {slideshowData.slideShowMetaData.backgroundMusic.length > 0 && (
        <audio
          ref={setBackgroundAudioRef}
          src={slideshowData.slideShowMetaData.backgroundMusic[0].downloadUrl}
          loop
          playsInline
          preload="metadata"
          onError={(e) => {
            logger.error('Background music failed to load:', e);
          }}
          onCanPlayThrough={() => {
            logger.log('Background music ready to play');
          }}
        />
      )}
      {/* Clean Professional Header */}
      <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 shadow-sm border border-gray-200 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-between items-start sm:items-center">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">
              Slideshow Studio
            </h1>
            <p className="text-xs sm:text-sm text-gray-600">
              Create beautiful slideshows with your photos and memories
            </p>
            {slideshowData.title && (
              <div className="mt-3">
                <p className="text-base sm:text-lg font-semibold text-[#425586]">{slideshowData.title}</p>
                {slideshowData.description && (
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">{slideshowData.description}</p>
                )}
              </div>
            )}
          </div>

          {!slideshowId ? (
            <button
              onClick={handleCreateSlideshow}
              className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:shadow-lg transition-all duration-300"
              aria-label="Create new slideshow"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline">Create Slideshow</span>
              <span className="xs:hidden">Create</span>
            </button>
          ) : (
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={handleEditSlideshow}
                disabled={loading}
                className={`flex-1 sm:flex-none p-2 bg-white border border-gray-200 rounded-lg transition-all duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}`}
                aria-label="Edit slideshow"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 text-[#425586] mx-auto animate-spin" />
                ) : (
                  <Edit2 className="w-4 h-4 text-[#425586] mx-auto" />
                )}
              </button>
              <button
                onClick={handleViewSlideshow}
                disabled={loading}
                className={`flex-1 sm:flex-none p-2 bg-white border border-gray-200 rounded-lg transition-all duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}`}
                aria-label="View slideshow"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 text-[#425586] mx-auto animate-spin" />
                ) : (
                  <Eye className="w-4 h-4 text-[#425586] mx-auto" />
                )}
              </button>
              <button
                onClick={() => setShowDeleteDialog(true)}
                disabled={loading}
                className={`flex-1 sm:flex-none p-2 bg-white border border-red-200 rounded-lg transition-all duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-50 hover:shadow-md'}`}
                aria-label="Delete slideshow"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 text-red-500 mx-auto animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4 text-red-500 mx-auto" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        {slideshowId && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-6">
            <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Photos</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{stats.imageCount}</p>
                </div>
                <div className="p-2 rounded-lg bg-blue-50">
                  <Image className="w-4 h-4 sm:w-5 sm:h-5 text-[#4A90E2]" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Duration</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">{stats.totalDuration}s</p>
                </div>
                <div className="p-2 rounded-lg bg-purple-50">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Music</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1">
                    {slideshowData.slideShowMetaData.backgroundMusic.length}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-amber-50">
                  <Music className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg sm:rounded-xl border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">Transition</p>
                  <p className="text-sm sm:text-lg font-bold text-gray-900 mt-1 capitalize">
                    {slideshowData.slideShowMetaData.transition}
                  </p>
                </div>
                <div className="p-2 rounded-lg bg-indigo-50">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-500" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {!slideshowId ? (
        <div className="bg-white rounded-lg sm:rounded-xl p-8 sm:p-16 shadow-sm border border-gray-200 max-w-7xl mx-auto">
          <div className="text-center max-w-lg mx-auto">
            <div className="mb-4 sm:mb-6">
              <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-r from-[#425586] to-[#4A90E2] rounded-full flex items-center justify-center mx-auto shadow-lg">
                <Camera className="w-8 h-8 sm:w-12 sm:h-12 text-white" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">No Slideshow Yet</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-6 sm:mb-8">Create your first slideshow to showcase your memories with beautiful transitions and music</p>
            <button
              onClick={handleCreateSlideshow}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300"
              aria-label="Create new slideshow"
            >
              <span className="hidden sm:inline">Create Your First Slideshow</span>
              <span className="sm:hidden">Create Slideshow</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 w-full">
          {/* Slideshow Container */}
          <div
            ref={slideshowContainerRef}
            role="region"
            aria-label="Slideshow viewer"
            className={`bg-white rounded-lg sm:rounded-xl shadow-sm overflow-hidden border border-gray-200 max-w-7xl mx-auto ${isFullscreen ? 'w-full h-full flex flex-col rounded-none max-w-none border-0 fixed inset-0 z-50' : ''
              }`}
          >
            {/* Visually hidden live region for screen reader announcements */}
            <span
              className="sr-only"
              aria-live="polite"
              aria-atomic="true"
            >
              {currentSlides.length > 0 ? `Slide ${currentSlide + 1} of ${currentSlides.length}` : ''}
            </span>
            {/* Playback Controls Bar */}
            {currentSlides.length > 0 && (
              <div className="bg-gray-50 p-3 sm:p-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={handlePrevSlide}
                      className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                      aria-label="Previous slide"
                    >
                      <SkipBack className="w-4 h-4 text-[#425586]" />
                    </button>
                    <button
                      onClick={togglePlayPause}
                      className="p-2.5 bg-gradient-to-r from-[#425586] to-[#4A90E2] text-white rounded-lg hover:shadow-lg transition-all duration-200"
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={handleNextSlide}
                      className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                      aria-label="Next slide"
                    >
                      <SkipForward className="w-4 h-4 text-[#425586]" />
                    </button>

                    <div className="h-6 w-px bg-gray-300 mx-2 hidden sm:block"></div>

                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                      aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-[#425586]" />}
                    </button>

                    <span className="text-xs sm:text-sm text-gray-600 ml-2">
                      Slide {currentSlide + 1} / {currentSlides.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-end">
                    <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1" role="group" aria-label="View mode options">
                      <Tooltip title="Filmstrip view">
                        <button
                          onClick={() => setViewMode('filmstrip')}
                          className={`p-1.5 rounded ${viewMode === 'filmstrip' ? 'bg-[#425586] text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                          aria-label="Filmstrip view"
                          aria-pressed={viewMode === 'filmstrip'}
                        >
                          <Film className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </Tooltip>
                      <Tooltip title="Grid view">
                        <button
                          onClick={() => setViewMode('grid')}
                          className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-[#425586] text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                          aria-label="Grid view"
                          aria-pressed={viewMode === 'grid'}
                        >
                          <Grid className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </Tooltip>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => slideshowId ? handleUpdateSlideShow() : setShowCreateModal(true)}
                        className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                        title="Save changes"
                      >
                         <Save className="w-4 h-4 text-green-600" />
                      </button>

                      {/* <button
                        onClick={handleShareSlideshow}
                        className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                        aria-label="Share"
                      >
                        <Share2 className="w-4 h-4 text-[#425586]" />
                      </button> */}

                      <button
                        onClick={handleDownloadSlideshow}
                        className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                        aria-label="Download"
                      >
                        <Download className="w-4 h-4 text-[#425586]" />
                      </button>

                      <button
                        onClick={toggleFullscreen}
                        className="p-2 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                        aria-label="Toggle fullscreen"
                      >
                        <Maximize2 className="w-4 h-4 text-[#425586]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress Bar - Shows always, animates only when playing */}
                <LinearProgress
                  variant="determinate"
                  value={slideProgress}
                  className="rounded-full"
                  sx={{
                    height: 4,
                    backgroundColor: 'rgba(66, 85, 134, 0.1)',
                    '& .MuiLinearProgress-bar': {
                      background: isPlaying
                        ? 'linear-gradient(90deg, #425586 0%, #4A90E2 100%)'
                        : 'linear-gradient(90deg, #6b7280 0%, #9ca3af 100%)',
                      borderRadius: 2,
                      transition: isPlaying ? 'transform 0.1s linear' : 'none',
                    }
                  }}
                />
              </div>
            )}

            <SlideViewer
              slides={currentSlides}
              currentSlide={currentSlide}
              onPrevSlide={handlePrevSlide}
              onNextSlide={handleNextSlide}
              onSelectSlide={(index) => {
                if (index >= 0 && index < currentSlides.length) {
                  setCurrentSlide(index);
                  currentSlideRef.current = index;
                  setSlideProgress(0);
                }
              }}
              viewMode={viewMode}
              isPlaying={isPlaying}
              transition={effectiveTransition}
              textBackgroundColor={slideshowData.slideShowMetaData.textBackgroundColor}
              className={isFullscreen ? "relative flex-1 bg-black overflow-hidden" : ""}
              onUpdateGraphics={handleUpdateGraphics}
              onUpdateImageSettings={handleUpdateImageSettings}
            />
          </div>

          {/* Keyboard Shortcuts Info */}
          {currentSlides.length > 0 && (
            <div className="mt-4 max-w-7xl mx-auto">
              <div className="bg-white rounded-lg sm:rounded-xl p-4 shadow-sm border border-gray-200">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">Keyboard Shortcuts</span>
                  </div>
                  <div className="hidden sm:flex gap-2 sm:gap-4 text-xs text-gray-600 w-full sm:w-auto">
                    <span className="flex items-center gap-1">
                      <kbd className={`px-1.5 py-0.5 rounded border transition-all duration-150 ${activeShortcut === 'ArrowLeft' ? 'bg-[#425586] text-white border-[#425586] scale-110' : 'bg-gray-100 border-gray-300'}`}>←</kbd> Previous
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className={`px-1.5 py-0.5 rounded border transition-all duration-150 ${activeShortcut === 'ArrowRight' ? 'bg-[#425586] text-white border-[#425586] scale-110' : 'bg-gray-100 border-gray-300'}`}>→</kbd> Next
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className={`px-1.5 py-0.5 rounded border transition-all duration-150 ${activeShortcut === 'Space' ? 'bg-[#425586] text-white border-[#425586] scale-110' : 'bg-gray-100 border-gray-300'}`}>Space</kbd> Play/Pause
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className={`px-1.5 py-0.5 rounded border transition-all duration-150 ${activeShortcut === 'f' ? 'bg-[#425586] text-white border-[#425586] scale-110' : 'bg-gray-100 border-gray-300'}`}>F</kbd> Fullscreen
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className={`px-1.5 py-0.5 rounded border transition-all duration-150 ${activeShortcut === 'm' ? 'bg-[#425586] text-white border-[#425586] scale-110' : 'bg-gray-100 border-gray-300'}`}>M</kbd> Mute
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals and Dialogs
          NOTE: Focus trapping for accessibility should be handled within each modal component.
          When modals are open, focus should be trapped inside and returned to the trigger element on close.
          Consider using a library like @radix-ui/react-dialog or react-focus-lock for robust focus management.
      */}
      <CreateSlideshowModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        slideshowData={slideshowData}
        setSlideshowData={setSlideshowData}
        transitions={transitions}
        selectMedia={selectMedia}
        setSelectMedia={setSelectMedia}
        allMedia={allMedia}
        handleAddSlide={handleAddSlide}
        handleAddMusic={handleAddMusic}
        handleSubmit={handleSubmitSlideshow}
        loading={loading}
        onRefreshMedia={getAllMedia}
      />

      <EditSlideshowModal
        isOpen={showEditModal}
        onClose={() => {
          // Revert metadata changes on cancel
          if (editMetadataSnapshot) {
            setSlideshowData((prev) => ({
              ...prev,
              slideShowMetaData: editMetadataSnapshot,
            }));
            setEditMetadataSnapshot(null);
          }
          setShowEditModal(false);
        }}
        editSlides={editSlides}
        setEditSlides={setEditSlides}
        deleteSlide={deleteSlide}
        setOpenGalleryDialog={setOpenGalleryDialog}
        setShowDeleteDialog={setShowDeleteDialog}
        handleUpdate={handleUpdateSlideShow}
        loading={loading}
        allData={slideshowData}
        setAllData={setSlideshowData}
      />

      <PreviewSlideshowModal
        isOpen={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false);
          setIsPlaying(false);
        }}
        slideshowData={slideshowData}
        currentSlides={currentSlides}
        backgroundMusic={slideshowData.slideShowMetaData.backgroundMusic}
      />

      <DeleteConfirmationDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        handleDelete={handleDeleteSlideshow}
        loading={loading}
      />

      <GalleryDialog
        isOpen={openGalleryDialog}
        onClose={() => setOpenGalleryDialog(false)}
        selectMedia={selectMedia}
        setSelectMedia={setSelectMedia}
        allMedia={allMedia}
        editSlides={editSlides}
        setEditSlides={setEditSlides}
      />
    </div>
  );
};

export default SlideshowPage;