import { useCallback, useEffect, useRef, useState } from "react";
import { LuArrowLeft } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Filter from "../../components/Notification/Filter";
import NotiList from "../../components/Notification/NotiList";
import { deleteNoti, fetchNoti, resetNotifications } from "../../store/reducers/Noti/notification";
import "./Notification.css";

export default function Notification() {
  const dispatch = useDispatch();
  const { status, noti, deleting, deletionFailed } = useSelector((state) => state.noti);
  const [confirm, setConfirm] = useState(false);
  const currentRequest = useRef(null);

  const load = useCallback(() => {
    currentRequest.current?.abort();
    currentRequest.current = dispatch(fetchNoti());
  }, [dispatch]);

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(resetNotifications());
    load();
    return () => currentRequest.current?.abort();
  }, [dispatch, load]);

  async function clear() {
    const result = await dispatch(deleteNoti(null));
    if (deleteNoti.fulfilled.match(result)) setConfirm(false);
  }

  return (
    <main className="notification-page">
      <header className="notification-heading">
        <Link to="/" className="isol-back-link"><LuArrowLeft size={17} aria-hidden="true" /> 홈으로</Link>
        <h1>알림</h1>
        {noti.length > 0 && status === "ready" && <button type="button" className="notification-control"
          disabled={deleting || confirm} onClick={() => setConfirm(true)}>전체 삭제</button>}
      </header>
      {confirm && <section className="notification-confirm" aria-labelledby="notification-confirm-heading">
        <h2 id="notification-confirm-heading">모든 알림을 삭제할까요?</h2>
        <div>
          <button type="button" className="notification-control" disabled={deleting} onClick={() => setConfirm(false)}>취소</button>
          <button type="button" className="notification-control notification-danger" disabled={deleting} onClick={clear}>
            {deleting ? "삭제하는 중…" : "모두 삭제"}
          </button>
        </div>
      </section>}
      <Filter />
      {status === "loading" && <div className="isol-skeleton notification-skeleton" role="status" aria-label="알림을 확인 중이에요" aria-busy="true">
        <div className="isol-skeleton-line" /><div className="isol-skeleton-line" /><div className="isol-skeleton-line" />
      </div>}
      {status === "error" && <div className="notification-feedback" role="alert">
        <p>알림을 불러오지 못했어요.</p>
        <button type="button" className="notification-control" onClick={load}>다시 조회</button>
      </div>}
      {deletionFailed && <p className="notification-feedback" role="alert">알림을 삭제하지 못했어요. 다시 시도해 주세요.</p>}
      <NotiList />
    </main>
  );
}
