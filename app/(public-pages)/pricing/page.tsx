"use client";

import React, { useEffect, useState, Fragment } from 'react';
import Nav from '../../components/frontend/common-components/headerEnhanced';
import Footer from '../../components/frontend/common-components/FooterEnhanced';
import { Check, Star, Shield, Zap, ArrowRight, Users, Clock, Heart, Loader2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const PricingPage = () => {
  const [selectedPriceRange, setSelectedPriceRange] = useState<'0-400' | '400-800' | 'all'>('all');
  const [packagesData, setPackagesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchPackages = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/packages`);
      if (response.data?.data) {
        const sorted = response.data.data.sort((a: any, b: any) => a.sortOrder - b.sortOrder);
        setPackagesData(sorted);
      }
    } catch (err) {
      console.error('Error fetching packages');
      setPackagesData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const filteredPackages = packagesData.filter((pkg) => {
    const price = pkg.price;
    if (selectedPriceRange === '0-400') return price >= 0 && price <= 400;
    if (selectedPriceRange === '400-800') return price > 400 && price <= 800;
    return true;
  });

  // const getFeaturesList = (pkg: any) => {
  //   const features = [];
    
  //   // Core features first - always included
  //   if (pkg.features.trifoldObituary) features.push('Trifold Obituary');
  //   if (pkg.features.bookletObituary) features.push('Booklet Obituary');
    
  //   // Voice and Video features - package specific
  //   if (pkg.features.voiceRecording) features.push('Voice Recording Obituary');
  //   if (pkg.features.videoRecording) features.push('Video Recording Obituary');
    
  //   // Photo slideshow - shows dynamic photo count
  //   if (pkg.features.photoSlideshow) {
  //     const photoCount = pkg.features.slideshowPhotos || 20;
  //     features.push(`Photo Slideshow (${photoCount} photos)`);
  //   }
    
  //   // QR Code - always included
  //   if (pkg.features.qrCode) features.push('QR Code for Easy Sharing');
    
  //   // Memorial page - tier specific
  //   if (pkg.features.memorialPageYears > 0) {
  //     features.push(`${pkg.features.memorialPageYears}-Year Extended Memorial Page`);
  //   }
    
  //   // Download limit
  //   if (pkg.features.downloadLimit > 0) {
  //     features.push(`${pkg.features.downloadLimit} PDF Downloads per Month`);
  //   } else if (pkg.features.downloadLimit === -1) {
  //     features.push('Unlimited PDF Downloads');
  //   }
    
  //   // Grace period before monthly fee
  //   if (pkg.features.gracePeriodDays) {
  //     features.push(`${pkg.features.gracePeriodDays}-Day Grace Period`);
  //   }
    
  //   return features;
  // };

  // Get features that are NOT included
  // const getMissingFeatures = (pkg: any) => {
  //   const missing = [];
  //   if (!pkg.features.voiceRecording) missing.push('Voice Recording Obituary');
  //   if (!pkg.features.videoRecording) missing.push('Video Recording Obituary');
  //   if (pkg.features.memorialPageYears === 0) missing.push('Extended Memorial Page');
  //   return missing;
  // };

  const getFeaturesList = (pkg: any) => {
    const features: string[] = [];

    // Trifold & Booklet
    if (pkg.features.trifoldObituary) features.push("Trifold Obituary");
    if (pkg.features.bookletObituary) features.push("Booklet Obituary");

    // Voice & Video
    if (pkg.features.voiceRecording) features.push("Voice Recording Obituary");
    if (pkg.features.videoRecording) features.push("Video Recording Obituary");

    // Photo slideshow
    if (pkg.features.photoSlideshow) {
      const photoCount = pkg.features.slideshowPhotos || 20;
      features.push(`Photo Slideshow (${photoCount} photos)`);
    }

    // QR Code
    if (pkg.features.qrCode) features.push("QR Code for Easy Sharing");

    // Memorial page
    if (pkg.features.memorialPageYears > 0) {
      features.push(`${pkg.features.memorialPageYears}-Year Extended Memorial Page`);
    }

    // Download limit
    if (pkg.features.downloadLimit > 0) {
      features.push(`${pkg.features.downloadLimit} PDF Downloads per Month`);
    } else if (pkg.features.downloadLimit === -1) {
      features.push("Unlimited PDF Downloads");
    }

    // Grace period
    if (pkg.features.gracePeriodDays) {
      features.push(`${pkg.features.gracePeriodDays}-Day Grace Period`);
    }

    // Death Notice Card
    if (pkg.features.deathNotice) {
      features.push("Death Notice Card");
    }

    return features;
  };

  const getMissingFeatures = (pkg: any) => {
    const missing: string[] = [];

    // Trifold & Booklet
    if (!pkg.features.trifoldObituary) missing.push("Trifold Obituary");
    if (!pkg.features.bookletObituary) missing.push("Booklet Obituary");

    // Voice & Video
    if (!pkg.features.voiceRecording) missing.push("Voice Recording Obituary");
    if (!pkg.features.videoRecording) missing.push("Video Recording Obituary");

    // Photo slideshow
    if (!pkg.features.photoSlideshow) missing.push("Photo Slideshow");

    // QR Code
    if (!pkg.features.qrCode) missing.push("QR Code for Easy Sharing");

    // Memorial page
    if (!pkg.features.memorialPageYears || pkg.features.memorialPageYears === 0) {
      missing.push("Extended Memorial Page");
    }

    // Download limit
    if (!pkg.features.downloadLimit || pkg.features.downloadLimit === 0) {
      missing.push("PDF Downloads");
    }

    // Grace period
    if (!pkg.features.gracePeriodDays || pkg.features.gracePeriodDays === 0) {
      missing.push("Grace Period");
    }

    // Death Notice Card
    if (!pkg.features.deathNotice) {
      missing.push("Death Notice Card");
    }

    return missing;
  };

  if (loading) {
    return (
      <>
        <Nav />
        <div className="flex justify-center items-center min-h-screen bg-[#F5F5F5] pt-20">
          <div className="text-center">
            <Loader2 className="animate-spin h-12 w-12 text-[#425586] mx-auto" />
            <p className="mt-4 text-gray-600">Loading packages...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Nav />
      
      {/* Hero Section - Minimal color accent */}
      <div className="relative bg-white pt-20">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-20">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4 font-playfair text-[#0F1419]">
              Choose Your Legacy Plan
            </h1>
            <p className="text-xl sm:text-2xl text-gray-600 max-w-3xl mx-auto">
              Preserve your life story with our comprehensive digital memorial packages
            </p>
            {/* Small accent line */}
            <div className="w-24 h-1 bg-gradient-to-r from-[#5B4C9C] to-[#7B6BA8] mx-auto mt-6 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-[#F5F5F5] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 py-12">
          
          {/* Price Filter */}
          <div className="flex justify-center mb-12">
            <div className="bg-white p-1 rounded-lg inline-flex shadow-md">
              {['all', '0-400', '400-800'].map((range) => (
                <button
                  key={range}
                  onClick={() => setSelectedPriceRange(range as any)}
                  className={`px-6 py-2.5 rounded-md text-sm font-medium transition duration-300 ${
                    selectedPriceRange === range
                      ? 'bg-gradient-to-r from-[#5B4C9C] to-[#7B6BA8] text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {range === 'all' ? 'All Plans' : range === '0-400' ? '$0 – $400' : '$400 – $800'}
                </button>
              ))}
            </div>
          </div>

          {/* Packages Grid */}
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mb-12">
            {filteredPackages.map((pkg) => {
              const features = getFeaturesList(pkg);
              const missingFeatures = getMissingFeatures(pkg);
              const isPopular = pkg.name === 'Tier One' || pkg.name === 'Tier Two';
              
              
              return (
                <div
                  key={pkg._id}
                  className="relative flex flex-col rounded-2xl overflow-hidden shadow-lg bg-white"
                >
                  {/* Popular Badge */}
                  {isPopular && (
                    <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-1 text-xs font-semibold uppercase tracking-wider">
                      Most Popular
                    </div>
                  )}

                  {/* Package Header */}
                  <div className={`bg-gradient-to-br from-[#5B4C9C] to-[#7B6BA8] text-white p-8 ${isPopular ? 'pt-10' : ''}`}>
                    <h3 className="text-lg font-semibold mb-3">{pkg.displayName || pkg.name}</h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold">${pkg.price}</span>
                      <span className="text-white/70 text-sm">one-time</span>
                    </div>
                    {pkg.monthlyFee > 0 && (
                      <p className="text-sm text-white/70 mt-2">
                        + ${pkg.monthlyFee}/month after grace period
                      </p>
                    )}
                  </div>

                  {/* Features List */}
                  <div className="flex-1 p-8">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Included Features</h4>
                    <ul className="space-y-3 mb-6">
                      {features.map((feature: string, idx: number) => {
                        // Add warm pastel colors to different feature types
                        const getFeatureColor = () => {
                          if (feature.includes('Voice')) return 'bg-purple-100 text-purple-600';
                          if (feature.includes('Video')) return 'bg-pink-100 text-pink-600';
                          if (feature.includes('Memorial')) return 'bg-amber-100 text-amber-600';
                          if (feature.includes('Photo')) return 'bg-blue-100 text-blue-600';
                          if (feature.includes('QR')) return 'bg-green-100 text-green-600';
                          if (feature.includes('Death Notice')) return 'bg-rose-100 text-rose-600';
                          return 'bg-gray-100 text-gray-600';
                        };
                        return (
                          <li key={idx} className="flex items-start gap-3">
                            <div className={`flex-shrink-0 w-5 h-5 ${getFeatureColor()} rounded-full flex items-center justify-center mt-0.5`}>
                              <Check className="w-3 h-3" />
                            </div>
                            <span className="text-gray-700 text-sm">{feature}</span>
                          </li>
                        );
                      })}
                    </ul>
                    
                    {/* Show what's NOT included */}
                    {missingFeatures.length > 0 && (
                      <>
                        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Not Included</h4>
                        <ul className="space-y-2 mb-6">
                          {missingFeatures.map((feature: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-5 h-5 bg-gray-50 rounded-full flex items-center justify-center mt-0.5">
                                <X className="w-3 h-3 text-gray-300" />
                              </div>
                              <span className="text-gray-400 text-sm line-through">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}

                    {/* CTA Button */}
                    <button
                      onClick={() => router.push('/signup')}
                      className={`mt-auto w-full py-3 px-8 rounded-full font-semibold transition duration-300 flex items-center justify-center gap-2 ${
                        isPopular
                          ? 'bg-white text-[#5B4C9C] hover:bg-gray-50 shadow-md'
                          : 'bg-transparent text-[#5B4C9C] border-2 border-[#5B4C9C] hover:bg-[#5B4C9C] hover:text-white'
                      }`}
                    >
                      Get Started
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Trust Indicators */}
          <div className="bg-white rounded-xl p-8 mb-12 border border-[#E6E8EE]">
            <h2 className="text-2xl font-bold text-center mb-8 text-[#0F1419]">
              Why Choose My Life, My Story?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-[#5B4C9C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-[#5B4C9C]" />
                </div>
                <h3 className="font-semibold mb-2 text-[#0F1419]">Bank-Level Security</h3>
                <p className="text-gray-600 text-sm">
                  Your memories are encrypted and protected
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-[#5B4C9C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-[#5B4C9C]" />
                </div>
                <h3 className="font-semibold mb-2 text-[#0F1419]">Lifetime Storage</h3>
                <p className="text-gray-600 text-sm">
                  Preserve your legacy for generations
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-[#5B4C9C]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-[#5B4C9C]" />
                </div>
                <h3 className="font-semibold mb-2 text-[#0F1419]">Easy to Use</h3>
                <p className="text-gray-600 text-sm">
                  Intuitive interface for all ages
                </p>
              </div>
            </div>
          </div>

          {/* Feature Comparison Note - Dynamic based on actual packages */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-12">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Star className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">
                  Package Features Overview
                </h3>
                <div className="text-amber-800 text-sm space-y-1">
                  {/* Dynamically show which packages have which features */}
                  {(() => {
                    const formatList = (names: string[]) => {
                      if (names.length === 0) return '';
                      if (names.length === 1) return names[0];
                      if (names.length === 2) return `${names[0]} and ${names[1]}`;
                      return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
                    };
                    const voicePackages = packagesData.filter(p => p.features.voiceRecording).map(p => p.displayName || p.name);
                    const videoPackages = packagesData.filter(p => p.features.videoRecording).map(p => p.displayName || p.name);
                    const extendedMemorial = packagesData.filter(p => p.features.memorialPageYears > 0).map(p => p.displayName || p.name);
                    const deathNoticePackages = packagesData.filter(p => p.features.deathNotice).map(p => p.displayName || p.name);
                    
                    return (
                      <>
                        <p>• <strong>All Plans Include</strong>: Trifold & Booklet Obituaries, Photo Slideshow, QR Code</p>
                        {voicePackages.length > 0 && (
                          <p>• <strong>Voice Recording</strong>: Available in {formatList(voicePackages)}</p>
                        )}
                        {videoPackages.length > 0 && (
                          <p>• <strong>Video Recording</strong>: Available in {formatList(videoPackages)}</p>
                        )}
                        {extendedMemorial.length > 0 && (
                          <p>• <strong>5-Year Memorial Page</strong>: Included in {formatList(extendedMemorial)}</p>
                        )}
                        {deathNoticePackages.length > 0 && (
                          <p>• <strong>Death Notice Card</strong>: Available in {formatList(deathNoticePackages)}</p>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-gradient-to-r from-[#5B4C9C] to-[#7B6BA8] text-white rounded-xl p-12">
            <h2 className="text-3xl font-bold mb-4 font-playfair">
              Ready to Preserve Your Legacy?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Join thousands of families who have chosen to preserve their stories digitally
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => router.push('/signup')}
                className="px-8 py-3 bg-white text-[#5B4C9C] font-bold rounded-full hover:bg-gray-50 transition duration-300 shadow-lg"
              >
                Get Started Free
              </button>
              {/* <button
                onClick={() => router.push('/login')}
                className="px-8 py-3 bg-transparent text-white font-bold rounded-full hover:bg-white/10 transition duration-300 border-2 border-white"
              >
                Watch Video Tour
              </button> */}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default PricingPage;