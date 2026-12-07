import { useEffect, useState } from "react";
import { LuBell, LuX } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { fetchNoti, setNotificationOwner } from "../../store/reducers/Noti/notification";
import isLogin from "../../utils/isLogin";
import "../../pages/Notification/Notification.css";

const refreshInterval = 15_000;

export default function NotificationFeed() {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => state.user.isLoggedIn ? state.user.userInfo?.sn : null);
  const owner = viewer && isLogin() ? String(viewer) : null;
  const arrival = useSelector((state) => state.noti.owner === owner ? state.noti.arrival : null);
  const isInbox = useLocation().pathname === "/notification";
  const [dismissed, setDismissed] = useState(null);

  useEffect(() => {
    dispatch(setNotificationOwner(owner));
    if (!owner) return;
    let activeRequest;
    function refresh() {
      if (document.hidden || activeRequest) return;
      activeRequest = dispatch(fetchNoti(owner));
      activeRequest.then(() => { activeRequest = null; });
    }
    refresh();
    const interval = window.setInterval(refresh, refreshInterval);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      activeRequest?.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [dispatch, owner, isInbox]);

  useEffect(() => {
    if (!arrival) return;
    if (isInbox) {
      setDismissed(arrival.id);
      return;
    }
    const timeout = window.setTimeout(() => setDismissed(arrival.id), 8000);
    return () => window.clearTimeout(timeout);
  }, [arrival, isInbox]);

  if (!arrival || isInbox || arrival.id === dismissed) return null;
  return (
    <aside className="notification-arrival" aria-label="새 알림">
      <LuBell aria-hidden="true" />
      <p role="status">새 알림 {arrival.count}건이 왔어요.</p>
      <Link to="/notification">알림 확인</Link>
      <button type="button" aria-label="새 알림 안내 닫기" onClick={() => setDismissed(arrival.id)}>
        <LuX aria-hidden="true" />
      </button>
    </aside>
  );
}
