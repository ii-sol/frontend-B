import { baseInstance } from "./api";

async function readMission(path, signal, params) {
  const { data } = await baseInstance.get(path, { signal, params });
  if (data?.success !== true || data.response == null) throw new Error("미션을 확인할 수 없습니다.");
  return data.response;
}

export function fetchMissionDetail(id, signal) {
  return readMission("/missions/" + id, signal);
}

export function fetchMissions(sn, status) {
  return readMission("/missions/" + sn + "/filter", undefined, { status });
}

export function fetchPendingMissions(sn, signal) {
  return readMission("/missions/" + sn + "/pending", signal);
}

export function fetchOngoingMissions(sn, signal) {
  return readMission("/missions/" + sn + "/ongoing", signal);
}

export function fetchMissionHistory(sn, year, month, status, signal) {
  const filter = status === 1 ? 4 : status === 2 ? 5 : undefined;
  return readMission("/missions/" + sn + "/history", signal, { year, month, status: filter });
}

export const createMissionRequest = async (data) => {
  try {
    const response = await baseInstance.post(`/missions`, data);

    return response.data.response;
  } catch (error) {
    throw error;
  }
};

export async function acceptMissionRequest(request) {
  const { data } = await baseInstance.put("/missions", request);
  if (data?.success !== true || String(data.response?.id) !== String(request.id)) {
    throw new Error("미션 처리 결과를 확인할 수 없습니다.");
  }
  return data.response;
}
