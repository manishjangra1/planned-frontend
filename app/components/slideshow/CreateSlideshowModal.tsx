import React, { useState } from 'react';
import { Image, Music, Type, Palette, Timer, X, AlertTriangle } from 'lucide-react';
import { formatFileSize, formatTime } from '@/app/utils/helpers';
import CustomTabs from './CustomTabs';
import { toast } from 'sonner';
import { useFileValidation } from '@/app/hooks/useFileValidation';
import FileErrorDisplay from '@/app/components/shared/FileErrorDisplay';
import { FileValidationResult } from '@/app/utils/fileValidation';
import dynamic from 'next/dynamic';
const AllMediaDialog = dynamic(() => import('../obituary/AllMediaDialog'), { ssr: false });
import LazyImg from '@/app/components/shared/LazyImg';

import type { SlideshowMediaItem as MediaItem, SlideshowData, SlideshowMetaData, TransitionOption } from '@/app/types/slideshow.types';
import { FONT_OPTIONS, TEXT_STYLE_OPTIONS } from '@/app/utils/slideshow.utils';
import { getAccessibleImageUrl } from '@/app/utils/imageUtils';

interface CreateSlideshowModalProps {
  isOpen: boolean;
  onClose: () => void;
  slideshowData: SlideshowData;
  setSlideshowData: React.Dispatch<React.SetStateAction<SlideshowData>>;
  transitions: TransitionOption[];
  selectMedia: string;
  setSelectMedia: React.Dispatch<React.SetStateAction<string>>;
  allMedia: MediaItem[];
  audioStates: Record<string, { isPlaying: boolean; isMuted: boolean; currentTime: number; duration: number }>;
  setAudioStates: React.Dispatch<React.SetStateAction<Record<string, { isPlaying: boolean; isMuted: boolean; currentTime: number; duration: number }>>>;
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
  audioStates,
  setAudioStates,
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

