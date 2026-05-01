'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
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
  Maximize2,
  Minimize2,
  Camera,
  Film,
  Volume2,
  VolumeX,
  Frame,
  Palette,
  X,
  Save,
  Layout,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RefreshCcw,
  Maximize,
  Minimize,
  Check,
  Search,
  Crop,
  Lock,
  Unlock,
  Share2,
  Copy,
  ExternalLink,
} from 'lucide-react';
// import { GRAPHIC_ASSETS } from '@/app/components/obituary/assets/GraphicAssets';
import appServiceInstance from '@/app/services/AppServices';
import { toast } from 'sonner';
import dynamic from 'next/dynamic';
import { Skeleton, LinearProgress, Tooltip } from '@mui/material';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import type {
  SlideshowMediaItem,
  SlideshowData,
  SlideGraphic,
  SlideElement,
  SlideTemplateId,
} from '@/app/types/slideshow.types';
import {
  FRAME_OPTIONS,
  FRAME_SIZE_OPTIONS,
  TRANSITION_OPTIONS,
  DEFAULT_SLIDESHOW_DATA,
  mapMediaWithText,
  getCroppedImageStyles,
} from '@/app/utils/slideshow.utils';
import { BrandingWatermark } from '@/app/components/shared/Watermark';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

// Dynamic imports with loading fallbacks (#16)
const SlideViewer = dynamic(() => import('@/app/components/slideshow/SlideViewer'), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" className="rounded-2xl" height={600} />,
});
const CreateSlideshowModal = dynamic(() => import('@/app/components/slideshow/CreateSlideshowModal'), { ssr: false });
const EditSlideshowModal = dynamic(() => import('@/app/components/slideshow/EditSlideShowModal'), { ssr: false });
const PreviewSlideshowModal = dynamic(() => import('@/app/components/slideshow/PreviewSlideshowModal'), { ssr: false });
const GalleryDialog = dynamic(() => import('@/app/components/slideshow/GalleryDialog'), { ssr: false });
const DeleteConfirmationDialog = dynamic(() => import('@/app/components/slideshow/DeleteConfirmationDialog'), { ssr: false });
const SlideTemplatePicker = dynamic(() => import('@/app/components/slideshow/templates/SlideTemplatePicker'), { ssr: false });
const ImageCropModal = dynamic(() => import('@/app/components/slideshow/ImageCropModal'), { ssr: false });

