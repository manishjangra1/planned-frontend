"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  Play,
  Pause,
  Volume2,
  Download,
  Share2,
  Heart,
  Music,
  Mic,
  Calendar,
  MapPin,
  Users,
  Clock
} from "lucide-react";
import { MdForward10, MdReplay10 } from "react-icons/md";
import QRCode from "react-qr-code";
import { toast } from "sonner";
import FeatureGate from "../packages/FeatureGate";
import packageServiceInstance from "@/app/services/packageService";
import { urlService } from "@/app/utils/urlService";
import { triggerDownload } from "@/app/utils/domUtils";

const VoiceObituary = ({ data, loading, isPublic = false }: any) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);

  console.log(data);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };
    const handleEnded = () => setIsPlaying(false);
    const handleCanPlay = () => setIsLoading(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, []);

  const handlePlayPause = async () => {
    if (!audioRef.current) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          await playPromise;
        }
      }
      setIsPlaying(!isPlaying);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error("Playback error:", error);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
      setVolume(newVolume);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleDownload = async () => {
    try {
      // For public pages, skip subscription checks
      if (!isPublic) {
        // Check if user can download
        const canDownload = await packageServiceInstance.canDownload();
        if (!canDownload) {
          toast.error('Download limit reached or subscription expired');
          return;
        }
      }

      if (data?.content?.selectedMedia?.downloadUrl) {
        // Track the download only for authenticated users
        if (!isPublic) {
          await packageServiceInstance.trackDownload('voice_obituary', data._id || 'unknown');
        }

        triggerDownload(data.content.selectedMedia.downloadUrl, `memorial-${data?.user?.name || 'audio'}.mp3`);

        // Get remaining downloads only for authenticated users
        if (!isPublic) {
          const remaining = await packageServiceInstance.getDownloadsRemaining();
          toast.success(`Audio memorial downloaded! ${remaining} downloads remaining`);
        } else {
          toast.success('Audio memorial downloaded!');
        }
      }
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download audio memorial');
    }
  };

  const handleShare = async () => {
    try {
      if (data?.publicSlug && data?.type) {
        const shareUrl = urlService.getObituaryUrl(data.publicSlug, data.type);
        await urlService.copyToClipboard(shareUrl);
        toast.success('Memorial link copied to clipboard!');
      } else {
        // Fallback for preview mode
        const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data._id || 'preview'}`;
        await urlService.copyToClipboard(shareUrl);
        toast.success('Memorial link copied to clipboard!');
      }
    } catch (error) {
      console.error('Share failed:', error);
      toast.error('Failed to copy link');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px] sm:min-h-[600px]">
        <div className="text-center">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4">
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-gray-200"></div>
            <div className="absolute inset-0 rounded-full border-2 sm:border-4 border-[#425586] border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-600 font-medium text-sm sm:text-base">Loading voice memorial...</p>
        </div>
      </div>
    );
  }

  // Check if data exists
  if (!data) {
    return (
      <div className="flex justify-center items-center min-h-[400px] sm:min-h-[600px]">
        <div className="text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 text-gray-400">
            <Music className="w-full h-full" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-700 mb-2">No Voice Memorial Found</h2>
          <p className="text-gray-600 text-sm sm:text-base">Please create a voice obituary first.</p>
        </div>
      </div>
    );
  }

  // Extract user info
  const userName = data?.user?.name || "A Beloved Soul";
  // Handle both direct URL and media object formats
  const profileImage = data?.content?.profileImage?.downloadUrl || data?.content?.profileImage || "";
  const description = data?.content?.description || "";
  const audioUrl = data?.content?.selectedMedia?.downloadUrl;
  const birthDate = data?.user?.birthDate;
  const deathDate = data?.user?.deathDate;
  const location = data?.user?.location;

  // Extract theme colors
  const primaryColor = data?.templateData?.colorScheme?.primary || '#425586';
  const secondaryColor = data?.templateData?.colorScheme?.secondary || '#7B68EE';
  const accentColor = data?.templateData?.colorScheme?.accent || '#425586';

  return (
    <div className="w-full">
      {/* Hero Section with Image */}
      <div className="relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='${encodeURIComponent(primaryColor)}' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-block px-3 sm:px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm mb-3 sm:mb-4">
              <span className="text-xs sm:text-sm font-medium text-gray-600 flex items-center gap-2">
                <Music className="w-3 h-3 sm:w-4 sm:h-4" style={{ color: primaryColor }} />
                Voice Memorial
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-clip-text text-transparent mb-2 sm:mb-3 leading-tight" style={{ backgroundImage: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}>
              In Loving Memory
            </h1>
            <p className="text-lg sm:text-xl text-gray-700 font-medium">{userName}</p>
            {birthDate && deathDate && (
              <p className="text-sm sm:text-base text-gray-600 mt-1 sm:mt-2 flex items-center justify-center gap-2">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                {new Date(birthDate).toLocaleDateString()} - {new Date(deathDate).toLocaleDateString()}
              </p>
            )}
          </div>

          {/* Main Content Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden">
            {/* Profile Section */}
            <div className="p-4 sm:p-6 md:p-8 lg:p-12" style={{ background: `linear-gradient(to bottom right, ${primaryColor}, ${secondaryColor})` }}>
              <div className="max-w-4xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center">
                  {/* Profile Image */}
                  <div className="flex justify-center order-2 md:order-1">
                    <div className="relative">
                      <div className="absolute -inset-2 sm:-inset-4 bg-white/20 rounded-full blur-xl"></div>
                      <div className="relative w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-2 sm:border-4 border-white/30 shadow-2xl">
                        <img
                          src={profileImage || "/img/default-avatar.jpg"}
                          alt={userName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Decorative elements */}
                      <div className="absolute -top-2 -right-2 sm:-top-4 sm:-right-4 w-8 h-8 sm:w-12 sm:h-12 bg-white/30 rounded-full blur-lg animate-pulse"></div>
                      <div className="absolute -bottom-2 -left-2 sm:-bottom-4 sm:-left-4 w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                    </div>
                  </div>

                  {/* Info Section */}
                  <div className="text-white text-center md:text-left order-1 md:order-2">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">{userName}</h2>
                    {location && (
                      <p className="flex items-center gap-2 text-white/90 mb-2 sm:mb-3 justify-center md:justify-start text-sm sm:text-base">
                        <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                        {location}
                      </p>
                    )}
                    <p className="text-white/80 text-base sm:text-lg leading-relaxed mb-4 sm:mb-6">
                      {/* A cherished soul whose voice and memories continue to inspire and comfort us. */}
                      {data?.content?.bio}
                    </p>
                    <div className="flex gap-2 sm:gap-3 justify-center md:justify-start">
                      {/* <button
                        onClick={handleShare}
                        className="px-3 sm:px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all flex items-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                      >
                        <Share2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        Share
                      </button> */}
                      {audioUrl && (
                        isPublic ? (
                          <button
                            onClick={handleDownload}
                            className="px-3 sm:px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all flex items-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                          >
                            <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                            Download
                          </button>
                        ) : (
                          <FeatureGate feature="download" showUpgradePrompt={false}>
                            <button
                              onClick={handleDownload}
                              className="px-3 sm:px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all flex items-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                            >
                              <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                              Download
                            </button>
                          </FeatureGate>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Audio Player Section */}
            {audioUrl && (
              <div className="p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-b from-gray-50 to-white">
                <div className="max-w-3xl mx-auto">
                  {/* Player Title */}
                  <div className="text-center mb-6 sm:mb-8">
                    <div className="inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-full mb-2 sm:mb-3" style={{ backgroundColor: `${primaryColor}15` }}>
                      <Mic className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: primaryColor }} />
                      <span className="font-semibold text-gray-800 text-sm sm:text-base">Listen to {userName}'s Story</span>
                    </div>
                  </div>

                  {/* Waveform Visualization (Decorative) */}
                  <div className="flex items-center justify-center gap-0.5 sm:gap-1 mb-6 sm:mb-8 h-16 sm:h-20">
                    {[...Array(30)].map((_, i) => (
                      <div
                        key={i}
                        className={`w-0.5 sm:w-1 rounded-full transition-all duration-300 ${isPlaying ? 'animate-pulse' : ''
                          }`}
                        style={{
                          background: `linear-gradient(to top, ${primaryColor}, ${secondaryColor})`,
                          height: `${Math.random() * 40 + 15}px`,
                          animationDelay: `${i * 0.05}s`,
                          opacity: isPlaying ? 0.8 : 0.4
                        }}
                      />
                    ))}
                  </div>

                  {/* Main Controls */}
                  <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6">
                    {/* Play Controls */}
                    <div className="flex items-center justify-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                      <button
                        onClick={() => audioRef.current && (audioRef.current.currentTime -= 10)}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center group min-h-[44px] touch-manipulation"
                        aria-label="Rewind 10 seconds"
                      >
                        <MdReplay10 className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 group-hover:scale-110 transition-transform" />
                      </button>

                      <button
                        onClick={handlePlayPause}
                        disabled={!audioUrl || isLoading}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] touch-manipulation"
                        style={{ background: `linear-gradient(to right, ${primaryColor}, ${secondaryColor})` }}
                        aria-label={isPlaying ? "Pause" : "Play"}
                      >
                        {isLoading ? (
                          <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 sm:border-3 border-white border-t-transparent rounded-full animate-spin" />
                        ) : isPlaying ? (
                          <Pause className="w-6 h-6 sm:w-8 sm:h-8 text-white group-hover:scale-110 transition-transform" />
                        ) : (
                          <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white group-hover:scale-110 transition-transform ml-0.5 sm:ml-1" />
                        )}
                      </button>

                      <button
                        onClick={() => audioRef.current && (audioRef.current.currentTime += 10)}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors flex items-center justify-center group min-h-[44px] touch-manipulation"
                        aria-label="Forward 10 seconds"
                      >
                        <MdForward10 className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 group-hover:scale-110 transition-transform" />
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="relative">
                        <input
                          type="range"
                          min="0"
                          max={duration || 0}
                          value={currentTime || 0}
                          onChange={handleSeek}
                          className="w-full h-1.5 sm:h-2 bg-gray-200 rounded-full appearance-none cursor-pointer slider touch-manipulation"
                          style={{
                            background: `linear-gradient(to right, ${primaryColor} 0%, ${secondaryColor} ${duration ? (currentTime / duration) * 100 : 0}%, #e5e7eb ${duration ? (currentTime / duration) * 100 : 0}%, #e5e7eb 100%)`
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm text-gray-600">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>

                    {/* Volume Control */}
                    <div className="flex items-center justify-center gap-3 sm:gap-4 mt-4 sm:mt-6">
                      <div className="relative">
                        <button
                          onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors min-h-[44px] touch-manipulation"
                        >
                          <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                        </button>
                        {showVolumeSlider && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white rounded-lg shadow-lg p-2 sm:p-3">
                            <input
                              type="range"
                              min="0"
                              max="1"
                              step="0.1"
                              value={volume}
                              onChange={handleVolumeChange}
                              className="h-16 sm:h-24 appearance-none bg-gray-200 rounded-full cursor-pointer touch-manipulation"
                              style={{ writingMode: 'vertical-lr' as any, WebkitAppearance: 'slider-vertical' }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Hidden Audio Element */}
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    preload="auto"
                  />
                </div>
              </div>
            )}

            {/* Description Section */}
            {description && (
              <div className="p-4 sm:p-6 md:p-8 lg:p-12 border-t border-gray-100">
                <div className="max-w-3xl mx-auto">
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4 text-center">Life Story</h3>
                  <div className="prose prose-sm sm:prose-lg max-w-none text-gray-700 leading-relaxed">
                    <p className="whitespace-pre-wrap text-sm sm:text-base">{description}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Memorial Actions */}
            <div className="p-4 sm:p-6 md:p-8 bg-gradient-to-b from-white to-gray-50 border-t border-gray-100">
              <div className="max-w-3xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
                  {/* <button className="p-3 sm:p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 group min-h-[44px] touch-manipulation">
                    <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-red-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xs sm:text-sm font-medium text-gray-700">Send Condolences</p>
                  </button> */}
                  <button
                    onClick={handleShare}
                    className="p-3 sm:p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 group justify-self-center col-span-1 md:col-span-3 min-h-[44px] touch-manipulation"
                  >
                    <Share2 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xs sm:text-sm font-medium text-gray-700">Share Memorial</p>
                  </button>
                  {/* <button className="p-3 sm:p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 group min-h-[44px] touch-manipulation">
                    <Users className="w-5 h-5 sm:w-6 sm:h-6 text-green-500 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <p className="text-xs sm:text-sm font-medium text-gray-700">View Tributes</p>
                  </button> */}
                </div>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="p-4 sm:p-6 md:p-8 bg-gray-50 border-t border-gray-200">
              <div className="text-center">
                <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4">Share This Memorial</h3>
                <div className="inline-block p-2 sm:p-4 bg-white rounded-xl shadow-lg">
                  <QRCode
                    value={data?.publicSlug && data?.type
                      ? urlService.getObituaryUrl(data.publicSlug, data.type)
                      : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data._id || 'preview'}`
                    }
                    size={100}
                    level="H"
                    className="sm:hidden"
                  />
                  <QRCode
                    value={data?.publicSlug && data?.type
                      ? urlService.getObituaryUrl(data.publicSlug, data.type)
                      : `${typeof window !== 'undefined' ? window.location.origin : ''}/memorial/${data._id || 'preview'}`
                    }
                    size={150}
                    level="H"
                    className="hidden sm:block"
                  />
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mt-3 sm:mt-4">Scan to visit this memorial page</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white rounded-xl sm:rounded-2xl max-w-md w-full p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Share Memorial</h3>
            <div className="space-y-2 sm:space-y-3">
              <button
                onClick={() => {
                  handleShare();
                  setShowShareModal(false);
                }}
                className="w-full p-3 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-left flex items-center gap-3 min-h-[44px] touch-manipulation"
              >
                <Share2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                <span className="text-sm sm:text-base">Copy Link</span>
              </button>
            </div>
            <button
              onClick={() => setShowShareModal(false)}
              className="w-full mt-3 sm:mt-4 p-3 bg-[#425586] text-white rounded-lg hover:bg-[#425586]/90 transition-colors text-sm sm:text-base min-h-[44px] touch-manipulation"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
          background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor});
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor});
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
};

export default VoiceObituary;