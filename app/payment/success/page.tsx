"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import useGetUserPlanDetail from '@/app/hooks/useGetUserPlanDetail';
import { useAppDispatch } from '@/app/store/hooks';
import { setUserPlan } from '@/app/store/reducers/life.reducer';
import { updateUserDataInLocalStorage } from '@/app/utils/localStorageHelpers';

const PaymentSuccessPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { data, loading, refetch } = useGetUserPlanDetail();
  const [displayData, setDisplayData] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleGoToProfileSettings = () => {
    router.push('/profile-settings');
  };


  // Immediately update localStorage with the latest data and force refresh
  useEffect(() => {
    const initializePaymentSuccess = async () => {
      // First, try to get fresh data from API
      setIsRefreshing(true);
      try {
        await refetch();
      } catch (error) {
        console.error('Error refreshing data:', error);
      } finally {
        setIsRefreshing(false);
      }
    };

    // Start immediately, no delay
    initializePaymentSuccess();
  }, []);

  useEffect(() => {
    if (data) {
      setDisplayData(data);
      const plan = data.activePlan ?? data.subscription?.package;
      if (plan) dispatch(setUserPlan(plan));
      try {
        updateUserDataInLocalStorage(data);
      } catch {
        // localStorage may be full or disabled (e.g. private mode) - non-fatal
      }
    }
  }, [data, dispatch]);

  // If no fresh data is available, use localStorage data immediately
  useEffect(() => {
    if (!data && !loading && !isRefreshing) {
      try {
        const raw = typeof window !== 'undefined' ? localStorage.getItem('userData') : null;
        if (raw) {
          const parsed = JSON.parse(raw);
          setDisplayData(parsed);
          const plan = parsed.activePlan ?? parsed.subscription?.package;
          if (plan) dispatch(setUserPlan(plan));
        }
      } catch {
        // Ignore parse or localStorage errors
      }
    }
  }, [data, loading, isRefreshing, dispatch]);

  if (loading || isRefreshing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-lg text-gray-600">
          {isRefreshing ? 'Refreshing your plan details...' : 'Loading your plan details...'}
        </p>
      </div>
    );
  }

  // Use displayData if available, otherwise fall back to data
  const currentData = displayData || data;

  if (!currentData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-lg text-gray-600">Unable to load plan details. Please try refreshing the page.</p>
      </div>
    );
  }

  const activePlan = currentData.activePlan ?? currentData.subscription?.package;
  const purchaseHistory = currentData.purchaseHistory ?? currentData.subscription?.packageHistory;
  const purchase = Array.isArray(purchaseHistory) ? purchaseHistory[purchaseHistory.length - 1] : null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-2xl transform transition duration-300 hover:scale-105">
        <div className="flex flex-col items-center">
          {/* Success Icon */}
          <div className="mx-auto h-24 w-24 text-green-500">
            <svg
              className="w-full h-full"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Payment Successful!
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Thank you for your purchase. Your transaction has been completed successfully.
          </p>
        </div>

        {/* Plan Details - only when we have plan info */}
        {activePlan && (
        <div className="mt-6 bg-gray-100 p-4 rounded-md shadow-inner">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Your Plan Details</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li><strong>Plan Name:</strong> {activePlan.name ?? '—'}</li>
            <li><strong>Price:</strong> ${activePlan.price ?? '—'}</li>
            <li><strong>Status:</strong> {activePlan?.status ?? 'active'}</li>
            <li><strong>Purchase Date:</strong> {purchase?.purchasedAt ? new Date(purchase.purchasedAt).toLocaleDateString() : (purchase?.date ? new Date(purchase.date).toLocaleDateString() : 'N/A')}</li>
            {activePlan.features?.length > 0 && (
            <li>
              <strong>Features:</strong>
              <ul className="list-disc ml-5">
                {activePlan.features.map((feature: string, idx: number) => (
                  <li key={idx}>{typeof feature === 'string' ? feature : String(feature)}</li>
                ))}
              </ul>
            </li>
            )}
          </ul>
        </div>
        )}

        {/* CTA Button */}
        <div className="mt-8 space-y-6">
          <button
            onClick={handleGoToProfileSettings}
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-200 ease-in-out transform hover:-translate-y-1 hover:shadow-lg"
          >
            Go to Profile Settings
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Need help?{' '}
            <a href="/contact-us" className="font-medium text-indigo-600 hover:text-indigo-500">
              Contact Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
