import { RootState } from '../store';

export const getUserInfoData = (state: RootState) => state.lifeReducer.userinfo;
export const getRole = (state: RootState) => state.lifeReducer.role;
export const getUserPlan = (state: RootState) => state.lifeReducer.userPlan;


// export const getRegistorData = (state: RootState) => state.willStateReducer.registorInfo;


