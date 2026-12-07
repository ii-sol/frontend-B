import { baseInstance } from "./api";

export async function readSharedGoals(childId, signal) {
  const { data } = await baseInstance.get("/v2/education/goals", { params: { childId }, signal });
  if (data?.success !== true || !Array.isArray(data.response)) {
    throw new Error("저축 목표를 확인할 수 없습니다.");
  }
  return data.response.filter((goal) => goal?.shared === true && goal.archived === false);
}
