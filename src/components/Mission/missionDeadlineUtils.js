export const NO_MISSION_DEADLINE = "완료일 없음";

const koreanDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});

export function calendarDateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function dateKeyToCalendarDate(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return calendarDateKey(date) === key ? date : null;
}

export function missionDeadlineTimestamp(key) {
  if (key === NO_MISSION_DEADLINE) return null;
  if (!dateKeyToCalendarDate(key)) return undefined;
  return Date.parse(`${key}T23:59:59+09:00`);
}

export function missionDeadlineLabel(key) {
  const timestamp = missionDeadlineTimestamp(key);
  if (timestamp === null) return NO_MISSION_DEADLINE;
  return timestamp === undefined ? "" : koreanDate.format(timestamp);
}
