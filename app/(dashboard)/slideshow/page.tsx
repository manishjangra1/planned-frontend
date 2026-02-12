'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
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
  Frame,
  Palette,
  X,
  Save,
  Layout
} from 'lucide-react';
import { GRAPHIC_ASSETS } from '@/app/components/obituary/assets/GraphicAssets';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import dynamic from 'next/dynamic';

const SlideViewer = dynamic(() => import('@/app/components/slideshow/SlideViewer'), { ssr: false });
import { Skeleton, Chip, LinearProgress, Tooltip } from '@mui/material';
const CreateSlideshowModal = dynamic(() => import('@/app/components/slideshow/CreateSlideshowModal'), { ssr: false });
const EditSlideshowModal = dynamic(() => import('@/app/components/slideshow/EditSlideShowModal'), { ssr: false });
const PreviewSlideshowModal = dynamic(() => import('@/app/components/slideshow/PreviewSlideshowModal'), { ssr: false });
const GalleryDialog = dynamic(() => import('@/app/components/slideshow/GalleryDialog'), { ssr: false });
const DeleteConfirmationDialog = dynamic(() => import('@/app/components/slideshow/DeleteConfirmationDialog'), { ssr: false });
const SlideTemplatePicker = dynamic(() => import('@/app/components/slideshow/templates/SlideTemplatePicker'), { ssr: false });
import { usePageAccess } from '@/app/hooks/usePageAccess';
import type { SlideTemplateId, SlideElement } from '@/app/components/slideshow/types/slideshow.types';

// Graphic interface for slideshow
interface SlideGraphic {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

interface MediaItem {
  _id: string;
  downloadUrl: string;
  title: string;
  fileType: 'image' | 'audio' | 'video' | 'text';
  fileSize?: number;
  fileName?: string;
  textContent?: string;
  slideText?: string; // Optional text for image slides
  frameShape?: string; // Optional frame shape
  graphics?: SlideGraphic[]; // Graphics/stickers on the slide
  imageSettings?: {
    zoom: number;
    rotation: number;
    pan: { x: number; y: number };
  };
  templateId?: SlideTemplateId;
  elements?: SlideElement[];
}

interface SlideshowMetaData {
  duration: string;
  transition: string;
  backgroundMusic: MediaItem[];
  textBackgroundColor?: string; // Global background color for text slides
}

interface SlideshowData {
  title: string;
  description: string;
  mediaIds: MediaItem[];
  slideShowMetaData: SlideshowMetaData;
}

const SlideshowPage: React.FC = () => {
  usePageAccess(); // This will handle the access check and redirect

  // State declarations
  const [isMounted, setIsMounted] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentSlides, setCurrentSlides] = useState<MediaItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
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
  const [selectMedia, setSelectMedia] = useState('image');
  const [audioStates, setAudioStates] = useState<Record<string, {
    isPlaying: boolean;
    isMuted: boolean;
    currentTime: number;
    duration: number;
  }>>({});
  const [allMedia, setAllMedia] = useState<MediaItem[]>([]);
  const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'filmstrip' | 'none'>('filmstrip');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [backgroundAudioRef, setBackgroundAudioRef] = useState<HTMLAudioElement | null>(null);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const currentSlideRef = useRef(0);
  const slideshowContainerRef = useRef<HTMLDivElement>(null);

