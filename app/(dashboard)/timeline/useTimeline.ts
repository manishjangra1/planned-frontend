'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import dayjs from 'dayjs';
import appServiceInstance from '@/app/services/AppServices';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import { useDebounce } from '@/app/hooks/useDebounce';
import { useMediaManagement } from '@/app/hooks/useMediaManagement';
import {
  TimelineItem,
  TimelineFormData,
  MediaItem,
  DEFAULT_FORM_DATA,
  getMediaItemsFromTimelineItem,
  validateImage,
  validateVideo,
} from './timeline.types';

export function useTimeline() {
  usePageAccess();

  // ── Core Data ────────────────────────────────────────────────────────
  const [timelineData, setTimelineData] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // ── Search / Filter / Sort ───────────────────────────────────────────
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'timeline' | 'grid' | 'list'>('timeline');

  // ── Create Form ──────────────────────────────────────────────────────
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<TimelineFormData>({ ...DEFAULT_FORM_DATA });
  const [selectedDate, setSelectedDate] = useState('');

  // ── Edit / Update ────────────────────────────────────────────────────
  const [isEdit, setIsEdit] = useState<string | null>(null);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [editData, setEditData] = useState<Partial<TimelineItem>>({});

  // ── Delete ───────────────────────────────────────────────────────────
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedId, setSelectedId] = useState('');

  // ── Media Upload ─────────────────────────────────────────────────────
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [deletedImages, setDeletedImages] = useState<string[]>([]);
  const [deleteVideo, setDeleteVideo] = useState(false);

  // ── Slideshow ────────────────────────────────────────────────────────
  const [slideshowIndices, setSlideshowIndices] = useState<Map<string, number>>(new Map());

  // ── Fullscreen Modal ─────────────────────────────────────────────────
  const [isFullscreenModalOpen, setIsFullscreenModalOpen] = useState(false);
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState(0);
  const [allTimelineImages, setAllTimelineImages] = useState<MediaItem[]>([]);

  // ── Gallery Modal ────────────────────────────────────────────────────
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [selectedGalleryItems, setSelectedGalleryItems] = useState<any[]>([]);
  const [confirmedGalleryItems, setConfirmedGalleryItems] = useState<any[]>([]);
  const [galleryPage, setGalleryPage] = useState(1);
  const [activeTab, setActiveTab] = useState('');

  // ── Refs ──────────────────────────────────────────────────────────────
  const mediaSectionRef = useRef<HTMLDivElement>(null);
  const [scrollToMediaOnOpen, setScrollToMediaOnOpen] = useState(false);

  // ── Gallery Hook ──────────────────────────────────────────────────────
  const {
    filteredMedia,
    getAllMedia,
    allLoading: mediaLoading,
  } = useMediaManagement();

  // ── Derived Data ──────────────────────────────────────────────────────

  const filteredAndSortedData = useMemo(() => {
    let filtered = [...timelineData];

    if (debouncedSearchTerm) {
      const term = debouncedSearchTerm.toLowerCase();
      filtered = filtered.filter(
        item =>
          item.heading.toLowerCase().includes(term) ||
          item.title.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term)
      );
    }

    if (filterCategory !== 'all') {
      filtered = filtered.filter(item => item.category === filterCategory);
    }

    if (filterYear !== 'all') {
      filtered = filtered.filter(item => item.year.toString() === filterYear);
    }

    filtered.sort((a, b) =>
      sortOrder === 'asc' ? a.year - b.year : b.year - a.year
    );

    return filtered;
  }, [timelineData, debouncedSearchTerm, filterCategory, filterYear, sortOrder]);

  const availableYears = useMemo(() => {
    const years = new Set(timelineData.map(item => item.year));
    return Array.from(years).sort((a, b) => b - a);
  }, [timelineData]);

  const stats = useMemo(() => {
    const years = filteredAndSortedData.map(item => item.year);
    const yearSpan = years.length > 0 ? Math.max(...years) - Math.min(...years) : 0;
    const highlights = filteredAndSortedData.filter(item => item.isHighlight).length;
    const categoryCount = new Set(filteredAndSortedData.map(item => item.category)).size;
    return { yearSpan, highlights, categoryCount };
  }, [filteredAndSortedData]);

  // ── Media Helpers ─────────────────────────────────────────────────────

  const clearMediaState = useCallback(() => {
    imagePreviews.forEach(url => URL.revokeObjectURL(url));
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setSelectedImages([]);
    setSelectedVideo(null);
    setImagePreviews([]);
    setVideoPreview(null);
    setDeletedImages([]);
    setDeleteVideo(false);
  }, [imagePreviews, videoPreview]);

  const handleImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles: File[] = [];
    const previews: string[] = [];
    let errorCount = 0;

    files.forEach(file => {
      const error = validateImage(file);
      if (error) {
        toast.error(`${file.name}: ${error}`);
        errorCount++;
        return;
      }
      validFiles.push(file);
      previews.push(URL.createObjectURL(file));
    });

    if (validFiles.length > 0) {
      setSelectedImages(prev => [...prev, ...validFiles]);
      setImagePreviews(prev => [...prev, ...previews]);
      toast.success(
        validFiles.length === 1
          ? 'Image added successfully!'
          : `${validFiles.length} images added successfully!`
      );
    } else if (errorCount > 0) {
      toast.error(`Failed to add ${errorCount} image(s). Please check file requirements.`);
    }

    e.target.value = '';
  }, []);

  const handleVideoSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateVideo(file);
    if (error) {
      toast.error(error);
      e.target.value = '';
      return;
    }

    setSelectedVideo(file);
    setVideoPreview(URL.createObjectURL(file));
    e.target.value = '';
  }, []);

  const removeImage = useCallback((index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const removeVideo = useCallback(() => {
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setSelectedVideo(null);
    setVideoPreview(null);
  }, [videoPreview]);

  const removeExistingImage = useCallback((index: number) => {
    if (!editData.images || !Array.isArray(editData.images)) return;

    const imageToDelete = editData.images[index];
    let imageUrl: string | null = null;
    if (typeof imageToDelete === 'string') imageUrl = imageToDelete;
    else if (imageToDelete?.downloadUrl) imageUrl = imageToDelete.downloadUrl;
    else if (imageToDelete?.url) imageUrl = imageToDelete.url;

    if (imageUrl) setDeletedImages(prev => [...prev, imageUrl!]);

    const updatedImages = editData.images.filter((_, i) => i !== index) as TimelineItem['images'];
    setEditData(prev => ({
      ...prev,
      images: updatedImages && updatedImages.length > 0 ? updatedImages : undefined,
    }));
  }, [editData.images]);

  const removeExistingVideo = useCallback(() => {
    setDeleteVideo(true);
    setEditData(prev => ({ ...prev, video: undefined }));
  }, []);

  // ── Gallery Helpers ───────────────────────────────────────────────────

  const handleGallerySelectionToggle = useCallback((item: any) => {
    setSelectedGalleryItems(prev =>
      prev.find(i => i._id === item._id)
        ? prev.filter(i => i._id !== item._id)
        : [...prev, item]
    );
  }, []);

  const confirmGallerySelection = useCallback(() => {
    const newItems = [...confirmedGalleryItems];
    selectedGalleryItems.forEach(item => {
      if (!newItems.find(i => i._id === item._id)) newItems.push(item);
    });
    setConfirmedGalleryItems(newItems);
    setGalleryModalOpen(false);
    toast.success(`${selectedGalleryItems.length} images selected from gallery`);
    setSelectedGalleryItems([]);
  }, [confirmedGalleryItems, selectedGalleryItems]);

  const removeConfirmedGalleryItem = useCallback((index: number) => {
    setConfirmedGalleryItems(prev => prev.filter((_, i) => i !== index));
  }, []);

  // ── Slideshow Helpers ─────────────────────────────────────────────────

  const handleNextSlide = useCallback((itemId: string, totalItems: number) => {
    setSlideshowIndices(prev => {
      const newMap = new Map(prev);
      newMap.set(itemId, ((newMap.get(itemId) || 0) + 1) % totalItems);
      return newMap;
    });
  }, []);

  const handlePrevSlide = useCallback((itemId: string, totalItems: number) => {
    setSlideshowIndices(prev => {
      const newMap = new Map(prev);
      newMap.set(itemId, ((newMap.get(itemId) || 0) - 1 + totalItems) % totalItems);
      return newMap;
    });
  }, []);

  const setSlideIndex = useCallback((itemId: string, index: number) => {
    setSlideshowIndices(prev => {
      const newMap = new Map(prev);
      newMap.set(itemId, index);
      return newMap;
    });
  }, []);

  // ── Fullscreen Modal ──────────────────────────────────────────────────

  const openFullscreenModal = useCallback(
    (itemId: string, currentSlideIndex: number) => {
      const milestoneItem = timelineData.find(item => item._id === itemId);
      if (!milestoneItem) return;

      const milestoneImages = getMediaItemsFromTimelineItem(milestoneItem);
      if (milestoneImages.length === 0) return;

      setAllTimelineImages(milestoneImages);
      setFullscreenImageIndex(Math.min(currentSlideIndex, milestoneImages.length - 1));
      setIsFullscreenModalOpen(true);
    },
    [timelineData]
  );

  // ── Date Handling ─────────────────────────────────────────────────────

  const handleDateChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value) {
      const date = dayjs(value);
      setFormData(prev => ({ ...prev, year: date.year(), month: date.format('MMMM') }));
      setSelectedDate(value);
    } else {
      setSelectedDate('');
    }
  }, []);

  // ── CRUD Operations ───────────────────────────────────────────────────

  const getTimeLine = useCallback(async () => {
    try {
      const response = await appServiceInstance.getTimeline();
      if (response?.status === 200) {
        setTimelineData(response?.data?.data?.moments || []);
      } else {
        toast.error(response?.data?.message || 'Failed to fetch timeline data');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch timeline data');
    } finally {
      setInitialLoading(false);
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!formData.heading.trim()) { toast.error('Heading is required'); return; }
      if (!formData.title.trim()) { toast.error('Title is required'); return; }
      if (!selectedDate) { toast.error('Please select a year'); return; }

      setLoading(true);
      try {
        const fd = new FormData();
        fd.append('heading', formData.heading);
        fd.append('title', formData.title);
        fd.append('description', formData.description);
        fd.append('year', dayjs(selectedDate).year().toString());
        fd.append('month', formData.month);
        fd.append('category', formData.category);
        fd.append('isHighlight', formData.isHighlight.toString());

        selectedImages.forEach(image => fd.append('images', image));
        if (selectedVideo) fd.append('video', selectedVideo);

        if (confirmedGalleryItems.length > 0) {
          fd.append('media', JSON.stringify(confirmedGalleryItems.map(item => ({ mediaId: item._id }))));
        }

        const response = await appServiceInstance.createTimeline(fd);
        if (response?.status === 201) {
          toast.success('Timeline milestone added successfully!');
          await getTimeLine();
          setFormData({ ...DEFAULT_FORM_DATA });
          setSelectedDate('');
          clearMediaState();
          setConfirmedGalleryItems([]);
          setShowForm(false);
        } else {
          toast.error(response?.data?.message || 'Failed to add timeline item');
        }
      } catch (err: any) {
        toast.error(err.message || 'Failed to add timeline item');
      } finally {
        setLoading(false);
      }
    },
    [formData, selectedDate, selectedImages, selectedVideo, confirmedGalleryItems, clearMediaState, getTimeLine]
  );

  const handleDeleteTimeline = useCallback(async () => {
    if (loading || !selectedId) {
      setOpenDeleteDialog(false);
      return;
    }

    setLoading(true);
    try {
      const response = await appServiceInstance.deleteTimeline(selectedId);
      if (response?.status === 200) {
        toast.success('Timeline milestone removed successfully');
        await getTimeLine();
      } else {
        toast.error(response?.data?.message || 'Failed to delete timeline item');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete timeline item');
    } finally {
      setLoading(false);
      setOpenDeleteDialog(false);
    }
  }, [loading, selectedId, getTimeLine]);

  const handleUpdateTimeline = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!isEdit) return;

      setLoading(true);
      try {
        const fd = new FormData();
        fd.append('heading', editData.heading || '');
        fd.append('title', editData.title || '');
        fd.append('description', editData.description || '');
        if (editData.year) fd.append('year', editData.year.toString());
        if (editData.month) fd.append('month', editData.month);
        fd.append('category', editData.category || 'other');
        fd.append('isHighlight', (editData.isHighlight || false).toString());

        // Gallery media
        if (confirmedGalleryItems.length > 0) {
          fd.append('media', JSON.stringify(confirmedGalleryItems.map(item => ({ mediaId: item._id }))));
        } else {
          fd.append('media', JSON.stringify([]));
        }

        // Existing images (preserve non-deleted)
        if (editData.images && Array.isArray(editData.images) && editData.images.length > 0) {
          editData.images.forEach((img: any) => {
            let imageUrl: string | null = null;
            if (typeof img === 'string') imageUrl = img;
            else if (img?.downloadUrl) imageUrl = img.downloadUrl;
            else if (img?.url) imageUrl = img.url;
            if (imageUrl && !deletedImages.includes(imageUrl)) {
              fd.append('existingImages[]', imageUrl);
            }
          });
        }

        // Deleted images
        deletedImages.forEach(url => fd.append('deletedImages[]', url));

        // Existing video
        if (editData.video && !deleteVideo) {
          let videoUrl: string | null = null;
          if (typeof editData.video === 'string') videoUrl = editData.video;
          else if (editData.video?.downloadUrl) videoUrl = editData.video.downloadUrl;
          else if (editData.video?.url) videoUrl = editData.video.url;
          if (videoUrl) fd.append('existingVideo', videoUrl);
        }

        if (deleteVideo) fd.append('deleteVideo', 'true');

        // New files
        selectedImages.forEach(image => fd.append('images', image));
        if (selectedVideo) fd.append('video', selectedVideo);

        const response = await appServiceInstance.updateTimeline(isEdit, fd);
        if (response?.status === 200) {
          toast.success('Timeline milestone updated successfully!');
          await getTimeLine();
          clearMediaState();
          setConfirmedGalleryItems([]);
          setIsEdit(null);
          setEditData({});
          setUpdateOpen(false);
        } else {
          toast.error(response?.data?.message || 'Failed to update timeline item');
        }
      } catch (err: any) {
        toast.error(err.message || 'Failed to update timeline item');
      } finally {
        setLoading(false);
      }
    },
    [isEdit, editData, confirmedGalleryItems, deletedImages, deleteVideo, selectedImages, selectedVideo, clearMediaState, getTimeLine]
  );

  // ── Edit Opener ───────────────────────────────────────────────────────

  const openEditModal = useCallback(
    (item: TimelineItem, scrollToMedia = false) => {
      clearMediaState();
      setIsEdit(item._id);
      setEditData(item);
      setConfirmedGalleryItems(item.media?.map((m: any) => m.mediaId).filter(Boolean) || []);
      setUpdateOpen(true);
      if (scrollToMedia) setScrollToMediaOnOpen(true);
    },
    [clearMediaState]
  );

  const closeEditModal = useCallback(() => {
    clearMediaState();
    setConfirmedGalleryItems([]);
    setUpdateOpen(false);
    setEditData({});
  }, [clearMediaState]);

  const openDeleteConfirm = useCallback((id: string) => {
    setSelectedId(id);
    setOpenDeleteDialog(true);
  }, []);

  const closeCreateForm = useCallback(() => {
    clearMediaState();
    setConfirmedGalleryItems([]);
    setShowForm(false);
  }, [clearMediaState]);

  // ── Effects ───────────────────────────────────────────────────────────

  // Initial data load
  useEffect(() => { getTimeLine(); }, [getTimeLine]);

  // Gallery modal data
  useEffect(() => {
    if (galleryModalOpen) getAllMedia();
  }, [galleryModalOpen]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => URL.revokeObjectURL(url));
      if (videoPreview) URL.revokeObjectURL(videoPreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fullscreen modal keyboard navigation
  useEffect(() => {
    if (!isFullscreenModalOpen) return;
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreenModalOpen(false);
      else if (e.key === 'ArrowLeft')
        setFullscreenImageIndex(prev => (prev > 0 ? prev - 1 : allTimelineImages.length - 1));
      else if (e.key === 'ArrowRight')
        setFullscreenImageIndex(prev => (prev < allTimelineImages.length - 1 ? prev + 1 : 0));
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFullscreenModalOpen, allTimelineImages.length]);

  // Scroll to media section when opening update form
  useEffect(() => {
    if (updateOpen && scrollToMediaOnOpen && mediaSectionRef.current) {
      setTimeout(() => {
        mediaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setScrollToMediaOnOpen(false);
      }, 500);
    }
  }, [updateOpen, scrollToMediaOnOpen]);

  // ── Return ────────────────────────────────────────────────────────────

  return {
    // Data
    timelineData,
    filteredAndSortedData,
    availableYears,
    stats,
    loading,
    initialLoading,

    // Search / Filter
    searchTerm,
    setSearchTerm,
    filterCategory,
    setFilterCategory,
    filterYear,
    setFilterYear,
    sortOrder,
    setSortOrder,
    viewMode,
    setViewMode,

    // Create form
    showForm,
    setShowForm,
    formData,
    setFormData,
    selectedDate,
    handleDateChange,
    handleSubmit,
    closeCreateForm,

    // Edit / Update
    isEdit,
    updateOpen,
    editData,
    setEditData,
    openEditModal,
    closeEditModal,
    handleUpdateTimeline,

    // Delete
    openDeleteDialog,
    setOpenDeleteDialog,
    openDeleteConfirm,
    handleDeleteTimeline,

    // Media upload
    selectedImages,
    selectedVideo,
    imagePreviews,
    videoPreview,
    deletedImages,
    deleteVideo,
    handleImageSelect,
    handleVideoSelect,
    removeImage,
    removeVideo,
    removeExistingImage,
    removeExistingVideo,
    clearMediaState,

    // Slideshow
    slideshowIndices,
    handleNextSlide,
    handlePrevSlide,
    setSlideIndex,

    // Fullscreen
    isFullscreenModalOpen,
    setIsFullscreenModalOpen,
    fullscreenImageIndex,
    setFullscreenImageIndex,
    allTimelineImages,
    openFullscreenModal,

    // Gallery modal
    galleryModalOpen,
    setGalleryModalOpen,
    selectedGalleryItems,
    confirmedGalleryItems,
    galleryPage,
    setGalleryPage,
    activeTab,
    setActiveTab,
    filteredMedia,
    mediaLoading,
    handleGallerySelectionToggle,
    confirmGallerySelection,
    removeConfirmedGalleryItem,

    // Refs
    mediaSectionRef,
  };
}
