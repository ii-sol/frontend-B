import emptyImage from "~/assets/img/common/empty.svg";
import { useSelector } from "react-redux";
import Item from "./Item";

function displayParts(timestamp) {
  if (Array.isArray(timestamp) && timestamp.length >= 5) {
    const parts = timestamp.slice(0, 5).map((part) => String(part).padStart(2, "0"));
    return { date: parts.slice(0, 3).join("-"), time: parts.slice(3).join(":") };
  }
  const date = typeof timestamp === "string" && /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/.exec(timestamp);
  return date ? { date: date[1], time: date[2] } : { date: "", time: "" };
}

export default function NotiList() {
  const { status, noti, functionCode, deleting } = useSelector((state) => state.noti);
  if (status !== "ready") return null;
  const groups = new Map();
  for (const notice of noti) {
    const code = Number(notice.functionCode);
    if (functionCode !== 0 && (functionCode === 7 ? code !== 1 && code !== 2 : code !== functionCode)) continue;
    const { date, time } = displayParts(notice.createDate ?? notice.createdDate);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push({ notice, time });
  }
  if (!groups.size) return <div className="notification-empty">
    {functionCode === 0 && <img src={emptyImage} alt="" width="72" height="72" />}
    <h2>{functionCode === 0 ? "알림이 없어요" : "이 종류의 알림이 없어요"}</h2>
    {functionCode === 0 && <p>새 알림이 도착하면 이곳에서 확인할 수 있어요.</p>}
  </div>;
  return [...groups.keys()].sort().reverse().map((date) => (
    <section className="notification-group" key={date}>
      <h2>{date || "날짜 미분류"}</h2>
      <ul>{groups.get(date).sort((left, right) => right.time.localeCompare(left.time)).map(({ notice, time }) => (
        <Item key={notice.notificationSerialNumber} notice={notice} time={time} deleting={deleting} />
      ))}</ul>
    </section>
  ));
}
