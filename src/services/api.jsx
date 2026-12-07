import axios from "axios";
import { getCookie, setCookie, removeCookie } from "./cookie";
import { store } from "../store/stores";
import { loginSuccess, logout } from "../store/reducers/Auth/user";

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api";

export const baseInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

let pendingRefresh;

function refreshAccessToken(refreshToken) {
  if (pendingRefresh?.token === refreshToken) return pendingRefresh.promise;
  const promise = axios.post(`${BASE_URL}/auth/token`, null, {
    timeout: baseInstance.defaults.timeout,
    headers: { "Refresh-Token": refreshToken },
  }).then(({ headers, data }) => {
    const accessToken = headers.authorization;
    const userInfo = store.getState().user.userInfo;
    if (getCookie("refreshToken") !== refreshToken || !userInfo?.sn) {
      throw new Error("The sign-in session changed");
    }
    if (data?.success !== true || !accessToken) {
      throw new Error("Incomplete token refresh response");
    }
    setCookie("accessToken", accessToken);
    store.dispatch(loginSuccess({ userInfo, accessToken, refreshToken }));
  }).finally(() => {
    if (pendingRefresh?.promise === promise) pendingRefresh = null;
  });
  pendingRefresh = { token: refreshToken, promise };
  return promise;
}

function endSession(refreshToken) {
  if (getCookie("refreshToken") !== refreshToken) return;
  removeCookie("accessToken");
  removeCookie("refreshToken");
  store.dispatch(logout());
}

baseInstance.interceptors.request.use((config) => {
  const accessToken = getCookie("accessToken");
  config.sessionRefreshToken = getCookie("refreshToken");
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

baseInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    if (error.response?.status !== 401 || !request || request.signal?.aborted
        || request.url?.startsWith("/auth/")) throw error;

    const refreshToken = request.sessionRefreshToken;
    if (getCookie("refreshToken") !== refreshToken) throw error;
    if (!refreshToken || request.sessionRetried) {
      endSession(refreshToken);
      throw error;
    }

    try {
      const currentToken = getCookie("accessToken");
      if (!currentToken || request.headers.Authorization === `Bearer ${currentToken}`) {
        await refreshAccessToken(refreshToken);
      }
    } catch (refreshError) {
      const status = refreshError.response?.status;
      if (status === 400 || status === 401) endSession(refreshToken);
      throw refreshError;
    }

    if (request.signal?.aborted || getCookie("refreshToken") !== refreshToken) throw error;
    return baseInstance({ ...request, sessionRetried: true });
  }
);
