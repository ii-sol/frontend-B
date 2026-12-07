import { LuChevronRight, LuTrash2 } from "react-icons/lu";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { deleteNoti } from "../../store/reducers/Noti/notification";
import { getNotificationDetails } from "../../utils/getNotificationDetails.jsx";

export default function Item({ notice, deleting, time }) {
  const dispatch = useDispatch();
  const { to, type, functionText } = getNotificationDetails(Number(notice.functionCode));
  const content = <>
    <img src={type} width="32" height="32" alt="" />
    <span className="notification-content">
      <span><strong>{functionText}</strong>{time && <span className="notification-time">{time}</span>}</span>
      <span>{notice.messageCode}</span>
    </span>
  </>;

  return (
    <li className="notification-item">
      {to ? <Link className="notification-entry" to={to}>{content}<LuChevronRight aria-hidden="true" /></Link>
        : <div className="notification-entry">{content}</div>}
      <button className="notification-control notification-delete" type="button"
        aria-label={notice.messageCode + " 알림 삭제"} disabled={deleting}
        onClick={() => dispatch(deleteNoti(notice.notificationSerialNumber))}><LuTrash2 size={18} aria-hidden="true" /></button>
    </li>
  );
}
