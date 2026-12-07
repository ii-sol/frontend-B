import { LuCheck, LuChevronRight, LuTrash2 } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { deleteNoti, readNoti } from "../../store/reducers/Noti/notification";
import { getNotificationDetails, notificationDestination } from "../../utils/getNotificationDetails.jsx";

export default function Item({ notice, time }) {
  const dispatch = useDispatch();
  const { owner, deleting, reading } = useSelector((state) => state.noti);
  const id = notice.notificationSerialNumber;
  const unread = !notice.readAt;
  const required = notice.actionRequired === true;
  const { to: fallback, type, functionText } = getNotificationDetails(Number(notice.functionCode));
  const to = notificationDestination(notice, fallback);
  const actionLabel = notice.targetType === "MISSION_COMPLETION" ? "완료 검토" : "요청 확인";
  const markRead = () => { if (unread) dispatch(readNoti({ owner, id })); };
  const content = <>
    <img src={type} width="32" height="32" alt="" />
    <span className="notification-content">
      <span className="notification-meta"><span>{functionText}</span>{time && <span className="notification-time">{time}</span>}
        {unread && <span className="notification-unread">새 알림</span>}
      </span>
      <strong>{notice.messageCode}</strong>
      {required && to && <span className="notification-action">{actionLabel}<LuChevronRight aria-hidden="true" /></span>}
    </span>
  </>;

  return (
    <li className="notification-item" data-unread={unread} data-required={required}>
      {to ? <Link className="notification-entry" to={to} onClick={markRead}>{content}{!required && <LuChevronRight aria-hidden="true" />}</Link>
        : <div className="notification-entry">{content}</div>}
      {!required && <div className="notification-item-tools">
        {!to && unread && <button className="notification-control notification-delete" type="button"
          aria-label={notice.messageCode + " 읽음 표시"} disabled={deleting || !!reading[id]} onClick={markRead}>
          <LuCheck size={18} aria-hidden="true" />
        </button>}
        <button className="notification-control notification-delete" type="button"
          aria-label={notice.messageCode + " 알림 삭제"} disabled={deleting}
          onClick={() => dispatch(deleteNoti({ owner, id }))}><LuTrash2 size={18} aria-hidden="true" /></button>
      </div>}
    </li>
  );
}
