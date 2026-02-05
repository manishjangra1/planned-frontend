'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@mui/material';
import appServiceInstance from '@/app/services/AppServices';
import { Check, Upload, X, Search, Image as ImageIcon, Video, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export interface MediaItem {
  _id: string;
  title: string;
  originalName: string;
  fileType: string;
  mimeType: string;
  fileSize: number;
  presignedUrl?: string;
  downloadUrl?: string;
  createdAt: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
  };
}

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
  onUpload?: (media: MediaItem) => void;
  accept?: 'image' | 'video' | 'all';
  multiple?: boolean;
  showUpload?: boolean;
  title?: string;
}

const MediaPicker: React.FC<MediaPickerProps> = ({
  open,
  onClose,
  onSelect,
  onUpload,
  accept = 'all',
  multiple = false,
  showUpload = true,
  title = 'Select Media',
}) => {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      fetchMedia();
      setSelectedMedia([]);
      setSearchTerm('');
      setFileTypeFilter('all');
      setPage(1);
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      fetchMedia();
    }
  }, [fileTypeFilter, page]);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 20,
      };

      if (fileTypeFilter !== 'all') {
        params.fileType = fileTypeFilter;
      }

      if (searchTerm) {
        params.search = searchTerm;
      }

      // Apply accept filter
      if (accept === 'image') {
        params.fileType = 'image';
      } else if (accept === 'video') {
        params.fileType = 'video';
      }

      const response = await appServiceInstance.getGlobalMedia(params);

      if (response.status === 200) {
        const newMedia = response.data.data.media || [];
        if (page === 1) {
          setMedia(newMedia);
        } else {
          setMedia((prev) => [...prev, ...newMedia]);
        }
        setHasMore(newMedia.length === 20);
      } else {
        toast.error(response.data?.message || 'Failed to fetch media');
      }
    } catch (error: any) {
      console.error('Error fetching media:', error);
      if (error.response?.status !== 401 && error.response?.status !== 403) {
        toast.error('Failed to fetch media');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchMedia();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validate file type
        if (accept === 'image' && !file.type.startsWith('image/')) {
          toast.error(`${file.name} is not an image file`);
          continue;
        }
        if (accept === 'video' && !file.type.startsWith('video/')) {
          toast.error(`${file.name} is not a video file`);
          continue;
        }

        const response = await appServiceInstance.uploadGlobalMedia(file, {
          title: file.name,
        });

        if (response.status === 201 || response.status === 200) {
          const uploadedMedia = response.data.data.media;
          setMedia((prev) => [uploadedMedia, ...prev]);
          
          if (onUpload) {
            onUpload(uploadedMedia);
          }

          // Auto-select if single selection mode
          if (!multiple) {
            handleMediaSelect(uploadedMedia);
            return;
          }
        } else {
          toast.error(`Failed to upload ${file.name}`);
        }
      }

      toast.success('Media uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading media:', error);
      toast.error('Failed to upload media');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleMediaSelect = (item: MediaItem) => {
    if (multiple) {
      setSelectedMedia((prev) => {
        const exists = prev.find((m) => m._id === item._id);
        if (exists) {
          return prev.filter((m) => m._id !== item._id);
        } else {
          return [...prev, item];
        }
      });
    } else {
      onSelect(item);
      onClose();
    }
  };

  const handleConfirm = () => {
    if (selectedMedia.length > 0) {
      if (multiple) {
        selectedMedia.forEach((item) => onSelect(item));
      } else {
        onSelect(selectedMedia[0]);
      }
      onClose();
    }
  };

  const isSelected = (item: MediaItem) => {
    return selectedMedia.some((m) => m._id === item._id);
  };

  const getMediaUrl = (item: MediaItem): string => {
    if (item.presignedUrl) {
      return item.presignedUrl;
    }
    const baseURL = process.env.NEXT_PUBLIC_API_URL || '';
    return `${baseURL}/media/file/${item._id}`;
  };

  const getFileTypeIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return <ImageIcon className="w-5 h-5" />;
    if (mimeType.startsWith('video/')) return <Video className="w-5 h-5" />;
    return null;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogContent className="p-0 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search and Filters */}
        <div className="p-4 border-b space-y-3">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search media..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {accept === 'all' && (
              <select
                value={fileTypeFilter}
                onChange={(e) => {
                  setFileTypeFilter(e.target.value as 'all' | 'image' | 'video');
                  setPage(1);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
              </select>
            )}
            {showUpload && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={
                    accept === 'image'
                      ? 'image/*'
                      : accept === 'video'
                      ? 'video/*'
                      : 'image/*,video/*'
                  }
                  multiple={multiple}
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Media Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && page === 1 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : media.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No media found</p>
              {showUpload && (
                <p className="text-sm mt-2">Upload your first media file to get started</p>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {media.map((item) => {
                  const url = getMediaUrl(item);
                  const selected = isSelected(item);

                  return (
                    <div
                      key={item._id}
                      onClick={() => handleMediaSelect(item)}
                      className={`relative cursor-pointer border-2 rounded-lg overflow-hidden transition-all ${
                        selected
                          ? 'border-blue-500 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {/* Media Preview */}
                      {item.mimeType.startsWith('image/') ? (
                        <img
                          src={url}
                          alt={item.title}
                          className="w-full h-32 object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/placeholder-image.png';
                          }}
                        />
                      ) : item.mimeType.startsWith('video/') ? (
                        <div className="w-full h-32 bg-gray-900 flex items-center justify-center relative">
                          <Video className="w-8 h-8 text-white" />
                          {item.metadata?.duration && (
                            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                              {Math.floor(item.metadata.duration / 60)}:
                              {String(Math.floor(item.metadata.duration % 60)).padStart(2, '0')}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                          {getFileTypeIcon(item.mimeType)}
                        </div>
                      )}

                      {/* Selection Indicator */}
                      {selected && (
                        <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-1">
                          <Check className="w-4 h-4 text-white" />
                        </div>
                      )}

                      {/* Media Info Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-xs">
                        <p className="truncate font-medium">{item.title}</p>
                        <p className="text-gray-300">{formatFileSize(item.fileSize)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Load More */}
              {hasMore && !loading && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 text-blue-500 hover:text-blue-600"
                  >
                    Load More
                  </button>
                </div>
              )}

              {loading && page > 1 && (
                <div className="text-center py-4">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-400 mx-auto" />
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {multiple && (
          <div className="p-4 border-t flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {selectedMedia.length} item{selectedMedia.length !== 1 ? 's' : ''} selected
            </div>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={selectedMedia.length === 0}
                className={`px-4 py-2 rounded-lg text-white ${
                  selectedMedia.length > 0
                    ? 'bg-blue-500 hover:bg-blue-600'
                    : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                Select {selectedMedia.length > 0 && `(${selectedMedia.length})`}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MediaPicker;
