'use client';

import { useState } from 'react';
import { MediaItem } from '@/app/components/media/MediaPicker';

interface UseMediaPickerReturn {
  isOpen: boolean;
  openPicker: () => void;
  closePicker: () => void;
  selectedMedia: MediaItem | null;
  selectedMediaList: MediaItem[];
  handleSelect: (media: MediaItem) => void;
}

export const useMediaPicker = (multiple = false): UseMediaPickerReturn => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [selectedMediaList, setSelectedMediaList] = useState<MediaItem[]>([]);

  const openPicker = () => setIsOpen(true);
  const closePicker = () => setIsOpen(false);

  const handleSelect = (media: MediaItem) => {
    if (multiple) {
      setSelectedMediaList((prev) => {
        const exists = prev.find((m) => m._id === media._id);
        if (exists) {
          return prev.filter((m) => m._id !== media._id);
        }
        return [...prev, media];
      });
    } else {
      setSelectedMedia(media);
      closePicker();
    }
  };

  return {
    isOpen,
    openPicker,
    closePicker,
    selectedMedia,
    selectedMediaList,
    handleSelect,
  };
};
