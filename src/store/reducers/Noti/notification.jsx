import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchNoti as requestList, deleteNoti as requestDeletion } from "../../../services/notifications";

export const fetchNoti = createAsyncThunk(
  "notification/fetchNoti",
  (_, { signal }) => requestList(signal),
);

export const deleteNoti = createAsyncThunk(
  "notification/deleteNoti",
  (id) => requestDeletion(id),
  { condition: (_, { getState }) => !getState().noti.deleting },
);

const initialState = {
  functionCode: 0,
  noti: [],
  status: "loading",
  deleting: false,
  deletionFailed: false,
};

const notiSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    resetNotifications() { return initialState; },
    setFunctionCode(state, action) { state.functionCode = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNoti.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.status = "loading";
      })
      .addCase(fetchNoti.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.status = "ready";
        state.noti = action.payload;
      })
      .addCase(fetchNoti.rejected, (state, action) => {
        if (state.requestId === action.meta.requestId) state.status = "error";
      })
      .addCase(deleteNoti.pending, (state, action) => {
        state.deletionId = action.meta.requestId;
        state.deleting = true;
        state.deletionFailed = false;
      })
      .addCase(deleteNoti.fulfilled, (state, action) => {
        if (state.deletionId !== action.meta.requestId) return;
        state.deleting = false;
        state.noti = action.meta.arg == null ? []
          : state.noti.filter((item) => item.notificationSerialNumber !== action.meta.arg);
      })
      .addCase(deleteNoti.rejected, (state, action) => {
        if (state.deletionId !== action.meta.requestId) return;
        state.deleting = false;
        state.deletionFailed = true;
      });
  },
});

export const { resetNotifications, setFunctionCode } = notiSlice.actions;
export default notiSlice.reducer;
