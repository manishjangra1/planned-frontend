import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface WillByWillState {
  userinfo: any | null;
  role: string | null;
  userPlan: any | null;
}

const initialState: WillByWillState = {
  userinfo: null,
  role: null,
  userPlan: null
};

export const lifeReducer = createSlice({
  name: "life",
  initialState,
  reducers: {

    // user info
    setUserInfo: (state, action: PayloadAction<any>) => {
      state.userinfo = action.payload;
    },

    // role
    setRole: (state, action: PayloadAction<string>) => {
      state.role = action.payload;
    },

    // userPlans
    setUserPlan: (state, action: PayloadAction<any>) => {
      state.userPlan = action.payload;
    }
  },
});

export const { setUserInfo, setRole, setUserPlan } = lifeReducer.actions;

export default lifeReducer.reducer;