  const handleSkipText = () => {
    if (selectedImageForText) {
      handleAddSlide(selectedImageForText); // Add slide without text
    }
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
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[500] flex items-start justify-center pt-8 pb-8 px-4 md:pl-80 animate-in fade-in duration-300">
        <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[calc(100vh-4rem)] overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white flex-shrink-0">
            <h3 className="text-2xl font-bold text-gray-800">Create New Slideshow</h3>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
          <div className="p-6 space-y-6 overflow-y-auto overflow-x-hidden flex-1 min-h-0">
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
                    value={slideshowData.title}
                    onChange={(e) => setSlideshowData({ ...slideshowData, title: e.target.value })}
                    placeholder="Enter slideshow title"
                    className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={slideshowData.description}
                    onChange={(e) => setSlideshowData({ ...slideshowData, description: e.target.value })}
                    placeholder="Enter slideshow description"
                    rows={3}
                    className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition resize-none"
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
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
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
                    onChange={(e) =>
                      setSlideshowData((prev) => ({
                        ...prev,
                        slideShowMetaData: { ...prev.slideShowMetaData, duration: e.target.value },
                      }))
                    }
                    min="1"
                    max="30"
                    className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Type className="w-4 h-4 mr-1 text-gray-500" />
                  Text Font
                </label>
                <select
                  value={slideshowData.slideShowMetaData.fontFamily || FONT_OPTIONS[0].value}
                  onChange={(e) =>
                    setSlideshowData((prev) => ({
                      ...prev,
                      slideShowMetaData: { ...prev.slideShowMetaData, fontFamily: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  {FONT_OPTIONS.map((font) => (
                    <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Palette className="w-4 h-4 mr-1 text-gray-500" />
                  Text Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={slideshowData.slideShowMetaData.textColor || '#ffffff'}
                    onChange={(e) =>
                      setSlideshowData((prev) => ({
                        ...prev,
                        slideShowMetaData: { ...prev.slideShowMetaData, textColor: e.target.value },
                      }))
                    }
                    className="w-16 h-12 rounded-lg border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={slideshowData.slideShowMetaData.textColor || '#ffffff'}
                    onChange={(e) =>
                      setSlideshowData((prev) => ({
                        ...prev,
                        slideShowMetaData: { ...prev.slideShowMetaData, textColor: e.target.value },
                      }))
                    }
                    placeholder="#ffffff"
                    className="flex-1 px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Color of the text displayed on slides.
                </p>
              </div>
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Type className="w-4 h-4 mr-1 text-gray-500" />
                  Text Style
                </label>
                <select
                  value={TEXT_STYLE_OPTIONS.find(
                    (o) =>
                      o.fontWeight === (slideshowData.slideShowMetaData.fontWeight || 'normal') &&
                      o.fontStyle === (slideshowData.slideShowMetaData.fontStyle || 'normal')
                  )?.value ?? 'normal'}
                  onChange={(e) => {
                    const opt = TEXT_STYLE_OPTIONS.find((o) => o.value === e.target.value);
                    if (opt) {
                      setSlideshowData((prev) => ({
                        ...prev,
                        slideShowMetaData: {
                          ...prev.slideShowMetaData,
                          fontWeight: opt.fontWeight,
                          fontStyle: opt.fontStyle,
                        },
                      }));
                    }
                  }}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  {TEXT_STYLE_OPTIONS.map((style) => (
                    <option key={style.value} value={style.value}>
                      {style.label}
                    </option>
                  ))}
                </select>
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
                    className="flex-1 px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none transition"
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
                {allMedia.filter((item) => item.fileType === selectMedia && (item.fileType === 'image' || item.fileType === 'text')).length > 0 ? (
                  <div className="grid grid-cols-3 gap-4">
                    {allMedia
                      .filter((item) => item.fileType === selectMedia && (item.fileType === 'image' || item.fileType === 'text'))
                      .map((item: any) => (
                        <div key={item._id} className="group relative z-10">
                          <div
                            className={`bg-gray-100 border-2 cursor-pointer ${slideshowData.mediaIds.some((e) => e._id === item._id) ? 'border-blue-500' : 'border-gray-300'
                              } rounded-2xl z-10 overflow-hidden shadow-lg hover:shadow-xl transition duration-300 hover:scale-[1.02]`}
                            onClick={() => handleAddSlideWithValidation(item)}
                          >
                            <div
                              className={`h-22 flex items-center justify-center overflow-hidden ${item.fileType === 'image'
                                ? 'bg-gradient-to-br from-blue-200 to-indigo-200'
                                : item.fileType === 'video'
                                  ? 'bg-gradient-to-br from-red-200 to-pink-200'
                                  : item.fileType === 'text'
                                    ? 'bg-gradient-to-br from-gray-200 to-gray-300'
                                    : 'bg-gradient-to-br from-purple-200 to-pink-200'
                                }`}
                            >
                              {item.fileType === 'image' && (
                                <LazyImg src={getAccessibleImageUrl(item.downloadUrl) || ''} alt={item.title} className="w-full z-20 h-full object-cover" />
                              )}
                              {item.fileType === 'video' && <video src={getAccessibleImageUrl(item.downloadUrl) || ''} loop autoPlay muted className="w-full h-full object-cover" />}
                              {item.fileType === 'text' && <div className="italic text-sm text-gray-700">{(item?.textContent || '').slice(0, 80)}...</div>}
                              {item.fileType === 'audio' && <audio src={getAccessibleImageUrl(item.downloadUrl) || ''} controls className="w-full h-full" />}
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
                ) : (
                  <div className="py-12 bg-white/50 rounded-2xl border-2 border-dashed border-gray-200">
                    <p className="text-gray-500">No {selectMedia}s found in your gallery.</p>
                    <p className="text-sm text-gray-400 mt-1">Please upload {selectMedia}s in the Gallery section first.</p>
                  </div>
                )}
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
                          src={getAccessibleImageUrl(slideshowData.slideShowMetaData.backgroundMusic[0].downloadUrl) || ''}
                          type="audio/mpeg"
                        />
                        Your browser does not support the audio element.
                      </audio>
                    )}
                  </div>
                )}
                <button
                  className="w-full text-blue-600 border-2 border-dashed border-blue-300 font-medium hover:text-blue-700 hover:bg-blue-50 p-2 rounded-lg transition mt-4"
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
          <div className="p-6 border-t border-gray-200 flex items-center justify-end space-x-4 sticky bottom-0 bg-white flex-shrink-0">
            <button
              onClick={onClose}
              className="px-6 py-2.5 text-gray-600 cursor-pointer bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              aria-label="Cancel create slideshow"
            >
              Cancel
            </button>
            <button
              className={`px-8 py-2.5 bg-blue-600 text-white rounded-xl font-medium shadow-lg hover:bg-blue-700 transition ${slideshowData.mediaIds.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => {
                if (slideshowData.mediaIds.length === 0) {
                  toast.error('Please select at least one slide');
                  return;
                }
                handleSubmit();
              }}
              disabled={loading || slideshowData.mediaIds.length === 0}
              aria-label="Create slideshow"
            >
              Create Slideshow
            </button>
          </div>
        </div>
      </div>

      {/* Text Input Dialog */}
      {showTextInput && selectedImageForText && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[600] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Add Text to Image (Optional)</h3>
            <div className="mb-4">
              <LazyImg
                src={getAccessibleImageUrl(selectedImageForText.downloadUrl) || ''}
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
                className="w-full px-4 py-3 bg-blue-50/40 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
              />
              <p className="text-xs text-gray-500 mt-2">
                If text is added, the image will be displayed at 70% width with text on the right side.
              </p>
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleSkipText}
                className="px-6 py-2.5 text-gray-600 bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                Skip
              </button>
              <button
                onClick={handleConfirmAddSlide}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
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
