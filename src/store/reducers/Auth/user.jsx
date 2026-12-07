import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isLoggedIn: false,
  userInfo: {
    name: null,
    profileId: null,
    sn: null,
    familyInfo: [],
  },
  accessToken: null,
  refreshToken: null,
  selectedChildSn: null,
  selectedChildName: null,
  clickedChildSn: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    loginSuccess(state, action) {
      if (String(state.userInfo?.sn) !== String(action.payload.userInfo?.sn)) {
        state.selectedChildSn = null;
        state.selectedChildName = null;
        state.clickedChildSn = null;
      }
      state.isLoggedIn = true;
      state.userInfo = action.payload.userInfo;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
    },
    logout() {
      return initialState;
    },
    setActiveChild(state, action) {
      state.selectedChildSn = action.payload?.serial ?? null;
      state.selectedChildName = action.payload?.name ?? null;
    },
    setLinkedChildren(state, action) {
      if (String(state.userInfo?.sn) === action.payload.viewerId) {
        state.userInfo.familyInfo = action.payload.children;
      }
    },
    setSelectedChildSn(state, action) {
      state.selectedChildSn = action.payload;
    },
    setSelectedChildName(state, action) {
      state.selectedChildName = action.payload;
    },
    setClickedChildSn(state, action) {
      state.clickedChildSn = action.payload;
    },
    removeChild(state, action) {
      const removedId = String(action.payload);
      state.userInfo.familyInfo = (state.userInfo.familyInfo || []).filter(
        (member) => String(member.sn) !== removedId,
      );
      if (String(state.selectedChildSn) === removedId) {
        state.selectedChildSn = null;
        state.selectedChildName = null;
      }
    },
  },
});

export const {
  loginSuccess,
  logout,
  setActiveChild,
  setLinkedChildren,
  setSelectedChildSn,
  setSelectedChildName,
  setClickedChildSn,
  removeChild,
} = userSlice.actions;

export default userSlice.reducer;
