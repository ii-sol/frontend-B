import { baseInstance } from "./api";

function response({ data }) {
  if (data?.success !== true || data.response == null) throw new Error("용돈 요청을 확인할 수 없습니다.");
  return data.response;
}

const endpoint = "/v2/allowance/requests";

export async function readAllowanceRequests(childId, page, size, signal) {
  return response(await baseInstance.get(endpoint, { params: { childId, page, size }, signal }));
}

export async function readAllowanceRequest(id, signal) {
  return response(await baseInstance.get(endpoint + "/" + encodeURIComponent(id), { signal }));
}

export async function decideAllowanceRequest(id, approve) {
  return response(await baseInstance.post(endpoint + "/" + encodeURIComponent(id) + "/decisions", { approve }));
}
