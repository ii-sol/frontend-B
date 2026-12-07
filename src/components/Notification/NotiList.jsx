import emptyImage from "~/assets/img/common/empty.svg";
import { useSelector } from "react-redux";
import { fullDateLabel, isCalendarDate, todayInSeoul } from "../../pages/Activity/calendarDate";
import { newestNoticeFirst, noticeDateParts } from "../../utils/getNotificationDetails";
import Item from "./Item";

export default function NotiList() {
  const { hasLoaded, noti, functionCode } = useSelector((state) => state.noti);
  if (!hasLoaded) return null;
  const today = todayInSeoul();
  const required = [];
  const groups = new Map();
  for (const notice of noti) {
    const code = Number(notice.functionCode);
    if (functionCode !== 0 && (functionCode === 7 ? code !== 1 && code !== 2 : code !== functionCode)) continue;
    const { date, time } = noticeDateParts(notice.createDate ?? notice.createdDate);
    if (notice.actionRequired === true) {
      required.push({ notice, date, time });
      continue;
    }
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push({ notice, time });
  }
  if (!groups.size && !required.length) return <div className="notification-empty">
    {functionCode === 0 && <img src={emptyImage} alt="" width="72" height="72" />}
    <h2>{functionCode === 0 ? "알림이 없어요" : "이 종류의 알림이 없어요"}</h2>
    {functionCode === 0 && <p>새 알림이 도착하면 이곳에서 확인할 수 있어요.</p>}
  </div>;
  return <>
    {required.length > 0 && <section className="notification-group notification-next" aria-labelledby="notification-next-heading">
      <h2 id="notification-next-heading">처리할 요청 <span>{required.length}건</span></h2>
      <ul>{required.sort(newestNoticeFirst).map(({ notice, date, time }) => (
        <Item key={notice.notificationSerialNumber} notice={notice} time={date === today ? time : [date, time].filter(Boolean).join(" ")} />
      ))}</ul>
    </section>}
    {[...groups.keys()].sort().reverse().map((date) => (
      <section className="notification-group" key={date}>
        <h2>{date === today ? "오늘" : isCalendarDate(date) ? fullDateLabel(date) : "날짜 미분류"}</h2>
        <ul>{groups.get(date).sort((left, right) => right.time.localeCompare(left.time)).map(({ notice, time }) => (
          <Item key={notice.notificationSerialNumber} notice={notice} time={time} />
        ))}</ul>
      </section>
    ))}
  </>;
}
