import allowance from "~/assets/img/Noti/allowance.svg";
import etc from "~/assets/img/Noti/etc.svg";
import invest from "~/assets/img/Noti/invest.svg";
import loan from "~/assets/img/Noti/loan.svg";
import mission from "~/assets/img/Noti/mission.svg";

const targetRoutes = {
  ALLOWANCE_REQUEST: "/allowance/requests/",
  LOAN_REQUEST: "/loan/detail/",
  MISSION_REQUEST: "/mission/request/receive/",
  MISSION_COMPLETION: "/mission/request/receive/",
};

export function noticeDateParts(timestamp) {
  if (Array.isArray(timestamp) && timestamp.length >= 5) {
    const parts = timestamp.slice(0, 5).map((part) => String(part).padStart(2, "0"));
    return { date: parts.slice(0, 3).join("-"), time: parts.slice(3).join(":") };
  }
  const date = typeof timestamp === "string" && /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(timestamp);
  return date ? { date: date[1], time: date[2] } : { date: "", time: "" };
}

export function newestNoticeFirst(a, b) {
  return (b.date + b.time).localeCompare(a.date + a.time);
}

export function notificationDestination({ childId, targetId, targetType }, fallback) {
  if (!targetType) return fallback;
  if (!/^[1-9]\d{0,18}$/.test(String(childId))) return null;
  const params = new URLSearchParams({ childId: String(childId) });
  if (targetType === "INVESTMENT_ORDER") {
    if (typeof targetId !== "string" || !/^[a-zA-Z0-9_-]{1,64}$/.test(targetId)) return null;
    params.set("view", "account");
    params.set("orderId", targetId);
    return "/invest?" + params;
  }
  if (!Object.hasOwn(targetRoutes, targetType) || !/^[1-9]\d{0,9}$/.test(String(targetId))) return null;
  return targetRoutes[targetType] + targetId + "?" + params;
}

export const getNotificationDetails = (functionCode) => {
  switch (functionCode) {
    case 1:
      return {
        to: "/mypage",
        type: etc,
        functionText: "회원",
        boxShadowColor: "rgba(123, 123, 123, 0.8)",
      };
    case 2:
      return {
        to: null,
        type: etc,
        functionText: "송금",
        boxShadowColor: "rgba(123, 123, 123, 0.8)",
      };
    case 3:
      return {
        to: "/allowance",
        type: allowance,
        functionText: "용돈",
        boxShadowColor: "rgba(116, 161, 94, 0.8)",
      };
    case 4:
      return {
        to: "/mission",
        type: mission,
        functionText: "미션",
        boxShadowColor: "rgba(201, 193, 0, 0.8)",
      };
    case 5:
      return {
        to: "/loan/main",
        type: loan,
        functionText: "대출",
        boxShadowColor: "rgba(250, 176, 238, 0.8)",
      };
    case 6:
      return {
        to: "/invest",
        type: invest,
        functionText: "투자",
        boxShadowColor: "rgba(255, 94, 94, 0.8)",
      };
    default:
      return {
        to: null,
        type: etc,
        functionText: "기타",
        boxShadowColor: "rgba(123, 123, 123, 0.8)",
      };
  }
};
