import React, { useState, useEffect } from 'react';
import { Image, Music, Type, Palette, Timer, Check, Play, Pause, Volume2, VolumeX, X, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatFileSize, formatTime } from '@/app/utils/helpers';
import CustomTabs from './CustomTabs';
import { toast } from 'sonner';
import { useFileValidation } from '@/app/hooks/useFileValidation';
import FileErrorDisplay from '@/app/components/shared/FileErrorDisplay';
import { FileValidationResult } from '@/app/utils/fileValidation';
import AllMediaDialog from '../obituary/AllMediaDialog';
import LazyImg from '@/app/components/shared/LazyImg';
import {
  SlideshowMediaItem as MediaItem,
  SlideshowMetaData,
  SlideshowData,
} from '@/app/types/slideshow.types';

interface TransitionOption {
  value: string;
  label: string;
}

interface CreateSlideshowModalProps {
  isOpen: boolean;
  onClose: () => void;
  slideshowData: SlideshowData;
  setSlideshowData: React.Dispatch<React.SetStateAction<SlideshowData>>;
  transitions: TransitionOption[];
  selectMedia: string;
  setSelectMedia: React.Dispatch<React.SetStateAction<string>>;
  allMedia: MediaItem[];
  handleAddSlide: (item: MediaItem) => void;
  handleAddMusic: (item: MediaItem) => void;
  handleSubmit: () => Promise<void>;
  loading: boolean;
  onRefreshMedia?: () => void;
}

