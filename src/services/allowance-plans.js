import { baseInstance } from "./api";

const endpoint = "/v2/allowance-plans";

async function read(path, signal, params) {
  const { data } = await baseInstance.get(path, { signal, params });
  if (data?.success !== true || data.response == null) {
    throw new Error("정기 용돈 약정을 확인할 수 없습니다.");
  }
  return data.response;
}

export async function readAllowancePlans(childId, parentId, page, size, signal) {
  const plans = await read(endpoint, signal, { childId, page, size });
  if (!Array.isArray(plans) || plans.some((plan) => !isLinkedPlan(plan, childId, parentId))) {
    throw new Error("선택한 자녀의 정기 용돈 약정을 확인할 수 없습니다.");
  }
  return plans;
}

export async function readAllowanceOccurrences(planId, childId, parentId, signal) {
  const value = await read(endpoint + "/" + encodeURIComponent(planId) + "/occurrences", signal);
  if (!isLinkedPlan(value, childId, parentId) || String(value.planId) !== planId || !Array.isArray(value.occurrences)) {
    throw new Error("선택한 자녀의 지급 회차를 확인할 수 없습니다.");
  }
  return value.occurrences;
}

function isLinkedPlan(plan, childId, parentId) {
  return plan != null && /^[1-9]\d{0,9}$/.test(String(plan.planId))
    && String(plan.childId) === childId && String(plan.parentId) === String(parentId);
}
