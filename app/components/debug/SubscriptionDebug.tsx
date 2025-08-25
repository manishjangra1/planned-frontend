'use client';

import React, { useState, useEffect } from 'react';
import { useSubscriptionStatus } from '@/app/hooks/useSubscriptionStatus';
import { usePackageFeatures } from '@/app/hooks/usePackageFeatures';
import { useAppSelector } from '@/app/store/hooks';
import { getUserInfoData, getUserPlan } from '@/app/store/reducers/life.selector';
import packageServiceInstance from '@/app/services/packageService';

const SubscriptionDebug: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [apiData, setApiData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const subscriptionStatus = useSubscriptionStatus();
  const { features, currentPlan: packageCurrentPlan, loading: featuresLoading } = usePackageFeatures();
  const userInfo = useAppSelector(getUserInfoData);
  const userPlan = useAppSelector(getUserPlan);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchApiData = async () => {
    setLoading(true);
    try {
      const subscription = await packageServiceInstance.getCurrentSubscription();
      setApiData({ subscription, timestamp: new Date().toISOString() });
    } catch (error) {
      setApiData({ error: error?.message || 'Failed to fetch', timestamp: new Date().toISOString() });
    }
    setLoading(false);
  };

  if (process.env.NODE_ENV === 'production' || !mounted) {
    return null; // Hide in production or during SSR
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="bg-blue-600 text-white px-3 py-2 rounded-lg text-xs font-mono hover:bg-blue-700"
      >
        DEBUG: Subscription
      </button>
      
      {isVisible && (
        <div className="absolute bottom-12 right-0 bg-white border border-gray-300 rounded-lg shadow-xl p-4 w-96 max-h-96 overflow-auto text-xs font-mono">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-sm">Subscription Debug</h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-green-600">Subscription Status Hook:</h4>
              <pre className="bg-gray-100 p-2 rounded mt-1 text-xs overflow-x-auto">
                {JSON.stringify(subscriptionStatus, null, 2)}
              </pre>
            </div>
            
            <div>
              <h4 className="font-semibold text-blue-600">Package Features Hook:</h4>
              <pre className="bg-gray-100 p-2 rounded mt-1 text-xs overflow-x-auto">
                {JSON.stringify({
                  features,
                  currentPlan: packageCurrentPlan,
                  loading: featuresLoading
                }, null, 2)}
              </pre>
            </div>
            
            <div>
              <h4 className="font-semibold text-purple-600">Redux State:</h4>
              <pre className="bg-gray-100 p-2 rounded mt-1 text-xs overflow-x-auto">
                {JSON.stringify({
                  userInfo: userInfo ? { 
                    role: userInfo.role,
                    name: userInfo.name,
                    _id: userInfo._id
                  } : null,
                  userPlan
                }, null, 2)}
              </pre>
            </div>
            
            <div>
              <button
                onClick={fetchApiData}
                disabled={loading}
                className="bg-orange-600 text-white px-2 py-1 rounded text-xs hover:bg-orange-700 disabled:opacity-50"
              >
                {loading ? 'Fetching...' : 'Fetch API Data'}
              </button>
              {apiData && (
                <div className="mt-2">
                  <h4 className="font-semibold text-orange-600">API Response:</h4>
                  <pre className="bg-gray-100 p-2 rounded mt-1 text-xs overflow-x-auto">
                    {JSON.stringify(apiData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionDebug;