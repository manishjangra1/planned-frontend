'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Star, Shield, Zap, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import appServiceInstance from '@/app/services/AppServices';
import packageServiceInstance from '@/app/services/packageService';
import { useAppDispatch } from '@/app/store/hooks';
import { setUserPlan } from '@/app/store/reducers/life.reducer';
import { useSubscriptionStatus } from '@/app/hooks/useSubscriptionStatus';

// Lazy-load Stripe only when needed (bundle-defer-third-party)
let stripePromise: Promise<any> | null = null;
const getStripe = () => {
  if (!stripePromise) {
    stripePromise = import("@stripe/stripe-js").then(({ loadStripe }) =>
      loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)
    );
  }
  return stripePromise;
};

type PriceRange = 'all' | '0-400' | '400-800';

const PRICE_RANGES: { value: PriceRange; label: string }[] = [
  { value: 'all', label: 'All Plans' },
  { value: '0-400', label: '$0 – $400' },
  { value: '400-800', label: '$400 – $800' },
];

const FEATURES_CONFIG: {
  key: string;
  label: string | ((pkg: any) => string);
}[] = [
  { key: "trifoldObituary", label: "Trifold Obituary" },
  { key: "bookletObituary", label: "Booklet Obituary" },
  { key: "voiceRecording", label: "Voice Obituary" },
  { key: "videoRecording", label: "Video Obituary" },
  { key: "photoSlideshow", label: (pkg) => `Photo Slideshow (${pkg.features.slideshowPhotos || 0} photos)` },
  { key: "qrCode", label: "QR Code Sharing" },
  { key: "memorialPageYears", label: (pkg) => `${pkg.features.memorialPageYears}-Year Memorial Page` },
  { key: "downloadLimit", label: (pkg) => `${pkg.features.downloadLimit} PDF Downloads` },
];

// Extracted as a memoized component (rerender-memo)
const FeatureList = React.memo(({ pkg }: { pkg: any }) => {
  const features = useMemo(() => {
    const result: { key: string; display: string }[] = [];
    for (const { key, label } of FEATURES_CONFIG) {
      const value = pkg.features?.[key];
      const included = typeof value === "boolean" ? value : typeof value === "number" ? value > 0 : false;
      if (included) {
        result.push({ key, display: typeof label === "function" ? label(pkg) : label });
      }
    }
    return result;
  }, [pkg]);

  return (
    <ul className="flex-1 space-y-1.5">
      {features.map(({ key, display }) => (
        <li key={key} className="flex items-center gap-2">
          <div className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center bg-blue-50">
            <Check className="w-2.5 h-2.5 text-[var(--custom-primary)]" />
          </div>
          <span className="text-[13px] text-gray-600">{display}</span>
        </li>
      ))}
    </ul>
  );
});
FeatureList.displayName = 'FeatureList';

const SkeletonCard = ({ index }: { index: number }) => (
  <div
    className="bg-white rounded-xl overflow-hidden border border-gray-100 animate-pulse"
    style={{ animationDelay: `${index * 100}ms` }}
  >
    <div className="h-28 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
    <div className="p-4 space-y-3">
      <div className="h-3 bg-gray-200 rounded w-3/4" />
      <div className="h-3 bg-gray-100 rounded w-1/2" />
      <div className="h-3 bg-gray-100 rounded w-2/3" />
      <div className="h-3 bg-gray-100 rounded w-1/2" />
      <div className="h-8 bg-gray-200 rounded-lg w-full mt-4" />
    </div>
  </div>
);

