'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Star, Shield, Zap, Package, X, XCircle } from 'lucide-react';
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
  { key: "deathNotice", label: "Death Notice Card" },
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
  const [promoCode, setPromoCode] = useState('');
  const [promoApplyLoading, setPromoApplyLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<{
    promoId: string;
    originalPrice: number;
    finalPrice: number;
    discount: number;
    discountType: 'percentage' | 'flat';
    discountValue: number;
    applicableTo?: 'one_time' | 'subscription' | 'both';
    subscriptionDiscountMonths?: number | null;
  } | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const subscriptionStatus = useSubscriptionStatus();
  const { hasActivePlan, refreshSubscription } = subscriptionStatus;

  const hasActiveSubscriptionToShow = useMemo(
    () =>
      (userPlanDetails?.subscription && userPlanDetails.subscription.status !== 'cancelled') ||
      (userPlanDetails?.activePlan && !userPlanDetails?.subscription),
    [userPlanDetails]
  );
  const showCurrentPlanBanner = hasActiveSubscriptionToShow && !loading;
  const showPromoSection = !hasActiveSubscriptionToShow;
  const promoApplied = !!appliedPromo;

  const appliesToOneTime = !appliedPromo ? false : appliedPromo.applicableTo === 'one_time' || appliedPromo.applicableTo === 'both';
  const appliesToSubscription = !appliedPromo ? false : appliedPromo.applicableTo === 'subscription' || appliedPromo.applicableTo === 'both';

  const getDisplayDiscount = useCallback(
    (planPrice: number): { displayDiscount: number; displayFinalPrice: number } => {
      if (!appliedPromo || !appliesToOneTime) return { displayDiscount: 0, displayFinalPrice: planPrice };
      const { discountType, discountValue } = appliedPromo;
      const displayDiscount =
        discountType === 'percentage'
          ? (planPrice * discountValue) / 100
          : Math.min(discountValue, planPrice);
      const displayFinalPrice = Math.max(0, planPrice - displayDiscount);
      return { displayDiscount, displayFinalPrice };
    },
    [appliedPromo, appliesToOneTime]
  );

  const getDisplayDiscountSubscription = useCallback(
    (monthlyFee: number): { displayDiscount: number; displayFinalPrice: number } => {
      if (!appliedPromo || !appliesToSubscription || monthlyFee <= 0) return { displayDiscount: 0, displayFinalPrice: monthlyFee };
      const { discountType, discountValue } = appliedPromo;
      const displayDiscount =
        discountType === 'percentage'
          ? (monthlyFee * discountValue) / 100
          : Math.min(discountValue, monthlyFee);
      const displayFinalPrice = Math.max(0, monthlyFee - displayDiscount);
      return { displayDiscount, displayFinalPrice };
    },
    [appliedPromo, appliesToSubscription]
  );

  const handleClearPromo = useCallback(() => {
    setAppliedPromo(null);
    setPromoCode('');
    setPromoSuccess(null);
    setPromoError(null);
  }, []);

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

  const handleApplyPromo = useCallback(async (planPrice: number, maintenanceFee: number = 0) => {
    const code = promoCode.trim();
    if (!code) {
      setPromoError('Enter a promo code');
      return;
    }
    setPromoError(null);
    setPromoSuccess(null);
    setPromoApplyLoading(true);
    try {
      const result = await packageServiceInstance.applyPromoCode(code, planPrice, maintenanceFee);
      if (result.success && result.data) {
        const d = result.data;
        setAppliedPromo({
          promoId: d.promoId,
          originalPrice: d.originalPrice,
          finalPrice: d.finalPrice,
          discount: d.discount,
          discountType: d.discountType ?? 'percentage',
          discountValue: d.discountValue ?? 0,
          applicableTo: d.applicableTo,
          subscriptionDiscountMonths: d.subscriptionDiscountMonths ?? null,
        });
        setPromoSuccess('Promo Applied ✅');
      } else {
        setAppliedPromo(null);
        setPromoError(result.message || 'Invalid promo code');
      }
    } catch {
      setAppliedPromo(null);
      setPromoError('Failed to apply promo code');
    } finally {
      setPromoApplyLoading(false);
    }
  }, [promoCode]);

  const handlePurchasePlan = useCallback(async (packageId: string) => {
    if (!packageId) return;
    const isUpgrade = hasActivePlan;
    setPurchasing(true);
    const promoId = appliedPromo?.promoId;
    try {
      const response: any = isUpgrade
        ? await packageServiceInstance.changePackage(packageId)
        : await packageServiceInstance.purchasePackage(packageId, undefined, promoId);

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
  }, [hasActivePlan, appliedPromo, fetchUserPlanDetails, router]);

  const handleCancelSubscription = useCallback(async () => {
    setCancelling(true);
    try {
      await packageServiceInstance.cancelSubscription();
      toast.success('Subscription cancelled. You are now on the free plan.');
      setShowCancelModal(false);
      await fetchUserPlanDetails();
      dispatch(setUserPlan(null));
      await refreshSubscription();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to cancel subscription');
    } finally {
      setCancelling(false);
    }
  }, [fetchUserPlanDetails, dispatch, refreshSubscription]);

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

      {/* Cancel subscription confirmation modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-5">
            <div className="flex items-center gap-2 text-red-600 mb-3">
              <XCircle className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-lg font-semibold text-gray-900">Cancel subscription?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-5">
              Are you sure you want to cancel? You will be switched to the free plan and will lose access to premium features. Your subscription will be cancelled in Stripe and you will not be charged again.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => !cancelling && setShowCancelModal(false)}
                disabled={cancelling}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                Keep subscription
              </button>
              <button
                type="button"
                onClick={handleCancelSubscription}
                disabled={cancelling}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
              >
                {cancelling ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Yes, cancel my subscription'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Promo code – only for new users (no active plan) */}
      {showPromoSection && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50/80 rounded-xl border border-green-200/80 shadow-sm mb-4">
          <div className="px-4 py-4 sm:px-5 sm:py-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold text-gray-800">Promo code</span>
                <span className="text-xs text-gray-500 font-normal">(optional)</span>
              </div>
              {promoApplied && (
                <button
                  type="button"
                  onClick={handleClearPromo}
                  disabled={promoApplyLoading || purchasing}
                  className="p-1.5 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors disabled:opacity-50"
                  aria-label="Remove promo code"
                  title="Remove and enter a new code"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="text-sm text-gray-600">Enter your code below to see discounted prices on all plans.</p>
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value.toUpperCase());
                  setPromoError(null);
                  if (!promoApplied) setPromoSuccess(null);
                }}
                placeholder="e.g. PROMOCODE"
                className="flex-1 min-w-0 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-400 disabled:bg-gray-100"
                disabled={promoApplyLoading || purchasing}
                aria-label="Promo code"
              />
              <div className="flex gap-2">
                {promoApplied ? (
                  <button
                    type="button"
                    onClick={handleClearPromo}
                    disabled={promoApplyLoading || purchasing}
                    className="px-4 py-2.5 text-sm font-medium border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 disabled:opacity-50 shrink-0"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApplyPromo(filteredPackages[0]?.price ?? 0, filteredPackages[0]?.monthlyFee ?? 0)}
                    disabled={promoApplyLoading || purchasing || !promoCode.trim()}
                    className="px-5 py-2.5 text-sm font-semibold bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:pointer-events-none transition-colors shrink-0"
                  >
                    {promoApplyLoading ? 'Applying...' : 'Apply'}
                  </button>
                )}
              </div>
            </div>
            {promoError && <p className="text-sm text-red-600 font-medium">{promoError}</p>}
            {promoSuccess && <p className="text-sm text-green-700 font-semibold">{promoSuccess}</p>}
            {promoApplied && appliedPromo && (
              <div className="text-sm text-gray-600 space-y-0.5">
                <p>
                  {appliedPromo.applicableTo === 'one_time' && (
                    appliedPromo.discountType === 'percentage'
                      ? `You save ${appliedPromo.discountValue}% on the one-time price.`
                      : `You save $${appliedPromo.discountValue.toFixed(2)} on the one-time price.`
                  )}
                  {appliedPromo.applicableTo === 'subscription' && (
                    appliedPromo.discountType === 'percentage'
                      ? `You save ${appliedPromo.discountValue}% on maintenance.`
                      : `You save $${appliedPromo.discountValue.toFixed(2)} on maintenance.`
                  )}
                  {appliedPromo.applicableTo === 'both' && (
                    appliedPromo.discountType === 'percentage'
                      ? `You save ${appliedPromo.discountValue}% on one-time and maintenance.`
                      : `You save $${appliedPromo.discountValue.toFixed(2)} on one-time and maintenance.`
                  )}
                  {appliedPromo.subscriptionDiscountMonths != null && appliedPromo.subscriptionDiscountMonths > 0 && (appliedPromo.applicableTo === 'subscription' || appliedPromo.applicableTo === 'both') && (
                    <span> Discount applies for the first {appliedPromo.subscriptionDiscountMonths} months of maintenance; then full price.</span>
                  )}
                  {' '}Final price at checkout for your selected plan.
                </p>
                <p>
                  <button type="button" onClick={handleClearPromo} className="text-green-600 underline hover:no-underline">Use a different code</button>
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className={`max-w-[1400px] mx-auto w-full flex-1 flex flex-col ${isDisabled ? "pointer-events-none opacity-60" : ""}`}>
        {/* Current plan banner */}
        {showCurrentPlanBanner && (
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
                {userPlanDetails?.subscription?.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-lg transition-colors flex-shrink-0"
                  >
                    <XCircle className="w-3.5 h-3.5 text-red-600" />
                    Cancel subscription
                  </button>
                )}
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
              {showCurrentPlanBanner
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
                    <div className="plan-price-container flex flex-col items-center gap-0.5">
                      {!promoApplied ? (
                        <div className="flex flex-wrap items-baseline justify-center gap-1">
                          <span className="text-3xl font-bold">${pkg.price}</span>
                          <span className="text-white/70 text-xs">one-time</span>
                        </div>
                      ) : (() => {
                        const { displayDiscount, displayFinalPrice } = getDisplayDiscount(pkg.price);
                        const hasDiscount = displayDiscount > 0;
                        return hasDiscount ? (
                          <div className="animate-promo-price-pop flex flex-col items-center gap-0.5 w-full">
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              <span className="text-lg text-white/80 line-through font-medium">${pkg.price}</span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-400/90 text-green-900">Discount</span>
                            </div>
                            <div className="flex flex-wrap items-baseline justify-center gap-1">
                              <span className="text-3xl font-bold text-green-300">
                                ${displayFinalPrice.toFixed(displayFinalPrice % 1 === 0 ? 0 : 2)}
                              </span>
                              <span className="text-white/70 text-xs">one-time</span>
                            </div>
                            <p className="text-xs font-medium text-green-200 mt-0.5">You saved ${displayDiscount.toFixed(2)}</p>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-baseline justify-center gap-1">
                            <span className="text-3xl font-bold">${pkg.price}</span>
                            <span className="text-white/70 text-xs">one-time</span>
                          </div>
                        );
                      })()}
                    </div>
                    {pkg.monthlyFee > 0 && (
                      <p className="text-[11px] text-white/80 mt-1">
                        {promoApplied && appliesToSubscription ? (() => {
                          const { displayFinalPrice, displayDiscount } = getDisplayDiscountSubscription(pkg.monthlyFee);
                          const hasSubDiscount = displayDiscount > 0;
                          return hasSubDiscount ? (
                            <>
                              + <span className="line-through">${pkg.monthlyFee}</span> ${displayFinalPrice.toFixed(displayFinalPrice % 1 === 0 ? 0 : 2)}/mo maintenance
                            </>
                          ) : (
                            <>+ ${pkg.monthlyFee}/mo maintenance</>
                          );
                        })() : (
                          <>+ ${pkg.monthlyFee}/mo maintenance</>
                        )}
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
              <div className="text-xs text-amber-700 leading-relaxed space-y-1">
                <p className="font-semibold mb-1">Package Features Overview:</p>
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
        )}
      </div>
    </div>
  );
};

export default PricingPlans;
