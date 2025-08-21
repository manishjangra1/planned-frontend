'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, X, Star, Award, Zap, Crown, Diamond, 
  FileText, Mic, Video, Image, QrCode, Calendar,
  Download, ChevronRight, Info, Shield, Clock
} from 'lucide-react';
import packageServiceInstance, { Package, SubscriptionAccess } from '@/app/services/packageService';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function PackageSelection() {
  const router = useRouter();
  const [packages, setPackages] = useState<Package[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<SubscriptionAccess | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    fetchPackages();
    fetchCurrentSubscription();
  }, []);

  const fetchPackages = async () => {
    try {
      const data = await packageServiceInstance.getPackages();
      setPackages(data);
    } catch (error) {
      toast.error('Failed to load packages');
    }
  };

  const fetchCurrentSubscription = async () => {
    try {
      const data = await packageServiceInstance.getCurrentSubscription();
      setCurrentSubscription(data);
    } catch (error) {
      console.error('Failed to fetch subscription');
    } finally {
      setLoading(false);
    }
  };

  const handlePackageSelect = async (pkg: Package) => {
    if (currentSubscription && currentSubscription.subscription.packageName === pkg.name) {
      toast.info('You already have this package');
      return;
    }
    setSelectedPackage(pkg);
  };

  const handlePurchase = async () => {
    if (!selectedPackage) return;
    
    setPurchasing(true);
    try {
      if (currentSubscription) {
        // Upgrade/downgrade existing subscription
        await packageServiceInstance.changePackage(selectedPackage._id);
        toast.success(`Successfully changed to ${selectedPackage.displayName}`);
      } else {
        // New purchase
        await packageServiceInstance.purchasePackage(selectedPackage._id);
        toast.success(`Successfully purchased ${selectedPackage.displayName}`);
      }
      
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to process package selection');
    } finally {
      setPurchasing(false);
    }
  };

  const getPackageIcon = (name: string) => {
    const icons = {
      'Basic': <FileText className="w-8 h-8" />,
      'Tier One': <Mic className="w-8 h-8" />,
      'Tier Two': <Video className="w-8 h-8" />,
      'Tier Three': <Award className="w-8 h-8" />,
      'Tier Four': <Crown className="w-8 h-8" />
    };
    return icons[name] || <Star className="w-8 h-8" />;
  };

  const getPackageGradient = (name: string) => {
    const gradients = {
      'Basic': 'from-gray-400 to-gray-600',
      'Tier One': 'from-blue-400 to-blue-600',
      'Tier Two': 'from-green-400 to-green-600',
      'Tier Three': 'from-purple-400 to-purple-600',
      'Tier Four': 'from-amber-400 to-amber-600'
    };
    return gradients[name] || 'from-gray-400 to-gray-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#425586]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-gray-800 mb-4"
          >
            Choose Your Memorial Package
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Select the perfect package to preserve your legacy and share your story with loved ones
          </motion.p>
        </div>

        {/* Current Subscription Banner */}
        {currentSubscription && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${getPackageGradient(currentSubscription.subscription.packageName)} rounded-lg flex items-center justify-center text-white`}>
                  {getPackageIcon(currentSubscription.subscription.packageName)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Current Package</h3>
                  <p className="text-gray-600">{currentSubscription.subscription.packageName}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Status</p>
                <p className="text-lg font-semibold text-green-600 capitalize">
                  {currentSubscription.subscription.status}
                </p>
              </div>
            </div>
            {currentSubscription.isInGracePeriod && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-yellow-800 text-sm">
                  <Info className="inline w-4 h-4 mr-1" />
                  You have {currentSubscription.daysUntilExpiry} days remaining in your grace period
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Package Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {packages.map((pkg, index) => {
            const isCurrentPackage = currentSubscription?.subscription.packageName === pkg.name;
            const gradient = getPackageGradient(pkg.name);
            
            return (
              <motion.div
                key={pkg._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`relative bg-white rounded-2xl shadow-xl overflow-hidden cursor-pointer transition-all ${
                  isCurrentPackage ? 'ring-4 ring-green-500' : ''
                } ${selectedPackage?._id === pkg._id ? 'ring-4 ring-blue-500' : ''}`}
                onClick={() => handlePackageSelect(pkg)}
              >
                {/* Popular Badge */}
                {pkg.name === 'Tier Two' && (
                  <div className="absolute top-0 right-0 bg-red-500 text-white px-3 py-1 rounded-bl-xl text-xs font-bold">
                    POPULAR
                  </div>
                )}

                {/* Package Header */}
                <div className={`bg-gradient-to-r ${gradient} p-6 text-white`}>
                  <div className="flex items-center justify-between mb-3">
                    {getPackageIcon(pkg.name)}
                    {isCurrentPackage && (
                      <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-semibold">
                        CURRENT
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold mb-1">{pkg.displayName}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold">${pkg.price}</span>
                    <span className="text-sm opacity-80">one-time</span>
                  </div>
                  {pkg.requiresSubscription && (
                    <p className="text-xs mt-2 opacity-90">
                      + ${pkg.monthlyFee}/month maintenance
                    </p>
                  )}
                </div>

                {/* Features List */}
                <div className="p-6 space-y-3">
                  <div className="space-y-2">
                    <FeatureItem 
                      included={pkg.features.trifoldObituary} 
                      text="Trifold Obituary" 
                    />
                    <FeatureItem 
                      included={pkg.features.bookletObituary} 
                      text="4-Page Booklet" 
                    />
                    <FeatureItem 
                      included={pkg.features.voiceRecording} 
                      text="Voice Recording" 
                      highlight={pkg.features.voiceRecording}
                    />
                    <FeatureItem 
                      included={pkg.features.videoRecording} 
                      text="Video Recording" 
                      highlight={pkg.features.videoRecording}
                    />
                    <FeatureItem 
                      included={pkg.features.photoSlideshow} 
                      text={`Photo Slideshow (${pkg.features.slideshowPhotos})`} 
                    />
                    <FeatureItem 
                      included={pkg.features.qrCode} 
                      text="QR Code Sharing" 
                    />
                    {pkg.features.memorialPageYears > 0 && (
                      <FeatureItem 
                        included={true} 
                        text={`${pkg.features.memorialPageYears}-Year Memorial Page`} 
                        highlight={true}
                      />
                    )}
                    <FeatureItem 
                      included={true} 
                      text={`${pkg.features.downloadLimit} Downloads`} 
                    />
                  </div>

                  {/* Special Notes */}
                  {pkg.name === 'Basic' && (
                    <div className="pt-3 border-t border-gray-200">
                      <p className="text-xs text-gray-500">
                        No monthly fee for first 20 days
                      </p>
                    </div>
                  )}
                </div>

                {/* Selection Indicator */}
                {selectedPackage?._id === pkg._id && (
                  <div className="absolute inset-0 bg-blue-500/10 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <Check className="w-16 h-16 text-blue-500" />
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Action Buttons */}
        {selectedPackage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex justify-center"
          >
            <button
              onClick={handlePurchase}
              disabled={purchasing}
              className="px-8 py-4 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {purchasing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  {currentSubscription ? 'Change Package' : 'Purchase Package'}
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Information Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <InfoCard
            icon={<Shield className="w-6 h-6" />}
            title="Secure Storage"
            description="Your memories are safely stored in encrypted cloud storage"
          />
          <InfoCard
            icon={<Clock className="w-6 h-6" />}
            title="30-Day Grace Period"
            description="Access your content for 30 days after cancellation"
          />
          <InfoCard
            icon={<Download className="w-6 h-6" />}
            title="Download Anytime"
            description="Download your created content within your plan limits"
          />
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ included, text, highlight = false }: { included: boolean; text: string; highlight?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {included ? (
        <Check className={`w-4 h-4 ${highlight ? 'text-green-600' : 'text-green-500'}`} />
      ) : (
        <X className="w-4 h-4 text-gray-300" />
      )}
      <span className={`text-sm ${included ? 'text-gray-700' : 'text-gray-400'} ${highlight ? 'font-semibold' : ''}`}>
        {text}
      </span>
    </div>
  );
}

function InfoCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <div className="w-12 h-12 bg-gradient-to-r from-[#425586] to-[#7B68EE] rounded-lg flex items-center justify-center text-white mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
}