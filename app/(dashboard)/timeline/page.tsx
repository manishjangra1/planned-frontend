'use client';

import InputWithLabel from '@/app/components/ui/InputWithLabel';
import {
  Calendar, ChevronDown, ChevronUp, Clock, Edit, Plus, Save, Search, Trash, X, Filter,
  Download, Eye, EyeOff, Sparkles, Award, Heart, Star, TrendingUp, MapPin, Briefcase,
  GraduationCap, Baby, Plane, Home, Cake, Target, Zap, Activity, Gift, Camera, Music,
  Book, Trophy, Users, Flag, Rocket, Building, Car, Globe, Diamond, Palette, Film,
  Image as ImageIcon, Video, Upload, ChevronLeft, ChevronRight, Play, LayoutGrid
} from 'lucide-react';
import dayjs from 'dayjs';
import React, { useEffect, useState, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import AlertDialog from '@/app/components/popups/AlertDialog';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { usePageAccess } from '@/app/hooks/usePageAccess';
import { useDebounce } from '@/app/hooks/useDebounce';

import MediaGallery from '@/app/components/gallery/MediaGallery';
import Pagination from '@/app/components/gallery/Pagination';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import { useMediaManagement } from '@/app/hooks/useMediaManagement';

interface TimelineItem {
  _id: string;
  heading: string;
  title: string;
  description: string;
  year: number;
  month?: string;
  category?: string;
  isHighlight?: boolean;
  images?: string[] | Array<{ downloadUrl?: string; url?: string }>; // URLs of existing images
  video?: string | { downloadUrl?: string; url?: string }; // URL of existing video
  media?: any[]; // Linked media items
}

// Enhanced categories with better icons and colors
const categories = [
  { value: 'birth', label: 'Birth', icon: Baby, color: 'from-pink-400 to-rose-500', bgColor: 'bg-pink-50', iconColor: 'text-pink-500' },
  { value: 'education', label: 'Education', icon: GraduationCap, color: 'from-blue-400 to-indigo-500', bgColor: 'bg-blue-50', iconColor: 'text-blue-500' },
  { value: 'career', label: 'Career', icon: Briefcase, color: 'from-green-400 to-emerald-500', bgColor: 'bg-green-50', iconColor: 'text-green-500' },
  { value: 'family', label: 'Family', icon: Heart, color: 'from-purple-400 to-violet-500', bgColor: 'bg-purple-50', iconColor: 'text-purple-500' },
  { value: 'travel', label: 'Travel', icon: Plane, color: 'from-yellow-400 to-orange-500', bgColor: 'bg-yellow-50', iconColor: 'text-yellow-500' },
  { value: 'achievement', label: 'Achievement', icon: Trophy, color: 'from-amber-400 to-yellow-500', bgColor: 'bg-amber-50', iconColor: 'text-amber-500' },
  { value: 'home', label: 'Home', icon: Home, color: 'from-teal-400 to-cyan-500', bgColor: 'bg-teal-50', iconColor: 'text-teal-500' },
  { value: 'health', label: 'Health', icon: Activity, color: 'from-red-400 to-pink-500', bgColor: 'bg-red-50', iconColor: 'text-red-500' },
  { value: 'celebration', label: 'Celebration', icon: Gift, color: 'from-indigo-400 to-purple-500', bgColor: 'bg-indigo-50', iconColor: 'text-indigo-500' },
  { value: 'other', label: 'Other', icon: Sparkles, color: 'from-gray-400 to-gray-500', bgColor: 'bg-gray-50', iconColor: 'text-gray-500' }
];

const Page = () => {
  usePageAccess(); // This will handle the access check and redirect

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [timelineData, setTimelineData] = useState<TimelineItem[]>([]);
  const [isEdit, setIsEdit] = useState<string | null>(null);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [editData, setEditData] = useState<Partial<TimelineItem>>({});
  const [selectedId, setSelectedId] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [formData, setFormData] = useState({
    heading: '',
    title: '',
    description: '',
    year: null as number | null,
    month: '' as string,
    category: 'personal',
    isHighlight: false
  });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'timeline' | 'grid' | 'list'>('timeline');
  const [showForm, setShowForm] = useState(false);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  // Media upload state
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [deletedImages, setDeletedImages] = useState<string[]>([]);
  const [deleteVideo, setDeleteVideo] = useState<boolean>(false);

  // Slideshow state - track current slide index for each milestone
  const [slideshowIndices, setSlideshowIndices] = useState<Map<string, number>>(new Map());

  // Fullscreen image modal state
  const [isFullscreenModalOpen, setIsFullscreenModalOpen] = useState(false);
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState(0);
  const [allTimelineImages, setAllTimelineImages] = useState<Array<{ url: string; type: 'image' | 'video' }>>([]);

  // Ref for media section in update form
  const mediaSectionRef = useRef<HTMLDivElement>(null);
  const [scrollToMediaOnOpen, setScrollToMediaOnOpen] = useState(false);

  // Gallery selection state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [selectedGalleryItems, setSelectedGalleryItems] = useState<any[]>([]); // Items selected in the modal
  const [confirmedGalleryItems, setConfirmedGalleryItems] = useState<any[]>([]); // Items confirmed for the form
  const [galleryPage, setGalleryPage] = useState(1);
  const [activeTab, setActiveTab] = useState('');

  const {
    filteredMedia,
    getAllMedia,
    allLoading: mediaLoading
  } = useMediaManagement();

  useEffect(() => {
    if (galleryModalOpen) {
      getAllMedia();
    }
  }, [galleryModalOpen, activeTab]);

  const handleGallerySelectionToggle = (item: any) => {
    setSelectedGalleryItems(prev => {
      if (prev.find(i => i._id === item._id)) {
        return prev.filter(i => i._id !== item._id);
      } else {
        return [...prev, item];
      }
    });
  };

  const confirmGallerySelection = () => {
    const newItems = [...confirmedGalleryItems];
    selectedGalleryItems.forEach(item => {
      if (!newItems.find(i => i._id === item._id)) {
        newItems.push(item);
      }
    });
    setConfirmedGalleryItems(newItems);
    setGalleryModalOpen(false);
    setSelectedGalleryItems([]);
    toast.success(`${selectedGalleryItems.length} images selected from gallery`);
  };

  const removeConfirmedGalleryItem = (index: number) => {
    setConfirmedGalleryItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value; // "2024-08" format
    if (value) {
      const date = dayjs(value);
      const year = date.year();
      const month = date.format("MMMM"); // e.g., "August"

      setFormData(prev => ({
        ...prev,
        year,
        month,
        month,
      }));

      setSelectedDate(value);
      setSelectedDate(value);
    } else {
      setSelectedDate('');
      setSelectedDate('');
    }
  };

  const toggleExpanded = (id: string) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // File validation constants
  const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
  const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];

  // Validate image file
  const validateImage = (file: File): string | null => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `Invalid image type. Allowed: JPG, PNG, WEBP`;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      return `Image size exceeds 5MB limit (${(file.size / 1024 / 1024).toFixed(2)}MB)`;
    }
    return null;
  };

  // Validate video file
  const validateVideo = (file: File): string | null => {
    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      return `Invalid video type. Allowed: MP4, WEBM`;
    }
    if (file.size > MAX_VIDEO_SIZE) {
      return `Video size exceeds 100MB limit (${(file.size / 1024 / 1024).toFixed(2)}MB)`;
    }
    return null;
  };

  // Handle image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      // Create preview immediately for real-time display
      const preview = URL.createObjectURL(file);
      previews.push(preview);
    });

    if (validFiles.length > 0) {
      // Add images immediately for real-time display
      setSelectedImages(prev => [...prev, ...validFiles]);
      setImagePreviews(prev => [...prev, ...previews]);

      // Show success message
      if (validFiles.length === 1) {
        toast.success('Image added successfully!');
      } else {
        toast.success(`${validFiles.length} images added successfully!`);
      }
    } else if (errorCount > 0) {
      toast.error(`Failed to add ${errorCount} image(s). Please check file requirements.`);
    }

    // Reset input to allow selecting the same file again if needed
    e.target.value = '';
  };

  // Handle video selection
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateVideo(file);
    if (error) {
      toast.error(error);
      e.target.value = '';
      return;
    }

    setSelectedVideo(file);
    const preview = URL.createObjectURL(file);
    setVideoPreview(preview);

    // Reset input
    e.target.value = '';
  };

  // Remove image
  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  // Remove video
  const removeVideo = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    setSelectedVideo(null);
    setVideoPreview(null);
  };

  // Remove existing image from editData and track it in deletedImages
  const removeExistingImage = (index: number) => {
    if (!editData.images || !Array.isArray(editData.images)) return;

    // Extract the URL of the image being deleted
    const imageToDelete = editData.images[index];
    let imageUrl: string | null = null;

    if (typeof imageToDelete === 'string') {
      imageUrl = imageToDelete;
    } else if (imageToDelete?.downloadUrl) {
      imageUrl = imageToDelete.downloadUrl;
    } else if (imageToDelete?.url) {
      imageUrl = imageToDelete.url;
    }

    // Add to deletedImages if we have a valid URL
    if (imageUrl) {
      setDeletedImages(prev => [...prev, imageUrl]);
    }

    // Check if images is string[] or object array
    const isStringArray = editData.images.length > 0 && typeof editData.images[0] === 'string';

    const updatedImages = editData.images.filter((_, i) => i !== index);

    setEditData({
      ...editData,
      images: updatedImages.length > 0
        ? (isStringArray ? updatedImages as string[] : updatedImages as Array<{ downloadUrl?: string; url?: string }>)
        : undefined
    });
  };

  // Remove existing video from editData and mark for deletion
  const removeExistingVideo = () => {
    setDeleteVideo(true);
    setEditData({
      ...editData,
      video: undefined
    });
  };

  // Clear media state (used when switching between add/edit forms)
  const clearMediaState = () => {
    imagePreviews.forEach(url => URL.revokeObjectURL(url));
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    setSelectedImages([]);
    setSelectedVideo(null);
    setImagePreviews([]);
    setVideoPreview(null);
    setDeletedImages([]);
    setDeleteVideo(false);
  };

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach(url => URL.revokeObjectURL(url));
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.heading.trim()) {
      toast.error('Heading is required');
      return;
    }

    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (!selectedDate) {
      toast.error('Please select a year');
      return;
    }

    setLoading(true);

    try {
      // Create FormData for multipart/form-data submission
      const formDataToSend = new FormData();

      // Add text fields
      formDataToSend.append('heading', formData.heading);
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('year', dayjs(selectedDate).year().toString());
      formDataToSend.append('month', formData.month);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('isHighlight', formData.isHighlight.toString());

      // Add images
      selectedImages.forEach((image, index) => {
        formDataToSend.append('images', image);
      });

      // Add video if present
      if (selectedVideo) {
        formDataToSend.append('video', selectedVideo);
      }

      // Add media from gallery
      if (confirmedGalleryItems.length > 0) {
        const mediaItems = confirmedGalleryItems.map(item => ({ mediaId: item._id }));
        formDataToSend.append('media', JSON.stringify(mediaItems));
      }

      const response = await appServiceInstance.createTimeline(formDataToSend);
      if (response?.status === 201) {
        toast.success('Timeline milestone added successfully! 🎉');
        await getTimeLine();

        // Reset form
        setFormData({ heading: '', title: '', description: '', year: null, month: '', category: 'personal', isHighlight: false });
        setSelectedDate('');
        setSelectedDate('');

        // Cleanup and reset media
        imagePreviews.forEach(url => URL.revokeObjectURL(url));
        if (videoPreview) {
          URL.revokeObjectURL(videoPreview);
        }
        setSelectedImages([]);
        setSelectedVideo(null);
        setImagePreviews([]);
        setVideoPreview(null);

        setShowForm(false);
      } else {
        toast.error(response?.data?.message || 'Failed to add timeline item');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to add timeline item');
    } finally {
      setLoading(false);
    }
  };

  const getTimeLine = async () => {
    try {
      const response = await appServiceInstance.getTimeline();
      if (response?.status === 200) {
        setTimelineData(response?.data?.data?.moments || []);
      } else {
        toast.error(response?.data?.message || 'Failed to fetch timeline data');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch timeline data');
    }
  };

  const handleDeleteTimeline = async () => {
    // Prevent multiple clicks - if already loading, return early
    if (loading) return;

    if (!selectedId) {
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
  };

  const handleUpdateTimeline = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isEdit) return;

    setLoading(true);
    try {
      // Create FormData for multipart/form-data submission
      const formDataToSend = new FormData();

      // Add text fields
      formDataToSend.append('heading', editData.heading || '');
      formDataToSend.append('title', editData.title || '');
      formDataToSend.append('description', editData.description || '');
      if (editData.year) {
        formDataToSend.append('year', editData.year.toString());
      }
      if (editData.month) {
        formDataToSend.append('month', editData.month);
      }
      formDataToSend.append('category', editData.category || 'other');
      formDataToSend.append('isHighlight', (editData.isHighlight || false).toString());

      // Add media from gallery (overwrites existing linked media for this update, so we must include all)
      if (confirmedGalleryItems.length > 0) {
        const mediaItems = confirmedGalleryItems.map(item => ({ mediaId: item._id }));
        formDataToSend.append('media', JSON.stringify(mediaItems));
      } else {
        // Should we clear media if empty? 
        // If confirmedGalleryItems is empty but we are in edit mode, it means user removed all linked media.
        // Or they never had any. 
        // Send empty array to clear linked media
        formDataToSend.append('media', JSON.stringify([]));
      }

      // Extract and send existing image URLs (preserve existing media)
      // Only send images that haven't been marked for deletion
      if (editData.images && Array.isArray(editData.images) && editData.images.length > 0) {
        editData.images.forEach((img: any) => {
          let imageUrl: string | null = null;
          if (typeof img === 'string') {
            imageUrl = img;
          } else if (img?.downloadUrl) {
            imageUrl = img.downloadUrl;
          } else if (img?.url) {
            imageUrl = img.url;
          }
          // Only append if this image is not in the deletedImages array
          if (imageUrl && !deletedImages.includes(imageUrl)) {
            formDataToSend.append('existingImages[]', imageUrl);
          }
        });
      }

      // Send deleted image URLs to backend for permanent deletion
      if (deletedImages.length > 0) {
        deletedImages.forEach((imageUrl) => {
          formDataToSend.append('deletedImages[]', imageUrl);
        });
      }

      // Extract and send existing video URL (preserve existing media)
      // Only send if video hasn't been marked for deletion
      if (editData.video && !deleteVideo) {
        let videoUrl: string | null = null;
        if (typeof editData.video === 'string') {
          videoUrl = editData.video;
        } else if (editData.video?.downloadUrl) {
          videoUrl = editData.video.downloadUrl;
        } else if (editData.video?.url) {
          videoUrl = editData.video.url;
        }
        if (videoUrl) {
          formDataToSend.append('existingVideo', videoUrl);
        }
      }

      // Send deleteVideo flag to backend for permanent deletion
      if (deleteVideo) {
        formDataToSend.append('deleteVideo', 'true');
      }

      // Add new images (these will be merged with existing ones on backend)
      selectedImages.forEach((image) => {
        formDataToSend.append('images', image);
      });

      // Add new video if present (will replace existing if provided)
      if (selectedVideo) {
        formDataToSend.append('video', selectedVideo);
      }

      const response = await appServiceInstance.updateTimeline(isEdit, formDataToSend);
      if (response?.status === 200) {
        toast.success('Timeline milestone updated successfully! ✨');
        await getTimeLine();

        // Cleanup and reset media
        imagePreviews.forEach(url => URL.revokeObjectURL(url));
        if (videoPreview) {
          URL.revokeObjectURL(videoPreview);
        }
        setSelectedImages([]);
        setSelectedVideo(null);
        setImagePreviews([]);
        setVideoPreview(null);
        setDeletedImages([]); // Reset deleted images after successful update
        setDeleteVideo(false); // Reset delete video flag after successful update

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
  };

  const getCategoryDetails = (category: string) => {
    return categories.find(c => c.value === category) || categories[9];
  };

  // Helper function to get media items from a specific timeline item
  const getMediaItemsFromItem = (timelineItem: any): Array<{ url: string; type: 'image' | 'video' }> => {
    const mediaItems: Array<{ url: string; type: 'image' | 'video' }> = [];

    // Extract images
    if (timelineItem.images && Array.isArray(timelineItem.images)) {
      timelineItem.images.forEach((img: any) => {
        if (typeof img === 'string') {
          mediaItems.push({ url: img, type: 'image' });
        } else if (img?.downloadUrl) {
          mediaItems.push({ url: img.downloadUrl, type: 'image' });
        } else if (img?.url) {
          mediaItems.push({ url: img.url, type: 'image' });
        }
      });
    }

    // Extract linked media from gallery
    if (timelineItem.media && Array.isArray(timelineItem.media)) {
      timelineItem.media.forEach((m: any) => {
        if (m.mediaId) {
          const item = m.mediaId;
          if (item.downloadUrl) {
            mediaItems.push({
              url: item.downloadUrl,
              type: item.fileType === 'video' ? 'video' : 'image'
            });
          }
        }
      });
    }

    // Extract videos
    if (timelineItem.video) {
      if (typeof timelineItem.video === 'string') {
        mediaItems.push({ url: timelineItem.video, type: 'video' });
      } else if (timelineItem.video?.downloadUrl) {
        mediaItems.push({ url: timelineItem.video.downloadUrl, type: 'video' });
      } else if (timelineItem.video?.url) {
        mediaItems.push({ url: timelineItem.video.url, type: 'video' });
      }
    }

    return mediaItems;
  };

  // Open fullscreen modal with images from the clicked milestone only
  const openFullscreenModal = (itemId: string, currentSlideIndex: number) => {
    // Find the specific milestone item
    const milestoneItem = timelineData.find(item => item._id === itemId);

    if (!milestoneItem) return;

    // Get only images from this specific milestone
    const milestoneImages = getMediaItemsFromItem(milestoneItem);

    if (milestoneImages.length === 0) return;

    // Set the images and start at the clicked image index
    setAllTimelineImages(milestoneImages);
    setFullscreenImageIndex(Math.min(currentSlideIndex, milestoneImages.length - 1));
    setIsFullscreenModalOpen(true);
  };

  // Handle keyboard navigation in fullscreen modal
  useEffect(() => {
    if (!isFullscreenModalOpen) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreenModalOpen(false);
      } else if (e.key === 'ArrowLeft') {
        setFullscreenImageIndex((prev) =>
          prev > 0 ? prev - 1 : allTimelineImages.length - 1
        );
      } else if (e.key === 'ArrowRight') {
        setFullscreenImageIndex((prev) =>
          prev < allTimelineImages.length - 1 ? prev + 1 : 0
        );
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFullscreenModalOpen, allTimelineImages.length]);

  useEffect(() => {
    getTimeLine();
  }, []);

  // Scroll to media section when opening update form if requested
  useEffect(() => {
    if (updateOpen && scrollToMediaOnOpen && mediaSectionRef.current) {
      setTimeout(() => {
        mediaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setScrollToMediaOnOpen(false);
      }, 500); // Delay for modal animation
    }
  }, [updateOpen, scrollToMediaOnOpen]);

  // Enhanced filtering and sorting
  const filteredAndSortedData = useMemo(() => {
    let filtered = [...timelineData];

    // Search filter (using debounced search term)
    if (debouncedSearchTerm) {
      filtered = filtered.filter(item =>
        item.heading.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        item.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(item => item.category === filterCategory);
    }

    // Year filter
    if (filterYear !== 'all') {
      filtered = filtered.filter(item => item.year.toString() === filterYear);
    }

    // Sorting
    filtered.sort((a, b) => {
      if (sortOrder === 'asc') {
        return a.year - b.year;
      } else {
        return b.year - a.year;
      }
    });

    return filtered;
  }, [timelineData, debouncedSearchTerm, filterCategory, filterYear, sortOrder]);

  // Get available years from timeline data
  const availableYears = useMemo(() => {
    const years = new Set(timelineData.map(item => item.year));
    return Array.from(years).sort((a, b) => b - a); // Sort descending (newest first)
  }, [timelineData]);

  const stats = useMemo(() => {
    const yearSpan = filteredAndSortedData.length > 0
      ? filteredAndSortedData[filteredAndSortedData.length - 1].year - filteredAndSortedData[0].year
      : 0;
    const highlights = filteredAndSortedData.filter(item => item.isHighlight).length;
    const categoryCount = new Set(filteredAndSortedData.map(item => item.category)).size;

    return { yearSpan, highlights, categoryCount };
  }, [filteredAndSortedData]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 p-2 sm:p-4 md:p-6">
      {/* Enhanced Header with Gradient */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 mb-4 sm:mb-6 md:mb-8 shadow-xl border border-gray-100 max-w-7xl mx-auto overflow-hidden"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23425586' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="relative z-0">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between items-start sm:items-center mb-6 sm:mb-8">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent mb-2">
                Life Timeline
              </h1>
              <p className="text-sm sm:text-base text-gray-600">
                Document and celebrate your life's most meaningful moments
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (showForm) {
                  // Cleanup media previews when closing form
                  imagePreviews.forEach(url => URL.revokeObjectURL(url));
                  if (videoPreview) {
                    URL.revokeObjectURL(videoPreview);
                  }
                  setSelectedImages([]);
                  setSelectedVideo(null);
                  setImagePreviews([]);
                  setVideoPreview(null);
                  setConfirmedGalleryItems([]);
                }
                setShowForm(!showForm);
              }}
              className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition duration-300 text-sm sm:text-base"
            >
              {showForm ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Plus className="w-4 h-4 sm:w-5 sm:h-5" />}
              {showForm ? 'Close' : 'Add Milestone'}
            </motion.button>
          </div>

          {/* Animated Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Milestones', value: filteredAndSortedData.length, icon: Calendar, color: 'from-blue-400 to-blue-600', bgColor: 'bg-blue-50' },
              { label: 'Year Span', value: stats.yearSpan || 0, icon: TrendingUp, color: 'from-green-400 to-green-600', bgColor: 'bg-green-50' },
              { label: 'Highlights', value: stats.highlights, icon: Star, color: 'from-yellow-400 to-yellow-600', bgColor: 'bg-yellow-50' },
              { label: 'Categories', value: stats.categoryCount, icon: Sparkles, color: 'from-purple-400 to-purple-600', bgColor: 'bg-purple-50' }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="relative bg-white rounded-xl sm:rounded-2xl border border-gray-100 p-3 sm:p-4 md:p-6 hover:shadow-xl transition duration-300 overflow-hidden group"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-xs text-gray-500 uppercase tracking-wider font-semibold truncate">{stat.label}</p>
                    <motion.p
                      className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mt-1 sm:mt-2"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: index * 0.1 + 0.2 }}
                    >
                      {stat.value}
                    </motion.p>
                  </div>
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`p-2 sm:p-3 rounded-lg sm:rounded-xl ${stat.bgColor} flex-shrink-0`}
                  >
                    <stat.icon className={`w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Enhanced Search and Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="max-w-7xl mx-auto mb-4 sm:mb-6 md:mb-8"
      >
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 items-stretch lg:items-center">

            {/* Search */}
            <div className="flex-1 min-w-0 relative">
              <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search your milestones..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 
                     focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                     focus:outline-none transition duration-300 text-sm sm:text-base"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-3 lg:gap-3">

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 
                     focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                     focus:outline-none transition duration-300 text-sm sm:text-base"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>

              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 
                     focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                     focus:outline-none transition duration-300 text-sm sm:text-base"
              >
                <option value="all">Year</option>
                {availableYears.map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>

              <div className="flex-1 min-w-0 hidden sm:flex gap-1 bg-gray-100 rounded-lg sm:rounded-xl p-1">
                {['timeline'].map((mode) => (
                  <motion.button
                    key={mode}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setViewMode(mode as any)}
                    className={`flex-1 min-w-0 px-3 sm:px-4 py-2 rounded-md sm:rounded-lg text-xs sm:text-sm font-medium 
                          capitalize transition duration-300 text-center ${viewMode === mode
                        ? 'bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white shadow-md'
                        : 'text-gray-600 hover:bg-white'
                      }`}
                  >
                    {mode}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Enhanced Add/Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-3xl mx-auto mb-4 sm:mb-6 md:mb-8"
          >
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 p-4 sm:p-6 md:p-8">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                  Add New Milestone
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    // Cleanup media previews when closing form
                    imagePreviews.forEach(url => URL.revokeObjectURL(url));
                    if (videoPreview) {
                      URL.revokeObjectURL(videoPreview);
                    }
                    setSelectedImages([]);
                    setSelectedVideo(null);
                    setImagePreviews([]);
                    setVideoPreview(null);
                    setShowForm(false);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg sm:rounded-xl transition duration-300"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                </motion.button>
              </div>

              <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                      Milestone Title *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Graduated from University"
                      value={formData.heading}
                      onChange={(e) => {
                        if (e.target.value.length <= 80) {
                          setFormData(prev => ({ ...prev, heading: e.target.value }));
                        }
                      }}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300 text-sm sm:text-base"
                    />
                    <p className="text-xs text-gray-400 mt-1 text-right">
                      {80 - formData.heading.length} characters left
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                      Month & Year *
                    </label>
                    <input
                      type="month"
                      value={selectedDate}
                    <input
                      type="month"
                      value={selectedDate}
                      onChange={handleDateChange}
                      placeholder="Select month & year"
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition-colors duration-300 text-sm sm:text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                    Short Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Bachelor's Degree in Computer Science"
                    value={formData.title}
                    onChange={(e) => {
                      if (e.target.value.length <= 80) {
                        setFormData(prev => ({ ...prev, title: e.target.value }));
                      }
                    }}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300 text-sm sm:text-base"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {80 - formData.title.length} characters left
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                    Description
                  </label>
                  <textarea
                    placeholder="Share more details about this milestone..."
                    value={formData.description}
                    onChange={(e) => {
                      if (e.target.value.length <= 200) {
                        setFormData(prev => ({ ...prev, description: e.target.value }));
                      }
                    }}
                    rows={3}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300 resize-none text-sm sm:text-base"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {200 - formData.description.length} characters left
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg sm:rounded-xl border border-gray-200 focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 transition duration-300 text-sm sm:text-base"
                    >
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center">
                    <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={formData.isHighlight}
                        onChange={(e) => setFormData(prev => ({ ...prev, isHighlight: e.target.checked }))}
                        className="w-4 h-4 sm:w-5 sm:h-5 rounded border-gray-300 text-[#425586] focus:ring-[#425586]"
                      />
                      <span className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-[#425586] transition-colors">
                        Mark as highlight ⭐
                      </span>
                    </label>
                  </div>
                </div>

                {/* Media Upload Section */}
                <div className="pt-4 border-t border-gray-200">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">
                    Media & Memories
                  </label>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {/* Select from Gallery Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={() => setGalleryModalOpen(true)}
                      className="aspect-square rounded-xl bg-gradient-to-br from-[#425586]/5 to-[#7B68EE]/5 border-2 border-dashed border-[#425586]/20 hover:border-[#425586]/50 flex flex-col items-center justify-center gap-3 transition group"
                    >
                      <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                        <ImageIcon className="w-6 h-6 text-[#425586]" />
                      </div>
                      <span className="text-sm font-semibold text-[#425586]">From Gallery</span>
                    </motion.button>

                    {/* Upload New Image Button */}
                    <label className="aspect-square rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-100 flex flex-col items-center justify-center gap-3 transition cursor-pointer group relative">
                      <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                        <Upload className="w-6 h-6 text-gray-500 group-hover:text-gray-700" />
                      </div>
                      <span className="text-sm font-semibold text-gray-500 group-hover:text-gray-700">Upload Photo</span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        multiple
                        onChange={handleImageSelect}
                        disabled={loading}
                      />
                    </label>

                    {/* Upload Video Button (only if no video selected) */}
                    {!selectedVideo && !videoPreview && (
                      <label className="aspect-square rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-100 flex flex-col items-center justify-center gap-3 transition cursor-pointer group relative">
                        <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                          <Video className="w-6 h-6 text-gray-500 group-hover:text-gray-700" />
                        </div>
                        <span className="text-sm font-semibold text-gray-500 group-hover:text-gray-700">Upload Video</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="video/mp4,video/webm"
                          onChange={handleVideoSelect}
                          disabled={loading}
                        />
                      </label>
                    )}

                    {/* Confirmed Gallery Items */}
                    {confirmedGalleryItems.map((item, index) => (
                      <motion.div
                        key={`gallery-${item._id}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
                      >
                        <img
                          src={item.downloadUrl}
                          alt={item.title || 'Gallery Image'}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#425586]/80 text-white text-[10px] rounded-full backdrop-blur-sm">
                          Gallery
                        </div>
                        <button
                          type="button"
                          onClick={() => removeConfirmedGalleryItem(index)}
                          className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.div>
                    ))}

                    {/* New Image Previews */}
                    {imagePreviews.map((preview, index) => (
                      <motion.div
                        key={`new-${index}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
                      >
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-green-500/80 text-white text-[10px] rounded-full backdrop-blur-sm">
                          New
                        </div>
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.div>
                    ))}

                    {/* Video Preview */}
                    {(selectedVideo || videoPreview) && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-900"
                      >
                        <video
                          src={videoPreview || undefined}
                          className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <Video className="w-8 h-8 text-white opacity-80" />
                        </div>
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-blue-500/80 text-white text-[10px] rounded-full backdrop-blur-sm">
                          Video
                        </div>
                        <button
                          type="button"
                          onClick={removeVideo}
                          className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.div>
                    )}

                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2 sm:pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 sm:py-3 px-4 sm:px-6 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl font-semibold shadow-lg hover:shadow-xl transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm sm:text-base"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                        Add Milestone
                      </>
                    )}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => {
                      // Cleanup media previews when canceling
                      imagePreviews.forEach(url => URL.revokeObjectURL(url));
                      if (videoPreview) {
                        URL.revokeObjectURL(videoPreview);
                      }
                      setSelectedImages([]);
                      setSelectedVideo(null);
                      setImagePreviews([]);
                      setVideoPreview(null);
                      setShowForm(false);
                    }}
                    className="py-2.5 sm:py-3 px-4 sm:px-6 border border-gray-300 rounded-lg sm:rounded-xl font-semibold hover:bg-gray-50 transition duration-300 text-sm sm:text-base"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enhanced Timeline Display */}
      {filteredAndSortedData.length > 0 ? (
        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {viewMode === 'timeline' && (
            <div className="mx-auto w-full">
              {/* Timeline Header with Stats */}
              <div
                className="mb-8 sm:mb-10 md:mb-12 text-center px-4"
              >
                <div className="inline-block">
                  <div className="flex items-center justify-center gap-2 sm:gap-4 mb-3 sm:mb-4">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '40px' }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className="h-px bg-gradient-to-r from-transparent to-[#425586] sm:w-20"
                    />
                    <motion.div
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ duration: 0.6, type: "spring" }}
                    >
                      <Clock className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-[#425586]" />
                    </motion.div>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '40px' }}
                      transition={{ duration: 0.8, delay: 0.2 }}
                      className="h-px bg-gradient-to-l from-transparent to-[#425586] sm:w-20"
                    />
                  </div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent mb-2 sm:mb-3">
                    Life Journey
                  </h2>
                  <p className="text-sm sm:text-base md:text-lg text-gray-600">
                    {filteredAndSortedData.length} memorable moments
                    {filteredAndSortedData.length > 0 && (() => {
                      const years = filteredAndSortedData.map((t: any) => t.year || new Date().getFullYear());
                      const maxYear = Math.max(...years);
                      const minYear = Math.min(...years);
                      const yearSpan = maxYear - minYear;
                      return yearSpan > 0 ? ` • ${yearSpan} years of memories` : '';
                    })()}
                  </p>
                </div>
              </div>

              {/* Clean Infographic Timeline */}
              <div className="relative max-w-5xl mx-auto px-2 sm:px-4 md:px-8">
                {/* Timeline Events */}
                <div className="relative">
                  {filteredAndSortedData
                    .sort((a: any, b: any) => (a.year || 0) - (b.year || 0))
                    .map((item: any, idx: number) => {
                      const isEven = idx % 2 === 0;
                      const category = getCategoryDetails(item.category || 'other');
                      const Icon = category.icon;
                      const eventColor = category.color;

                      // Helper function to extract media items from timeline item
                      const getMediaItems = (timelineItem: any): Array<{ url: string; type: 'image' | 'video' }> => {
                        const mediaItems: Array<{ url: string; type: 'image' | 'video' }> = [];

                        // Extract images
                        if (timelineItem.images && Array.isArray(timelineItem.images)) {
                          timelineItem.images.forEach((img: any) => {
                            if (typeof img === 'string') {
                              mediaItems.push({ url: img, type: 'image' });
                            } else if (img?.downloadUrl) {
                              mediaItems.push({ url: img.downloadUrl, type: 'image' });
                            } else if (img?.url) {
                              mediaItems.push({ url: img.url, type: 'image' });
                            }
                          });
                        }

                        // Extract linked media from gallery
                        if (timelineItem.media && Array.isArray(timelineItem.media)) {
                          timelineItem.media.forEach((m: any) => {
                            if (m.mediaId) {
                              const item = m.mediaId;
                              if (item.downloadUrl) {
                                mediaItems.push({
                                  url: item.downloadUrl,
                                  type: item.fileType === 'video' ? 'video' : 'image'
                                });
                              }
                            }
                          });
                        }

                        // Extract video
                        if (timelineItem.video) {
                          if (typeof timelineItem.video === 'string') {
                            mediaItems.push({ url: timelineItem.video, type: 'video' });
                          } else if (timelineItem.video?.downloadUrl) {
                            mediaItems.push({ url: timelineItem.video.downloadUrl, type: 'video' });
                          } else if (timelineItem.video?.url) {
                            mediaItems.push({ url: timelineItem.video.url, type: 'video' });
                          }
                        }

                        return mediaItems;
                      };

                      const mediaItems = getMediaItems(item);
                      const rawIndex = slideshowIndices.get(item._id) || 0;
                      const currentSlideIndex = mediaItems.length > 0 ? Math.min(rawIndex, mediaItems.length - 1) : 0;

                      const handleNextSlide = (itemId: string, totalItems: number) => {
                        setSlideshowIndices(prev => {
                          const newMap = new Map(prev);
                          const current = newMap.get(itemId) || 0;
                          newMap.set(itemId, (current + 1) % totalItems);
                          return newMap;
                        });
                      };

                      const handlePrevSlide = (itemId: string, totalItems: number) => {
                        setSlideshowIndices(prev => {
                          const newMap = new Map(prev);
                          const current = newMap.get(itemId) || 0;
                          newMap.set(itemId, (current - 1 + totalItems) % totalItems);
                          return newMap;
                        });
                      };

                      // Define gradient colors for connectors
                      const gradientColors = [
                        { from: '#00BCD4', to: '#3F51B5' }, // cyan to blue
                        { from: '#3F51B5', to: '#9C27B0' }, // blue to purple
                        { from: '#9C27B0', to: '#E91E63' }, // purple to pink
                        { from: '#E91E63', to: '#F44336' }, // pink to red
                      ];
                      const connectorGradient = gradientColors[idx % gradientColors.length];

                      return (
                        <motion.div
                          key={item._id || idx}
                          initial={{ opacity: 0, scale: 0.5 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: idx * 0.15, type: "spring", stiffness: 100 }}
                          className="flex items-center mb-8 sm:mb-12 md:mb-16 relative"
                        >
                          {/* Left Content (Even indices) */}
                          {isEven ? (
                            <motion.div
                              className="w-5/12 text-center sm:text-right pr-2 sm:pr-8"
                              whileHover={{ x: -10 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <motion.div
                                initial={{ x: -50, opacity: 0 }}
                                whileInView={{ x: 0, opacity: 1 }}
                                transition={{ delay: idx * 0.1 + 0.2 }}
                              >
                                {/* Year with Edit Actions */}
                                <div className="flex items-center gap-2 mb-1 sm:mb-2 justify-center sm:justify-end">
                                  <h4 className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${eventColor.includes('pink') ? 'text-pink-500' : eventColor.includes('blue') ? 'text-blue-500' : eventColor.includes('green') ? 'text-green-500' : eventColor.includes('yellow') ? 'text-yellow-500' : eventColor.includes('purple') ? 'text-purple-500' : 'text-[#7B68EE]'}`}>
                                    {item.year || 'YEAR'}
                                  </h4>
                                  <div className="flex gap-1">
                                    <motion.button
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        clearMediaState();
                                        setIsEdit(item._id);
                                        setEditData(item);
                                        setConfirmedGalleryItems(item.media?.map((m: any) => m.mediaId) || []);
                                        setUpdateOpen(true);
                                      }}
                                      className="p-1.5 sm:p-2 hover:bg-orange-100 rounded-lg transition text-orange-600"
                                    >
                                      <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </motion.button>
                                    <motion.button
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        setSelectedId(item._id);
                                        setOpenDeleteDialog(true);
                                      }}
                                      className="p-1.5 sm:p-2 hover:bg-red-100 rounded-lg transition text-red-600"
                                    >
                                      <Trash className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </motion.button>
                                  </div>
                                </div>

                                {/* Title */}
                                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-1 sm:mb-2">
                                  {item.heading || 'Life Event'}
                                </h3>

                                {/* Description */}
                                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3">
                                  {item.description || item.title || 'A memorable moment in life'}
                                </p>

                                {/* Media Slideshow */}
                                <div className="relative w-full rounded-lg sm:rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-video max-w-full">
                                  {mediaItems.length > 0 ? (
                                    <>
                                      <AnimatePresence mode="wait">
                                        <motion.div
                                          key={currentSlideIndex}
                                          initial={{ opacity: 0, x: 20 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          exit={{ opacity: 0, x: -20 }}
                                          transition={{ duration: 0.3 }}
                                          className="absolute inset-0"
                                        >
                                          {mediaItems[currentSlideIndex]?.type === 'image' ? (
                                            <img
                                              src={mediaItems[currentSlideIndex].url}
                                              alt={`Milestone media ${currentSlideIndex + 1}`}
                                              className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                                              onClick={() => openFullscreenModal(item._id, currentSlideIndex)}
                                              onError={(e) => {
                                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
                                              }}
                                            />
                                          ) : (
                                            <video
                                              src={mediaItems[currentSlideIndex].url}
                                              controls
                                              className="w-full h-full object-contain"
                                            />
                                          )}
                                        </motion.div>
                                      </AnimatePresence>

                                      {/* Navigation Buttons */}
                                      {mediaItems.length > 1 && (
                                        <>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handlePrevSlide(item._id, mediaItems.length);
                                            }}
                                            className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
                                            aria-label="Previous"
                                          >
                                            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleNextSlide(item._id, mediaItems.length);
                                            }}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
                                            aria-label="Next"
                                          >
                                            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                                          </button>
                                          {/* Slide Indicators */}
                                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                                            {mediaItems.map((_, index) => (
                                              <button
                                                key={index}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setSlideshowIndices(prev => {
                                                    const newMap = new Map(prev);
                                                    newMap.set(item._id, index);
                                                    return newMap;
                                                  });
                                                }}
                                                className={`h-1.5 sm:h-2 rounded-full transition ${index === currentSlideIndex
                                                  ? 'bg-white w-4 sm:w-6'
                                                  : 'bg-white/50 w-1.5 sm:w-2 hover:bg-white/75'
                                                  }`}
                                                aria-label={`Go to slide ${index + 1}`}
                                              />
                                            ))}
                                          </div>
                                        </>
                                      )}
                                    </>
                                  ) : (
                                    <div
                                      onClick={() => {
                                        clearMediaState();
                                        setIsEdit(item._id);
                                        setEditData(item);
                                        setConfirmedGalleryItems(item.media?.map((m: any) => m.mediaId) || []);
                                        setUpdateOpen(true);
                                        setScrollToMediaOnOpen(true);
                                      }}
                                      className="w-full h-full flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-100/50 hover:text-gray-600 transition duration-300"
                                    >
                                      <Plus className="w-8 h-8 mb-2 opacity-50" />
                                      <span className="text-sm font-medium">Add image/ video</span>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            </motion.div>
                          ) : (
                            <div className="w-5/12" />
                          )}

                          {/* Center Column - Connector and Circle */}
                          <div className="w-2/12 relative flex justify-center">
                            {/* Connector Shape */}
                            {idx < filteredAndSortedData.length - 1 && (
                              <motion.div
                                initial={{ opacity: 0, scaleY: 0 }}
                                whileInView={{ opacity: 1, scaleY: 1 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.15 + 0.3, duration: 0.8, ease: "easeInOut" }}
                                className="absolute top-full left-1/2 transform -translate-x-1/2 w-1 h-48 sm:h-64 md:h-80"
                                style={{
                                  background: `linear-gradient(180deg, ${connectorGradient.from} 0%, ${connectorGradient.to} 100%)`,
                                  transformOrigin: 'top',
                                  zIndex: 1
                                }}
                              />
                            )}

                            {/* Circle Node */}
                            <motion.div
                              whileHover={{ scale: 1.2 }}
                              className="relative"
                              style={{ zIndex: 3 }}
                            >
                              {/* Outer dashed circle */}
                              {item.category !== 'achievement' && (
                                <div
                                  className={`absolute -inset-2 sm:-inset-4 rounded-full border-2 border-dashed ${eventColor.includes('pink') ? 'border-pink-300' : eventColor.includes('blue') ? 'border-blue-300' : eventColor.includes('green') ? 'border-green-300' : eventColor.includes('yellow') ? 'border-yellow-300' : eventColor.includes('purple') ? 'border-purple-300' : 'border-[#7B68EE]/30'}`}
                                  style={{
                                    animation: 'rotate 20s linear infinite'
                                  }}
                                />
                              )}

                              {/* Main circle */}
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{
                                  delay: idx * 0.15 + 0.1,
                                  type: "spring",
                                  stiffness: 200
                                }}
                                className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white rounded-full shadow-xl border-2 sm:border-4 border-gray-100 flex items-center justify-center relative overflow-visible group cursor-pointer"
                                style={{ zIndex: 2 }}
                              >
                                {/* Background gradient on hover */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${eventColor} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-full`} />

                                {/* Icon */}
                                <motion.div
                                  whileHover={{ rotate: 360 }}
                                  transition={{ duration: 0.6 }}
                                  className="relative z-10"
                                >
                                  <div className={`${eventColor.includes('pink') ? 'text-pink-500' : eventColor.includes('blue') ? 'text-blue-500' : eventColor.includes('green') ? 'text-green-500' : eventColor.includes('yellow') ? 'text-yellow-500' : eventColor.includes('purple') ? 'text-purple-500' : 'text-[#7B68EE]'}`}>
                                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" />
                                  </div>
                                </motion.div>

                                {/* Highlight Star */}
                                {item.isHighlight && (
                                  <motion.div
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                    className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 bg-yellow-400 rounded-full p-0.5 sm:p-1 shadow-lg z-20"
                                  >
                                    <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 md:w-3.5 md:h-3.5 text-white fill-white" />
                                  </motion.div>
                                )}
                              </motion.div>
                            </motion.div>
                          </div>

                          {/* Right Content (Odd indices) */}
                          {!isEven ? (
                            <motion.div
                              className="w-5/12 text-center sm:text-left pl-2 sm:pl-8"
                              whileHover={{ x: 10 }}
                              transition={{ type: "spring", stiffness: 300 }}
                            >
                              <motion.div
                                initial={{ x: 50, opacity: 0 }}
                                whileInView={{ x: 0, opacity: 1 }}
                                transition={{ delay: idx * 0.1 + 0.2 }}
                              >
                                {/* Year with Edit Actions */}
                                <div className="flex items-center gap-2 mb-1 sm:mb-2 justify-center sm:justify-start">
                                  <h4 className={`text-xs sm:text-sm font-bold uppercase tracking-wider ${eventColor.includes('pink') ? 'text-pink-500' : eventColor.includes('blue') ? 'text-blue-500' : eventColor.includes('green') ? 'text-green-500' : eventColor.includes('yellow') ? 'text-yellow-500' : eventColor.includes('purple') ? 'text-purple-500' : 'text-[#7B68EE]'}`}>
                                    {item.year || 'YEAR'}
                                  </h4>
                                  <div className="flex gap-1">
                                    <motion.button
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        clearMediaState();
                                        setIsEdit(item._id);
                                        setEditData(item);
                                        setConfirmedGalleryItems(item.media?.map((m: any) => m.mediaId) || []);
                                        setUpdateOpen(true);
                                      }}
                                      className="p-1.5 sm:p-2 hover:bg-orange-100 rounded-lg transition text-orange-600"
                                    >
                                      <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </motion.button>
                                    <motion.button
                                      whileHover={{ scale: 1.1 }}
                                      whileTap={{ scale: 0.9 }}
                                      onClick={() => {
                                        setSelectedId(item._id);
                                        setOpenDeleteDialog(true);
                                      }}
                                      className="p-1.5 sm:p-2 hover:bg-red-100 rounded-lg transition text-red-600"
                                    >
                                      <Trash className="w-3 h-3 sm:w-4 sm:h-4" />
                                    </motion.button>
                                  </div>
                                </div>

                                {/* Title */}
                                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-1 sm:mb-2">
                                  {item.heading || 'Life Event'}
                                </h3>

                                {/* Description */}
                                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3">
                                  {item.description || item.title || 'A memorable moment in life'}
                                </p>

                                {/* Media Slideshow */}
                                <div className="relative w-full rounded-lg sm:rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-video max-w-full">
                                  {mediaItems.length > 0 ? (
                                    <>
                                      <AnimatePresence mode="wait">
                                        <motion.div
                                          key={currentSlideIndex}
                                          initial={{ opacity: 0, x: 20 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          exit={{ opacity: 0, x: -20 }}
                                          transition={{ duration: 0.3 }}
                                          className="absolute inset-0"
                                        >
                                          {mediaItems[currentSlideIndex]?.type === 'image' ? (
                                            <img
                                              src={mediaItems[currentSlideIndex].url}
                                              alt={`Milestone media ${currentSlideIndex + 1}`}
                                              className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                                              onClick={() => openFullscreenModal(item._id, currentSlideIndex)}
                                              onError={(e) => {
                                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
                                              }}
                                            />
                                          ) : (
                                            <video
                                              src={mediaItems[currentSlideIndex].url}
                                              controls
                                              className="w-full h-full object-contain"
                                            />
                                          )}
                                        </motion.div>
                                      </AnimatePresence>

                                      {/* Navigation Buttons */}
                                      {mediaItems.length > 1 && (
                                        <>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handlePrevSlide(item._id, mediaItems.length);
                                            }}
                                            className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
                                            aria-label="Previous"
                                          >
                                            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                                          </button>
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleNextSlide(item._id, mediaItems.length);
                                            }}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 sm:p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition z-10"
                                            aria-label="Next"
                                          >
                                            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                                          </button>
                                          {/* Slide Indicators */}
                                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                                            {mediaItems.map((_, index) => (
                                              <button
                                                key={index}
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setSlideshowIndices(prev => {
                                                    const newMap = new Map(prev);
                                                    newMap.set(item._id, index);
                                                    return newMap;
                                                  });
                                                }}
                                                className={`h-1.5 sm:h-2 rounded-full transition ${index === currentSlideIndex
                                                  ? 'bg-white w-4 sm:w-6'
                                                  : 'bg-white/50 w-1.5 sm:w-2 hover:bg-white/75'
                                                  }`}
                                                aria-label={`Go to slide ${index + 1}`}
                                              />
                                            ))}
                                          </div>
                                        </>
                                      )}
                                    </>
                                  ) : (
                                    <div
                                      onClick={() => {
                                        clearMediaState();
                                        setIsEdit(item._id);
                                        setEditData(item);
                                        setConfirmedGalleryItems(item.media?.map((m: any) => m.mediaId) || []);
                                        setUpdateOpen(true);
                                        setScrollToMediaOnOpen(true);
                                      }}
                                      className="w-full h-full flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-100/50 hover:text-gray-600 transition duration-300"
                                    >
                                      <Plus className="w-8 h-8 mb-2 opacity-50" />
                                      <span className="text-sm font-medium">Add image/ video</span>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            </motion.div>
                          ) : (
                            <div className="w-5/12" />
                          )}
                        </motion.div>
                      );
                    })}

                  {/* End Node */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: filteredAndSortedData.length * 0.15 }}
                    className="flex justify-center mt-6 sm:mt-8"
                  >
                    <div className="relative">
                      <motion.div
                        animate={{
                          scale: [1, 1.1, 1],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          repeatType: "reverse"
                        }}
                        className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full shadow-2xl flex items-center justify-center"
                      >
                        <Trophy className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" />
                      </motion.div>
                      <motion.div
                        animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full blur-xl"
                      />
                    </div>
                  </motion.div>
                </div>

                {/* CSS for rotating dashed border */}
                <style jsx>{`
                  @keyframes rotate {
                    from {
                      transform: rotate(0deg);
                    }
                    to {
                      transform: rotate(360deg);
                    }
                  }
                `}</style>
              </div>
            </div>
          )}

          {viewMode === 'grid' && (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
              variants={containerVariants}
            >
              {filteredAndSortedData.map((item, index) => {
                const category = getCategoryDetails(item.category || 'other');
                const Icon = category.icon;

                return (
                  <motion.div
                    key={item._id}
                    variants={itemVariants}
                    whileHover={{ y: -8, scale: 1.02 }}
                    className={`relative bg-white rounded-xl sm:rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6 hover:shadow-2xl transition duration-300 overflow-hidden ${item.isHighlight ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
                      }`}
                  >
                    <motion.div
                      className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 hover:opacity-5 transition-opacity duration-300`}
                    />

                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-3 sm:mb-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <motion.div
                            whileHover={{ rotate: 360 }}
                            transition={{ duration: 0.6 }}
                            className={`p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-gradient-to-br ${category.color} shadow-lg`}
                          >
                            <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                          </motion.div>
                          <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                            {item.year}
                          </span>
                          {item.isHighlight && <Star className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 fill-yellow-500" />}
                        </div>
                        <div className="flex gap-1">
                          <motion.button
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => {
                              setIsEdit(item._id);
                              setEditData(item);
                              setUpdateOpen(true);
                            }}
                            className="p-1 sm:p-1.5 hover:bg-orange-100 rounded-lg transition duration-200 text-orange-600"
                          >
                            <Edit className="w-3 h-3" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => {
                              setSelectedId(item._id);
                              setOpenDeleteDialog(true);
                            }}
                            className="p-1 sm:p-1.5 hover:bg-red-100 rounded-lg transition duration-200 text-red-600"
                          >
                            <Trash className="w-3 h-3" />
                          </motion.button>
                        </div>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1 sm:mb-2">{item.heading}</h3>
                      <p className="text-gray-600 font-medium mb-1 sm:mb-2 text-xs sm:text-sm">{item.title}</p>
                      <p className="text-gray-500 text-xs sm:text-sm line-clamp-3">{item.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}

          {viewMode === 'list' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Year</th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden sm:table-cell">Category</th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Milestone</th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider hidden md:table-cell">Title</th>
                      <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedData.map((item, index) => {
                      const category = getCategoryDetails(item.category || 'other');
                      const Icon = category.icon;

                      return (
                        <motion.tr
                          key={item._id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`border-b hover:bg-gray-50 transition duration-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                            }`}
                        >
                          <td className="px-3 sm:px-6 py-3 sm:py-4 font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent text-sm sm:text-base">
                            {item.year}
                            {item.isHighlight && <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 fill-yellow-500 inline ml-1 sm:ml-2" />}
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 hidden sm:table-cell">
                            <div className="flex items-center gap-2">
                              <div className={`p-1 sm:p-1.5 rounded-lg bg-gradient-to-br ${category.color}`}>
                                <Icon className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                              </div>
                              <span className="text-xs sm:text-sm font-medium">{category.label}</span>
                            </div>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 font-semibold text-sm sm:text-base">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                              <span>{item.heading}</span>
                              <div className="flex items-center gap-1 sm:hidden">
                                <div className={`p-1 rounded bg-gradient-to-br ${category.color}`}>
                                  <Icon className="w-3 h-3 text-white" />
                                </div>
                                <span className="text-xs text-gray-500">{category.label}</span>
                              </div>
                            </div>
                            <div className="text-xs sm:text-sm text-gray-600 mt-1 md:hidden">{item.title}</div>
                          </td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4 text-gray-600 text-sm sm:text-base hidden md:table-cell">{item.title}</td>
                          <td className="px-3 sm:px-6 py-3 sm:py-4">
                            <div className="flex gap-1 sm:gap-2">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  setIsEdit(item._id);
                                  setEditData(item);
                                  setUpdateOpen(true);
                                }}
                                className="p-1.5 sm:p-2 hover:bg-orange-100 rounded-lg transition duration-200 text-orange-600"
                              >
                                <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  setSelectedId(item._id);
                                  setOpenDeleteDialog(true);
                                }}
                                className="p-1.5 sm:p-2 hover:bg-red-100 rounded-lg transition duration-200 text-red-600"
                              >
                                <Trash className="w-3 h-3 sm:w-4 sm:h-4" />
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto px-4"
        >
          <div className="text-center p-6 sm:p-8 md:p-12 bg-white rounded-xl sm:rounded-2xl shadow-xl border border-gray-100">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-br from-[#425586] to-[#7B68EE] rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-2xl"
            >
              <Plus className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-white" />
            </motion.div>
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-2 sm:mb-3">Start Your Timeline</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
              {debouncedSearchTerm || filterCategory !== 'all'
                ? 'No milestones found matching your criteria'
                : 'Add your first milestone to begin documenting your journey'}
            </p>
            {(debouncedSearchTerm || filterCategory !== 'all') && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearchTerm('');
                  setFilterCategory('all');
                }}
                className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg sm:rounded-xl font-semibold shadow-lg hover:shadow-xl transition duration-300 text-sm sm:text-base"
              >
                Clear Filters
              </motion.button>
            )}
          </div>
        </motion.div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={openDeleteDialog}
        handleClose={() => setOpenDeleteDialog(false)}
        title="Delete Milestone"
        handleConfirm={handleDeleteTimeline}
        confirmText="Delete"
        cancelText="Cancel"
        description="Are you sure you want to delete this milestone? This action cannot be undone."
        isLoading={loading}
      />

      {/* Enhanced Update Modal */}
      <AnimatePresence>
        {updateOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] sm:max-w-2xl md:max-w-3xl max-h-[90vh] flex flex-col"
            >
              {/* Header (fixed at top of modal) */}
              <div className="p-4 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                    Update Milestone
                  </h3>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      // Cleanup media previews when closing
                      imagePreviews.forEach(url => URL.revokeObjectURL(url));
                      if (videoPreview) {
                        URL.revokeObjectURL(videoPreview);
                      }
                      setSelectedImages([]);
                      setSelectedVideo(null);
                      setImagePreviews([]);
                      setVideoPreview(null);
                      setDeletedImages([]);
                      setDeleteVideo(false);
                      setUpdateOpen(false);
                      setEditData({});
                    }}
                    className="p-2 hover:bg-white rounded-xl transition duration-200"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                  </motion.button>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="p-4 sm:p-6 md:p-8 overflow-y-auto flex-1 no-scrollbar">
                <form className="space-y-4 sm:space-y-6" onSubmit={handleUpdateTimeline}>

                  {/* Title + Year */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                        Milestone Title
                      </label>
                      <input
                        type="text"
                        value={editData.heading || ''}
                        onChange={(e) => {
                          if (e.target.value.length <= 50) {
                            setEditData({ ...editData, heading: e.target.value });
                          }
                        }}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-200 
                             focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                             transition duration-300 text-sm sm:text-base"
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">
                        {50 - (editData.heading?.length || 0)} characters left
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                        Year
                      </label>
                      <input
                        type="number"
                        value={editData.year || ''}
                        onChange={(e) => setEditData({ ...editData, year: parseInt(e.target.value) })}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-200 
                             focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                             transition duration-300 text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  {/* Short Title */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                      Short Title
                    </label>
                    <input
                      type="text"
                      value={editData.title || ''}
                      onChange={(e) => {
                        if (e.target.value.length <= 60) {
                          setEditData({ ...editData, title: e.target.value });
                        }
                      }}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-200 
                           focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                           transition duration-300 text-sm sm:text-base"
                    />
                    <p className="text-xs text-gray-400 mt-1 text-right">
                      {60 - (editData.title?.length || 0)} characters left
                    </p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                      Description
                    </label>
                    <textarea
                      value={editData.description || ''}
                      onChange={(e) => {
                        if (e.target.value.length <= 200) {
                          setEditData({ ...editData, description: e.target.value });
                        }
                      }}
                      rows={4}
                      className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-200 
                           focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                           transition duration-300 resize-none text-sm sm:text-base"
                    />
                    <p className="text-xs text-gray-400 mt-1 text-right">
                      {200 - (editData.description?.length || 0)} characters left
                    </p>
                  </div>

                  {/* Category + Highlight */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1 sm:mb-2">
                        Category
                      </label>
                      <select
                        value={editData.category || 'other'}
                        onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                        className="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-gray-200 
                             focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 
                             transition duration-300 text-sm sm:text-base"
                      >
                        {categories.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center">
                      <label className="flex items-center gap-2 sm:gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={editData.isHighlight || false}
                          onChange={(e) => setEditData({ ...editData, isHighlight: e.target.checked })}
                          className="w-4 h-4 sm:w-5 sm:h-5 rounded border-gray-300 text-[#425586] focus:ring-[#425586]"
                        />
                        <span className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-[#425586] transition-colors">
                          Mark as highlight ⭐
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Media & Memories Section (Unified Grid) */}
                  <div ref={mediaSectionRef} className="pt-4 border-t border-gray-200">
                    <label className="block text-sm font-semibold text-gray-700 mb-4">
                      Media & Memories
                    </label>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {/* Select from Gallery Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => setGalleryModalOpen(true)}
                        className="aspect-square rounded-xl bg-gradient-to-br from-[#425586]/5 to-[#7B68EE]/5 border-2 border-dashed border-[#425586]/20 hover:border-[#425586]/50 flex flex-col items-center justify-center gap-3 transition group"
                      >
                        <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                          <ImageIcon className="w-6 h-6 text-[#425586]" />
                        </div>
                        <span className="text-sm font-semibold text-[#425586]">From Gallery</span>
                      </motion.button>

                      {/* Upload New Image Button */}
                      <label className="aspect-square rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-100 flex flex-col items-center justify-center gap-3 transition cursor-pointer group relative">
                        <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                          <Upload className="w-6 h-6 text-gray-500 group-hover:text-gray-700" />
                        </div>
                        <span className="text-sm font-semibold text-gray-500 group-hover:text-gray-700">Upload Photo</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          multiple
                          onChange={handleImageSelect}
                          disabled={loading}
                        />
                      </label>

                      {/* Upload Video Button (only if no video selected) */}
                      {(() => {
                        const existingVideo = (editData.video && !deleteVideo) ? editData.video : null;
                        if (!existingVideo && !selectedVideo && !videoPreview) {
                          return (
                            <label className="aspect-square rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 hover:border-gray-300 hover:bg-gray-100 flex flex-col items-center justify-center gap-3 transition cursor-pointer group relative">
                              <div className="p-3 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                <Video className="w-6 h-6 text-gray-500 group-hover:text-gray-700" />
                              </div>
                              <span className="text-sm font-semibold text-gray-500 group-hover:text-gray-700">Upload Video</span>
                              <input
                                type="file"
                                className="hidden"
                                accept="video/mp4,video/webm"
                                onChange={handleVideoSelect}
                                disabled={loading}
                              />
                            </label>
                          );
                        }
                        return null;
                      })()}

                      {/* Confirmed Gallery Items */}
                      {confirmedGalleryItems.map((item, index) => (
                        <motion.div
                          key={`gallery-${item._id}`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
                        >
                          <img
                            src={item.downloadUrl || item.url}
                            alt={item.title || 'Gallery Image'}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#425586]/80 text-white text-[10px] rounded-full backdrop-blur-sm">
                            Gallery
                          </div>
                          <button
                            type="button"
                            onClick={() => removeConfirmedGalleryItem(index)}
                            className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.div>
                      ))}

                      {/* Existing Images */}
                      {editData.images && Array.isArray(editData.images) && editData.images.map((img: any, index: number) => {
                        let imageUrl: string | null = null;
                        if (typeof img === 'string') imageUrl = img;
                        else if (img?.downloadUrl) imageUrl = img.downloadUrl;
                        else if (img?.url) imageUrl = img.url;

                        if (!imageUrl || deletedImages.includes(imageUrl)) return null;

                        return (
                          <motion.div
                            key={`existing-${index}`}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
                          >
                            <img
                              src={imageUrl}
                              alt={`Existing ${index}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => removeExistingImage(index)}
                              className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </motion.div>
                        );
                      })}

                      {/* New Image Previews */}
                      {imagePreviews.map((preview, index) => (
                        <motion.div
                          key={`new-preview-${index}`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50"
                        >
                          <img
                            src={preview}
                            alt={`Preview ${index}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 left-2 px-2 py-0.5 bg-green-500/80 text-white text-[10px] rounded-full backdrop-blur-sm">
                            New
                          </div>
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </motion.div>
                      ))}

                      {/* Video Preview (Existing or New) */}
                      {(() => {
                        const existingVideo = (editData.video && !deleteVideo) ?
                          (typeof editData.video === 'string' ? editData.video : (editData.video?.downloadUrl || editData.video?.url))
                          : null;

                        const videoToShow = videoPreview || existingVideo;

                        if (videoToShow) {
                          return (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-900"
                            >
                              <video
                                src={videoToShow}
                                className="w-full h-full object-cover opacity-80"
                              />
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <Video className="w-8 h-8 text-white opacity-80" />
                              </div>
                              <div className="absolute top-2 left-2 px-2 py-0.5 bg-blue-500/80 text-white text-[10px] rounded-full backdrop-blur-sm">
                                Video
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (videoPreview) removeVideo();
                                  else removeExistingVideo();
                                }}
                                className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </motion.div>
                          );
                        }
                        return null;
                      })()}

                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2 sm:pt-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2 sm:py-3 px-4 sm:px-6 bg-gradient-to-r from-[#425586] to-[#7B68EE] 
                           text-white rounded-xl font-semibold shadow-lg hover:shadow-xl 
                           transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm sm:text-base"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                          Update Milestone
                        </>
                      )}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => {
                        // Cleanup media previews when canceling
                        imagePreviews.forEach(url => URL.revokeObjectURL(url));
                        if (videoPreview) {
                          URL.revokeObjectURL(videoPreview);
                        }
                        setSelectedImages([]);
                        setSelectedVideo(null);
                        setImagePreviews([]);
                        setVideoPreview(null);
                        setDeletedImages([]);
                        setDeleteVideo(false);
                        setUpdateOpen(false);
                        setEditData({});
                      }}
                      className="py-2 sm:py-3 px-4 sm:px-6 border border-gray-300 rounded-xl font-semibold 
                           hover:bg-gray-50 transition duration-300 text-sm sm:text-base"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Image Modal */}
      {isFullscreenModalOpen && allTimelineImages.length > 0 && (
        <div
          className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[9999] flex items-center justify-center"
          onClick={() => setIsFullscreenModalOpen(false)}
        >
          {/* Close Button */}
          <button
            onClick={() => setIsFullscreenModalOpen(false)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 sm:w-12 sm:h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition z-50"
            aria-label="Close"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Image Counter */}
          <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full text-white text-sm sm:text-base font-medium z-50">
            {fullscreenImageIndex + 1} / {allTimelineImages.length}
          </div>

          {/* Main Image Container */}
          <div
            className="relative w-full h-full flex items-center justify-center p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={fullscreenImageIndex}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="relative max-w-full max-h-full"
              >
                {allTimelineImages[fullscreenImageIndex]?.type === 'image' ? (
                  <img
                    src={allTimelineImages[fullscreenImageIndex].url}
                    alt={`Image ${fullscreenImageIndex + 1}`}
                    className="max-w-full max-h-[90vh] object-contain rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em"%3EImage%3C/text%3E%3C/svg%3E';
                    }}
                  />
                ) : (
                  <video
                    src={allTimelineImages[fullscreenImageIndex].url}
                    controls
                    autoPlay
                    className="max-w-full max-h-[90vh] object-contain rounded-lg"
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Arrows */}
            {allTimelineImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFullscreenImageIndex((prev) =>
                      prev > 0 ? prev - 1 : allTimelineImages.length - 1
                    );
                  }}
                  className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition z-50"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setFullscreenImageIndex((prev) =>
                      prev < allTimelineImages.length - 1 ? prev + 1 : 0
                    );
                  }}
                  className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-12 h-12 sm:w-14 sm:h-14 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition z-50"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {/* Gallery Selection Dialog */}
      <Dialog
        open={galleryModalOpen}
        onClose={() => setGalleryModalOpen(false)}
        maxWidth="xl"
        fullWidth
        PaperProps={{
          style: {
            borderRadius: "1rem",
            overflow: "hidden",
            maxHeight: "90vh",
          },
        }}
      >
        <DialogContent className="p-0 bg-gray-50 flex flex-col h-[80vh] sm:h-[90vh]">
          <div className="p-4 sm:p-6 bg-white border-b border-gray-200 flex justify-between items-center sticky top-0 z-10">
            <div>
              <h3 className="text-xl font-bold text-gray-800">Select from Gallery</h3>
              <p className="text-sm text-gray-500">{selectedGalleryItems.length} items selected</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setGalleryModalOpen(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmGallerySelection}
                disabled={selectedGalleryItems.length === 0}
                className="px-6 py-2 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-medium shadow-md hover:shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Selected
              </button>
            </div>
          </div>

          <div className="flex px-4 sm:px-6 py-2 bg-white border-b border-gray-100 gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
            {[
              { id: '', label: 'All', icon: LayoutGrid },
              { id: 'image', label: 'Images', icon: ImageIcon },
              { id: 'video', label: 'Videos', icon: Video },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setGalleryPage(1);
                }}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${activeTab === tab.id
                  ? 'bg-[#425586] text-white shadow-md'
                  : 'text-gray-500 hover:bg-gray-50'
                  }`}
              >
                <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <MediaGallery
              allMedia={filteredMedia.filter(m => m.fileType === 'image' || m.fileType === 'video')}
              activeTab={activeTab}
              setSelectedMediaId={() => { }}
              setOpenDeleteDialog={() => { }}
              page={galleryPage}
              itemsPerPage={8} // 8 items per page
              selectionMode={true}
              selectedIds={selectedGalleryItems.map(i => i._id)}
              onToggleSelection={handleGallerySelectionToggle}
            />

            <Pagination
              page={galleryPage}
              setPage={setGalleryPage}
              hasMore={filteredMedia.length > galleryPage * 8}
            />
          </div>

          {/* Selected Media Preview Bar */}
          <AnimatePresence>
            {selectedGalleryItems.length > 0 && (
              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                className="p-4 bg-white border-t border-gray-200 flex items-center gap-4 overflow-x-auto no-scrollbar shadow-[0_-4px_10px_rgba(0,0,0,0.05)]"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 bg-[#425586] text-white text-[10px] font-bold rounded uppercase whitespace-nowrap">Selected</span>
                  <span className="text-sm font-bold text-gray-700">{selectedGalleryItems.length}</span>
                </div>
                <div className="flex gap-3">
                  {selectedGalleryItems.map((item) => (
                    <motion.div
                      key={item._id}
                      layout
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="relative group w-14 h-14 flex-shrink-0"
                    >
                      {item.fileType === 'video' ? (
                        <div className="w-full h-full rounded-lg border border-gray-200 bg-gray-900 flex items-center justify-center overflow-hidden">
                          <video src={item.downloadUrl} className="w-full h-full object-cover opacity-60" />
                          <Video className="w-4 h-4 text-white absolute" />
                        </div>
                      ) : (
                        <img
                          src={item.downloadUrl || item.url}
                          alt=""
                          className="w-full h-full object-cover rounded-lg border border-gray-200"
                        />
                      )}
                      <button
                        onClick={() => handleGallerySelectionToggle(item)}
                        className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Page;