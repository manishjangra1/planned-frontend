'use client';

import NavEnhanced from '@/app/components/frontend/common-components/headerEnhanced';
import FooterEnhanced from '@/app/components/frontend/common-components/FooterEnhanced';
import VideoObituary from '@/app/components/obituary/VideoObituary';
import VoiceObituary from '@/app/components/obituary/VoiceObituary';
import BookletObituary from '@/app/components/obituary/BookletObituary';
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
            className="w-16 h-16 border-4 border-[#425586] border-t-transparent rounded-full mx-auto"
          />
          <p className="mt-4 text-gray-700 font-medium">Loading {currentFormat.title}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-50 via-white to-blue-50/20">
      <NavEnhanced className="bg-white shadow-sm" menuColorClass="!text-[#0F1419]" />
      
      {/* Enhanced Hero Header */}
      <div className="pt-20">
        <div className={`relative bg-gradient-to-r ${currentFormat.color} py-12 overflow-hidden`}>
          {/* Animated Background Elements */}
          <div className="absolute inset-0 pointer-events-none">
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -top-10 -left-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"
            />
            <motion.div
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ duration: 5, repeat: Infinity, delay: 1 }}
              className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/20 rounded-full blur-3xl"
            />
          </div>

          <div className="max-w-7xl mx-auto px-4 relative z-10">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-white/80 mb-6">
              <button 
                onClick={() => router.push('/my-preview')}
                className="hover:text-white transition-colors"
              >
                <Home className="w-4 h-4" />
              </button>
              <ChevronRight className="w-4 h-4" />
              <span>Memorial Formats</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-white font-semibold">{currentFormat.title}</span>
            </div>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              {/* Left Content */}
              <div className="flex items-start gap-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.5, type: "spring" }}
                  className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center"
                >
                  <Icon className="w-10 h-10 text-white" />
                </motion.div>
                <div>
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-4xl font-bold text-white mb-2"
                  >
                    {currentFormat.title}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-white/90 text-lg"
                  >
                    {currentFormat.subtitle}
                  </motion.p>
                  
                  {/* Features Pills */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex flex-wrap gap-2 mt-4"
                  >
                    {currentFormat.features.map((feature, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm flex items-center gap-1"
                      >
                        <CheckCircle className="w-3 h-3" />
                        {feature}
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
                    className={`flex items-center gap-2 transition-all ${isLiked ? 'text-red-300' : 'text-white hover:text-red-300'}`}
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="font-semibold">{likeCount}</span>
                  </button>
                </div> */}

                {/* Share Button */}
                {/* <div className="relative">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="px-5 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-all flex items-center gap-2"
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
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => router.push('/my-preview')}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="font-medium">Back to Profile</span>
                </button>
                
                {/* Format Switcher */}
                {/* <div className="flex items-center gap-2">
                  {Object.entries(formatConfig).map(([key, config]) => {
                    const FormatIcon = config.icon;
                    return (
                      <button
                        key={key}
                        onClick={() => router.push(`/my-preview/obituary?type=${key}`)}
                        className={`p-2 rounded-lg transition-all ${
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
                <button className="px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2">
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
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Info Banner */}
          {!data && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Info className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">No Content Available</h3>
                  <p className="text-gray-600">
                    You haven't created any {currentFormat.title.toLowerCase()} yet. 
                    Visit the dashboard to create your first memorial in this format.
                  </p>
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                  >
                    Go to Dashboard
                    <MoveRight className="w-4 h-4" />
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
              className="bg-white rounded-2xl shadow-xl overflow-hidden"
            >
              {type === 'trifold' && (
                <EnhancedTrifold data={data} loading={loading} />
              )}
              {type === 'booklet' && (
                <EnhancedBooklet data={data} loading={loading} />
              )}
              {type === 'video' && (
                <div className="p-8">
                  <VideoObituary data={data} loading={loading} userPlan={userPlan}/>
                </div>
              )}
              {type === 'audio' && (
                <div className="p-8">
                  <VoiceObituary data={data} loading={loading} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Related Formats Section */}
          <div className="mt-12">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Explore Other Formats</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all p-6"
                    >
                      <div
                        className={`w-14 h-14 bg-gradient-to-br ${config.color} rounded-xl flex items-center justify-center mb-4`}
                      >
                        <FormatIcon className="w-7 h-7 text-white" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-800 mb-2">{config.title}</h4>
                      <p className="text-gray-600 text-sm">{config.subtitle}</p>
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