'use client'
import React from "react";
import appServiceInstance from "../services/AppServices";
import { useAppDispatch } from "../store/hooks";
import { setUserPlan } from "../store/reducers/life.reducer";
import { updateUserDataInLocalStorage } from "../utils/localStorageHelpers";

const useGetUserPlanDetail = () => {
  const dispatch = useAppDispatch();
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<any>(null);

  const fetchUserPlanDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await appServiceInstance.getUserPlanDetails();
      if (response?.status === 200) {
        setData(response.data.data);
        dispatch(setUserPlan(response.data.data.activePlan));
        
        // Update localStorage with the latest user plan data
        console.log('useGetUserPlanDetail - API response:', response.data.data);
        updateUserDataInLocalStorage(response.data.data);
      } else {
        setError(new Error("Unexpected response format"));
      }
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await appServiceInstance.getUserPlanDetails();
        if (isMounted && response?.status === 200) {
          setData(response.data.data);
          dispatch(setUserPlan(response.data.data));
          
          // Update localStorage with the latest user plan data
          console.log('useGetUserPlanDetail useEffect - API response:', response.data.data);
          updateUserDataInLocalStorage(response.data.data);
        }
      } catch (err) {
        if (isMounted) setError(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  return {
    data,
    loading,
    error,
    refetch: fetchUserPlanDetails,
  };
};

export default useGetUserPlanDetail;
