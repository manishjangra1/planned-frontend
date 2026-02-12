'use client';

import { usePageAccess } from '@/app/hooks/usePageAccess';
import dynamic from 'next/dynamic';
const AllMediaDialog = dynamic(() => import('@/app/components/obituary/AllMediaDialog'), { ssr: false });
import appServiceInstance from '@/app/services/AppServices';
import FeatureGate from '@/app/components/packages/FeatureGate';
import { triggerDownload } from '@/app/utils/domUtils';
import { useSearchParams } from 'next/navigation';
import { 
  ExternalLink, 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Download, 
  Upload,
  Music,
  User,
  FileText,
  Volume2,
  Clock,
  CheckCircle,
  AlertCircle,
  Trash2,
  RefreshCw,
  Share2
} from 'lucide-react';
import Image from 'next/image';
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import QRCode from '@/app/components/shared/LazyQRCode';
import { urlService } from '@/app/utils/urlService';

const VoiceObituaryPage = () => {
  usePageAccess(); // This will handle the access check and redirect
  const searchParams = useSearchParams();
  const editingUserId = searchParams.get('userId'); // Get userId from query params for trustee editing

  const [open, setOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<any>(null);
  const [bio, setBio] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [profileImage, setProfileImage] = useState<string | null | { downloadUrl?: string }>(null);
  const [obituaryId, setObituaryId] = useState<string | null>(null);
  const [voiceObituary, setVoiceObituary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [mediaType, setMediaType] = useState<'audio' | 'image'>('audio');
  const [forProfile, setForProfile] = useState(false);

  // Audio recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchVoiceObituaryData();
    return () => {
      cancelled = true;
      if (recordedAudioUrl) {
        URL.revokeObjectURL(recordedAudioUrl);
      }
      // Clean up recording timer on unmount
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
        timerInterval.current = null;
      }
      // Stop any active recording on unmount
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.stop();
      }
    };
  }, []);

  const fetchVoiceObituaryData = async () => {
    try {
      setIsLoading(true);
      let response;
      // Check if editing as trustee
      if (editingUserId) {
        response = await appServiceInstance.getObituaryContentByTrustee(editingUserId);
      } else {
        response = await appServiceInstance.getObituaryContent('audio');
      }
      if (response?.status === 200) {
        const obituaries = response?.data?.data?.obituaries;
        // Filter for audio type if editing as trustee (since trustee API returns all types)
        const voiceObituaryData = editingUserId 
          ? obituaries?.filter((obit: any) => obit.type === 'audio')
          : obituaries;
        if (voiceObituaryData && voiceObituaryData[0]?.content) {
          const content = voiceObituaryData[0].content;
          setSelectedMedia(content.selectedMedia || null);
          setBio(content.bio || '');
          setDescription(content.description || '');
          // Handle profileImage: convert empty string to null, keep object or valid string
          const profileImg = content.profileImage;
          if (typeof profileImg === 'string' && profileImg.trim() === '') {
            setProfileImage(null);
          } else {
            setProfileImage(profileImg || null);
          }
          setObituaryId(voiceObituaryData[0]._id);
          
          // Set the complete obituary data including publicSlug and type
          setVoiceObituary(voiceObituaryData[0]);
        } 
      }
    } catch (err: any) {
      console.error('Error fetching voice obituary data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorder.current = recorder;
      audioChunks.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        setRecordedAudio(audioBlob);
        // Revoke previous blob URL before creating new one to prevent memory leak
        setRecordedAudioUrl(prev => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(audioBlob);
        });
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerInterval.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast.error('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const deleteRecording = () => {
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
    }
    setRecordedAudio(null);
    setRecordedAudioUrl(null);
    setRecordingTime(0);
  };

  const uploadRecording = async (): Promise<any | null> => {
    if (!recordedAudio) return null;

    // Convert blob to file
    const file = new File([recordedAudio], `voice-obituary-${Date.now()}.webm`, { type: 'audio/webm' });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('mediaType', 'audio');

    try {
      setIsLoading(true);
      const response = await appServiceInstance.addMedia(formData);
      if (response?.status === 201 || response?.status === 200) {
        const uploadedMedia = response.data.data;
        setSelectedMedia(uploadedMedia);
        deleteRecording();
        toast.success('Audio recording uploaded successfully!');
        return uploadedMedia;
      }
      return null;
    } catch (err: any) {
      console.error('Error uploading recording:', err);
      toast.error('Failed to upload audio recording');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenGallery = (type: 'profileImage' | 'audio') => {
    if (type === 'profileImage') {
      setMediaType('image');
      setForProfile(true);
    } else {
      setMediaType('audio');
      setForProfile(false);
    }
    setOpen(true);
  };

  const handleMediaSelect = (media: any) => {
    if (forProfile) {
      setProfileImage(media);
    } else {
      setSelectedMedia(media);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedMedia && !recordedAudio) {
      toast.error('Please select or record an audio file.');
      return;
    }
    if (!description.trim()) {
      toast.error('Please provide a description.');
      return;
    }

    // Upload recording first if it exists and use the result directly
    let mediaForPayload = selectedMedia;
    if (recordedAudio && !selectedMedia) {
      const uploadedMedia = await uploadRecording();
      if (!uploadedMedia) {
        return; // Upload failed, error toast already shown
      }
      mediaForPayload = uploadedMedia;
    }

    const payload = {
      type: 'audio',
      content: {
        selectedMedia: mediaForPayload,
        bio,
        description,
        profileImage
      }
    };

    try {
      setIsLoading(true);
      let response;

      // Check if editing as trustee
      if (editingUserId) {
        // Trustee editing another user's obituary
        if (obituaryId) {
          response = await appServiceInstance.updateObituaryByTrustee(editingUserId, obituaryId, payload);
        } else {
          response = await appServiceInstance.createObituaryByTrustee(editingUserId, payload);
        }
      } else {
        // User editing their own obituary
        if (obituaryId) {
          response = await appServiceInstance.updateObituary(obituaryId, payload);
        } else {
          response = await appServiceInstance.createObituary(payload);
        }
      }

      if (response?.status === 200 || response?.status === 201) {
        toast.success(obituaryId ? 'Voice obituary updated successfully!' : 'Voice obituary created successfully!');
        // Check different possible response structures
        if (!obituaryId) {
          const newId = response?.data?.data?.obituary?._id || 
                       response?.data?.data?.obituaries?.[0]?._id ||
                       response?.data?.data?._id;
          if (newId) {
            setObituaryId(newId);
          }
        }
        // Refresh the data after successful save
        await fetchVoiceObituaryData();
      }
    } catch (err: any) {
      console.error(`Error ${obituaryId ? 'updating' : 'creating'} voice obituary:`, err);
      toast.error(`Failed to ${obituaryId ? 'update' : 'create'} voice obituary`);
    } finally {
      setIsLoading(false);
    }
  };

  const downloadAudioObituary = () => {
    if (!selectedMedia?.downloadUrl && !recordedAudioUrl) {
      toast.error('No audio available to download');
      return;
    }

    const audioUrl = selectedMedia?.downloadUrl || recordedAudioUrl;

    // Determine the correct file extension based on the audio source
    let extension = 'webm'; // default for browser-recorded audio
    if (selectedMedia?.downloadUrl) {
      // Gallery audio: parse extension from URL, stripping query params
      const urlPath = selectedMedia.downloadUrl.split('?')[0];
      const match = urlPath.match(/\.(\w+)$/);
      extension = match ? match[1] : 'webm';
    }
    // Blob URLs (recordedAudioUrl) are always audio/webm from MediaRecorder

    triggerDownload(audioUrl, `voice-obituary-${Date.now()}.${extension}`);
    toast.success('Audio obituary downloaded!');
  };

  const shareObituary = async () => {
    try {
      if (obituaryId) {
        const shareUrl = voiceObituary?.publicSlug && voiceObituary?.type 
          ? urlService.getObituaryUrl(voiceObituary.publicSlug, voiceObituary.type)
          : `${window.location.origin}/memorial/${obituaryId}`;
        await urlService.copyToClipboard(shareUrl);
        toast.success('Memorial link copied to clipboard!');
      }
    } catch (error) {
      console.error('Share failed:', error);
      toast.error('Failed to copy link');
    }
  };

  // Helper function to get profile image URL
  const getProfileImageUrl = (): string | null => {
    if (!profileImage) return null;
    if (typeof profileImage === 'string') {
      return profileImage.trim() || null;
    }
    if (typeof profileImage === 'object' && profileImage?.downloadUrl) {
      const url = profileImage.downloadUrl.trim();
      return url || null;
    }
    return null;
  };

  return (
    <FeatureGate feature="voiceRecording">
      <>
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <div className='flex flex-col sm:flex-row w-full justify-between gap-4 sm:gap-6 mb-6 sm:mb-8'>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent leading-tight">
            Voice Obituary
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2">Record or upload a heartfelt audio tribute</p>
        </div>
        <div className='flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto'>
          {/* Quick Preview Button */}
          <button 
            onClick={() => setShowPreview(true)}
            className='group relative flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-white border-2 border-[#425586] text-[#425586] rounded-xl hover:bg-[#425586] hover:text-white transition duration-300 font-semibold shadow-sm hover:shadow-md overflow-hidden text-sm sm:text-base'
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#425586] to-[#7B68EE] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <Play className="w-4 h-4 sm:w-5 sm:h-5 relative z-0 group-hover:scale-110 transition-transform duration-300" />
            <span className="relative z-0">Quick Preview</span>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700"></div>
          </button>
          
          {/* Full Preview Button */}
          <button 
            onClick={() => window.open(`/my-preview/obituary?type=audio`, '_blank')}
            className='group relative flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl hover:from-[#7B68EE] hover:to-[#425586] transition duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 overflow-hidden text-sm sm:text-base'
          >
            <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
            <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 relative z-0 group-hover:rotate-12 transition-transform duration-300" />
            <span className="relative z-0">Full Preview</span>
            <span className="ml-1 text-xs bg-white/20 px-2 py-0.5 rounded-full relative z-10 hidden sm:inline">New Tab</span>
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700"></div>
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#425586]"></div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Main Form - Left Side */}
        <div className="xl:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6 bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8">
            
            {/* Audio Recording Section */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                  Audio Recording
                </h2>
                {recordingTime > 0 && (
                  <span className="text-xs sm:text-sm text-gray-500 flex items-center gap-2">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                    {formatTime(recordingTime)}
                  </span>
                )}
              </div>

              {/* Recording Controls */}
              <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 p-4 sm:p-6">
                {!isRecording && !recordedAudioUrl ? (
                  <div className="text-center">
                    <div className="mb-3 sm:mb-4">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full flex items-center justify-center shadow-lg">
                        <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">
                      Ready to Record Your Voice
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 max-w-md mx-auto px-2">
                      Tap the button below to start recording your voice obituary. Speak clearly and from the heart.
                    </p>
                    <button
                      type="button"
                      onClick={startRecording}
                      className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium hover:shadow-lg transition duration-300 flex items-center gap-2 mx-auto text-sm sm:text-base min-h-[44px] touch-manipulation"
                    >
                      <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
                      Start Recording
                    </button>
                  </div>
                ) : isRecording ? (
                  <div className="text-center">
                    <div className="mb-3 sm:mb-4">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-red-500 rounded-full flex items-center justify-center animate-pulse shadow-lg">
                        <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-white animate-pulse" />
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">
                      Recording in Progress...
                    </h3>
                    <p className="text-xl sm:text-2xl font-mono text-red-600 mb-3 sm:mb-4">
                      {formatTime(recordingTime)}
                    </p>
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-xl font-medium hover:shadow-lg transition duration-300 flex items-center gap-2 mx-auto text-sm sm:text-base min-h-[44px] touch-manipulation"
                    >
                      <MicOff className="w-4 h-4 sm:w-5 sm:h-5" />
                      Stop Recording
                    </button>
                  </div>
                ) : recordedAudioUrl ? (
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Recording Complete</h3>
                    <audio 
                      ref={audioRef}
                      controls 
                      src={recordedAudioUrl} 
                      className="w-full mb-3 sm:mb-4"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={deleteRecording}
                        className="px-3 sm:px-4 py-2.5 sm:py-2 bg-red-100 text-red-700 rounded-lg font-medium hover:bg-red-200 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                      >
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={startRecording}
                        className="px-3 sm:px-4 py-2.5 sm:py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                      >
                        <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4" />
                        Re-record
                      </button>
                      <button
                        type="button"
                        onClick={uploadRecording}
                        className="px-3 sm:px-4 py-2.5 sm:py-2 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-medium hover:shadow-lg transition flex items-center justify-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                      >
                        <Upload className="w-3 h-3 sm:w-4 sm:h-4" />
                        Use This Audio
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Or Upload Audio */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">OR</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleOpenGallery('audio')}
                className="w-full border-2 border-dashed border-gray-300 rounded-xl p-4 sm:p-6 hover:border-[#425586] transition-colors group min-h-[44px] touch-manipulation"
              >
                <Music className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 group-hover:text-[#425586] mx-auto mb-2" />
                <p className="text-sm sm:text-base text-gray-600 group-hover:text-gray-800">
                  Choose from Gallery
                </p>
              </button>

              {selectedMedia && (
                <div className="bg-blue-50 rounded-xl p-3 sm:p-4">
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                    Selected Audio
                  </h3>
                  <audio controls src={selectedMedia.downloadUrl} className="w-full" />
                </div>
              )}
            </div>

            {/* Profile Image Section */}
            <div className="space-y-3 sm:space-y-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                Profile Image
              </h2>
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
                {getProfileImageUrl() ? (
                  <div className="relative group">
                    <Image
                      src={getProfileImageUrl()!}
                      alt="Profile"
                      width={100}
                      height={100}
                      className="rounded-xl object-cover w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28"
                    />
                    <button
                      type="button"
                      onClick={() => setProfileImage(null)}
                      className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-6 h-6 sm:w-8 sm:h-8 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenGallery('profileImage');
                    }}
                    className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 bg-gray-100 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors touch-manipulation"
                  >
                    <User className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400" />
                  </div>
                )}
                <div className="flex-1 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      handleOpenGallery('profileImage');
                    }}
                    className="w-full sm:w-auto px-4 sm:px-5 py-2.5 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg hover:shadow-lg transition duration-300 text-sm sm:text-base min-h-[44px] touch-manipulation"
                  >
                    {getProfileImageUrl() ? 'Change Image' : 'Select Image'}
                  </button>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-3 sm:space-y-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                Bio
              </h2>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write a brief biography about the person..."
                className="w-full p-3 sm:p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#425586] focus:border-transparent resize-none text-sm sm:text-base"
              />
              <p className="text-xs sm:text-sm text-gray-500">
                {bio.length}/500 characters
              </p>
            </div>

            {/* Description */}
            <div className="space-y-3 sm:space-y-4">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-800 flex items-center gap-2">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                Description
              </h2>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share memories, stories, and heartfelt messages..."
                className="w-full p-3 sm:p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#425586] focus:border-transparent resize-none text-sm sm:text-base"
              />
              <p className="text-xs sm:text-sm text-gray-500">
                {description.length}/1000 characters
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-3 sm:pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white px-4 sm:px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base min-h-[44px] touch-manipulation"
              >
                {isLoading
                  ? (obituaryId ? 'Updating...' : 'Creating...')
                  : (obituaryId ? 'Update Voice Obituary' : 'Save Voice Obituary')}
              </button>
              {(selectedMedia || recordedAudioUrl) && (
                <button
                  type="button"
                  onClick={downloadAudioObituary}
                  className="px-4 sm:px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                >
                  <Download className="w-4 h-4" />
                  Download
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Preview Panel - Right Side */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 sticky top-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-3 sm:mb-4">Preview</h2>
            
            {/* Mini Preview */}
            <div className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-3 sm:p-4 mb-3 sm:mb-4">
              <div className="text-center mb-3 sm:mb-4">
                {getProfileImageUrl() ? (
                  <Image
                    src={getProfileImageUrl()!}
                    alt="Profile"
                    width={80}
                    height={80}
                    className="rounded-full mx-auto mb-2 sm:mb-3 w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gray-200 rounded-full mx-auto mb-2 sm:mb-3 flex items-center justify-center">
                    <User className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400" />
                  </div>
                )}
              </div>
              
              {(selectedMedia || recordedAudioUrl) && (
                <div className="mb-3 sm:mb-4">
                  <audio 
                    controls 
                    src={selectedMedia?.downloadUrl || recordedAudioUrl} 
                    className="w-full"
                  />
                </div>
              )}
              
              {bio && (
                <div className="text-xs sm:text-sm text-gray-600 line-clamp-2 mb-2">
                  <strong>Bio:</strong> {bio}
                </div>
              )}
              
              {description && (
                <div className="text-xs sm:text-sm text-gray-600 line-clamp-3">
                  {description}
                </div>
              )}
              
              {!selectedMedia && !recordedAudioUrl && !bio && !description && (
                <p className="text-center text-gray-400 text-xs sm:text-sm">
                  Your voice obituary preview will appear here
                </p>
              )}
            </div>

            {/* QR Code */}
            {obituaryId && (
              <div className="text-center">
                <p className="text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3">Share Memorial</p>
                <div className="bg-white p-2 sm:p-4 rounded-xl inline-block shadow-inner">
                  <QRCode
                    value={voiceObituary?.publicSlug && voiceObituary?.type 
                      ? urlService.getObituaryUrl(voiceObituary.publicSlug, voiceObituary.type)
                      : `${window.location.origin}/memorial/${obituaryId}`
                    }
                    size={80}
                    level="H"
                    className="sm:hidden"
                  />
                  <QRCode
                    value={voiceObituary?.publicSlug && voiceObituary?.type 
                      ? urlService.getObituaryUrl(voiceObituary.publicSlug, voiceObituary.type)
                      : `${window.location.origin}/memorial/${obituaryId}`
                    }
                    size={120}
                    level="H"
                    className="hidden sm:block"
                  />
                </div>
                <button
                  onClick={shareObituary}
                  className="mt-2 sm:mt-3 text-xs sm:text-sm text-[#425586] hover:text-[#7B68EE] flex items-center gap-1 mx-auto min-h-[44px] touch-manipulation"
                >
                  <Share2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  Copy Link
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden shadow-2xl transform transition duration-300 scale-100 animate-slideUp">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#425586] to-[#7B68EE] p-4 sm:p-6 text-white">
              <div className="flex justify-between items-center">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-2xl font-bold flex items-center gap-2">
                    <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />
                    Voice Obituary Preview
                  </h2>
                  <p className="text-white/80 text-xs sm:text-sm mt-1">Listen to how your memorial will appear</p>
                </div>
                <button
                  onClick={() => setShowPreview(false)}
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors group ml-2 flex-shrink-0 min-h-[44px] touch-manipulation"
                >
                  <span className="text-xl sm:text-2xl text-white group-hover:rotate-90 transition-transform duration-300">×</span>
                </button>
              </div>
            </div>
            
            {/* Modal Body */}
            <div className="p-4 sm:p-6 lg:p-8 overflow-y-auto max-h-[calc(95vh-80px)] sm:max-h-[calc(90vh-120px)]">
              <div className="text-center">
                {/* Profile Image */}
                {getProfileImageUrl() && (
                  <div className="relative inline-block mb-4 sm:mb-6">
                    <div className="absolute -inset-1 sm:-inset-2 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-full blur-lg opacity-30"></div>
                    <Image
                      src={getProfileImageUrl()!}
                      alt="Profile"
                      width={120}
                      height={120}
                      className="rounded-full relative border-2 sm:border-4 border-white shadow-xl w-24 h-24 sm:w-32 sm:h-32 lg:w-36 lg:h-36"
                    />
                  </div>
                )}
                
                {/* Audio Player */}
                {(selectedMedia || recordedAudioUrl) && (
                  <div className="mb-6 sm:mb-8">
                    <div className="bg-gradient-to-r from-gray-50 to-blue-50/30 rounded-xl sm:rounded-2xl p-4 sm:p-6 inline-block w-full max-w-md">
                      <div className="flex items-center gap-2 text-[#425586] mb-3 sm:mb-4">
                        <Music className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="font-semibold text-sm sm:text-base">Audio Memorial</span>
                      </div>
                      <audio 
                        controls 
                        src={selectedMedia?.downloadUrl || recordedAudioUrl} 
                        className="w-full"
                      />
                    </div>
                  </div>
                )}
                
                {/* Bio */}
                {bio && (
                  <div className="text-left bg-blue-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
                    <h3 className="font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                      <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                      Biography
                    </h3>
                    <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                      {bio}
                    </div>
                  </div>
                )}
                
                {/* Description */}
                {description && (
                  <div className="text-left bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                    <h3 className="font-semibold text-gray-800 mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                      <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#425586]" />
                      Memorial Message
                    </h3>
                    <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                      {description}
                    </div>
                  </div>
                )}
                
                {/* No Content Message */}
                {!getProfileImageUrl() && !selectedMedia && !recordedAudioUrl && !bio && !description && (
                  <div className="py-8 sm:py-12">
                    <AlertCircle className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                    <p className="text-gray-500 text-sm sm:text-base">No content added yet. Add audio, image, bio, and description to see preview.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Media Dialog */}
      {open && (
        <AllMediaDialog
          open={open}
          setOpen={setOpen}
          setSelectedMediaId={handleMediaSelect}
          allowedTabs={[mediaType]}
          forSlideshow={false}
        />
      )}
    </div>
    </>
    </FeatureGate>
  );
};

export default VoiceObituaryPage;