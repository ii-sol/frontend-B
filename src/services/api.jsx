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

baseInstance.interceptors.request.use(
  (config) => {
    const accessToken = getCookie("accessToken");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

baseInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.config?.signal?.aborted || error.config?.url === "/auth/login") return Promise.reject(error);
    const statusCode = error.response?.status;
    if (statusCode == 401) {
      const refreshToken = getCookie("refreshToken");
      try {
        if (!refreshToken) {
          removeCookie("accessToken");
          store.dispatch(logout());
          return Promise.reject(error);
        }
        const refreshResponse = await axios.post(`${BASE_URL}/auth/token`, null, {
          headers: {
            "Refresh-Token": `${refreshToken}`,
          },
        });
        if (getCookie("refreshToken") !== refreshToken) return Promise.reject(error);
        const newAccessToken = refreshResponse.headers.authorization;
        setCookie("accessToken", newAccessToken, {
          path: "/",
        });

        store.dispatch(
          loginSuccess({
            userInfo: store.getState().user.userInfo,
            accessToken: newAccessToken,
            refreshToken: refreshToken,
          })
        );

        error.config.headers.Authorization = newAccessToken;

        return axios(error.config);
      } catch (err) {
        if (getCookie("refreshToken") === refreshToken) {
          removeCookie("accessToken");
          removeCookie("refreshToken");
          store.dispatch(logout());
        }
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);
