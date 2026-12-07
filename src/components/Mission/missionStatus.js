const statuses = { 1: "보호자 응답 대기", 2: "자녀 응답 대기", 3: "진행 중", 4: "완료", 5: "취소", 6: "완료 확인 대기" };
const rewards = { PENDING: "보상 지급 중", FAILED: "지급 확인 필요", PAID: "보상 지급 완료" };

export function missionStatusLabel({ status, rewardStatus }) {
  return rewards[rewardStatus] ?? statuses[status] ?? "상태 확인 중";
}

export function missionDecisionNotice(answer, mission) {
  if (!answer) return "미션을 다시 진행 중으로 바꿨어요.";
  if (mission.rewardStatus === "PENDING") return "완료를 확인했어요. 지급 상태는 미션 상세에서 볼 수 있어요.";
  if (mission.rewardStatus === "PAID") return "미션 보상을 지급했어요.";
  if (mission.rewardStatus === "FAILED") return "보호자 계좌에서 보상 지급에 필요한 잔액을 확인해 주세요.";
  return "미션을 완료 처리했어요.";
}
