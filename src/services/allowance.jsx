import { baseInstance } from "./api";

export const fetchRegularAllowance = async (csn, signal) => {
  const { data } = await baseInstance.get("/allowance/monthly/" + csn, { signal });
  if (data?.success !== true || !Array.isArray(data.response)) throw new Error("정기 용돈을 확인할 수 없습니다.");
  return data.response;
};

export const fetchAllowanceRequest = async (csn) => {
  try {
    const response = await baseInstance.get(`/allowance/history/temporal/${csn}`);

    if (response.data.success) {
      return response.data.response;
    } else {
      return response.data.error.message;
    }
  } catch (error) {
    throw error;
  }
};

export const createDecision = async (id, accept) => {
  try {
    const response = await baseInstance.post(`/allowance/temporal?tempId=${id}&accept=${accept}`);

    const data = response.data;
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchAllowanceHistory = async (year, month, csn) => {
  try {
    const response = await baseInstance.get(`/allowance/history?year=${year}&month=${month}&csn=${csn}`);

    if (response.data.success) {
      return response.data.response;
    } else {
      return response.data.error.message;
    }
  } catch (error) {
    throw error;
  }
};

async function regularCommand(method, path, config) {
  const { data } = await baseInstance({ method, url: path, ...config });
  if (data?.success !== true) throw new Error(data?.error?.message || "정기 용돈을 저장할 수 없습니다.");
  return data.response;
}

export const createRegularAllowance = (data) => regularCommand("post", "/allowance/monthly", { data });

export const updateRegularAllowance = (data) => regularCommand("post", "/allowance/monthly/change", { data });

export const deleteRegularAllowance = (monthlyId, csn) => regularCommand("delete", "/allowance", { params: { monthlyId, csn } });
