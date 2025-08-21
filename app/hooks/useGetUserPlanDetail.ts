'use client'
import React from "react";
import appServiceInstance from "../services/AppServices";
import { useAppDispatch } from "../store/hooks";
import { setUserPlan } from "../store/reducers/life.reducer";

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
