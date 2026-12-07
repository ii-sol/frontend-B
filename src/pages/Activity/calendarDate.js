const seoulDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateLabel = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "UTC",
  month: "long",
  day: "numeric",
  weekday: "long",
});
const longDateLabel = new Intl.DateTimeFormat("ko-KR", { timeZone: "UTC", dateStyle: "long" });

export function todayInSeoul() {
  return seoulCalendarDate(new Date());
}

export function seoulCalendarDate(date) {
  return seoulDate.format(date);
}

export function isCalendarDate(value) {
  if (!/^\d{4}-(?:0[1-9]|1[0-2])-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function normalizeSeoulDate(value) {
  if (isCalendarDate(value)) return value;
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(value))) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? seoulCalendarDate(date) : "";
}

export function isCalendarMonth(value) {
  return /^[1-9]\d{3}-(?:0[1-9]|1[0-2])$/.test(value);
}

export function monthLabel(month) {
  const [year, number] = month.split("-").map(Number);
  return year + "년 " + number + "월";
}

export function dayLabel(date) {
  return dateLabel.format(new Date(date + "T00:00:00Z"));
}

export function fullDateLabel(date) {
  return longDateLabel.format(new Date(date + "T00:00:00Z"));
}

export function monthCells(month) {
  const [year, number] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, number - 1, 1));
  const pads = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return [
    ...Array(pads).fill(null),
    ...Array.from({ length }, (_, index) => month + "-" + String(index + 1).padStart(2, "0")),
  ];
}

export function nextMonth(month, offset) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}
