import { LuChevronRight } from "react-icons/lu";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { todayInSeoul } from "../../pages/Activity/calendarDate";
import { newestNoticeFirst, noticeDateParts } from "../../utils/getNotificationDetails";
import Item from "./Item";

export default function HomePendingRequests({ viewer }) {
  const { owner, noti } = useSelector((state) => state.noti);
  if (owner !== String(viewer)) return null;
  const requests = noti.filter(({ actionRequired }) => actionRequired === true);
  if (!requests.length) return null;

  const today = todayInSeoul();
  const previews = requests.map((notice) => ({ ...noticeDateParts(notice.createDate ?? notice.createdDate), notice }))
    .sort(newestNoticeFirst).slice(0, 3);
  return (
    <section className="parent-home-notifications" aria-labelledby="parent-home-notifications-heading">
      <div className="parent-home-section-heading">
        <div className="parent-home-notification-title">
          <h2 id="parent-home-notifications-heading">확인할 요청</h2>
          <span>{requests.length}건</span>
        </div>
        <Link className="parent-home-text-action" to="/notification">알림 전체 보기 <LuChevronRight aria-hidden="true" /></Link>
      </div>
      <ul className="parent-home-notification-list">
        {previews.map(({ notice, date, time }) => (
          <Item key={notice.notificationSerialNumber} notice={notice} time={date === today ? time : [date, time].filter(Boolean).join(" ")} />
        ))}
      </ul>
    </section>
  );
}