const SlideshowPage: React.FC = () => {
  usePageAccess();

  // Core state
  const [isMounted, setIsMounted] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [currentSlides, setCurrentSlides] = useState<SlideshowMediaItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slideshowData, setSlideshowData] = useState<SlideshowData>({ ...DEFAULT_SLIDESHOW_DATA });
  const [slideshowId, setSlideshowId] = useState('');
  const [allMedia, setAllMedia] = useState<SlideshowMediaItem[]>([]);

  // UI state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editSlides, setEditSlides] = useState<SlideshowMediaItem[]>([]);
  const [selectMedia, setSelectMedia] = useState('image');
  const [audioStates, setAudioStates] = useState<Record<string, { isPlaying: boolean; isMuted: boolean; currentTime: number; duration: number }>>({});
  const [openGalleryDialog, setOpenGalleryDialog] = useState(false);
  const [viewMode] = useState<'grid' | 'list' | 'filmstrip' | 'none'>('filmstrip');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [backgroundAudioRef, setBackgroundAudioRef] = useState<HTMLAudioElement | null>(null);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  // Dropdown state
  const [showFrameSelector, setShowFrameSelector] = useState(false);
  const [showGraphicsDropdown, setShowGraphicsDropdown] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [graphicsSearchQuery, setGraphicsSearchQuery] = useState('');
  // Share state
  const [publicProfileSlug, setPublicProfileSlug] = useState<string | null>(null);
  const [showShareBar, setShowShareBar] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  // Global template graphics (from Manage Templates → Graphics Library)
  const [templateGraphics, setTemplateGraphics] = useState<{ name: string; path: string }[]>([]);
  const [templateGraphicsLoading, setTemplateGraphicsLoading] = useState(false);

  // Refs
  const currentSlideRef = useRef(0);
  const slideshowContainerRef = useRef<HTMLDivElement>(null);
  const layoutButtonRef = useRef<HTMLButtonElement>(null);
  const frameButtonRef = useRef<HTMLButtonElement>(null);
  const backgroundButtonRef = useRef<HTMLButtonElement>(null);
  const graphicsButtonRef = useRef<HTMLButtonElement>(null);
  const [portalPosition, setPortalPosition] = useState({ top: 0, left: 0 });
  // Ref-based handler pattern to avoid stale closures (#7)
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  // Memoized stats (#6, #19 — single reduce instead of 4 filters)
  const stats = useMemo(() => {
    const counts = currentSlides.reduce(
      (acc, s) => {
        acc[s.fileType] = (acc[s.fileType] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    return {
      imageCount: counts.image || 0,
      textCount: counts.text || 0,
      videoCount: counts.video || 0,
      audioCount: counts.audio || 0,
      totalDuration: currentSlides.length * parseInt(slideshowData.slideShowMetaData.duration || '3'),
    };
  }, [currentSlides, slideshowData.slideShowMetaData.duration]);

  // Fresh background music URL from allMedia to avoid stale presigned URLs
  const backgroundMusicUrl = useMemo(() => {
    const bgMusic = slideshowData.slideShowMetaData.backgroundMusic;
    if (bgMusic.length === 0) return null;
    const track = bgMusic[0];
    const freshTrack = allMedia.find((m) => m._id === track._id);
    return freshTrack?.downloadUrl || track.downloadUrl;
  }, [slideshowData.slideShowMetaData.backgroundMusic, allMedia]);

  // ── Handlers (memoized to prevent child re-renders) (#17) ──

  const handleFrameChange = useCallback(
    (frameShape: string) => {
      if (currentSlides.length === 0) return;
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          newSlides[currentSlide] = { ...newSlides[currentSlide], frameShape };
        }
        return newSlides;
      });
      toast.success(`Frame applied: ${frameShape}`);
      setShowFrameSelector(false);
    },
    [currentSlide, currentSlides.length],
  );

  const handleFrameSizeChange = useCallback(
    (frameSize: 'small' | 'medium' | 'large') => {
      if (currentSlides.length === 0) return;
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          newSlides[currentSlide] = { ...newSlides[currentSlide], frameSize };
        }
        return newSlides;
      });
      toast.success(`Frame size: ${frameSize}`);
    },
    [currentSlide, currentSlides.length],
  );

  const handleGraphicAdd = useCallback(
    (graphicPath: string) => {
      if (currentSlides.length === 0) return;
      const newGraphic: SlideGraphic = {
        id: `graphic-${Date.now()}`,
        url: graphicPath,
        x: 50,
        y: 50,
        width: 100,
        height: 100,
      };
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          const currentGraphics = newSlides[currentSlide].graphics || [];
          newSlides[currentSlide] = { ...newSlides[currentSlide], graphics: [...currentGraphics, newGraphic] };
        }
        return newSlides;
      });
      toast.success('Graphic added to slide');
      setShowGraphicsDropdown(false);
    },
    [currentSlide, currentSlides.length],
  );

  const handleUpdateGraphics = useCallback(
    (graphics: SlideGraphic[]) => {
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          newSlides[currentSlide] = { ...newSlides[currentSlide], graphics };
        }
        return newSlides;
      });
    },
    [currentSlide],
  );

  const handleUpdateImageSettings = useCallback(
    (settings: { zoom?: number; rotation?: number; pan?: { x: number; y: number }; positionLocked?: boolean }) => {
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          const existing = newSlides[currentSlide].imageSettings ?? { zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } };
          newSlides[currentSlide] = {
            ...newSlides[currentSlide],
            imageSettings: { ...existing, ...settings },
          };
        }
        return newSlides;
      });
    },
    [currentSlide],
  );

  const handleUpdateCrop = useCallback(
    async (result: { croppedImageBlob: Blob }) => {
      const slide = currentSlides[currentSlide];
      if (!slide || slide.fileType !== 'image') return;
      setLoading(true);
      setShowCropModal(false);
      try {
        const formData = new FormData();
        const file = new File([result.croppedImageBlob], `cropped-${Date.now()}.jpg`, { type: 'image/jpeg' });
        formData.append('title', slide.title || 'Cropped image');
        formData.append('description', 'Cropped from slideshow');
        formData.append('contentType', 'image');
        formData.append('file', file);
        const response = await appServiceInstance.addMedia(formData);
        if (response?.status !== 200 && response?.status !== 201) {
          toast.error(response?.data?.message || 'Failed to upload cropped image');
          return;
        }
        const uploaded = response?.data?.data;
        const downloadUrl = uploaded?.downloadUrl || uploaded?.url || uploaded?.file?.downloadUrl;
        const newId = uploaded?._id;
        if (!downloadUrl || !newId) {
          toast.error('Upload succeeded but could not get image URL');
          return;
        }
        const newSlide: SlideshowMediaItem = {
          ...slide,
          _id: newId,
          downloadUrl,
          title: uploaded?.title ?? slide.title,
          fileType: 'image',
          crop: undefined,
        };
        setCurrentSlides((prev) => {
          const next = [...prev];
          next[currentSlide] = newSlide;
          return next;
        });
        setSlideshowData((prev) => ({
          ...prev,
          mediaIds: prev.mediaIds.map((m, i) => (i === currentSlide ? newSlide : m)),
        }));
        toast.success('Image cropped and replaced (like mobile gallery)');
      } catch (err: unknown) {
        console.error('Crop upload failed:', err);
        toast.error('Failed to save cropped image');
      } finally {
        setLoading(false);
      }
    },
    [currentSlide, currentSlides],
  );

  const handleTemplateChange = useCallback(
    (templateId: SlideTemplateId) => {
      if (currentSlides.length === 0) return;
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          // Clear elements when changing template to prevent overlap
          newSlides[currentSlide] = {
            ...newSlides[currentSlide],
            templateId,
            elements: []
          };
        }
        return newSlides;
      });
      toast.success(`Layout applied: ${templateId}`);
      setShowTemplatePicker(false);
    },
    [currentSlide, currentSlides.length],
  );

  const handleRemoveTemplate = useCallback(() => {
    if (currentSlides.length === 0) return;
    setCurrentSlides((prev) => {
      const newSlides = [...prev];
      if (newSlides[currentSlide]) {
        newSlides[currentSlide] = {
          ...newSlides[currentSlide],
          templateId: undefined,
          elements: []
        };
      }
      return newSlides;
    });
    toast.success('Layout removed');
    setShowTemplatePicker(false);
  }, [currentSlide, currentSlides.length]);

  const handleBackgroundColorChange = useCallback(
    (backgroundColor: string) => {
      if (currentSlides.length === 0) return;
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          newSlides[currentSlide] = { ...newSlides[currentSlide], backgroundColor };
        }
        return newSlides;
      });
    },
    [currentSlide, currentSlides.length],
  );

  const handleApplyTemplateToAll = useCallback(
    (templateId: SlideTemplateId) => {
      if (currentSlides.length === 0) return;
      setCurrentSlides((prev) => prev.map((slide) => ({ ...slide, templateId, elements: [] })));
      toast.success('Layout applied to all slides');
      setShowTemplatePicker(false);
    },
    [currentSlides.length],
  );

  const handleUpdateElements = useCallback(
    (elements: SlideElement[]) => {
      setCurrentSlides((prev) => {
        const newSlides = [...prev];
        if (newSlides[currentSlide]) {
          newSlides[currentSlide] = { ...newSlides[currentSlide], elements };
        }
        return newSlides;
      });
    },
    [currentSlide],
  );

  // Navigation (#17 — memoized)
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
    setIsPlaying((prev) => {
      const willPlay = !prev;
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

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      slideshowContainerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  const handleSelectSlide = useCallback((index: number) => {
    if (index >= 0) {
      setCurrentSlide(index);
      currentSlideRef.current = index;
      setSlideProgress(0);
    }
  }, []);

  // Modal handlers
  const handleCreateSlideshow = useCallback(() => setShowCreateModal(true), []);
  const handleEditSlideshow = useCallback(() => {
    setEditSlides([...currentSlides]);
    setShowEditModal(true);
  }, [currentSlides]);
  const handleViewSlideshow = useCallback(() => {
    setShowPreviewModal(true);
    setIsPlaying(false);
  }, []);

  const deleteSlide = useCallback((index: number) => {
    setCurrentSlides((prev) => {
      const newSlides = [...prev];
      newSlides.splice(index, 1);
      return newSlides;
    });
    if (currentSlideRef.current >= index && currentSlideRef.current > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  }, []);

  const handleRemoveSlide = useCallback((index: number) => {
    setEditSlides((prev) => {
      const newSlides = [...prev];
      newSlides.splice(index, 1);
      return newSlides;
    });
  }, []);

  // Media handlers — gallery-only selection (no direct upload)
  const handleAddSlide = useCallback(
    (item: SlideshowMediaItem) => {
      if (item.fileType !== 'image' && item.fileType !== 'text') {
        toast.error('Only images and text can be added as slides');
        return;
      }

      // Add default image settings for images (50% zoom as requested)
      const itemWithDefaults = item.fileType === 'image' ? {
        ...item,
        imageSettings: item.imageSettings || { zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } }
      } : item;

      setSlideshowData((prev) => ({
        ...prev,
        mediaIds: prev.mediaIds.some((e) => e._id === item._id)
          ? prev.mediaIds.map((e) => (e._id === item._id ? itemWithDefaults : e))
          : [...prev.mediaIds, itemWithDefaults],
      }));
    },
    [],
  );

  const handleAddMusic = useCallback((item: SlideshowMediaItem) => {
    setSlideshowData((prev) => ({
      ...prev,
      slideShowMetaData: {
        ...prev.slideShowMetaData,
        backgroundMusic: prev.slideShowMetaData.backgroundMusic.some((e) => e._id === item._id) ? [] : [item],
      },
    }));
  }, []);

  // ── API calls ──

  const getAllMedia = useCallback(async () => {
    try {
      const response = await appServiceInstance.getAllMedia({ limit: 1000 });
      if (response?.status === 200) {
        setAllMedia(response?.data?.data?.files || []);
      }
    } catch (err: any) {
      if (err?.response?.status !== 401 && err?.response?.status !== 403) {
        toast.error(err.message || 'Failed to fetch media');
      }
    }
  }, []);

  const handleGetSlideShow = useCallback(async () => {
    try {
      const response = await appServiceInstance.getContent();
      if (response?.status === 200) {
        const slideshow = response?.data?.data?.content?.find((e: any) => e.type === 'slideshow');
        if (slideshow) {
          const mediaWithText = mapMediaWithText(slideshow.mediaIds || [], slideshow.slideshowMetaData);
          setCurrentSlides(mediaWithText);
          setSlideshowId(slideshow._id || '');
          setSlideshowData((prev) => ({
            ...prev,
            title: slideshow.title || '',
            description: slideshow.description || '',
            mediaIds: mediaWithText,
            slideShowMetaData: {
              ...(slideshow.slideshowMetaData || prev.slideShowMetaData),
              textBackgroundColor:
                slideshow.slideshowMetaData?.textBackgroundColor ||
                prev.slideShowMetaData?.textBackgroundColor ||
                '#0d1324',
              textColor: slideshow.slideshowMetaData?.textColor ?? prev.slideShowMetaData?.textColor ?? '#ffffff',
              fontWeight: slideshow.slideshowMetaData?.fontWeight ?? prev.slideShowMetaData?.fontWeight ?? 'normal',
              fontStyle: slideshow.slideshowMetaData?.fontStyle ?? prev.slideShowMetaData?.fontStyle ?? 'normal',
            },
          }));
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch slideshow');
    }
  }, []);

  const handleSubmitSlideshow = useCallback(async () => {
    setLoading(true);
    const payload = {
      title: slideshowData.title,
      description: slideshowData.description,
      mediaIds: slideshowData.mediaIds.map((e) => ({
        _id: e._id,
        slideText: e.slideText || undefined,
        frameShape: e.frameShape || undefined,
        frameSize: e.frameSize || undefined,
        graphics: e.graphics || undefined,
        imageSettings: e.imageSettings || undefined,
        crop: e.crop || undefined,
        templateId: e.templateId || undefined,
        elements: e.elements || undefined,
        backgroundColor: e.backgroundColor || undefined,
      })),
      type: 'slideshow',
      slideshowMetaData: {
        ...slideshowData.slideShowMetaData,
        media: slideshowData.mediaIds.map((e) => ({
          mediaId: e._id,
          text: e.slideText,
          frameShape: e.frameShape,
          frameSize: e.frameSize,
          graphics: e.graphics,
          imageSettings: e.imageSettings,
          crop: e.crop,
          templateId: e.templateId,
          elements: e.elements,
          backgroundColor: e.backgroundColor,
        })),
      },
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
    } finally {
      setLoading(false);
    }
  }, [slideshowData, handleGetSlideShow]);

  const handleUpdateSlideShow = useCallback(async () => {
    if (!slideshowId) return;
    setLoading(true);
    // Use editSlides when edit modal is open, otherwise use currentSlides
    const slidesToSave = showEditModal && editSlides.length > 0 ? editSlides : currentSlides;
    const payload = {
      title: slideshowData.title,
      description: slideshowData.description,
      mediaIds: slidesToSave.map((e) => ({
        _id: e._id,
        slideText: e.slideText || undefined,
        frameShape: e.frameShape || undefined,
        frameSize: e.frameSize || undefined,
        graphics: e.graphics || undefined,
        imageSettings: e.imageSettings || undefined,
        crop: e.crop || undefined,
        templateId: e.templateId || undefined,
        elements: e.elements || undefined,
        backgroundColor: e.backgroundColor || undefined,
      })),
      type: 'slideshow',
      slideshowMetaData: {
        ...slideshowData.slideShowMetaData,
        media: slidesToSave.map((e) => ({
          mediaId: e._id,
          text: e.slideText,
          frameShape: e.frameShape,
          frameSize: e.frameSize,
          graphics: e.graphics,
          imageSettings: e.imageSettings,
          crop: e.crop,
          templateId: e.templateId,
          elements: e.elements,
          backgroundColor: e.backgroundColor,
        })),
      },
    };
    try {
      const response = await appServiceInstance.updateContent(slideshowId, payload);
      if (response?.status === 200) {
        toast.success('Slideshow updated successfully!');
        await handleGetSlideShow();
        setEditSlides([]);
        setShowEditModal(false);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update slideshow');
    } finally {
      setLoading(false);
    }
  }, [slideshowId, showEditModal, editSlides, currentSlides, slideshowData, handleGetSlideShow]);

  const handleDeleteSlideshow = useCallback(async () => {
    if (!slideshowId) return;
    setLoading(true);
    try {
      const response = await appServiceInstance.deleteContent(slideshowId);
      if (response?.status === 200) {
        toast.success('Slideshow deleted successfully!');
        setShowDeleteDialog(false);
        // (#4) Reset state instead of window.location.reload()
        setCurrentSlides([]);
        setSlideshowId('');
        setSlideshowData({ ...DEFAULT_SLIDESHOW_DATA });
        setEditSlides([]);
        setCurrentSlide(0);
        setIsPlaying(false);
        setSlideProgress(0);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete slideshow');
    } finally {
      setLoading(false);
    }
  }, [slideshowId]);

  // ── Effects ──

  // Fetch public profile slug for sharing
  useEffect(() => {
    const fetchSlug = async () => {
      try {
        const res = await appServiceInstance.getUserInfo();
        if (res?.status === 200) {
          const slug = res?.data?.data?.publicProfileSlug || res?.data?.publicProfileSlug;
          if (slug) setPublicProfileSlug(slug);
        }
      } catch { /* ignore */ }
    };
    fetchSlug();
  }, []);

  // (#3) Parallel fetches on mount with Promise.all
  useEffect(() => {
    Promise.all([getAllMedia(), handleGetSlideShow()]).finally(() => setIsMounted(true));
  }, [getAllMedia, handleGetSlideShow]);

  // Fullscreen change
  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // (#7) Keyboard handler using refs for stable listener — no re-bind on state changes
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;

      switch (e.key) {
        case 'ArrowLeft':
          handlePrevSlide();
          break;
        case 'ArrowRight':
          handleNextSlide();
          break;
        case ' ':
          e.preventDefault();
          togglePlayPause();
          break;
        case 'f':
          toggleFullscreen();
          break;
        case 'm':
          setIsMuted((prev) => !prev); // functional setState — no stale closure
          break;
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handlePrevSlide, handleNextSlide, togglePlayPause, toggleFullscreen]);

  // Auto-play with progress
  useEffect(() => {
    if (!isPlaying || currentSlides.length === 0) {
      setSlideProgress(0);
      return;
    }
    const duration = parseInt(slideshowData.slideShowMetaData.duration) * 1000;
    const intervalTime = 50;
    let slideStartTime = Date.now();
    let currentSlideIndex = currentSlideRef.current;

    const progressInterval = setInterval(() => {
      if (currentSlideRef.current !== currentSlideIndex) {
        currentSlideIndex = currentSlideRef.current;
        slideStartTime = Date.now();
        setSlideProgress(0);
        return;
      }
      const elapsed = Date.now() - slideStartTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setSlideProgress(newProgress);

      if (newProgress >= 100) {
        const nextIndex = currentSlideIndex === currentSlides.length - 1 ? 0 : currentSlideIndex + 1;
        currentSlideIndex = nextIndex;
        currentSlideRef.current = nextIndex;
        setCurrentSlide(nextIndex);
        setSlideProgress(0);
        slideStartTime = Date.now();
      }
    }, intervalTime);

    return () => clearInterval(progressInterval);
  }, [isPlaying, currentSlides.length, slideshowData.slideShowMetaData.duration]);

  // Initialize audio states
  useEffect(() => {
    const initialAudioStates = allMedia.reduce(
      (acc, item) => ({ ...acc, [item._id]: { isPlaying: false, isMuted: false, currentTime: 0, duration: 0 } }),
      {},
    );
    setAudioStates(initialAudioStates);
  }, [allMedia]);

  // (#10) Hydrate slides with fresh URLs — use media IDs as dependency key
  const allMediaIds = useMemo(() => allMedia.map((m) => m._id).join(','), [allMedia]);
  const currentSlideIds = useMemo(() => currentSlides.map((m) => m._id).join(','), [currentSlides]);

  useEffect(() => {
    if (allMedia.length === 0 || currentSlides.length === 0) return;

    let changed = false;
    const hydratedSlides = currentSlides.map((slide) => {
      const fresh = allMedia.find((m) => m._id === slide._id);
      if (fresh && fresh.downloadUrl && fresh.downloadUrl !== slide.downloadUrl) {
        changed = true;
        return { ...slide, downloadUrl: fresh.downloadUrl };
      }
      return slide;
    });

    if (changed) {
      setCurrentSlides(hydratedSlides);
      setSlideshowData((prev) => ({ ...prev, mediaIds: hydratedSlides }));
      if (editSlides.length > 0) {
        setEditSlides((prev) =>
          prev.map((slide) => {
            const hydrated = hydratedSlides.find((h) => h._id === slide._id);
            return hydrated ? { ...slide, downloadUrl: hydrated.downloadUrl } : slide;
          }),
        );
      }
    }

    // Hydrate background music URLs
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
          slideShowMetaData: { ...prev.slideShowMetaData, backgroundMusic: hydratedMusic },
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allMediaIds, currentSlideIds]);

  // Fetch global template graphics when Graphics dropdown is opened
  useEffect(() => {
    if (!showGraphicsDropdown) return;
    const fetchGraphics = async () => {
      setTemplateGraphicsLoading(true);
      try {
        const response = await appServiceInstance.getAllTemplateGraphics({ templateType: 'global' });
        if (response?.status === 200 && response.data?.data?.graphics) {
          setTemplateGraphics(
            response.data.data.graphics.map((g: { name?: string; originalName?: string; fileName?: string; url?: string }) => ({
              name: g.name ?? g.originalName ?? g.fileName ?? 'Graphic',
              path: g.url ?? '',
            })).filter((g: { path: string }) => g.path)
          );
        } else {
          setTemplateGraphics([]);
        }
      } catch (error) {
        console.error('Failed to fetch template graphics:', error);
        setTemplateGraphics([]);
      } finally {
        setTemplateGraphicsLoading(false);
      }
    };
    fetchGraphics();
  }, [showGraphicsDropdown]);

  // Update portal position when any toolbar dropdown opens (for Layout, Frame, Background, Graphics)
  useEffect(() => {
    if (showTemplatePicker && layoutButtonRef.current) {
      const r = layoutButtonRef.current.getBoundingClientRect();
      setPortalPosition({ top: r.bottom + 8, left: r.left });
    } else if (showFrameSelector && frameButtonRef.current) {
      const r = frameButtonRef.current.getBoundingClientRect();
      setPortalPosition({ top: r.bottom + 8, left: r.left });
    } else if (showColorPicker && backgroundButtonRef.current) {
      const r = backgroundButtonRef.current.getBoundingClientRect();
      setPortalPosition({ top: r.bottom + 8, left: r.left });
    } else if (showGraphicsDropdown && graphicsButtonRef.current) {
      const r = graphicsButtonRef.current.getBoundingClientRect();
      setPortalPosition({ top: r.bottom + 8, left: r.left });
    }
  }, [showTemplatePicker, showFrameSelector, showColorPicker, showGraphicsDropdown]);

  // Combined list: template graphics first, then static GRAPHIC_ASSETS (same shape { name, path })
  const allGraphicsForSlideshow = useMemo(() => {
    const fromApi = templateGraphics.map((g) => ({ name: g.name, path: g.path }));
    // const fromStatic = GRAPHIC_ASSETS.map((g) => ({ name: g.name, path: g.path }));
    return [...fromApi];
  }, [templateGraphics]);

  // Background music playback
  useEffect(() => {
    if (backgroundAudioRef && slideshowData.slideShowMetaData.backgroundMusic.length > 0) {
      if (isPlaying && hasUserInteracted) {
        backgroundAudioRef.play().catch(() => { });
      } else {
        backgroundAudioRef.pause();
      }
    }
  }, [isPlaying, hasUserInteracted, backgroundAudioRef, slideshowData.slideShowMetaData.backgroundMusic.length]);

  // Mute background music when current slide is audio/video
  useEffect(() => {
    if (backgroundAudioRef && currentSlides.length > 0) {
      const currentSlideData = currentSlides[currentSlide];
      const shouldMute = currentSlideData?.fileType === 'audio' || currentSlideData?.fileType === 'video' || isMuted;
      backgroundAudioRef.muted = shouldMute;
    }
  }, [currentSlide, currentSlides, isMuted, backgroundAudioRef]);

  // ── Render ──

  return (
    <div className="min-h-screen p-3 sm:p-4 md:p-6" style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 40%, #F7F9FB 100%)' }}>
      {/* Background Music Audio Element */}
      {backgroundMusicUrl && allMedia.length > 0 && (
        <audio ref={setBackgroundAudioRef} src={backgroundMusicUrl} loop playsInline preload="metadata" />
      )}

      {/* Header */}
      <div className="rounded-xl px-3 sm:px-4 py-2.5 mb-3 max-w-7xl mx-auto flex items-center gap-3" style={{ background: '#FFFFFF', boxShadow: '0 1px 8px rgba(66, 85, 134, 0.06)', border: '1px solid rgba(66, 85, 134, 0.08)' }}>
        <div className="p-1.5 rounded-lg flex-shrink-0" style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)' }}>
          <Film className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-sm sm:text-base font-bold truncate" style={{ color: '#3D3B40' }}>
              {slideshowData.title || 'Slideshow Studio'}
            </h1>
            {slideshowId && (
              <div className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: '#6B6570' }}>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: 'rgba(66, 85, 134, 0.06)' }}>
                  <Image className="w-3 h-3" style={{ color: '#425586' }} />
                  {stats.imageCount}
                </span>
                <span className="opacity-40">·</span>
                <span>{stats.totalDuration}s</span>
                <span className="opacity-40">·</span>
                <span className="capitalize">{slideshowData.slideShowMetaData.transition}</span>
                {slideshowData.slideShowMetaData.backgroundMusic.length > 0 && (
                  <>
                    <span className="opacity-40">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Music className="w-3 h-3" />
                      {slideshowData.slideShowMetaData.backgroundMusic.length}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
          {slideshowData.description && slideshowId && (
            <p className="text-xs truncate mt-0.5 hidden lg:block" style={{ color: '#9B959F' }}>{slideshowData.description}</p>
          )}
        </div>

        {!slideshowId ? (
          <button
            onClick={handleCreateSlideshow}
            className="flex-shrink-0 px-4 py-1.5 text-white rounded-lg text-sm font-medium flex items-center gap-1.5 hover:shadow-md transition-all"
            style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)' }}
            aria-label="Create new slideshow"
          >
            <Plus className="w-3.5 h-3.5" /> Create
          </button>
        ) : (
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={handleEditSlideshow} className="p-1.5 rounded-lg hover:bg-gray-50 transition" style={{ border: '1px solid rgba(66, 85, 134, 0.12)' }} aria-label="Edit slideshow"><Edit2 className="w-3.5 h-3.5" style={{ color: '#425586' }} /></button>
            {/* <button onClick={handleViewSlideshow} className="p-1.5 rounded-lg hover:bg-gray-50 transition" style={{ border: '1px solid rgba(66, 85, 134, 0.12)' }} aria-label="View slideshow"><Eye className="w-3.5 h-3.5" style={{ color: '#7B68EE' }} /></button> */}
            {publicProfileSlug && (
              <div className="relative">
                <button
                  onClick={() => { setShowShareBar(!showShareBar); setShareLinkCopied(false); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md"
                  style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)', color: '#fff' }}
                  aria-label="Share Memories"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share Memories</span>
                </button>
                {showShareBar && (
                  <div className="absolute right-0 top-full mt-2 z-50 bg-white border border-gray-200 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-4 w-[340px] animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-4 rounded-full" style={{ background: 'linear-gradient(135deg, #425586, #4A90E2)' }} />
                        <span className="text-[11px] font-bold text-gray-800 tracking-wider uppercase">Share Memories</span>
                      </div>
                      <button
                        onClick={() => setShowShareBar(false)}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-500 mb-3">Share this slideshow with anyone using the link below.</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-600 truncate font-mono">
                        {`${typeof window !== 'undefined' ? window.location.origin : ''}/public/slideshow/${publicProfileSlug}`}
                      </div>
                      <button
                        onClick={() => {
                          const url = `${window.location.origin}/public/slideshow/${publicProfileSlug}`;
                          navigator.clipboard.writeText(url);
                          setShareLinkCopied(true);
                          toast.success('Link copied to clipboard!');
                          setTimeout(() => setShareLinkCopied(false), 2000);
                        }}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white transition-all hover:opacity-90 active:scale-95 flex-shrink-0"
                        style={{ background: shareLinkCopied ? '#10B981' : 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)' }}
                      >
                        {shareLinkCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {shareLinkCopied ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                    <a
                      href={`/public/slideshow/${publicProfileSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 mt-3 w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-all"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Preview in new tab
                    </a>
                  </div>
                )}
              </div>
            )}
            <button onClick={() => setShowDeleteDialog(true)} className="p-1.5 rounded-lg hover:bg-gray-50 transition" style={{ border: '1px solid rgba(66, 85, 134, 0.12)' }} aria-label="Delete slideshow"><Trash2 className="w-3.5 h-3.5" style={{ color: '#ef4444' }} /></button>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      {!slideshowId ? (
        <div className="rounded-2xl p-6 sm:p-10 max-w-7xl mx-auto" style={{ background: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 100%)', boxShadow: '0 2px 20px rgba(66, 85, 134, 0.08)', border: '1px solid rgba(66, 85, 134, 0.12)' }}>
          <div className="text-center max-w-lg mx-auto">
            <div className="mb-4 sm:mb-6">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto relative" style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 50%, #7B68EE 100%)', boxShadow: '0 8px 32px rgba(66, 85, 134, 0.25)' }}>
                <Camera className="w-7 h-7 sm:w-9 sm:h-9 text-white" />
                <div className="absolute -inset-1.5 rounded-full animate-pulse-slow" style={{ border: '2px solid rgba(66, 85, 134, 0.2)' }} />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: '#3D3B40', fontFamily: 'var(--font-playfair-display, Georgia, serif)' }}>No Slideshow Yet</h3>
            <p className="text-sm sm:text-base mb-4 sm:mb-6" style={{ color: '#6B6570' }}>Create your first slideshow to showcase your memories with beautiful transitions and music</p>
            <button
              onClick={handleCreateSlideshow}
              className="w-full sm:w-auto px-8 py-3.5 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)', boxShadow: '0 4px 14px rgba(66, 85, 134, 0.3)' }}
              aria-label="Create new slideshow"
            >
              <span className="hidden sm:inline">Create Your First Slideshow</span>
              <span className="sm:hidden">Create Slideshow</span>
            </button>
          </div>
        </div>
      ) : (
       <div className="flex flex-col h-[calc(100vh-140px)] max-w-[1600px] mx-auto overflow-hidden rounded-2xl border bg-white shadow-xl">
          {/* PowerPoint Ribbon/Toolbar */}
          <div className="flex items-center p-2 border-b bg-[#F3F2F1] relative z-[0]">
            <div className="flex items-center gap-1.5 px-3 py-1 border-r border-gray-300 shrink-0">
              <button
                onClick={handlePrevSlide}
                className="p-1.5 rounded hover:bg-white transition-colors"
                title="Previous Slide"
              >
                <SkipBack className="w-4 h-4 text-gray-700" />
              </button>
              <button
                onClick={togglePlayPause}
                className="flex items-center gap-2 px-4 py-1.5 text-white rounded-lg text-xs font-bold hover:shadow-lg hover:opacity-90 transition-all active:scale-95 tracking-wide"
                style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)', boxShadow: '0 2px 10px rgba(66, 85, 134, 0.2)' }}
                title={isPlaying ? 'Pause' : 'Start Slideshow'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {isPlaying ? 'PAUSE' : 'PLAY'}
              </button>
              <button
                onClick={handleNextSlide}
                className="p-1.5 rounded hover:bg-white transition-colors"
                title="Next Slide"
              >
                <SkipForward className="w-4 h-4 text-gray-700" />
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto min-w-0">
            <div className="flex items-center gap-2 px-3 border-r border-gray-300 shrink-0">
              <div className="relative">
                <button
                  ref={layoutButtonRef}
                  onClick={() => {
                    setShowTemplatePicker(!showTemplatePicker);
                    setShowFrameSelector(false);
                    setShowColorPicker(false);
                    setShowGraphicsDropdown(false);
                  }}
                  className={`flex flex-col items-center justify-center w-16 h-14 rounded transition-all duration-200 ${showTemplatePicker ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.1)] border border-gray-200' : 'hover:bg-white/50 border border-transparent'}`}
                >
                  <Layout className="w-5 h-5 text-[#d83b01]" />
                  <span className="text-[10px] mt-1 font-medium text-gray-600">Layout</span>
                </button>
                {typeof document !== 'undefined' && showTemplatePicker && createPortal(
                  <div className="fixed z-[9999]" style={{ top: portalPosition.top, left: portalPosition.left }}>
                    <SlideTemplatePicker
                      currentTemplateId={currentSlides[currentSlide]?.templateId}
                      onSelectTemplate={handleTemplateChange}
                      onRemoveTemplate={handleRemoveTemplate}
                      onApplyToAll={handleApplyTemplateToAll}
                      onClose={() => setShowTemplatePicker(false)}
                    />
                  </div>,
                  document.body
                )}
              </div>

              <div className="relative">
                <button
                  ref={frameButtonRef}
                  onClick={() => {
                    setShowFrameSelector(!showFrameSelector);
                    setShowTemplatePicker(false);
                    setShowColorPicker(false);
                    setShowGraphicsDropdown(false);
                  }}
                  className={`flex flex-col items-center justify-center w-16 h-14 rounded transition-all duration-200 ${showFrameSelector ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.1)] border border-gray-200' : 'hover:bg-white/50 border border-transparent'}`}
                >
                  <Frame className="w-5 h-5 text-[#0078d4]" />
                  <span className="text-[10px] mt-1 font-medium text-gray-600">Frame</span>
                </button>
                {typeof document !== 'undefined' && showFrameSelector && createPortal(
                  <div className="fixed z-[9999] mt-1 p-4 bg-white border border-gray-200 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.18)] w-[300px] animate-in fade-in zoom-in duration-200 origin-top-left" style={{ top: portalPosition.top, left: portalPosition.left }}>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-4 bg-[#0078d4] rounded-full" />
                        <span className="text-[11px] font-bold text-gray-800 tracking-wider">IMAGE FRAME</span>
                      </div>
                      <button
                        onClick={() => setShowFrameSelector(false)}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Frame size</span>
                        <div className="flex gap-2 mt-2">
                          {FRAME_SIZE_OPTIONS.map((size) => (
                            <button
                              key={size.value}
                              onClick={() => handleFrameSizeChange(size.value)}
                              className={`flex-1 px-2 py-2 rounded-lg text-[11px] font-medium transition-all ${(currentSlides[currentSlide]?.frameSize ?? 'medium') === size.value
                                ? 'bg-[#0078d4] text-white border border-[#0078d4]'
                                : 'bg-gray-100 text-gray-600 border border-transparent hover:bg-gray-200'}`}
                            >
                              {size.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Frame style</span>
                        <div className="space-y-1 max-h-56 overflow-y-auto pr-1 no-scrollbar mt-2">
                          {FRAME_OPTIONS.map((frame) => (
                            <button
                              key={frame.value}
                              onClick={() => handleFrameChange(frame.value)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left ${currentSlides[currentSlide]?.frameShape === frame.value
                                ? 'bg-blue-50 text-[#0078d4] border border-blue-100 shadow-sm'
                                : 'hover:bg-gray-50 text-gray-700 border border-transparent hover:border-gray-100'
                                }`}
                            >
                              <span className="text-xl flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
                                {frame.icon}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="text-[11px] font-bold uppercase tracking-tight">{frame.label}</div>
                                <div className="text-[10px] text-gray-500 truncate">{frame.description}</div>
                              </div>
                              {currentSlides[currentSlide]?.frameShape === frame.value && (
                                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-[#0078d4] flex items-center justify-center shadow-sm">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>,
                  document.body
                )}
              </div>

              <div className="relative">
                <button
                  ref={backgroundButtonRef}
                  onClick={() => {
                    setShowColorPicker(!showColorPicker);
                    setShowTemplatePicker(false);
                    setShowFrameSelector(false);
                    setShowGraphicsDropdown(false);
                  }}
                  className={`flex flex-col items-center justify-center w-16 h-14 rounded transition-all duration-200 ${showColorPicker ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.1)] border border-gray-200' : 'hover:bg-white/50 border border-transparent'}`}
                >
                  <Palette className="w-5 h-5 text-[#0078d4]" />
                  <span className="text-[10px] mt-1 font-medium text-gray-600">Background</span>
                </button>
                {typeof document !== 'undefined' && showColorPicker && createPortal(
                  <div className="fixed z-[9999] mt-1 p-4 bg-white border border-gray-200 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.18)] w-[280px] animate-in fade-in zoom-in duration-200 origin-top-left" style={{ top: portalPosition.top, left: portalPosition.left }}>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-4 bg-[#0078d4] rounded-full" />
                        <span className="text-[11px] font-bold text-gray-800 tracking-wider">SLIDE BACKGROUND</span>
                      </div>
                      <button
                        onClick={() => setShowColorPicker(false)}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      {/* Solid Colors Section */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Preset Colors</span>
                        <div className="grid grid-cols-5 gap-2">
                          {[
                            { hex: '#000000', name: 'Black' },
                            { hex: '#808080', name: 'Gray' },
                            { hex: '#2563EB', name: 'Blue' },
                            { hex: '#38BDF8', name: 'Light blue' },
                            { hex: '#10B981', name: 'Emerald green' },
                            { hex: '#A78BFA', name: 'Lavender' },
                            { hex: '#7C3AED', name: 'Purple' },
                            { hex: '#DB2777', name: 'Pink' },
                            { hex: '#DC2626', name: 'Red' },
                            { hex: '#F59E0B', name: 'Golden yellow' },
                          ].map(color => (
                            <Tooltip key={color.hex} title={color.name} arrow>
                              <button
                                onClick={() => handleBackgroundColorChange(color.hex)}
                                className={`w-9 h-9 rounded-lg border-2 transition-all hover:scale-110 active:scale-95 shadow-sm ${currentSlides[currentSlide]?.backgroundColor === color.hex ? 'border-[#0078d4] ring-2 ring-[#0078d4]/20' : 'border-transparent hover:border-gray-200'}`}
                                style={{ backgroundColor: color.hex }}
                              />
                            </Tooltip>
                          ))}
                        </div>
                      </div>

                      {/* Custom Color Picker & Hex Input */}
                      <div className="space-y-2 pt-2 border-t border-gray-100">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Custom Color</span>
                        <div className="flex items-center gap-2">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                            <input
                              type="color"
                              value={currentSlides[currentSlide]?.backgroundColor?.startsWith('#') ? currentSlides[currentSlide]?.backgroundColor : '#ffffff'}
                              onChange={(e) => handleBackgroundColorChange(e.target.value)}
                              className="absolute inset-[-5px] w-[calc(100%+10px)] h-[calc(100%+10px)] cursor-pointer"
                            />
                          </div>
                          <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-mono">#</span>
                            <input
                              type="text"
                              value={(currentSlides[currentSlide]?.backgroundColor || '').replace('#', '')}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9A-Fa-f]/g, '').slice(0, 6);
                                if (val.length === 6 || val.length === 3) {
                                  handleBackgroundColorChange(`#${val}`);
                                } else {
                                  // Update valid hex logic here if needed
                                }
                              }}
                              placeholder="FFFFFF"
                              className="w-full pl-6 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#0078d4] focus:border-[#0078d4] transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-2">
                        <button
                          onClick={() => handleBackgroundColorChange('')}
                          className="w-full py-2.5 text-[10px] font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg border border-gray-200 transition-all uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                          <Palette className="w-3.5 h-3.5" />
                          Clear Background
                        </button>
                      </div>
                    </div>
                  </div>,
                  document.body
                )}
              </div>

              <div className="relative">
                <button
                  ref={graphicsButtonRef}
                  onClick={() => {
                    setShowGraphicsDropdown(!showGraphicsDropdown);
                    setShowTemplatePicker(false);
                    setShowFrameSelector(false);
                    setShowColorPicker(false);
                  }}
                  className={`flex flex-col items-center justify-center w-16 h-14 rounded transition-all duration-200 ${showGraphicsDropdown ? 'bg-white shadow-[0_2px_8px_rgba(0,0,0,0.1)] border border-gray-200' : 'hover:bg-white/50 border border-transparent'}`}
                >
                  <Image className="w-5 h-5 text-[#107c10]" />
                  <span className="text-[10px] mt-1 font-medium text-gray-600">Graphics</span>
                </button>
                {typeof document !== 'undefined' && showGraphicsDropdown && createPortal(
                  <div className="fixed z-[9999] mt-1 p-4 bg-white border border-gray-200 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.18)] w-[320px] animate-in fade-in zoom-in duration-200 origin-top-left" style={{ top: portalPosition.top, left: portalPosition.left }}>
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-4 bg-[#107c10] rounded-full" />
                        <span className="text-[11px] font-bold text-gray-800 tracking-wider">INSERT GRAPHIC</span>
                      </div>
                      <button
                        onClick={() => {
                          setShowGraphicsDropdown(false);
                          setGraphicsSearchQuery('');
                        }}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    </div>

                    {/* Search Bar */}
                    <div className="mb-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input
                          type="text"
                          value={graphicsSearchQuery}
                          onChange={(e) => setGraphicsSearchQuery(e.target.value)}
                          placeholder="Search graphics..."
                          className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#107c10] focus:border-[#107c10] transition-all placeholder:text-gray-400"
                        />
                        {graphicsSearchQuery && (
                          <button
                            onClick={() => setGraphicsSearchQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full transition-colors"
                          >
                            <X className="w-3 h-3 text-gray-500" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-3 max-h-80 overflow-y-auto p-1 no-scrollbar">
                      {templateGraphicsLoading ? (
                        <div className="col-span-4 flex items-center justify-center py-8">
                          <div className="w-8 h-8 border-2 border-[#107c10] border-t-transparent rounded-full animate-spin" />
                          <span className="ml-2 text-xs text-gray-500">Loading graphics...</span>
                        </div>
                      ) : (
                        allGraphicsForSlideshow
                          .filter((graphic) =>
                            graphic.name.toLowerCase().includes(graphicsSearchQuery.toLowerCase())
                          )
                          .map((graphic) => (
                            <button
                              key={`${graphic.path}-${graphic.name}`}
                              onClick={() => handleGraphicAdd(graphic.path)}
                              className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all duration-200 hover:scale-105 active:scale-95 group"
                              title={graphic.name}
                            >
                              <div className="w-12 h-12 flex items-center justify-center bg-gray-50 rounded-lg group-hover:bg-white transition-colors shadow-sm">
                                <img src={graphic.path} alt={graphic.name} className="max-w-[70%] max-h-[70%] object-contain" referrerPolicy="no-referrer" crossOrigin="anonymous" />
                              </div>
                              <span className="text-[9px] text-gray-500 font-bold truncate w-full text-center uppercase tracking-tight">{graphic.name}</span>
                            </button>
                          ))
                      )}
                      {!templateGraphicsLoading && allGraphicsForSlideshow.filter((graphic) =>
                        graphic.name.toLowerCase().includes(graphicsSearchQuery.toLowerCase())
                      ).length === 0 && (
                          <div className="col-span-4 text-center py-8 text-gray-400">
                            <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-xs">No graphics found</p>
                          </div>
                        )}
                    </div>
                  </div>,
                  document.body
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 shrink-0">
              <button
                onClick={handleUpdateSlideShow}
                disabled={loading}
                className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white/50 border border-transparent transition-all duration-200 disabled:opacity-50"
              >
                <Save className={`w-5 h-5 ${loading ? 'animate-spin' : 'text-[#5c2d91]'}`} />
                <span className="text-[10px] mt-1 font-medium text-gray-600">Save</span>
              </button>
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white/50 border border-transparent transition-all duration-200"
              >
                <Trash2 className="w-5 h-5 text-red-600" />
                <span className="text-[10px] mt-1 font-medium text-gray-600">Delete</span>
              </button>
            </div>

            <div className="flex-1 shrink-0 min-w-[8px]" />

            {/* Transform & View Controls (Top Right) */}
            {currentSlides[currentSlide]?.fileType === 'image' && !currentSlides[currentSlide]?.templateId && (
              <div className="flex items-center gap-1 px-3 border-l border-gray-300 shrink-0">
                <div className="flex items-center gap-0.5 mr-2">
                  <Tooltip title="Zoom Out">
                    <button
                      onClick={() => {
                        const current = currentSlides[currentSlide].imageSettings || { zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } };
                        handleUpdateImageSettings({ ...current, zoom: Math.max(current.zoom - 0.25, 0.5) });
                      }}
                      className="p-1.5 rounded hover:bg-white transition-colors text-gray-600"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                  </Tooltip>

                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.05"
                    value={currentSlides[currentSlide].imageSettings?.zoom || 0.5}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      const current = currentSlides[currentSlide].imageSettings || { zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } };
                      handleUpdateImageSettings({ ...current, zoom: val });
                    }}
                    className="w-16 sm:w-24 h-1 bg-gray-300 rounded-full appearance-none cursor-pointer accent-[#425586]"
                  />

                  <Tooltip title="Zoom In">
                    <button
                      onClick={() => {
                        const current = currentSlides[currentSlide].imageSettings || { zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } };
                        handleUpdateImageSettings({ ...current, zoom: Math.min(current.zoom + 0.25, 3) });
                      }}
                      className="p-1.5 rounded hover:bg-white transition-colors text-gray-600"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </Tooltip>
                </div>

                <div className="flex items-center gap-1">
                  <Tooltip title="Rotate">
                    <button
                      onClick={() => {
                        const current = currentSlides[currentSlide].imageSettings || { zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } };
                        handleUpdateImageSettings({ ...current, rotation: (current.rotation + 90) % 360 });
                      }}
                      className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                    >
                      <RotateCw className="w-5 h-5" />
                      <span className="text-[10px] mt-1 font-medium">Rotate</span>
                    </button>
                  </Tooltip>

                  <Tooltip title="Crop image">
                    <button
                      onClick={() => setShowCropModal(true)}
                      className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                    >
                      <Crop className="w-5 h-5" />
                      <span className="text-[10px] mt-1 font-medium">Crop</span>
                    </button>
                  </Tooltip>

                  <Tooltip title={currentSlides[currentSlide]?.imageSettings?.positionLocked ? 'Unlock image position' : 'Lock image position'}>
                    <button
                      onClick={() => {
                        const current = currentSlides[currentSlide]?.imageSettings;
                        handleUpdateImageSettings({ positionLocked: !current?.positionLocked });
                        toast.success(current?.positionLocked ? 'Position unlocked' : 'Position locked');
                      }}
                      className={`flex flex-col items-center justify-center w-16 h-14 rounded transition-all ${currentSlides[currentSlide]?.imageSettings?.positionLocked ? 'bg-[#425586]/15 text-[#425586]' : 'hover:bg-white text-gray-600'}`}
                    >
                      {currentSlides[currentSlide]?.imageSettings?.positionLocked ? (
                        <Lock className="w-5 h-5" />
                      ) : (
                        <Unlock className="w-5 h-5" />
                      )}
                      <span className="text-[10px] mt-1 font-medium">{currentSlides[currentSlide]?.imageSettings?.positionLocked ? 'Locked' : 'Lock'}</span>
                    </button>
                  </Tooltip>

                  <Tooltip title="Reset View">
                    <button
                      onClick={() => {
                        handleUpdateImageSettings({ zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } });
                      }}
                      className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                    >
                      <RefreshCcw className="w-5 h-5" />
                      <span className="text-[10px] mt-1 font-medium">Reset</span>
                    </button>
                  </Tooltip>

                  <Tooltip title="Fill (Crop to Fit)">
                    <button
                      onClick={() => {
                        handleUpdateImageSettings({ zoom: 1.5, rotation: 0, pan: { x: 0, y: 0 } });
                      }}
                      className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                    >
                      <Maximize className="w-5 h-5" />
                      <span className="text-[10px] mt-1 font-medium">Fill</span>
                    </button>
                  </Tooltip>

                  <Tooltip title="Fit (Show All)">
                    <button
                      onClick={() => {
                        handleUpdateImageSettings({ zoom: 0.5, rotation: 0, pan: { x: 0, y: 0 } });
                      }}
                      className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                    >
                      <Minimize className="w-5 h-5" />
                      <span className="text-[10px] mt-1 font-medium">Fit</span>
                    </button>
                  </Tooltip>
                </div>

                <div className="flex flex-col items-start min-w-[50px] ml-1 pl-3 border-l border-gray-200">
                  <span className="text-[9px] text-gray-400 font-black uppercase tracking-wider leading-none mb-1">Zoom</span>
                  <span className="text-[#425586] text-[12px] font-bold tabular-nums">
                    {Math.round((currentSlides[currentSlide].imageSettings?.zoom || 0.5) * 100)}%
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1 px-3 border-l border-gray-300 shrink-0">
              <Tooltip title="Toggle Fullscreen">
                <button
                  onClick={toggleFullscreen}
                  className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span className="text-[10px] mt-1 font-medium">Screen</span>
                </button>
              </Tooltip>
              <Tooltip title={isMuted ? 'Unmute' : 'Mute'}>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="flex flex-col items-center justify-center w-16 h-14 rounded hover:bg-white transition-all text-gray-600"
                >
                  {isMuted ? <VolumeX className="w-5 h-5 text-red-500" /> : <Volume2 className="w-5 h-5" />}
                  <span className="text-[10px] mt-1 font-medium">{isMuted ? 'Unmute' : 'Volume'}</span>
                </button>
              </Tooltip>
            </div>
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden bg-[#E1DFDD]">
            {/* Sidebar Thumbnails */}
            <div className="w-[180px] bg-[#F3F2F1] border-r overflow-y-auto no-scrollbar flex flex-col p-2 gap-3">
              {currentSlides.map((slide, index) => (
                <div key={slide._id + index} className="flex gap-2">
                  <div className="text-[10px] font-medium text-gray-500 w-4 pt-1 text-right">
                    {index + 1}
                  </div>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectSlide(index)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectSlide(index);
                      }
                    }}
                    className={`relative flex-1 group aspect-video rounded border-2 cursor-pointer transition-all overflow-hidden ${currentSlide === index ? 'border-[#d83b01] shadow-md ring-1 ring-[#d83b01]' : 'border-gray-300 hover:border-gray-400 bg-white'}`}
                  >
                    <div className="w-full h-full relative">
                      {slide.fileType === 'image' && (
                        <div
                          className="w-full h-full"
                          style={{ backgroundColor: slide.backgroundColor || 'white' }}
                        >
                          {slide.crop && slide.crop.width > 0 && slide.crop.height > 0 ? (
                            (() => {
                              const { wrapperStyle, innerStyle } = getCroppedImageStyles(slide.crop);
                              return (
                                <div style={{ ...wrapperStyle, width: '100%', height: '100%' }}>
                                  <div style={innerStyle}>
                                    <img src={getAccessibleImageUrl(slide.downloadUrl) || ''} className="w-full h-full object-cover" alt="" />
                                  </div>
                                </div>
                              );
                            })()
                          ) : (
                            <img src={getAccessibleImageUrl(slide.downloadUrl) || ''} className="w-full h-full object-contain" alt="" />
                          )}
                        </div>
                      )}
                      {slide.fileType === 'text' && (
                        <div className="w-full h-full flex items-center justify-center p-1 bg-gray-50 text-[6px] text-center overflow-hidden">
                          {slide.textContent}
                        </div>
                      )}
                      {slide.fileType === 'video' && (
                        <div className="w-full h-full flex items-center justify-center bg-black">
                          <Play className="w-4 h-4 text-white opacity-50" />
                        </div>
                      )}
                      {currentSlide === index && isPlaying && (
                        <div className="absolute bottom-0 left-0 h-0.5 bg-[#d83b01] transition-all duration-100" style={{ width: `${slideProgress}%` }} />
                      )}

                      {/* Delete button only on hover */}
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteSlide(index); }}
                        className="absolute top-1 right-1 p-0.5 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-2 h-2" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <button
                onClick={handleEditSlideshow}
                className="flex flex-col items-center justify-center gap-1 p-4 border-2 border-dashed border-gray-300 rounded hover:border-gray-400 hover:bg-gray-50 transition-all text-gray-500"
              >
                <Plus className="w-5 h-5" />
                <span className="text-[10px] font-medium">Add Slides</span>
              </button>
            </div>

            {/* Main Stage */}
            <div className="flex-1 relative flex flex-col bg-[#E1DFDD] overflow-hidden">
              <div
                ref={slideshowContainerRef}
                className={`w-full h-full flex items-center justify-center ${isFullscreen ? 'fixed inset-0 z-50 bg-black' : ''}`}
              >
                <div className={`shadow-2xl bg-white w-full aspect-video relative overflow-hidden ${isFullscreen ? 'max-w-none' : 'rounded-sm'}`}>
                  <SlideViewer
                    slides={currentSlides}
                    currentSlide={currentSlide}
                    onPrevSlide={handlePrevSlide}
                    onNextSlide={handleNextSlide}
                    onSelectSlide={handleSelectSlide}
                    viewMode="none"
                    isPlaying={isPlaying}
                    onTogglePlay={togglePlayPause}
                    transition={slideshowData.slideShowMetaData.transition}
                    textBackgroundColor={slideshowData.slideShowMetaData.textBackgroundColor}
                    fontFamily={slideshowData.slideShowMetaData.fontFamily}
                    textColor={slideshowData.slideShowMetaData.textColor}
                    fontWeight={slideshowData.slideShowMetaData.fontWeight}
                    fontStyle={slideshowData.slideShowMetaData.fontStyle}
                    className="w-full h-full"
                    onUpdateGraphics={handleUpdateGraphics}
                    onUpdateImageSettings={handleUpdateImageSettings}
                    onUpdateElements={handleUpdateElements}
                    isFullscreen={isFullscreen}
                  />
                  {currentSlide === currentSlides.length - 1 && (
                    <BrandingWatermark className="absolute bottom-6 right-6 z-[100]" showMusicBlurb={true} />
                  )}

                </div>

                {/* Fullscreen Controls Overlay */}
                {isFullscreen && currentSlides.length > 0 && (
                  <div className="absolute bottom-0 left-0 right-0 z-[60] flex flex-col items-center pb-6 pointer-events-none">
                    {/* Progress bar */}
                    {isPlaying && (
                      <div className="w-full max-w-2xl mb-3 px-8 pointer-events-none">
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-white/80 rounded-full transition-all duration-100"
                            style={{ width: `${slideProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="pointer-events-auto flex items-center gap-3 bg-black/60 backdrop-blur-md rounded-full px-5 py-3 shadow-2xl border border-white/10">
                      <button
                        onClick={handlePrevSlide}
                        className="p-2 rounded-full hover:bg-white/15 transition-colors text-white"
                        title="Previous Slide"
                      >
                        <SkipBack className="w-5 h-5" />
                      </button>

                      <button
                        onClick={togglePlayPause}
                        className="p-3 rounded-full text-white transition-all hover:scale-105 active:scale-95"
                        style={{ background: 'linear-gradient(135deg, #425586 0%, #4A90E2 100%)' }}
                        title={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                      </button>

                      <button
                        onClick={handleNextSlide}
                        className="p-2 rounded-full hover:bg-white/15 transition-colors text-white"
                        title="Next Slide"
                      >
                        <SkipForward className="w-5 h-5" />
                      </button>

                      <div className="w-px h-6 bg-white/20 mx-1" />

                      <span className="text-white/80 text-sm font-medium tabular-nums min-w-[60px] text-center">
                        {currentSlide + 1} / {currentSlides.length}
                      </span>

                      <div className="w-px h-6 bg-white/20 mx-1" />

                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-2 rounded-full hover:bg-white/15 transition-colors text-white"
                        title={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={toggleFullscreen}
                        className="p-2 rounded-full hover:bg-white/15 transition-colors text-white"
                        title="Exit Fullscreen"
                      >
                        <Minimize2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Presenter Notes / Status Bar Placeholder */}
              {!isFullscreen && (
                <div className="absolute bottom-4 left-0 right-0 px-8 flex justify-between items-center">
                  <div className="flex items-center gap-4 text-[11px] font-medium text-gray-600 bg-white/50 backdrop-blur-sm px-3 py-1.5 rounded-full border border-gray-200 shadow-sm">
                    <span className="flex items-center gap-1"><Image className="w-3 h-3" /> {stats.imageCount} Images</span>
                    <span className="w-px h-3 bg-gray-300" />
                    <span>{stats.totalDuration} Seconds Total</span>
                    <span className="w-px h-3 bg-gray-300" />
                    <span className="capitalize">{slideshowData.slideShowMetaData.transition} Transition</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateSlideshowModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        slideshowData={slideshowData}
        setSlideshowData={setSlideshowData}
        transitions={TRANSITION_OPTIONS as any}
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
        deleteSlide={handleRemoveSlide}
        setOpenGalleryDialog={setOpenGalleryDialog}
        setShowDeleteDialog={setShowDeleteDialog}
        handleUpdate={handleUpdateSlideShow}
        loading={loading}
        allData={slideshowData}
        setAllData={setSlideshowData}
      />

      <PreviewSlideshowModal
        isOpen={showPreviewModal}
        onClose={() => { setShowPreviewModal(false); setIsPlaying(false); }}
        slideshowData={slideshowData}
        currentSlides={currentSlides}
        backgroundMusic={slideshowData.slideShowMetaData.backgroundMusic}
      />

      <DeleteConfirmationDialog isOpen={showDeleteDialog} onClose={() => setShowDeleteDialog(false)} handleDelete={handleDeleteSlideshow} loading={loading} />

      {currentSlides[currentSlide]?.fileType === 'image' && (
        <ImageCropModal
          isOpen={showCropModal}
          onClose={() => setShowCropModal(false)}
          imageUrl={currentSlides[currentSlide]?.downloadUrl || ''}
          initialCrop={currentSlides[currentSlide]?.crop ?? null}
          onApply={handleUpdateCrop}
        />
      )}

      <GalleryDialog isOpen={openGalleryDialog} onClose={() => setOpenGalleryDialog(false)} selectMedia={selectMedia} setSelectMedia={setSelectMedia} allMedia={allMedia} editSlides={editSlides} setEditSlides={setEditSlides} />
    </div>
  );
};

export default SlideshowPage;
