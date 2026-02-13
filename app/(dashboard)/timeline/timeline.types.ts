import { LucideIcon } from 'lucide-react';
import {
  Baby, GraduationCap, Briefcase, Heart, Plane, Trophy,
  Home, Activity, Gift, Sparkles
} from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────

export interface TimelineItem {
  _id: string;
  heading: string;
  title: string;
  description: string;
  year: number;
  month?: string;
  category?: string;
  isHighlight?: boolean;
  images?: string[] | Array<{ downloadUrl?: string; url?: string }>;
  video?: string | { downloadUrl?: string; url?: string };
  media?: Array<{
    mediaId?: {
      _id: string;
      downloadUrl?: string;
      fileType?: string;
    };
    description?: string;
  }>;
}

export interface MediaItem {
  url: string;
  type: 'image' | 'video';
}

export interface CategoryConfig {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  iconColor: string;
}

export interface TimelineFormData {
  heading: string;
  title: string;
  description: string;
  year: number | null;
  month: string;
  category: string;
  isHighlight: boolean;
}

// ── Constants ──────────────────────────────────────────────────────────

export const CATEGORIES: CategoryConfig[] = [
  { value: 'birth', label: 'Birth', icon: Baby, color: 'from-pink-400 to-rose-500', bgColor: 'bg-pink-50', iconColor: 'text-pink-500' },
  { value: 'education', label: 'Education', icon: GraduationCap, color: 'from-blue-400 to-indigo-500', bgColor: 'bg-blue-50', iconColor: 'text-blue-500' },
  { value: 'career', label: 'Career', icon: Briefcase, color: 'from-green-400 to-emerald-500', bgColor: 'bg-green-50', iconColor: 'text-green-500' },
  { value: 'family', label: 'Family', icon: Heart, color: 'from-purple-400 to-violet-500', bgColor: 'bg-purple-50', iconColor: 'text-purple-500' },
  { value: 'travel', label: 'Travel', icon: Plane, color: 'from-yellow-400 to-orange-500', bgColor: 'bg-yellow-50', iconColor: 'text-yellow-500' },
  { value: 'achievement', label: 'Achievement', icon: Trophy, color: 'from-amber-400 to-yellow-500', bgColor: 'bg-amber-50', iconColor: 'text-amber-500' },
  { value: 'home', label: 'Home', icon: Home, color: 'from-teal-400 to-cyan-500', bgColor: 'bg-teal-50', iconColor: 'text-teal-500' },
  { value: 'health', label: 'Health', icon: Activity, color: 'from-red-400 to-pink-500', bgColor: 'bg-red-50', iconColor: 'text-red-500' },
  { value: 'celebration', label: 'Celebration', icon: Gift, color: 'from-indigo-400 to-purple-500', bgColor: 'bg-indigo-50', iconColor: 'text-indigo-500' },
  { value: 'other', label: 'Other', icon: Sparkles, color: 'from-gray-400 to-gray-500', bgColor: 'bg-gray-50', iconColor: 'text-gray-500' },
];

export const DEFAULT_FORM_DATA: TimelineFormData = {
  heading: '',
  title: '',
  description: '',
  year: null,
  month: '',
  category: 'other',
  isHighlight: false,
};

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
export const MAX_HEADING_LENGTH = 80;
export const MAX_TITLE_LENGTH = 80;
export const MAX_DESCRIPTION_LENGTH = 200;

export const CONNECTOR_GRADIENTS = [
  { from: '#4CAF50', to: '#00BCD4' },
  { from: '#00BCD4', to: '#3F51B5' },
  { from: '#3F51B5', to: '#9C27B0' },
  { from: '#9C27B0', to: '#E91E63' },
  { from: '#E91E63', to: '#F44336' },
];

// ── Animation Variants ─────────────────────────────────────────────────

export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

export const itemVariants = {
  hidden: { y: 16, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

// ── Helpers ─────────────────────────────────────────────────────────────

export const getCategoryDetails = (category: string): CategoryConfig => {
  return CATEGORIES.find(c => c.value === category) || CATEGORIES[9]; // fallback to 'other'
};

export const getMediaItemsFromTimelineItem = (timelineItem: TimelineItem): MediaItem[] => {
  const mediaItems: MediaItem[] = [];

  // Extract uploaded images
  if (timelineItem.images && Array.isArray(timelineItem.images)) {
    timelineItem.images.forEach((img) => {
      if (typeof img === 'string') {
        mediaItems.push({ url: img, type: 'image' });
      } else if (img?.downloadUrl) {
        mediaItems.push({ url: img.downloadUrl, type: 'image' });
      } else if (img?.url) {
        mediaItems.push({ url: img.url, type: 'image' });
      }
    });
  }

  // Extract linked gallery media
  if (timelineItem.media && Array.isArray(timelineItem.media)) {
    timelineItem.media.forEach((m) => {
      if (m.mediaId?.downloadUrl) {
        mediaItems.push({
          url: m.mediaId.downloadUrl,
          type: m.mediaId.fileType === 'video' ? 'video' : 'image',
        });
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

export const validateImage = (file: File): string | null => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Invalid image type. Allowed: JPG, PNG, WEBP';
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return `Image size exceeds 5MB limit (${(file.size / 1024 / 1024).toFixed(2)}MB)`;
  }
  return null;
};

export const validateVideo = (file: File): string | null => {
  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    return 'Invalid video type. Allowed: MP4, WEBM';
  }
  if (file.size > MAX_VIDEO_SIZE) {
    return `Video size exceeds 100MB limit (${(file.size / 1024 / 1024).toFixed(2)}MB)`;
  }
  return null;
};
