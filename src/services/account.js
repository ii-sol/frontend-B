import { baseInstance } from "./api";

export const fetchMyAccount = async (signal) => {
  const { data } = await baseInstance.get("/account/3", { signal });
  if (data?.success !== true || !data.response) throw new Error("계좌를 확인할 수 없습니다.");
  return data;
};

export const fetchInvestAccount = async (csn) => {
  const baseUrl = `/account/find/${csn}`;
  try {
    const response = await baseInstance.get(baseUrl);
    const data = response.data;
    return data;
  } catch (err) {
    console.error(err);
  }
};

export const fetchHistory = async (year, month, status) => {
  try {
    const response = await baseInstance.get(
      `/account/history?year=${year}&month=${month}&status=${status}`
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchChildHistory = async (csn, year, month, status) => {
  try {
    const response = await baseInstance.get(
      `/account/find/history?csn=${csn}&year=${year}&month=${month}&status=${status}`
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