const CreateSlideshowModal: React.FC<CreateSlideshowModalProps> = ({
  isOpen,
  onClose,
  slideshowData,
  setSlideshowData,
  transitions,
  selectMedia,
  setSelectMedia,
  allMedia,
  handleAddSlide,
  handleAddMusic,
  handleSubmit,
  loading,
  onRefreshMedia,
}) => {
  const [validationResults, setValidationResults] = useState<FileValidationResult[]>([]);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [showTextInput, setShowTextInput] = useState(false);
  const [selectedImageForText, setSelectedImageForText] = useState<MediaItem | null>(null);
  const [slideText, setSlideText] = useState('');
  const [openMusicDialog, setOpenMusicDialog] = useState(false);
  const [mediaPage, setMediaPage] = useState(1);
  const MEDIA_ITEMS_PER_PAGE = 12;

  // Bug 1 & 2: Reset transient state when modal closes / opens
  useEffect(() => {
    if (!isOpen) {
      setShowTextInput(false);
      setSelectedImageForText(null);
      setSlideText('');
      setMediaPage(1);
    } else {
      setValidationResults([]);
    }
  }, [isOpen]);

  // Reset media page when tab changes
  useEffect(() => {
    setMediaPage(1);
  }, [selectMedia]);

  const { validateSingleFile, getFileSizeInfo } = useFileValidation({
    maxFiles: 20,
    showToast: false, // Disable automatic toasts - we handle custom error messages
    onValidationChange: (result) => {
      setValidationResults(prev => [...prev, result]);
    }
  });

  const handleAddSlideWithValidation = (item: MediaItem) => {
    // Only allow image and text for slides
    if (item.fileType !== 'image' && item.fileType !== 'text') {
      toast.error('Only images and text can be added as slides');
      return;
    }

    // Toggle off (unselect) if already selected
    if (slideshowData.mediaIds.some((e) => e._id === item._id)) {
      setSlideshowData((prev) => ({
        ...prev,
        mediaIds: prev.mediaIds.filter((e) => e._id !== item._id),
      }));
      return;
    }
    
    if (slideshowData.mediaIds.length >= 20) {
      toast.error('You can only add up to 20 slides');
      return;
    }

    // Validate file size if available
    if (item.fileSize) {
      const fileSizeInfo = getFileSizeInfo({ size: item.fileSize } as File);
      if (fileSizeInfo.isOverLimit) {
        toast.error(`File "${item.title}" is too large (${fileSizeInfo.size}). Maximum allowed: ${fileSizeInfo.limitMB}MB`);
        return;
      }
      if (fileSizeInfo.isNearLimit) {
        toast.warning(`File "${item.title}" is close to the size limit (${fileSizeInfo.size})`);
      }
    }

    // If it's an image, show text input dialog (optional)
    if (item.fileType === 'image') {
      setSelectedImageForText(item);
      setSlideText('');
      setShowTextInput(true);
    } else {
      // For text items, add directly
      handleAddSlide(item);
    }
  };

  const handleConfirmAddSlide = () => {
    if (selectedImageForText) {
      const imageWithText = {
        ...selectedImageForText,
        slideText: slideText.trim() || undefined,
      };
      handleAddSlide(imageWithText);
      setShowTextInput(false);
      setSelectedImageForText(null);
      setSlideText('');
    }
  };

  const handleCancelTextInput = () => {
    setShowTextInput(false);
    setSelectedImageForText(null);
    setSlideText('');
  };

  const handleAddMusicWithValidation = (item: MediaItem) => {
    // Validate audio file size
    if (item.fileSize) {
      const fileSizeInfo = getFileSizeInfo({ size: item.fileSize } as File);
      if (fileSizeInfo.isOverLimit) {
        toast.error(`Audio file "${item.title}" is too large (${fileSizeInfo.size}). Maximum allowed: 50MB`);
        return;
      }
    }

    handleAddMusic(item);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="create-slideshow-title">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <h3 id="create-slideshow-title" className="text-2xl font-bold text-gray-800">Create New Slideshow</h3>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        <div className="p-6 space-y-6 max-h-[calc(100vh-250px)] overflow-y-auto overflow-x-hidden">
          {/* Basic Information */}
          <div>
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <Type className="w-5 h-5 mr-2 text-blue-600" />
              Basic Information
            </h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Slideshow Title</label>
                <input
                  type="text"
                  required
                  value={slideshowData.title}
                  onChange={(e) => setSlideshowData({ ...slideshowData, title: e.target.value })}
                  placeholder="Enter slideshow title"
                  className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={slideshowData.description}
                  onChange={(e) => setSlideshowData({ ...slideshowData, description: e.target.value })}
                  placeholder="Enter slideshow description"
                  rows={3}
                  className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>

          {/* Settings */}
          <div>
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <Palette className="w-5 h-5 mr-2 text-blue-600" />
              Slideshow Settings
            </h4>
            <div className="grid md:grid-cols-2 grid-cols-1 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Palette className="w-4 h-4 mr-1 text-gray-500" />
                  Transition Effect
                </label>
                <select
                  value={slideshowData.slideShowMetaData.transition}
                  onChange={(e) =>
                    setSlideshowData((prev) => ({
                      ...prev,
                      slideShowMetaData: { ...prev.slideShowMetaData, transition: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  {transitions.map((transition) => (
                    <option key={transition.value} value={transition.value}>
                      {transition.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Timer className="w-4 h-4 mr-1 text-gray-500" />
                  Slide Duration (seconds)
                </label>
                <input
                  type="number"
                  value={slideshowData.slideShowMetaData.duration}
                  onChange={(e) => {
                    let val = e.target.value;
                    const num = parseInt(val);
                    if (!isNaN(num)) {
                      val = String(Math.min(30, Math.max(1, num)));
                    }
                    setSlideshowData((prev) => ({
                      ...prev,
                      slideShowMetaData: { ...prev.slideShowMetaData, duration: val },
                    }));
                  }}
                  min="1"
                  max="30"
                  className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition-all"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Palette className="w-4 h-4 mr-1 text-gray-500" />
                Text Background Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={slideshowData.slideShowMetaData.textBackgroundColor || '#0d1324'}
                  onChange={(e) =>
                    setSlideshowData((prev) => ({
                      ...prev,
                      slideShowMetaData: { ...prev.slideShowMetaData, textBackgroundColor: e.target.value },
                    }))
                  }
                  className="w-16 h-12 rounded-lg border border-gray-300 cursor-pointer"
                  aria-label="Select text background color"
                />
                <input
                  type="text"
                  value={slideshowData.slideShowMetaData.textBackgroundColor || '#0d1324'}
                  onChange={(e) =>
                    setSlideshowData((prev) => ({
                      ...prev,
                      slideShowMetaData: { ...prev.slideShowMetaData, textBackgroundColor: e.target.value },
                    }))
                  }
                  placeholder="#0d1324"
                  className="flex-1 px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition-all"
                  aria-label="Text background color hex value"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Choose the background color for text panels when images have text added.
              </p>
            </div>
          </div>

          {/* Media Upload */}
          <div>
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <Image className="w-5 h-5 mr-2 text-blue-600" />
              Add Media
            </h4>
            <CustomTabs activeTab={selectMedia} setActiveTab={setSelectMedia} isAdd={false} />
            <div className="rounded-xl p-4 pt-0 text-center transition-colors bg-blue-50/30">
              {(() => {
                const filteredMedia = allMedia.filter((item) => item.fileType === selectMedia && (item.fileType === 'image' || item.fileType === 'text'));
                const totalMediaPages = Math.ceil(filteredMedia.length / MEDIA_ITEMS_PER_PAGE);
                const mediaStartIndex = (mediaPage - 1) * MEDIA_ITEMS_PER_PAGE;
                const paginatedMedia = filteredMedia.slice(mediaStartIndex, mediaStartIndex + MEDIA_ITEMS_PER_PAGE);

                return filteredMedia.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {paginatedMedia.map((item: any) => (
                        <div key={item._id} className="group relative z-10">
                          <div
                            className={`bg-gray-100 border-2 cursor-pointer ${
                              slideshowData.mediaIds.some((e) => e._id === item._id) ? 'border-blue-500' : 'border-gray-300'
                            } rounded-2xl z-10 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]`}
                            onClick={() => handleAddSlideWithValidation(item)}
                          >
                            <div
                              className={`h-22 flex items-center justify-center overflow-hidden ${
                                item.fileType === 'image'
                                  ? 'bg-gradient-to-br from-blue-200 to-indigo-200'
                                  : item.fileType === 'video'
                                  ? 'bg-gradient-to-br from-red-200 to-pink-200'
                                  : item.fileType === 'text'
                                  ? 'bg-gradient-to-br from-gray-200 to-gray-300'
                                  : 'bg-gradient-to-br from-purple-200 to-pink-200'
                              }`}
                            >
                              {item.fileType === 'image' && (
                                <LazyImg src={item.downloadUrl} alt={item.title} className="w-full z-20 h-full object-cover" />
                              )}
                              {item.fileType === 'video' && <video src={item.downloadUrl} loop autoPlay muted className="w-full h-full object-cover" />}
                              {item.fileType === 'text' && <div className="italic text-sm text-gray-700">{(item?.textContent || '').slice(0, 80)}...</div>}
                              {item.fileType === 'audio' && <audio src={item.downloadUrl} controls className="w-full h-full" />}
                            </div>
                            <div className="text-center p-3 flex justify-between">
                              <span>{item.title.length > 10 ? `${item.title.slice(0, 10)}...` : item.title}</span>
                              <span className="pl-2 text-sm text-amber-600">{formatFileSize(item.fileSize)}</span>
                            </div>
                            {slideshowData.mediaIds.some((e) => e._id === item._id) && (
                              <div className="bg-blue-400 absolute top-2 z-50 right-2 text-white flex justify-center items-center h-7 w-7 group-hover:opacity-100 transition-opacity rounded-full text-sm font-semibold">
                                {slideshowData.mediaIds.findIndex((e) => e._id === item._id) + 1}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {totalMediaPages > 1 && (
                      <div className="flex justify-between items-center mt-4">
                        <button
                          onClick={() => setMediaPage((prev) => Math.max(prev - 1, 1))}
                          disabled={mediaPage === 1}
                          className="flex items-center px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          <ChevronLeft className="w-4 h-4 mr-1" />
                          Previous
                        </button>
                        <span className="text-xs text-gray-500">
                          Page {mediaPage} of {totalMediaPages} ({filteredMedia.length} items)
                        </span>
                        <button
                          onClick={() => setMediaPage((prev) => Math.min(prev + 1, totalMediaPages))}
                          disabled={mediaPage === totalMediaPages}
                          className="flex items-center px-3 py-1.5 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                          Next
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-8 text-gray-500">
                    No {selectMedia} files found
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Background Music */}
          <div>
            <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
              <Music className="w-5 h-5 mr-2 text-blue-600" />
              Background Music (Optional)
            </h4>
            <div className="border border-gray-200 rounded-xl p-4 bg-blue-50/40">
              {slideshowData.slideShowMetaData.backgroundMusic.length > 0 && (
                <div className="mb-4 p-3 bg-white rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Music className="w-4 h-4 text-gray-500" />
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-800 text-sm">
                          {slideshowData.slideShowMetaData.backgroundMusic[0]?.title ||
                            slideshowData.slideShowMetaData.backgroundMusic[0]?.fileName ||
                            'Background Music'}
                        </h5>
                        <p className="text-xs text-gray-500">
                          {slideshowData.slideShowMetaData.backgroundMusic[0]?.fileType || 'audio'}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSlideshowData((prev) => ({
                          ...prev,
                          slideShowMetaData: {
                            ...prev.slideShowMetaData,
                            backgroundMusic: []
                          },
                        }));
                      }}
                      className="text-red-500 hover:text-red-700 p-1"
                      aria-label="Remove background music"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {slideshowData.slideShowMetaData.backgroundMusic[0]?.downloadUrl && (
                    <audio
                      controls
                      className="w-full h-8"
                      style={{ height: '32px' }}
                    >
                      <source
                        src={slideshowData.slideShowMetaData.backgroundMusic[0].downloadUrl}
                        type="audio/mpeg"
                      />
                      Your browser does not support the audio element.
                    </audio>
                  )}
                </div>
              )}
              <button
                className="w-full text-blue-600 border-2 border-dashed border-blue-300 font-medium hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition-all mt-4"
                onClick={() => setOpenMusicDialog(true)}
              >
                {slideshowData.slideShowMetaData.backgroundMusic.length > 0 ? 'Change Background Music' : 'Select Background Music'}
              </button>
              <p className="text-xs text-gray-500 mt-2">Supported formats: MP3, WAV (Max 50MB)</p>
            </div>
          </div>

          {/* File Validation Errors */}
          {validationResults.length > 0 && (
            <div>
              <h4 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                File Validation Issues
              </h4>
              <div className="space-y-3">
                {validationResults.map((result, index) => (
                  <FileErrorDisplay
                    key={index}
                    validationResult={result}
                    onDismiss={() => {
                      setValidationResults(prev => prev.filter((_, i) => i !== index));
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="p-6 border-t border-gray-200 flex items-center justify-end space-x-4 sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-600 cursor-pointer bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition-colors"
            aria-label="Cancel create slideshow"
          >
            Cancel
          </button>
          <button
            className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-medium shadow-lg hover:bg-blue-700 transition-all"
            onClick={handleSubmit}
            disabled={loading}
            aria-label="Create slideshow"
          >
            Create Slideshow
          </button>
        </div>
        </div>
      </div>

      {/* Text Input Dialog */}
      {showTextInput && selectedImageForText && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6" role="dialog" aria-modal="true" aria-labelledby="add-text-title">
            <h3 id="add-text-title" className="text-xl font-bold text-gray-800 mb-4">Add Text to Image (Optional)</h3>
            <div className="mb-4">
              <LazyImg
                src={selectedImageForText.downloadUrl}
                alt={selectedImageForText.title}
                className="w-full h-32 object-cover rounded-lg mb-4"
              />
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slide Text (Optional)
              </label>
              <textarea
                value={slideText}
                onChange={(e) => setSlideText(e.target.value)}
                placeholder="Enter text to display with this image..."
                rows={4}
                className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
              />
              <p className="text-xs text-gray-500 mt-2">
                If text is added, the image will be displayed at 70% width with text on the right side.
              </p>
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCancelTextInput}
                className="px-6 py-2.5 text-gray-600 bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Skip
              </button>
              <button
                onClick={handleConfirmAddSlide}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all"
              >
                Add Slide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AllMediaDialog for selecting background music */}
      <AllMediaDialog
        open={openMusicDialog}
        setOpen={(open) => {
          setOpenMusicDialog(open);
          // Refresh media list when dialog closes
          if (!open && onRefreshMedia) {
            onRefreshMedia();
          }
        }}
        setSelectedMediaId={(media: any) => {
          if (media && media._id) {
            handleAddMusicWithValidation(media);
            setOpenMusicDialog(false);
            // Refresh media list after selection
            if (onRefreshMedia) {
              onRefreshMedia();
            }
          }
        }}
        allowedTabs={['audio']}
        forSlideshow={true}
      />
    </>
  );
};

export default CreateSlideshowModal;
