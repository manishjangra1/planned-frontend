import { RootState } from '../store';

// Coarse selectors (prefer granular selectors below to avoid unnecessary re-renders)
export const getUserInfoData = (state: RootState) => state.lifeReducer.userinfo;
export const getRole = (state: RootState) => state.lifeReducer.role;
export const getUserPlan = (state: RootState) => state.lifeReducer.userPlan;

// Granular user info selectors
export const getUserName = (state: RootState) => state.lifeReducer.userinfo?.name as string | undefined;
export const getUserEmail = (state: RootState) => state.lifeReducer.userinfo?.email as string | undefined;
export const getUserId = (state: RootState) => state.lifeReducer.userinfo?.id as string | undefined;
export const getUserRole = (state: RootState) => state.lifeReducer.userinfo?.role;
export const getUserPhoneNumber = (state: RootState) => state.lifeReducer.userinfo?.phoneNumber as string | undefined;
export const getUserPermissions = (state: RootState) => state.lifeReducer.userinfo?.permissions;

// Granular plan selectors
export const getUserPlanName = (state: RootState) => state.lifeReducer.userPlan?.name as string | undefined;
export const getUserPlanId = (state: RootState) => state.lifeReducer.userPlan?._id as string | undefined;
export const getActivePlan = (state: RootState) => state.lifeReducer.userPlan?.activePlan;
export const getActivePlanId = (state: RootState) => state.lifeReducer.userPlan?.activePlan?._id as string | undefined;
export const hasActivePlanSelector = (state: RootState) => Boolean(state.lifeReducer.userPlan?._id || state.lifeReducer.userPlan?.activePlan?._id);