  const [showFrameSelector, setShowFrameSelector] = useState(false);
  const [showGraphicsDropdown, setShowGraphicsDropdown] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);

  // Frame options
  const frameOptions = [
    { value: 'none', label: 'None', description: 'Default style', icon: '□' },
    { value: 'square', label: 'Square', description: 'Sharp corners', icon: '▪' },
    { value: 'rounded', label: 'Rounded', description: 'Soft edges', icon: '▢' },
    { value: 'roundedRectangle', label: 'Rounded Rectangle', description: 'Gentle, modern', icon: '▭' },
    { value: 'oval', label: 'Oval', description: 'Elliptical', icon: '⬭' },
    { value: 'circle', label: 'Circle', description: 'Perfect round', icon: '●' },
    { value: 'vignette', label: 'Vignette', description: 'Soft fade edges', icon: '◉' },
    { value: 'featheredEdge', label: 'Feathered Edge', description: 'Peaceful', icon: '◎' },
    { value: 'arched', label: 'Arched', description: 'Traditional', icon: '⌒' },
    { value: 'cathedral', label: 'Cathedral', description: 'Sacred', icon: '⛪' },
    { value: 'cross', label: 'Cross', description: 'Christian symbol', icon: '✝' },
    { value: 'halo', label: 'Halo', description: 'Heavenly', icon: '◯' },
  ];

  // Compute fresh background music URL from allMedia to avoid stale presigned URLs
  const backgroundMusicUrl = useMemo(() => {
    const bgMusic = slideshowData.slideShowMetaData.backgroundMusic;
    if (bgMusic.length === 0) return null;
    const track = bgMusic[0];
    const freshTrack = allMedia.find((m) => m._id === track._id);
    return freshTrack?.downloadUrl || track.downloadUrl;
  }, [slideshowData.slideShowMetaData.backgroundMusic, allMedia]);

  const handleFrameChange = (frameShape: string) => {
    if (currentSlides.length === 0) return;

    setCurrentSlides(prev => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          frameShape: frameShape
        };
      }
      return newSlides;
    });

    toast.success(`Frame applied: ${frameShape}`);
    setShowFrameSelector(false);
  };

  const handleGraphicAdd = (graphicPath: string) => {
    if (currentSlides.length === 0) return;

    const newGraphic: SlideGraphic = {
      id: `graphic-${Date.now()}`,
      url: graphicPath,
      x: 50, // Center X default (percent or responsive unit handling needs care, using simple pixel offset for now or percent)
      y: 50, // Center Y default
      width: 100,
      height: 100
    };

    setCurrentSlides(prev => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        const currentGraphics = newSlides[currentSlide].graphics || [];
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          graphics: [...currentGraphics, newGraphic]
        };
      }
      return newSlides;
    });

    toast.success('Graphic added to slide');
    setShowGraphicsDropdown(false);
  };

  const handleUpdateGraphics = (graphics: SlideGraphic[]) => {
    setCurrentSlides(prev => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          graphics: graphics
        };
      }
      return newSlides;
    });
  };

  const handleUpdateImageSettings = useCallback((settings: { zoom: number; rotation: number; pan: { x: number; y: number } }) => {
    setCurrentSlides(prev => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          imageSettings: settings
        };
      }
      return newSlides;
    });
  }, [currentSlide]);

  const handleTemplateChange = useCallback((templateId: SlideTemplateId) => {
    if (currentSlides.length === 0) return;

    setCurrentSlides(prev => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          templateId,
        };
      }
      return newSlides;
    });

    toast.success(`Layout applied: ${templateId}`);
  }, [currentSlide, currentSlides.length]);

  const handleApplyTemplateToAll = useCallback((templateId: SlideTemplateId) => {
    if (currentSlides.length === 0) return;

    setCurrentSlides(prev =>
      prev.map(slide => ({ ...slide, templateId }))
    );

    toast.success('Layout applied to all slides');
    setShowTemplatePicker(false);
  }, [currentSlides.length]);

  const handleUpdateElements = useCallback((elements: SlideElement[]) => {
    setCurrentSlides(prev => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          elements,
        };
      }
      return newSlides;
    });
  }, [currentSlide]);

  // Transition options
  const transitions = [
    { value: 'fade', label: 'Fade', icon: Sparkles },
    { value: 'slide', label: 'Slide', icon: SkipForward },
    { value: 'zoom', label: 'Zoom', icon: Maximize2 },
    { value: 'flip', label: 'Flip', icon: Film },
  ];

  // Navigation handlers
  const handlePrevSlide = () => {
    if (currentSlides.length === 0) return;
    setCurrentSlide((prev) => {
      const newIndex = prev === 0 ? currentSlides.length - 1 : prev - 1;
      currentSlideRef.current = newIndex;
      return newIndex;
    });
    setSlideProgress(0);
  };

  const handleNextSlide = () => {
    if (currentSlides.length === 0) return;
    setCurrentSlide((prev) => {
      const newIndex = prev === currentSlides.length - 1 ? 0 : prev + 1;
      currentSlideRef.current = newIndex;
      return newIndex;
    });
    setSlideProgress(0);
  };

  const togglePlayPause = () => {
    const willPlay = !isPlaying;
    setIsPlaying(willPlay);
    setHasUserInteracted(true); // Mark user interaction for autoplay

    // When starting the slideshow, ensure we start from the first slide
    if (willPlay && currentSlides.length > 0) {
      setCurrentSlide(0);
      currentSlideRef.current = 0;
      setSlideProgress(0);
      toast.success('Slideshow started');
    } else if (!willPlay) {
      toast.info('Slideshow paused');
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      slideshowContainerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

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

  const handleKeyPress = (e: KeyboardEvent) => {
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
        break;
      case "ArrowRight":
        handleNextSlide();
        break;
      case " ":
        e.preventDefault();
        togglePlayPause();
        break;
      case "f":
        toggleFullscreen();
        break;
      case "m":
        setIsMuted(!isMuted);
        break;
    }
  };

  // Modal handlers
  const handleCreateSlideshow = () => {
    setShowCreateModal(true);
  };

  const handleEditSlideshow = () => {
    setEditSlides([...currentSlides]);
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

  // API calls
  const getAllMedia = async () => {
    setLoading(true);
    try {
      const response = await appServiceInstance.getAllMedia({ limit: 1000 });
      if (response?.status === 200) {
        setAllMedia(response?.data?.data?.files || []);
      }
    } catch (err: any) {
      // Don't show error for authentication issues (handled by interceptor)
      if (err?.response?.status !== 401 && err?.response?.status !== 403) {
        toast.error(err.message || 'Failed to fetch media');
      }
      console.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSlideshow = async () => {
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
        templateId: e.templateId || undefined,
        elements: e.elements || undefined,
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
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create slideshow');
      console.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGetSlideShow = async () => {
    setLoading(true);
    try {
      const response = await appServiceInstance.getContent();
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
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch slideshow');
      console.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSlideShow = async () => {
    if (!slideshowId) return;
    setLoading(true);
    const payload = {
      mediaIds: currentSlides.map((e) => ({
        _id: e._id,
        slideText: e.slideText || undefined,
        frameShape: e.frameShape || undefined,
        graphics: e.graphics || undefined,
        imageSettings: e.imageSettings || undefined,
        templateId: e.templateId || undefined,
        elements: e.elements || undefined,
      })),
      type: 'slideshow',
      slideshowMetaData: slideshowData.slideShowMetaData,
    };
    try {
      const response = await appServiceInstance.updateContent(slideshowId, payload);
      if (response?.status === 200) {
        toast.success('Slideshow updated successfully!');
        await handleGetSlideShow();
        setShowEditModal(false);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update slideshow');
      console.error(err.message || 'Something went wrong');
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
        window.location.reload();
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete slideshow');
      console.error(err.message || 'Something went wrong');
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

  // Calculate statistics
  const getStatistics = () => {
    const imageCount = currentSlides.filter(s => s.fileType === 'image').length;
    const textCount = currentSlides.filter(s => s.fileType === 'text').length;
    const videoCount = currentSlides.filter(s => s.fileType === 'video').length;
    const audioCount = currentSlides.filter(s => s.fileType === 'audio').length;
    const totalDuration = currentSlides.length * parseInt(slideshowData.slideShowMetaData.duration);

    return { imageCount, textCount, videoCount, audioCount, totalDuration };
  };

  const stats = getStatistics();

  // Hydrate slides with fresh URLs from allMedia
  useEffect(() => {
    if (allMedia.length > 0 && currentSlides.length > 0) {
      let changed = false;
      const hydratedSlides = currentSlides.map((slide) => {
        const fresh = allMedia.find((m) => m._id === slide._id);
        if (fresh && fresh.downloadUrl && fresh.downloadUrl !== slide.downloadUrl) {
          changed = true;
          return {
            ...slide,
            downloadUrl: fresh.downloadUrl,
            // Preserve other potentially newer fields if needed, but downloadUrl is critical
          };
        }
        return slide;
      });

      if (changed) {
        console.log('Hydrating slides with fresh URLs');
        setCurrentSlides(hydratedSlides);
        setSlideshowData((prev) => ({
          ...prev,
          mediaIds: hydratedSlides,
        }));
        // Note: editSlides is usually ephemeral/modal state, but if it's being used:
        if (editSlides.length > 0) {
          setEditSlides(prev => prev.map(slide => {
            const hydrated = hydratedSlides.find(h => h._id === slide._id);
            return hydrated ? { ...slide, downloadUrl: hydrated.downloadUrl } : slide;
          }));
        }
      }

      // Also hydrate background music URLs
      const bgMusic = slideshowData.slideShowMetaData.backgroundMusic;
      if (bgMusic.length > 0) {
        let musicChanged = false;
        const hydratedMusic = bgMusic.map((track) => {
          const fresh = allMedia.find((m) => m._id === track._id);
          if (fresh && fresh.downloadUrl && fresh.downloadUrl !== track.downloadUrl) {
            musicChanged = true;
            return { ...track, downloadUrl: fresh.downloadUrl };
          }
          return track;
        });
        if (musicChanged) {
          setSlideshowData((prev) => ({
            ...prev,
            slideShowMetaData: {
              ...prev.slideShowMetaData,
              backgroundMusic: hydratedMusic,
            },
          }));
        }
      }
    }
  }, [allMedia.length, currentSlides.length]); // Check lengths to avoid deep dependency loops, or use JSON.stringify if critical

  useEffect(() => {
    getAllMedia();
    handleGetSlideShow();
    setIsMounted(true);
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentSlide, isPlaying, isMuted]);

  // Auto-play functionality with progress
  useEffect(() => {
    if (!isPlaying || currentSlides.length === 0) {
      setSlideProgress(0);
      return;
    }

    const duration = parseInt(slideshowData.slideShowMetaData.duration) * 1000;
    const intervalTime = 50; // Update progress every 50ms for smoother animation

    let slideStartTime = Date.now();
    let currentSlideIndex = currentSlideRef.current;

    // Progress update interval
    const progressInterval = setInterval(() => {
      // Check if slide has changed externally (manual navigation)
      if (currentSlideRef.current !== currentSlideIndex) {
        currentSlideIndex = currentSlideRef.current;
        slideStartTime = Date.now();
        setSlideProgress(0);
        return;
      }

      const elapsed = Date.now() - slideStartTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setSlideProgress(newProgress);

      // When we reach 100%, advance to next slide
      if (newProgress >= 100) {
        // Calculate next slide index
        const nextIndex = currentSlideIndex === currentSlides.length - 1 ? 0 : currentSlideIndex + 1;

        // Update both state and ref
        currentSlideIndex = nextIndex;
        currentSlideRef.current = nextIndex;
        setCurrentSlide(nextIndex);
        setSlideProgress(0);

        // Reset the timer for the next slide
        slideStartTime = Date.now();
      }
    }, intervalTime);

    return () => {
      clearInterval(progressInterval);
    };
  }, [isPlaying, currentSlides.length, slideshowData.slideShowMetaData.duration]);

  // Initialize audio states
  useEffect(() => {
    const initialAudioStates = allMedia
      .reduce((acc, item) => ({
        ...acc,
        [item._id]: { isPlaying: false, isMuted: false, currentTime: 0, duration: 0 },
      }), {});
    setAudioStates(initialAudioStates);
  }, [allMedia]);

  // Handle background music playback
  useEffect(() => {
    if (backgroundAudioRef && slideshowData.slideShowMetaData.backgroundMusic.length > 0) {
      if (isPlaying && hasUserInteracted) {
        // Try to play the background music
        const playPromise = backgroundAudioRef.play();
        if (playPromise !== undefined) {
          playPromise.catch((error) => {
            console.log('Background music autoplay prevented:', error);
            // If autoplay is prevented, we can show a user interaction prompt
            // For now, we'll just log it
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

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6" style={{ background: 'linear-gradient(135deg, #FFF8F3 0%, #FFF5F0 40%, #F7F9FB 100%)' }}>
      {/* Background Music Audio Element - only render when we have a fresh URL from allMedia */}
      {backgroundMusicUrl && allMedia.length > 0 && (
        <audio
          ref={setBackgroundAudioRef}
          src={backgroundMusicUrl}
          loop
          playsInline
          preload="metadata"
          onError={(e) => {
            console.warn('Background music failed to load:', e);
          }}
          onCanPlayThrough={() => {
            console.log('Background music ready to play');
          }}
        />
      )}

      {/* Header */}
      <div className="rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6 max-w-7xl mx-auto" style={{ background: 'linear-gradient(135deg, #FFFEFB 0%, #FFF8F3 50%, #FFF5F0 100%)', boxShadow: '0 2px 20px rgba(255, 155, 133, 0.08)', border: '1px solid rgba(255, 155, 133, 0.12)' }}>
        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-between items-start sm:items-center">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="p-1.5 rounded-lg" style={{ background: 'linear-gradient(135deg, #FF9B85 0%, #FFB5A0 100%)' }}>
                <Film className="w-4 h-4 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold" style={{ color: '#3D3B40', fontFamily: 'var(--font-playfair-display, Georgia, serif)' }}>
                Slideshow Studio
              </h1>
            </div>
            <p className="text-xs sm:text-sm ml-[38px]" style={{ color: '#6B6570' }}>
              Create beautiful slideshows with your photos and memories
            </p>
            {slideshowData.title && (
              <div className="mt-3 ml-[38px]">
                <p className="text-base sm:text-lg font-semibold" style={{ color: '#5E6B85' }}>{slideshowData.title}</p>
                {slideshowData.description && (
                  <p className="text-xs sm:text-sm mt-1" style={{ color: '#6B6570' }}>{slideshowData.description}</p>
                )}
              </div>
            )}
          </div>

          {!slideshowId ? (
            <button
              onClick={handleCreateSlideshow}
              className="w-full sm:w-auto px-5 py-2.5 text-white rounded-xl font-medium flex items-center justify-center gap-2 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #FF9B85 0%, #FFB5A0 100%)', boxShadow: '0 4px 14px rgba(255, 155, 133, 0.3)' }}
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
                className="flex-1 sm:flex-none p-2.5 rounded-xl hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: '#FFFEFB', border: '1px solid rgba(158, 186, 168, 0.3)' }}
                aria-label="Edit slideshow"
              >
                <Edit2 className="w-4 h-4 mx-auto" style={{ color: '#7B9A85' }} />
              </button>
              <button
                onClick={handleViewSlideshow}
                className="flex-1 sm:flex-none p-2.5 rounded-xl hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: '#FFFEFB', border: '1px solid rgba(184, 169, 217, 0.3)' }}
                aria-label="View slideshow"
              >
                <Eye className="w-4 h-4 mx-auto" style={{ color: '#B8A9D9' }} />
              </button>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="flex-1 sm:flex-none p-2.5 rounded-xl hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
                style={{ background: '#FFFEFB', border: '1px solid rgba(232, 180, 184, 0.3)' }}
                aria-label="Delete slideshow"
              >
                <Trash2 className="w-4 h-4 mx-auto" style={{ color: '#E8B4B8' }} />
              </button>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        {slideshowId && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-6">
            <div className="rounded-xl p-3 sm:p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, #FFF8F3 0%, #FFF5F0 100%)', border: '1px solid rgba(255, 155, 133, 0.15)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-medium" style={{ color: '#9B959F' }}>Photos</p>
                  <p className="text-lg sm:text-2xl font-bold mt-1" style={{ color: '#3D3B40' }}>{stats.imageCount}</p>
                </div>
                <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(255, 155, 133, 0.15) 0%, rgba(255, 181, 160, 0.15) 100%)' }}>
                  <Image className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: '#FF9B85' }} />
                </div>
              </div>
            </div>

            <div className="rounded-xl p-3 sm:p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, #F7F4FB 0%, #F0EBF5 100%)', border: '1px solid rgba(184, 169, 217, 0.15)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-medium" style={{ color: '#9B959F' }}>Duration</p>
                  <p className="text-lg sm:text-2xl font-bold mt-1" style={{ color: '#3D3B40' }}>{stats.totalDuration}s</p>
                </div>
                <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(184, 169, 217, 0.15) 0%, rgba(197, 201, 232, 0.15) 100%)' }}>
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: '#B8A9D9' }} />
                </div>
              </div>
            </div>

            <div className="rounded-xl p-3 sm:p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, #FFF9F0 0%, #FFF5E6 100%)', border: '1px solid rgba(229, 197, 144, 0.2)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-medium" style={{ color: '#9B959F' }}>Music</p>
                  <p className="text-lg sm:text-2xl font-bold mt-1" style={{ color: '#3D3B40' }}>
                    {slideshowData.slideShowMetaData.backgroundMusic.length}
                  </p>
                </div>
                <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(229, 197, 144, 0.2) 0%, rgba(229, 197, 144, 0.1) 100%)' }}>
                  <Music className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: '#E5C590' }} />
                </div>
              </div>
            </div>

            <div className="rounded-xl p-3 sm:p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-0.5" style={{ background: 'linear-gradient(135deg, #F2F7F4 0%, #ECF3EF 100%)', border: '1px solid rgba(158, 186, 168, 0.2)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider font-medium" style={{ color: '#9B959F' }}>Transition</p>
                  <p className="text-sm sm:text-lg font-bold mt-1 capitalize" style={{ color: '#3D3B40' }}>
                    {slideshowData.slideShowMetaData.transition}
                  </p>
                </div>
                <div className="p-2 rounded-xl" style={{ background: 'linear-gradient(135deg, rgba(158, 186, 168, 0.15) 0%, rgba(181, 213, 197, 0.15) 100%)' }}>
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: '#9EBAA8' }} />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {!slideshowId ? (
        <div className="rounded-2xl p-8 sm:p-16 max-w-7xl mx-auto" style={{ background: 'linear-gradient(135deg, #FFFEFB 0%, #FFF8F3 100%)', boxShadow: '0 2px 20px rgba(255, 155, 133, 0.08)', border: '1px solid rgba(255, 155, 133, 0.12)' }}>
          <div className="text-center max-w-lg mx-auto">
            <div className="mb-4 sm:mb-6">
              <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full flex items-center justify-center mx-auto relative" style={{ background: 'linear-gradient(135deg, #FF9B85 0%, #FFB5A0 50%, #E8B4B8 100%)', boxShadow: '0 8px 32px rgba(255, 155, 133, 0.25)' }}>
                <Camera className="w-9 h-9 sm:w-12 sm:h-12 text-white" />
                <div className="absolute -inset-2 rounded-full animate-pulse-slow" style={{ border: '2px solid rgba(255, 155, 133, 0.2)' }} />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: '#3D3B40', fontFamily: 'var(--font-playfair-display, Georgia, serif)' }}>No Slideshow Yet</h3>
            <p className="text-sm sm:text-base mb-6 sm:mb-8" style={{ color: '#6B6570' }}>Create your first slideshow to showcase your memories with beautiful transitions and music</p>
            <button
              onClick={handleCreateSlideshow}
              className="w-full sm:w-auto px-8 py-3.5 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #FF9B85 0%, #FFB5A0 100%)', boxShadow: '0 4px 14px rgba(255, 155, 133, 0.3)' }}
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
            className={`rounded-2xl max-w-7xl mx-auto overflow-hidden ${isFullscreen ? 'w-full h-full flex flex-col rounded-none max-w-none border-0 fixed inset-0 z-50' : 'relative'}`}
            style={isFullscreen ? {} : { background: '#FFFEFB', boxShadow: '0 4px 30px rgba(184, 169, 217, 0.1)', border: '1px solid rgba(184, 169, 217, 0.12)' }}
          >
            {/* Playback Controls Bar */}
            {currentSlides.length > 0 && (
              <div className="p-3 sm:p-4 relative z-20" style={{ background: 'linear-gradient(135deg, #FFFEFB 0%, #FFF8F3 100%)', borderBottom: '1px solid rgba(255, 155, 133, 0.1)' }}>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      onClick={handlePrevSlide}
                      className="p-2 rounded-xl hover:shadow-md transition-all duration-200"
                      style={{ background: '#FFFEFB', border: '1px solid rgba(158, 186, 168, 0.25)' }}
                      aria-label="Previous slide"
                    >
                      <SkipBack className="w-4 h-4" style={{ color: '#7B9A85' }} />
                    </button>
                    <button
                      onClick={togglePlayPause}
                      className="p-2.5 text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
                      style={{ background: 'linear-gradient(135deg, #FF9B85 0%, #FFB5A0 100%)', boxShadow: '0 4px 14px rgba(255, 155, 133, 0.25)' }}
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={handleNextSlide}
                      className="p-2 rounded-xl hover:shadow-md transition-all duration-200"
                      style={{ background: '#FFFEFB', border: '1px solid rgba(158, 186, 168, 0.25)' }}
                      aria-label="Next slide"
                    >
                      <SkipForward className="w-4 h-4" style={{ color: '#7B9A85' }} />
                    </button>

                    <div className="h-6 w-px mx-2 hidden sm:block" style={{ background: 'rgba(158, 186, 168, 0.25)' }} />

                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-2 rounded-xl hover:shadow-md transition-all duration-200"
                      style={{ background: '#FFFEFB', border: `1px solid ${isMuted ? 'rgba(232, 180, 184, 0.3)' : 'rgba(229, 197, 144, 0.3)'}` }}
                      aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" style={{ color: '#E8B4B8' }} /> : <Volume2 className="w-4 h-4" style={{ color: '#E5C590' }} />}
                    </button>

                    <span className="text-xs sm:text-sm ml-2 font-medium" style={{ color: '#6B6570' }}>
                      Slide {currentSlide + 1} / {currentSlides.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-end">
                    <div className="flex items-center gap-1 rounded-xl p-1" style={{ background: '#FFFEFB', border: '1px solid rgba(184, 169, 217, 0.2)' }}>
                      <div className="relative">
                        <Tooltip title="Layout">
                          <button
                            onClick={() => setShowTemplatePicker(!showTemplatePicker)}
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ background: showTemplatePicker ? 'rgba(255, 155, 133, 0.12)' : 'transparent', color: showTemplatePicker ? '#FF9B85' : '#6B6570' }}
                          >
                            <Layout className="w-4 h-4" />
                          </button>
                        </Tooltip>

                        {showTemplatePicker && (
                          <SlideTemplatePicker
                            currentTemplateId={currentSlides[currentSlide]?.templateId}
                            onSelectTemplate={handleTemplateChange}
                            onApplyToAll={handleApplyTemplateToAll}
                            onClose={() => setShowTemplatePicker(false)}
                          />
                        )}
                      </div>

                      <div className="relative">
                        <Tooltip title="Frames">
                          <button
                            onClick={() => setShowFrameSelector(!showFrameSelector)}
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ background: showFrameSelector ? 'rgba(255, 155, 133, 0.12)' : 'transparent', color: showFrameSelector ? '#FF9B85' : '#6B6570' }}
                          >
                            <Frame className="w-4 h-4" />
                          </button>
                        </Tooltip>

                        {/* Frame Dropdown */}
                        {showFrameSelector && (
                          <div className="absolute top-full mt-2 right-0 rounded-xl p-3 z-50 min-w-[250px] max-h-[400px] overflow-hidden flex flex-col" style={{ background: '#FFFEFB', boxShadow: '0 10px 50px rgba(255, 155, 133, 0.15)', border: '1px solid rgba(255, 155, 133, 0.12)' }}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold uppercase" style={{ color: '#9B959F' }}>Frame Shape</span>
                              <button onClick={() => setShowFrameSelector(false)}>
                                <X className="w-4 h-4" style={{ color: '#9B959F' }} />
                              </button>
                            </div>

                            <div className="space-y-1 overflow-y-auto pr-1">
                              {frameOptions.map((frame) => (
                                <button
                                  key={frame.value}
                                  onClick={() => handleFrameChange(frame.value)}
                                  className="w-full flex items-start gap-2 px-3 py-2 rounded-lg transition text-left"
                                  style={{ color: '#3D3B40' }}
                                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 155, 133, 0.06)'; }}
                                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                                >
                                  <span className="text-lg mt-0.5 flex-shrink-0">{frame.icon}</span>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-semibold">{frame.label}</div>
                                    <div className="text-xs truncate" style={{ color: '#9B959F' }}>{frame.description}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="relative">
                        <Tooltip title="Graphics">
                          <button
                            onClick={() => setShowGraphicsDropdown(!showGraphicsDropdown)}
                            className="p-1.5 rounded-lg transition-colors"
                            style={{ background: showGraphicsDropdown ? 'rgba(184, 169, 217, 0.15)' : 'transparent', color: showGraphicsDropdown ? '#B8A9D9' : '#6B6570' }}
                          >
                            <Palette className="w-4 h-4" />
                          </button>
                        </Tooltip>

                        {/* Graphics Dropdown */}
                        {showGraphicsDropdown && (
                          <div className="absolute top-full mt-2 right-0 rounded-xl p-3 z-50 w-64" style={{ background: '#FFFEFB', boxShadow: '0 10px 50px rgba(184, 169, 217, 0.15)', border: '1px solid rgba(184, 169, 217, 0.15)' }}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold uppercase" style={{ color: '#9B959F' }}>Select Graphic</span>
                              <button onClick={() => setShowGraphicsDropdown(false)}>
                                <X className="w-4 h-4" style={{ color: '#9B959F' }} />
                              </button>
                            </div>
                            <div className="grid grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                              {GRAPHIC_ASSETS.map((graphic) => (
                                <button
                                  key={graphic.name}
                                  onClick={() => handleGraphicAdd(graphic.path)}
                                  className="flex flex-col items-center p-1.5 rounded-lg transition group aspect-square justify-center"
                                  style={{ background: '#FFF8F3', border: '1px solid rgba(255, 155, 133, 0.1)' }}
                                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FF9B85'; e.currentTarget.style.background = 'rgba(255, 155, 133, 0.06)'; }}
                                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 155, 133, 0.1)'; e.currentTarget.style.background = '#FFF8F3'; }}
                                  title={graphic.name}
                                >
                                  <img
                                    src={graphic.path}
                                    alt={graphic.name}
                                    className="max-w-full max-h-full object-contain"
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="w-px h-4 mx-1" style={{ background: 'rgba(184, 169, 217, 0.2)' }} />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => slideshowId ? handleUpdateSlideShow() : setShowCreateModal(true)}
                        className="p-2 rounded-xl hover:shadow-md transition-all duration-200"
                        style={{ background: '#FFFEFB', border: '1px solid rgba(158, 186, 168, 0.3)' }}
                        title="Save changes"
                      >
                        <Save className="w-4 h-4" style={{ color: '#7B9A85' }} />
                      </button>

                      <button
                        onClick={toggleFullscreen}
                        className="p-2 rounded-xl hover:shadow-md transition-all duration-200"
                        style={{ background: '#FFFEFB', border: '1px solid rgba(184, 169, 217, 0.25)' }}
                        aria-label="Toggle fullscreen"
                      >
                        <Maximize2 className="w-4 h-4" style={{ color: '#B8A9D9' }} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                {isPlaying && (
                  <LinearProgress
                    variant="determinate"
                    value={slideProgress}
                    className="rounded-full"
                    sx={{
                      height: 4,
                      backgroundColor: 'rgba(255, 155, 133, 0.1)',
                      '& .MuiLinearProgress-bar': {
                        background: 'linear-gradient(90deg, #FF9B85 0%, #FFB5A0 50%, #E8B4B8 100%)',
                        borderRadius: 2,
                      }
                    }}
                  />
                )}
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
              transition={slideshowData.slideShowMetaData.transition}
              textBackgroundColor={slideshowData.slideShowMetaData.textBackgroundColor}
              className={isFullscreen ? "relative flex-1 bg-black overflow-hidden" : ""}
              onUpdateGraphics={handleUpdateGraphics}
              onUpdateImageSettings={handleUpdateImageSettings}
              onUpdateElements={handleUpdateElements}
            />
          </div>

          {/* Keyboard Shortcuts Info */}
          {currentSlides.length > 0 && (
            <div className="mt-4 max-w-7xl mx-auto">
              <div className="rounded-2xl p-4" style={{ background: 'linear-gradient(135deg, #FFFEFB 0%, #FFF8F3 100%)', boxShadow: '0 2px 15px rgba(184, 169, 217, 0.08)', border: '1px solid rgba(184, 169, 217, 0.1)' }}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4" style={{ color: '#9B959F' }} />
                    <span className="text-sm font-medium" style={{ color: '#6B6570' }}>Keyboard Shortcuts</span>
                  </div>
                  <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-4 text-xs w-full sm:w-auto" style={{ color: '#6B6570' }}>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded-md text-xs font-medium" style={{ background: 'rgba(255, 155, 133, 0.08)', border: '1px solid rgba(255, 155, 133, 0.15)', color: '#FF9B85' }}>←</kbd> Previous
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded-md text-xs font-medium" style={{ background: 'rgba(255, 155, 133, 0.08)', border: '1px solid rgba(255, 155, 133, 0.15)', color: '#FF9B85' }}>→</kbd> Next
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded-md text-xs font-medium" style={{ background: 'rgba(184, 169, 217, 0.1)', border: '1px solid rgba(184, 169, 217, 0.15)', color: '#B8A9D9' }}>Space</kbd> Play/Pause
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded-md text-xs font-medium" style={{ background: 'rgba(158, 186, 168, 0.1)', border: '1px solid rgba(158, 186, 168, 0.15)', color: '#7B9A85' }}>F</kbd> Fullscreen
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded-md text-xs font-medium" style={{ background: 'rgba(229, 197, 144, 0.12)', border: '1px solid rgba(229, 197, 144, 0.2)', color: '#E5C590' }}>M</kbd> Mute
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals and Dialogs */}
      <CreateSlideshowModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        slideshowData={slideshowData}
        setSlideshowData={setSlideshowData}
        transitions={transitions}
        selectMedia={selectMedia}
        setSelectMedia={setSelectMedia}
        allMedia={allMedia}
        audioStates={audioStates}
        setAudioStates={setAudioStates}
        handleAddSlide={handleAddSlide}
        handleAddMusic={handleAddMusic}
        handleSubmit={handleSubmitSlideshow}
        loading={loading}
        onRefreshMedia={getAllMedia}
      />

      <EditSlideshowModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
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