const PricingPlans: React.FC = () => {
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRange>('all');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [packagesData, setPackagesData] = useState<any[]>([]);
  const [userPlanLocal, setUserPlanLocal] = useState<any>(null);
  const [userPlanDetails, setUserPlanDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const subscriptionStatus = useSubscriptionStatus();
  const { hasActivePlan } = subscriptionStatus;

  const fetchPackages = useCallback(async () => {
    try {
      const packages = await packageServiceInstance.getPackages();
      if (packages) {
        setPackagesData(packages.sort((a: any, b: any) => a.sortOrder - b.sortOrder));
      } else {
        setPackagesData([]);
      }
    } catch {
      setPackagesData([]);
    }
  }, []);

  const fetchUserPlanDetails = useCallback(async () => {
    try {
      const subscriptionResponse = await packageServiceInstance.getCurrentSubscription();
      if (subscriptionResponse) {
        setUserPlanDetails({
          isSubscribed: true,
          subscription: subscriptionResponse.subscription,
          canEdit: subscriptionResponse.canEdit,
          canDownload: subscriptionResponse.canDownload,
        });
        setUserPlanLocal({ activePlan: subscriptionResponse.subscription.package });
        dispatch(setUserPlan(subscriptionResponse.subscription.package));
        return;
      }

      const response = await appServiceInstance.getUserPlanDetails();
      if (response?.status === 200) {
        const planData = response.data.data;
        setUserPlanLocal(planData);
        setUserPlanDetails(planData);
        dispatch(setUserPlan(planData?.activePlan));
      }
    } catch {
      // User may not have a plan yet — not an error
    }
  }, [dispatch]);

  // Parallel fetch (async-parallel)
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchPackages(), fetchUserPlanDetails()]);
      setLoading(false);
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePurchasePlan = useCallback(async (packageId: string) => {
    if (!packageId) return;
    const isUpgrade = hasActivePlan;
    setPurchasing(true);

    try {
      const response: any = isUpgrade
        ? await packageServiceInstance.changePackage(packageId)
        : await packageServiceInstance.purchasePackage(packageId);

      if (response?.data?.checkoutUrl || response?.data?.sessionId) {
        if (response.data?.sessionId) {
          const stripe = await getStripe();
          if (!stripe) {
            toast.error("Stripe failed to load");
            return;
          }
          const { error } = await stripe.redirectToCheckout({
            sessionId: response.data.sessionId,
          });
          if (error) toast.error(error.message);
        } else {
          window.location.href = response.data.checkoutUrl;
        }
        return;
      }

      if (response && (response.success === true || response.data)) {
        toast.success(response.message || (isUpgrade ? "Package upgraded successfully!" : "Package purchased successfully!"));
        await fetchUserPlanDetails();
        router.push("/dashboard");
      } else {
        toast.error("Unable to process request. Please try again.");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to purchase package.");
    } finally {
      setPurchasing(false);
    }
  }, [hasActivePlan, fetchUserPlanDetails, router]);

  // Memoized filter (rerender-memo)
  const filteredPackages = useMemo(() => {
    return packagesData.filter((pkg) => {
      const price = pkg.price;
      if (selectedPriceRange === '0-400') return price >= 0 && price <= 400;
      if (selectedPriceRange === '400-800') return price > 400 && price <= 800;
      return true;
    });
  }, [packagesData, selectedPriceRange]);

  const currentPackageId = userPlanDetails?.subscription?.package?._id || userPlanLocal?.activePlan?._id;
  const currentPrice = userPlanDetails?.subscription?.package?.price || userPlanLocal?.activePlan?.price || 0;

  const isDisabled = purchasing;

  return (
    <div className="min-h-[calc(100vh-60px)] flex flex-col p-3 sm:p-4 md:p-5">
      {/* Purchase overlay */}
      {purchasing && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full mx-4 p-6 text-center">
            <div className="w-14 h-14 border-[3px] border-[var(--custom-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-base font-semibold text-gray-800 mb-1">Processing...</p>
            <p className="text-sm text-gray-500">Redirecting to payment</p>
          </div>
        </div>
      )}

      <div className={`max-w-[1400px] mx-auto w-full flex-1 flex flex-col ${isDisabled ? "pointer-events-none opacity-60" : ""}`}>
        {/* Current plan banner */}
        {hasActivePlan && !loading && (
          <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm mb-4">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {userPlanDetails?.subscription?.packageName || userPlanLocal?.activePlan?.name || 'Active Plan'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {userPlanDetails?.subscription
                      ? `Status: ${userPlanDetails.subscription.status}`
                      : 'Manage from dashboard'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex-shrink-0"
              >
                Dashboard
              </button>
            </div>
          </div>
        )}

        {/* Toolbar: subtitle + price filter */}
        <div className="bg-white rounded-xl border border-gray-200/80 shadow-sm mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3">
            <p className="text-sm text-gray-500">
              {hasActivePlan
                ? "Upgrade your current subscription"
                : "Choose a plan to preserve your life story"}
            </p>
            <div className="flex items-center gap-1 bg-gray-50 p-0.5 rounded-lg flex-shrink-0">
              {PRICE_RANGES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setSelectedPriceRange(value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                    selectedPriceRange === value
                      ? 'bg-gradient-to-r from-[var(--custom-primary)] to-[var(--custom-primary-light)] text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cards */}
        {loading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} index={i} />
            ))}
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Package className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-sm font-semibold text-gray-800 mb-1">No plans in this range</h3>
            <p className="text-xs text-gray-500 mb-4">Try selecting a different price range</p>
            <button
              onClick={() => setSelectedPriceRange('all')}
              className="px-4 py-2 text-xs font-medium bg-white border border-gray-200 text-gray-600 rounded-lg hover:border-[var(--custom-primary-light)] hover:text-[var(--custom-primary)] transition-all shadow-sm"
            >
              Show All Plans
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
            {filteredPackages.map((pkg) => {
              const isCurrentPlan = pkg._id === currentPackageId;
              const isUpgrade = currentPrice < pkg?.price;

              return (
                <div
                  key={pkg._id}
                  className={`group relative flex flex-col rounded-xl overflow-hidden border transition-all duration-300 hover:shadow-lg ${
                    isCurrentPlan
                      ? 'border-green-400 ring-2 ring-green-400/20'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  {/* Popular badge */}
                  {pkg.isPopular && (
                    <div className="absolute top-3 right-3 z-10">
                      <span className="bg-amber-400 text-amber-900 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                        <Star className="w-2.5 h-2.5 fill-amber-900" />
                        POPULAR
                      </span>
                    </div>
                  )}

                  {/* Header */}
                  <div
                    className={`${
                      isCurrentPlan
                        ? 'bg-green-500'
                        : 'bg-gradient-to-r from-[var(--custom-primary)] to-[var(--custom-primary-light)]'
                    } text-white text-center py-4 px-4 relative`}
                  >
                    <h3 className="text-base font-bold mb-1">{pkg.displayName || pkg.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-3xl font-bold">${pkg.price}</span>
                      <span className="text-white/70 text-xs">one-time</span>
                    </div>
                    {pkg.monthlyFee > 0 && (
                      <p className="text-[11px] text-white/80 mt-1">
                        + ${pkg.monthlyFee}/mo maintenance
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <div className="flex flex-col flex-1 bg-white p-3 sm:p-4">
                    <FeatureList pkg={pkg} />

                    <button
                      className={`mt-4 w-full py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5 ${
                        isCurrentPlan
                          ? 'bg-green-100 text-green-700 cursor-not-allowed'
                          : 'bg-gradient-to-r from-[var(--custom-primary)] to-[var(--custom-primary-light)] text-white hover:shadow-md cursor-pointer'
                      }`}
                      onClick={() => {
                        if (!isCurrentPlan) handlePurchasePlan(pkg._id);
                      }}
                      disabled={isCurrentPlan}
                    >
                      {isCurrentPlan ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Current Plan</span>
                        </>
                      ) : userPlanLocal?.activePlan && isUpgrade ? (
                        <>
                          <Zap className="w-4 h-4" />
                          <span>Upgrade</span>
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4" />
                          <span>Select Plan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info note */}
        {!loading && filteredPackages.length > 0 && (
          <div className="mt-4 bg-amber-50/60 border border-amber-200/50 rounded-xl px-4 py-3">
            <div className="flex items-start gap-2.5">
              <Star className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-700 leading-relaxed">
                All plans include core features. Voice and Video recording, extended memorial pages, and higher download limits are available in premium tiers.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PricingPlans;
