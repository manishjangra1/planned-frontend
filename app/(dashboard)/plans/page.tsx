'use client';

import React, { useEffect, useState } from 'react';
import { Check, Loader2, Star, Shield, Zap, ArrowRight, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import packageServiceInstance from '@/app/services/packageService';
import { useAppDispatch } from '@/app/store/hooks';
import { setUserPlan } from '@/app/store/reducers/life.reducer';
import { useSubscriptionStatus } from '@/app/hooks/useSubscriptionStatus';
// import SubscriptionDebug from '@/app/components/debug/SubscriptionDebug';

const PricingPlans: React.FC = () => {
  const [selectedPriceRange, setSelectedPriceRange] = useState<'0-400' | '400-800' | 'all'>('all');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [packagesData, setPackagesData] = useState<any[]>([]);
  const [userPlan, setUserPlans] = useState<any>(null);
  const [userPlanDetails, setUserPlanDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const subscriptionStatus = useSubscriptionStatus();

  const fetchPackages = async () => {
    try {
      const packages = await packageServiceInstance.getPackages();
      if (packages) {
        // Sort packages by sortOrder or price
        const sorted = packages.sort((a: any, b: any) => a.sortOrder - b.sortOrder);
        setPackagesData(sorted);
      } else {
        setPackagesData([]);
      }
    } catch (err) {
      // Error handled silently
      setPackagesData([]);
    }
  };

  const fetchUserPlanDetails = async () => {
    setLoading(true);
    try {
      // First try to get current subscription (new system)
      const subscriptionResponse = await packageServiceInstance.getCurrentSubscription();
      if (subscriptionResponse) {
        setUserPlanDetails({
          isSubscribed: true,
          subscription: subscriptionResponse.subscription,
          canEdit: subscriptionResponse.canEdit,
          canDownload: subscriptionResponse.canDownload
        });
        setUserPlans({
          activePlan: subscriptionResponse.subscription.package
        });
        dispatch(setUserPlan(subscriptionResponse.subscription.package));
        return;
      }
      
      // Fallback to legacy plan system if no subscription found
      const response = await appServiceInstance.getUserPlanDetails();
      if (response?.status === 200) {
        const planData = response.data.data;
        setUserPlans(planData);
        setUserPlanDetails(planData);
        dispatch(setUserPlan(planData?.activePlan));
      }
    } catch (err) {
      console.log('Error fetching user plan details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchasePlan = async (packageId: string) => {
    if (!packageId) {
      // No package ID provided
      return;
    }
    const isUpgrade = hasActivePlan;
    
    // Debug logging for troubleshooting
    console.log('Plan detection:', {
      hasActiveSubscription,
      hasLegacyPlan,
      hasActivePlan,
      isUpgrade,
      userPlanDetails,
      userPlan
    });
    
    // Debug log can be enabled if needed
    // console.log('Upgrade check:', { hasActivePlan, isUpgrade });
    setLoading(true);
    
    try {
      let response: any;
      if (isUpgrade) {
        console.log('Using changePackage endpoint for upgrade');
        // Use the change package endpoint for upgrades
        response = await packageServiceInstance.changePackage(packageId);
      } else {
        console.log('Using purchasePackage endpoint for new purchase');
        // Use the purchase endpoint for initial purchase
        response = await packageServiceInstance.purchasePackage(packageId);
      }
      // Response logging removed to avoid axios settle warnings
      
      // Check if response requires payment (Stripe checkout)
      if (response?.requiresPayment && response?.checkoutUrl) {
        // Redirect to Stripe checkout for payment
        toast.info(`Redirecting to payment for upgrade (${response.priceDifference ? `$${response.priceDifference} difference` : 'balance payment'})...`);
        window.location.href = response.checkoutUrl;
        return;
      }
      
      // Check if the response indicates success
      if (response && (response.success === true || response.data)) {
        // Purchase/Upgrade was successful
        const successMessage = isUpgrade 
          ? 'Package upgraded successfully!' 
          : 'Package purchased successfully!';
        toast.success(response.message || successMessage);
        // Refresh the page to show updated subscription status
        await fetchUserPlanDetails();
        router.push('/dashboard');
      } else if (response?.checkoutUrl) {
        // Fallback for any other checkout URL response
        window.location.href = response.checkoutUrl;
      } else {
        // console.error('Unexpected response format - check network tab');
        toast.error('Unable to process request. Please try again.');
      }
    } catch (err: any) {
      // Enhanced error handling for local development
      console.log('Plan purchase/upgrade error:', {
        status: err.response?.status,
        message: err.response?.data?.message || err.message,
        packageId,
        isUpgrade
      });
      
      // Handle different error types
      if (err.response?.status === 400) {
        const errorMessage = err.response?.data?.message || err.message;
        if (errorMessage?.includes('already have an active subscription')) {
          toast.error('You already have an active subscription. Please go to your dashboard to manage it.');
          router.push('/dashboard');
        } else {
          toast.error(errorMessage);
        }
      } else if (err.response?.status === 401) {
        toast.error('Please log in to purchase a package.');
        router.push('/login');
      } else if (err.response?.status === 404) {
        toast.error('Package not found. Please refresh and try again.');
      } else if (err.response?.status === 500) {
        toast.error('Server error. Please try again later.');
      } else if (err.code === 'ECONNREFUSED' || err.message?.includes('Network Error')) {
        toast.error('Cannot connect to server. Make sure your backend is running on localhost:8080');
      } else if (err.message) {
        toast.error(err.message);
      } else {
        toast.error('Failed to purchase package. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
    fetchUserPlanDetails();
  }, []);

  // Use centralized subscription status detection
  const { 
    hasActivePlan, 
    hasActiveSubscription, 
    hasLegacyPlan
  } = subscriptionStatus;

  // Debug logging for troubleshooting
  console.log('🔍 Subscription Status Debug:', {
    hasActivePlan,
    hasActiveSubscription,
    hasLegacyPlan,
    userPlanDetails: userPlanDetails ? {
      isSubscribed: userPlanDetails.isSubscribed,
      hasSubscription: Boolean(userPlanDetails.subscription),
      subscriptionId: userPlanDetails.subscription?._id
    } : null,
    userPlan: userPlan ? {
      hasId: Boolean(userPlan._id),
      hasActivePlan: Boolean(userPlan.activePlan),
      activePlanId: userPlan.activePlan?._id
    } : null
  });

  const filteredPackages = packagesData.filter((pkg) => {
    const price = pkg.price;
    if (selectedPriceRange === '0-400') return price >= 0 && price <= 400;
    if (selectedPriceRange === '400-800') return price > 400 && price <= 800;
    return true;
  });

  // Helper function to build features list from package features
  const getFeaturesList = (pkg: any) => {
    const features = [];
    if (pkg.features.trifoldObituary) features.push('Trifold Obituary');
    if (pkg.features.bookletObituary) features.push('Booklet Obituary');
    if (pkg.features.voiceRecording) features.push('Voice Obituary');
    if (pkg.features.videoRecording) features.push('Video Obituary');
    if (pkg.features.photoSlideshow) {
      features.push(`Photo Slideshow (${pkg.features.slideshowPhotos || 20} photos)`);
    }
    if (pkg.features.qrCode) features.push('QR Code Sharing');
    if (pkg.features.memorialPageYears > 0) {
      features.push(`${pkg.features.memorialPageYears}-Year Memorial Page`);
    }
    if (pkg.features.downloadLimit > 0) {
      features.push(`${pkg.features.downloadLimit} PDF Downloads`);
    }
    return features;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 color="blue" size={50} className="animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="flex-1 py-6 xl:py-8 mb-5 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Current Subscription Banner */}
        {hasActivePlan && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-blue-900">
                  Current Subscription: {
                    userPlanDetails?.subscription?.packageName || 
                    userPlan?.activePlan?.name || 
                    'Active'
                  }
                </h3>
                <p className="text-sm text-blue-700 mt-1">
                  {userPlanDetails?.subscription ? 
                    `Status: ${userPlanDetails.subscription.status}` : 
                    'You can manage your subscription from the dashboard'
                  }
                </p>
              </div>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-200">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Subscription Plans
            </h2>
            <p className="text-sm text-gray-600 max-w-2xl mx-auto">
              {hasActivePlan 
                ? "View available plans or upgrade your current subscription"
                : "Choose the perfect plan to preserve and share your life story"}
            </p>
          </div>
        </div>

        <div className="flex justify-center mb-8">
          <div className="bg-white border border-gray-200 p-1 rounded-lg inline-flex">
            {['all', '0-400', '400-800'].map((range) => (
              <button
                key={range}
                onClick={() => setSelectedPriceRange(range as any)}
                className={`px-6 py-2 rounded text-sm font-medium transition-all duration-300 cursor-pointer ${
                  selectedPriceRange === range
                    ? 'bg-[#425586] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {range === 'all' ? 'All Plans' : range === '0-400' ? '$0 – $400' : '$400 – $800'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 pb-8">
          {filteredPackages.map((pkg) => {
            const features = getFeaturesList(pkg);
            // Check if this package is currently active
            const currentPackageId = userPlanDetails?.subscription?.package?._id || userPlan?.activePlan?._id;
            const isCurrentPlan = pkg._id === currentPackageId;
            
            // Determine if this would be an upgrade
            const currentPrice = userPlanDetails?.subscription?.package?.price || userPlan?.activePlan?.price || 0;
            const isUpgrade = currentPrice < pkg?.price;
            
            return (
              <div
                key={pkg._id}
                className={`relative flex flex-col rounded-xl overflow-hidden shadow-sm border transition-all duration-300 hover:shadow-md ${
                  isCurrentPlan
                    ? 'border-green-500 ring-2 ring-green-500/20'
                    : 'border-gray-200'
                }`}
              >
                {/* Recommended badge for mid-tier packages */}
                {(pkg.name === 'Tier One' || pkg.name === 'Tier Two') && (
                  <div className="absolute top-4 right-4 z-10">
                    <span className="bg-[#425586] text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      POPULAR
                    </span>
                  </div>
                )}

                <div
                  className={`${
                    isCurrentPlan
                      ? 'bg-green-500'
                      : 'bg-gradient-to-r from-[#425586] to-[#4A90E2]'
                  } text-white text-center py-6 px-6 relative`}
                >
                  <h3 className="text-xl font-bold mb-2">{pkg.displayName || pkg.name}</h3>
                  <div className="flex items-baseline justify-center gap-2">
                    <div className="text-4xl md:text-5xl font-bold">
                      {isUpgrade && userPlan?.activePlan?.price ? (
                        <span className="flex items-center gap-2">
                          <span className="text-white/70 text-lg line-through">
                            ${pkg.price}
                          </span>
                          <span>${pkg.price - (userPlan?.activePlan?.price || 0)}</span>
                        </span>
                      ) : (
                      <>
                        <span className="text-white">${pkg.price}</span>
                        <span className="text-white/70 text-sm">one-time</span>
                      </>
                      )}
                    </div>
                  </div>
                  {pkg.monthlyFee > 0 && (
                    <div className="text-sm text-white/90 mt-2">
                      + ${pkg.monthlyFee}/month maintenance
                    </div>
                  )}
                </div>

                <div className="flex flex-col flex-1 bg-white p-4">
                  <h4 className="text-gray-700 font-semibold mb-4">Features:</h4>
                  <ul className="flex-1 space-y-3">
                    {features.map((feature: string, idx: number) => (
                      <li key={`${pkg._id}-feature-${idx}`} className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-5 h-5 bg-blue-50 rounded-full flex items-center justify-center mt-0.5">
                          <Check className="w-3 h-3 text-[#425586]" />
                        </div>
                        <span className="text-gray-700 text-sm">{feature}</span>
                      </li>
                    ))}
                    
                    {/* Show what's NOT included in red */}
                    {!pkg.features.voiceRecording && pkg.name !== 'Basic' && (
                      <li key={`${pkg._id}-no-voice`} className="flex items-start gap-3 opacity-50">
                        <div className="flex-shrink-0 w-5 h-5 bg-red-50 rounded-full flex items-center justify-center mt-0.5">
                          <X className="w-3 h-3 text-red-500" />
                        </div>
                        <span className="text-gray-500 text-sm line-through">Voice Obituary</span>
                      </li>
                    )}
                    {!pkg.features.videoRecording && pkg.name !== 'Basic' && (
                      <li key={`${pkg._id}-no-video`} className="flex items-start gap-3 opacity-50">
                        <div className="flex-shrink-0 w-5 h-5 bg-red-50 rounded-full flex items-center justify-center mt-0.5">
                          <X className="w-3 h-3 text-red-500" />
                        </div>
                        <span className="text-gray-500 text-sm line-through">Video Obituary</span>
                      </li>
                    )}
                    {pkg.features.memorialPageYears === 0 && (
                      <li key={`${pkg._id}-no-memorial`} className="flex items-start gap-3 opacity-50">
                        <div className="flex-shrink-0 w-5 h-5 bg-red-50 rounded-full flex items-center justify-center mt-0.5">
                          <X className="w-3 h-3 text-red-500" />
                        </div>
                        <span className="text-gray-500 text-sm line-through">Extended Memorial Page</span>
                      </li>
                    )}
                  </ul>

                  <button
                    className={`mt-6 w-full py-2.5 ${
                      isCurrentPlan
                        ? 'bg-green-500'
                        : 'bg-gradient-to-r from-[#425586] to-[#4A90E2] hover:shadow-lg'
                    } text-white font-medium rounded-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                      isCurrentPlan
                        ? 'opacity-50 cursor-not-allowed'
                        : 'cursor-pointer'
                    }`}
                    onClick={() => {
                      if (isCurrentPlan) return;
                      handlePurchasePlan(pkg._id);
                    }}
                    disabled={isCurrentPlan}
                  >
                    {isCurrentPlan ? (
                      <>
                        <Check className="w-5 h-5" />
                        <span>Current Plan</span>
                      </>
                    ) : userPlan?.activePlan && isUpgrade ? (
                      <>
                        <Zap className="w-5 h-5" />
                        <span>Upgrade Now</span>
                      </>
                    ) : (
                      <>
                        <Shield className="w-5 h-5" />
                        <span>Select Plan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-6" role="alert">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Star className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-900 mb-2">
                Plan Features Note
              </h3>
              <p className="text-amber-800 text-sm">
                All plans include core features like Trifold Obituary, Photo Slideshow, and QR Code sharing. 
                Voice and Video recording features are available in specific tiers as shown above. 
                Extended memorial pages are available in Tier Three and Tier Four plans.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Debug component temporarily disabled */}
      {/* <SubscriptionDebug /> */}
    </div>
  );
};

export default PricingPlans;