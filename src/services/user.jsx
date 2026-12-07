import { baseInstance } from "./api";
import { setCookie } from "./cookie";

export const join = async (userData, signal) => {
  const { data } = await baseInstance.post("/auth/join", userData, { signal });
  if (data?.success !== true) throw new Error("Incomplete registration response");
  return data.response;
};

export const login = async (phoneNum, accountInfo, signal) => {
  try {
    const response = await baseInstance.post("/auth/login", {
      phoneNum,
      accountInfo,
    }, { signal });

    const accessToken = response.headers.authorization;
    const refreshToken = response.headers.get("refresh-token");
    const userInfo = response.data.response;
    if (response.data.success !== true || !accessToken || !refreshToken || !userInfo) {
      throw new Error("Incomplete sign-in response");
    }

    setCookie("accessToken", accessToken, { path: "/" });
    setCookie("refreshToken", refreshToken, { path: "/" });

    return { userInfo, accessToken, refreshToken };
  } catch (error) {
    throw error;
  }
};

export const checkPhoneNum = async (phoneNum, signal) => {
  const { data } = await baseInstance.post("/auth/useful-phone", { phoneNum }, { signal });
  return data?.success === true && data.response === true;
};

export const fetchUserInfo = async (sn, signal) => {
  try {
    const response = await baseInstance.get(`/users/${sn}`, { signal });

    return response.data.response;
  } catch (error) {
    throw error;
  }
};

export const updateUserInfo = async (accessToken, newData) => {
  try {
    const response = await baseInstance.put(`/users`, newData, {
      headers: {
        Authorization: accessToken,
      },
    });
    return response.data.response;
  } catch (error) {
    throw error;
  }
};

export const deleteChild = async (childSn) => {
  try {
    const response = await baseInstance.delete(`/users/${childSn}`);
    return response.data.response;
  } catch (error) {
    throw error;
  }
};

export const fetchChildManagementInfo = async (childSn, signal) => {
  const { data } = await baseInstance.get("/users/child-manage/" + childSn, { signal });
  if (data?.success !== true || !data.response) throw new Error("자녀 관리 정보를 확인할 수 없습니다.");
  return data.response;
};

export const updateChildManagementInfo = async (newData) => {
  try {
    const response = await baseInstance.put(`/users/child-manage`, newData);

    return response.data.response;
  } catch (error) {
    throw error;
  }
};

export const readLinkedChildren = async (signal) => {
  const { data } = await baseInstance.get("/users/my-family", { signal });
  if (data?.success !== true || !Array.isArray(data.response)) throw new Error("연결된 자녀를 확인할 수 없습니다.");
  return [...new Map(data.response
    .filter((member) => /^[1-9]\d*$/.test(String(member?.sn)))
    .map((member) => [String(member.sn), {
      ...member, id: String(member.sn), serial: member.sn, name: member.name || "연결 자녀",
    }])).values()];
};
