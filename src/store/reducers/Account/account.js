import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  fetchMyAccount as reqFetchMyAccount,
  fetchInvestAccount as reqFetchInvestAccount,
} from "../../../services/account";
import { logout } from "../Auth/user";

const initialState = {
  accountNum1: null,
  balance1: null, // 용돈
  accountNum2: null,
  balance2: null, // 투자
  accountType: 0,

  receiverAccountNum: null,
  amounts: null,
  status: 1,
  accountStatus: "idle",
  requestId: null,
};

export const fetchMyAccount = createAsyncThunk(
  "account/fetchMyAccount",
  async (_, { signal }) => reqFetchMyAccount(signal),
);

export const fetchInvestAccount = createAsyncThunk(
  "account/fetchInvestAccount",
  async ({ csn }, thunkAPI) => {
    const response = await reqFetchInvestAccount(csn);
    return response;
  }
);

const accountSlice = createSlice({
  name: "account",
  initialState: initialState,
  reducers: {
    setAccountType(state, action) {
      state.accountType = action.payload;
    },
    setReceiverAccountNum(state, action) {
      state.receiverAccountNum = action.payload;
    },
    setAmounts(state, action) {
      state.amounts = action.payload;
    },
    setStatus(state, action) {
      state.status = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyAccount.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.accountStatus = "ready";
        state.accountNum1 = action.payload.response.accountNum;
        state.balance1 = action.payload.response.balance;
      })
      .addCase(fetchMyAccount.pending, (state, action) => {
        state.requestId = action.meta.requestId;
        state.accountStatus = "loading";
        state.accountNum1 = null;
        state.balance1 = null;
      })
      .addCase(fetchMyAccount.rejected, (state, action) => {
        if (state.requestId === action.meta.requestId) state.accountStatus = action.meta.aborted ? "idle" : "error";
      })
      .addCase(fetchInvestAccount.fulfilled, (state, action) => {
        if (action.payload?.response) {
          state.accountNum2 = action.payload.response.accountNum;
          state.balance2 = action.payload.response.balance;
        }
      })
      .addCase(fetchInvestAccount.pending, (state) => {})
      .addCase(fetchInvestAccount.rejected, (state) => {})
      .addCase(logout, () => initialState);
  },
});

export const { setAccountType, setReceiverAccountNum, setAmounts, setStatus } =
  accountSlice.actions;

export default accountSlice.reducer;
