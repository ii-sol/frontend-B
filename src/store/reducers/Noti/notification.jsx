import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// The authenticated API reads the store at request time. Defer loading it until the store exists.
const loadNotificationApi = () => import("../../../services/notifications");

export const fetchNoti = createAsyncThunk(
  "notification/fetchNoti",
  async (_, { signal }) => (await loadNotificationApi()).fetchNoti(signal),
  { condition: (owner, { getState }) => {
    const state = getState().noti;
    return owner != null && owner === state.owner && !state.deleting && Object.keys(state.reading).length === 0;
  } },
);

export const deleteNoti = createAsyncThunk(
  "notification/deleteNoti",
  async ({ id }) => (await loadNotificationApi()).deleteNoti(id),
  { condition: ({ owner }, { getState }) => owner === getState().noti.owner && !getState().noti.deleting },
);

export const readNoti = createAsyncThunk(
  "notification/readNoti",
  async ({ id }) => (await loadNotificationApi()).markNotiRead(id),
  { condition: ({ owner, id }, { getState }) => {
    const state = getState().noti;
    return owner === state.owner && !state.deleting && !state.reading[id];
  } },
);

const initialState = {
  owner: null,
  functionCode: 0,
  noti: [],
  hasLoaded: false,
  status: "loading",
  requestId: null,
  refreshing: false,
  deleting: false,
  deletionFailed: false,
  reading: {},
  readFailed: false,
  arrival: null,
};

const notiSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    setNotificationOwner(state, action) {
      if (state.owner !== action.payload) return { ...initialState, owner: action.payload };
    },
    setFunctionCode(state, action) { state.functionCode = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNoti.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.refreshing = true;
        if (!state.hasLoaded) state.status = "loading";
      })
      .addCase(fetchNoti.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        if (state.hasLoaded) {
          const known = new Set(state.noti.map(({ notificationSerialNumber }) => notificationSerialNumber));
          const arrivals = action.payload.filter((item) => !item.readAt && !known.has(item.notificationSerialNumber));
          if (arrivals.length) state.arrival = { id: action.meta.requestId, count: arrivals.length };
        }
        state.status = "ready";
        state.noti = action.payload;
        state.hasLoaded = true;
        state.refreshing = false;
      })
      .addCase(fetchNoti.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.refreshing = false;
        if (!action.meta.aborted) state.status = "error";
      })
      .addCase(deleteNoti.pending, (state, action) => {
        state.deletionId = action.meta.requestId;
        state.deleting = true;
        state.deletionFailed = false;
        state.requestId = null;
        state.refreshing = false;
      })
      .addCase(deleteNoti.fulfilled, (state, action) => {
        if (state.deletionId !== action.meta.requestId) return;
        const { id } = action.meta.arg;
        state.deleting = false;
        state.noti = id === null ? state.noti.filter(({ actionRequired }) => actionRequired === true)
          : state.noti.filter((item) => item.notificationSerialNumber !== id);
      })
      .addCase(deleteNoti.rejected, (state, action) => {
        if (state.deletionId !== action.meta.requestId) return;
        state.deleting = false;
        state.deletionFailed = true;
      })
      .addCase(readNoti.pending, (state, action) => {
        state.reading[action.meta.arg.id] = action.meta.requestId;
        state.readFailed = false;
        state.requestId = null;
        state.refreshing = false;
      })
      .addCase(readNoti.fulfilled, (state, action) => {
        const { id } = action.meta.arg;
        if (state.reading[id] !== action.meta.requestId) return;
        delete state.reading[id];
        const notice = state.noti.find(({ notificationSerialNumber }) => notificationSerialNumber === id);
        if (notice) notice.readAt = action.payload;
      })
      .addCase(readNoti.rejected, (state, action) => {
        const { id } = action.meta.arg;
        if (state.reading[id] !== action.meta.requestId) return;
        delete state.reading[id];
        state.readFailed = true;
      });
  },
});

export const { setNotificationOwner, setFunctionCode } = notiSlice.actions;
export default notiSlice.reducer;
