'use client';

import NavEnhanced from '@/app/components/frontend/common-components/headerEnhanced';
import FooterEnhanced from '@/app/components/frontend/common-components/FooterEnhanced';
import dynamic from 'next/dynamic';

const VideoObituary = dynamic(() => import('@/app/components/obituary/VideoObituary'), { ssr: false });
const VoiceObituary = dynamic(() => import('@/app/components/obituary/VoiceObituary'), { ssr: false });
const BookletObituary = dynamic(() => import('@/app/components/obituary/BookletObituary'), { ssr: false });
import appServiceInstance from '@/app/services/AppServices';
import { useSearchParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import EnhancedTrifold from './EnhancedTrifold';
import EnhancedBooklet from './EnhancedBooklet';
import { 
  FileText, Book, Video, AudioLines, ArrowLeft, Home, Download, 
  Share2, Printer, Eye, Heart, MessageCircle, Calendar, Clock,
  ChevronRight, Sparkles, Star, Users, Camera, Film, Music,
  MoveRight, CheckCircle, Info, Settings, QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppSelector } from '@/app/store/hooks';
import { getUserPlan } from '@/app/store/reducers/life.selector';
import packageServiceInstance from '@/app/services/packageService';

const Page = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [subscriptionFeatures, setSubscriptionFeatures] = useState<any>(null);
  const params = useSearchParams();
  const userPlan = useAppSelector(getUserPlan);
  const router = useRouter();
  const type = params.get('type');

  console.log(`User plan:`, userPlan);
  

  // Format configurations for each type
  const formatConfig = {
    trifold: {
      title: 'Trifold Memorial',
      subtitle: 'Classic tri-fold design perfect for memorial services',
      icon: FileText,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'from-blue-50 to-indigo-50',
      features: ['Print-ready format', 'Foldable design', 'Professional layout', 'QR code included']
    },
    booklet: {
      title: 'Booklet Memorial',
      subtitle: 'Multi-page booklet format for detailed life stories',
      icon: Book,
      color: 'from-green-500 to-teal-600',
      bgColor: 'from-green-50 to-teal-50',
      features: ['Multiple pages', 'Detailed content', 'Photo galleries', 'Timeline support']
    },
    video: {
      title: 'Video Tribute',
      subtitle: 'Dynamic video memorial with photos and music',
      icon: Video,
      color: 'from-red-500 to-pink-600',
      bgColor: 'from-red-50 to-pink-50',
      features: ['Video compilation', 'Background music', 'Photo slideshow', 'Shareable format']
    },
    audio: {
      title: 'Audio Memorial',
      subtitle: 'Voice recordings and audio memories',
      icon: AudioLines,
      color: 'from-purple-500 to-violet-600',
      bgColor: 'from-purple-50 to-violet-50',
      features: ['Voice recordings', 'Audio messages', 'Music tracks', 'Podcast format']
    }
  };

  const currentFormat = formatConfig[type as keyof typeof formatConfig] || formatConfig.trifold;
  const Icon = currentFormat.icon;

  const fetchSubscription = async () => {
    try {
      const res = await packageServiceInstance.getCurrentSubscription();
      console.log("Subscription response:", res);

      if (res.subscription && res.subscription?.package?.features) {
        // Normalize structure
        const features =
          res.subscription?.package?.features ||
          null;

        setSubscriptionFeatures(features);
      }
    } catch (err) {
      console.error("Error fetching subscription:", err);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchData = async () => {
    if (!type) return;
    setLoading(true);
    try {
      const res = await appServiceInstance.getObituaryContent(type);
      console.log('Obituary response:', res);
      
      if (res.status === 200 && res.data) {
        let obituaryData = null;
        
        // Handle different response structures
        if (res.data.data?.obituaries && res.data.data.obituaries.length > 0) {
          obituaryData = res.data.data.obituaries[0];
        } else if (res.data.obituaries && res.data.obituaries.length > 0) {
          obituaryData = res.data.obituaries[0];
        } else if (res.data.data && !Array.isArray(res.data.data)) {
          obituaryData = res.data.data;
        }
        
        console.log('Obituary data:', obituaryData);
        
        // For video type, ensure we have the correct structure
        if (type === 'video' && obituaryData) {
          // Video obituaries store data differently - in segments
          if (obituaryData.content?.segments && Array.isArray(obituaryData.content.segments)) {
            // Find the first video segment with a mediaUrl
            const videoSegment = obituaryData.content.segments.find((segment: any) => 
              segment.type === 'video' && segment.mediaUrl
            );
            
            if (videoSegment) {
              obituaryData.content.selectedMedia = {
                downloadUrl: videoSegment.mediaUrl
              };
              // Use the segment's content as description if no description exists
              if (!obituaryData.content.description) {
                obituaryData.content.description = videoSegment.content || videoSegment.title || '';
              }
            } else {
              // Try to find any segment with mediaUrl
              const anyMediaSegment = obituaryData.content.segments.find((segment: any) => segment.mediaUrl);
              if (anyMediaSegment) {
                obituaryData.content.selectedMedia = {
                  downloadUrl: anyMediaSegment.mediaUrl
                };
              }
            }
          }
          
          // If selectedMedia doesn't exist, try other locations
          if (!obituaryData.content?.selectedMedia && obituaryData.content) {
            // Try to find video URL in different possible locations
            if (obituaryData.content.videoUrl) {
              obituaryData.content.selectedMedia = {
                downloadUrl: obituaryData.content.videoUrl
              };
            } else if (obituaryData.content.media && Array.isArray(obituaryData.content.media)) {
              // Find the first video in media array
              const videoMedia = obituaryData.content.media.find((m: any) => 
                m.fileType === 'video' || m.type === 'video'
              );
              if (videoMedia) {
                obituaryData.content.selectedMedia = videoMedia;
              }
            } else if (obituaryData.content.url) {
              obituaryData.content.selectedMedia = {
                downloadUrl: obituaryData.content.url
              };
            }
          }
          
          // Extract user info from obituary data
          if (!obituaryData.user && obituaryData.content) {
            obituaryData.user = {
              name: obituaryData.content.title || obituaryData.content.subtitle || 'A Beloved Soul',
              birthDate: obituaryData.content.birthDate,
              deathDate: obituaryData.content.deathDate,
              location: obituaryData.content.location
            };
          }
          
          // If still no video, don't use fallback - let the component handle empty state
          if (!obituaryData.content?.selectedMedia?.downloadUrl) {
            console.log('No video found in obituary data');
            // Don't set a fallback video - let the VideoObituary component show "No Video Memorial Found"
          }
        }
        
        setData(obituaryData);
        
        // Initialize stats
        setViewCount(Math.floor(Math.random() * 500) + 100);
        setLikeCount(Math.floor(Math.random() * 50) + 10);
      } else {
        console.log('No obituary data found');
        setData(null);
      }
    } catch (error) {
      console.error('Error fetching obituary:', error);
      toast.error('Could not load obituary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [type]);

  const handleShare = (platform: string) => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareTitle = `${currentFormat.title} Memorial`;
    const shareText = currentFormat.subtitle;
    
    const urls: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      email: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareText + '\n\n' + shareUrl)}`,
    };
    
    if (urls[platform]) {
      window.open(urls[platform], '_blank', 'width=600,height=400');
    }
    setShowShareMenu(false);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 sm:w-16 sm:h-16 border-2 sm:border-4 border-[#425586] border-t-transparent rounded-full mx-auto"
          />
          <p className="mt-3 sm:mt-4 text-gray-700 font-medium text-sm sm:text-base">Loading {currentFormat.title}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-blue-50/20">
      <NavEnhanced className="bg-white shadow-sm" menuColorClass="!text-[#0F1419]" />
      
      {/* Enhanced Hero Header */}
      <div className="pt-16 sm:pt-20">
        <div className={`relative bg-gradient-to-r ${currentFormat.color} py-8 sm:py-12 overflow-hidden`}>
          {/* Animated Background Elements */}
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -top-5 -left-5 sm:-top-10 sm:-left-10 w-20 h-20 sm:w-40 sm:h-40 bg-white/20 rounded-full blur-3xl"
            />
            <motion.div
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ duration: 5, repeat: Infinity, delay: 1 }}
              className="absolute -bottom-5 -right-5 sm:-bottom-10 sm:-right-10 w-24 h-24 sm:w-48 sm:h-48 bg-white/20 rounded-full blur-3xl"
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 sm:gap-2 text-white/80 mb-4 sm:mb-6 text-sm sm:text-base">
              <button 
                onClick={() => router.push('/my-preview')}
                className="hover:text-white transition-colors min-h-[44px] touch-manipulation p-1"
              >
                <Home className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Memorial Formats</span>
              <span className="sm:hidden">Formats</span>
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-white font-semibold truncate">{currentFormat.title}</span>
            </div>

            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 sm:gap-6">
              {/* Left Content */}
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 w-full lg:w-auto">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.5, type: "spring" }}
                  className="w-16 h-16 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0"
                >
                  <Icon className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 leading-tight"
                  >
                    {currentFormat.title}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-white/90 text-base sm:text-lg leading-relaxed"
                  >
                    {currentFormat.subtitle}
                  </motion.p>
                  
                  {/* Features Pills */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-wrap gap-1.5 sm:gap-2 mt-3 sm:mt-4"
                  >
                    {currentFormat.features.map((feature, index) => (
                      <span
                        key={index}
                        className="px-2 sm:px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-xs sm:text-sm flex items-center gap-1"
                      >
                        <CheckCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span className="truncate">{feature}</span>
                      </span>
                    ))}
                  </motion.div>
                </div>
              </div>

              {/* Right Actions */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center gap-3"
              >
                {/* Stats */}
                {/* <div className="flex items-center gap-4 bg-white/20 backdrop-blur-sm px-5 py-3 rounded-full">
                  <div className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-white" />
                    <span className="text-white font-semibold">{viewCount}</span>
                  </div>
                  <div className="w-px h-5 bg-white/40" />
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-2 transition ${isLiked ? 'text-red-300' : 'text-white hover:text-red-300'}`}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="font-semibold">{likeCount}</span>
                  </button>
                </div> */}

                {/* Share Button */}
                {/* <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="px-5 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition flex items-center gap-2"
                  >
                    <Share2 className="w-5 h-5" />
                    <span className="font-semibold">Share</span>
                  </button>
                  
                  {showShareMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-14 right-0 bg-white rounded-xl shadow-2xl p-2 min-w-[200px] z-50"
                    >
                      {['facebook', 'twitter', 'linkedin', 'email'].map((platform) => (
                        <button
                          key={platform}
                          onClick={() => handleShare(platform)}
                          className="w-full px-4 py-2 text-left hover:bg-gray-50 rounded-lg transition-colors capitalize"
                        >
                          {platform}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div> */}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className={`bg-gradient-to-r ${currentFormat.bgColor} border-b`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3 sm:gap-6">
                <button
                  onClick={() => router.push('/my-preview')}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors min-h-[44px] touch-manipulation"
                >
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="font-medium text-sm sm:text-base">Back to Profile</span>
                </button>
                
                {/* Format Switcher */}
                {/* <div className="flex items-center gap-2">
                  {Object.entries(formatConfig).map(([key, config]) => {
                    const FormatIcon = config.icon;
                    return (
                      <button
                        key={key}
                        onClick={() => router.push(`/my-preview/obituary?type=${key}`)}
                        className={`p-2 rounded-lg transition ${
                          type === key
                            ? 'bg-white shadow-md scale-110'
                            : 'bg-white/50 hover:bg-white hover:shadow-md'
                        }`}
                        title={config.title}
                      >
                        <FormatIcon className={`w-5 h-5 ${type === key ? 'text-[#425586]' : 'text-gray-600'}`} />
                      </button>
                    );
                  })}
                </div> */}
              </div>

              {/* <div className="flex items-center gap-3">
                <button className="px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition flex items-center gap-2">
                  <Settings className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium">Customize</span>
                </button>
              </div> */}
            </div>
          </div>
        </div>
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {/* Info Banner */}
          {!data && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 sm:mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl sm:rounded-2xl p-4 sm:p-6"
            >
              <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Info className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">No Content Available</h3>
                  <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                    You haven't created any {currentFormat.title.toLowerCase()} yet. 
                    Visit the dashboard to create your first memorial in this format.
                  </p>
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="mt-3 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2 text-sm sm:text-base min-h-[44px] touch-manipulation"
                  >
                    Go to Dashboard
                    <MoveRight className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Content Display */}
          <AnimatePresence mode="wait">
            <motion.div
              key={type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden"
            >
              {type === 'trifold' && (
                <EnhancedTrifold data={data} loading={loading} />
              )}
              {type === 'booklet' && (
                <EnhancedBooklet data={data} loading={loading} />
              )}
              {type === 'video' && (
                <div className="p-4 sm:p-6 lg:p-8">
                  <VideoObituary data={data} loading={loading} userPlan={userPlan}/>
                </div>
              )}
              {type === 'audio' && (
                <div className="p-4 sm:p-6 lg:p-8">
                  <VoiceObituary data={data} loading={loading} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Related Formats Section */}
          <div className="mt-8 sm:mt-12">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6">Explore Other Formats</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {Object.entries(formatConfig)
                .filter(([key]) => {
                  if (key === type) return false; // exclude current type
                  if (!subscriptionFeatures) return false; // wait for subscription fetch

                  const featureMap: Record<string, keyof typeof subscriptionFeatures> = {
                    trifold: 'trifoldObituary',
                    booklet: 'bookletObituary',
                    video: 'videoRecording',
                    audio: 'voiceRecording',
                  };

                  const featureKey = featureMap[key];
                  return featureKey && subscriptionFeatures[featureKey];
                })
                .map(([key, config]) => {
                  const FormatIcon = config.icon;
                  return (
                    <motion.a
                      key={key}
                      href={`/my-preview/obituary?type=${key}`}
                      whileHover={{ scale: 1.02, y: -5 }}
                      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition p-4 sm:p-6 min-h-[44px] touch-manipulation"
                    >
                      <div
                        className={`w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br ${config.color} rounded-xl flex items-center justify-center mb-3 sm:mb-4`}
                      >
                        <FormatIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                      </div>
                      <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-2">{config.title}</h4>
                      <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">{config.subtitle}</p>
                    </motion.a>
                  );
                })}
            </div>
          </div>
        </div>
      </div>

      <FooterEnhanced />
    </div>
  );
};

export default Page;