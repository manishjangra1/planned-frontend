// hooks/useFeatureAccess.ts

import { useAppSelector } from "../store/hooks";
import { getUserPlanName } from "../store/reducers/life.selector";
import { planFeatureAccess } from "../utils/planAccess";

export function useFeatureAccess() {
  const userPlan = useAppSelector(getUserPlanName) ?? 'Free'; // fallback to 'Free'

  const canUse = (feature?: keyof typeof planFeatureAccess['Free']) => {
    if (!feature) return true; // allow if feature isn't specified
    return planFeatureAccess[userPlan]?.includes(feature);
  };

  return { canUse, currentPlan: userPlan };
}
