import { useEffect, useState } from "react";
import { LuArrowLeft, LuRefreshCw } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Filter from "../../components/Notification/Filter";
import NotiList from "../../components/Notification/NotiList";
import { deleteNoti, fetchNoti, setFunctionCode } from "../../store/reducers/Noti/notification";
import "./Notification.css";

export default function Notification() {
  const dispatch = useDispatch();
  const { owner, status, noti, hasLoaded, refreshing, deleting, deletionFailed, reading, readFailed } = useSelector((state) => state.noti);
  const [confirm, setConfirm] = useState(false);
  const canRefresh = !refreshing && !deleting && Object.keys(reading).length === 0;
  const historyCount = noti.filter(({ actionRequired }) => actionRequired !== true).length;
  const actionCount = noti.length - historyCount;
  const unreadCount = noti.filter(({ readAt }) => !readAt).length;

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatch(setFunctionCode(0));
  }, [dispatch]);

  async function clear() {
    const result = await dispatch(deleteNoti({ owner, id: null }));
    if (deleteNoti.fulfilled.match(result)) setConfirm(false);
  }

  return (
    <main className="notification-page">
      <header className="notification-heading">
        <Link to="/" className="isol-back-link"><LuArrowLeft size={17} aria-hidden="true" /> 홈으로</Link>
        <button type="button" className="notification-control notification-refresh" disabled={!canRefresh}
          onClick={() => dispatch(fetchNoti(owner))}>
          <LuRefreshCw size={16} aria-hidden="true" />새로고침
        </button>
        <div className="notification-title">
          <h1>알림</h1>
          {hasLoaded && <p>{actionCount}건 처리 대기 <span aria-hidden="true">·</span> {unreadCount}건 안 읽음</p>}
        </div>
      </header>
      <div className="notification-toolbar">
        <Filter />
        {historyCount > 0 && <button type="button" className="notification-control notification-clear"
          disabled={deleting || confirm} aria-label={actionCount ? "지난 알림 전체 삭제" : undefined}
          onClick={() => setConfirm(true)}>전체 삭제</button>}
      </div>
      {confirm && <section className="notification-confirm" aria-labelledby="notification-confirm-heading">
        <h2 id="notification-confirm-heading">{actionCount ? "지난 알림을 삭제할까요?" : "모든 알림을 삭제할까요?"}</h2>
        <div>
          <button type="button" className="notification-control" disabled={deleting} onClick={() => setConfirm(false)}>취소</button>
          <button type="button" className="notification-control notification-danger" disabled={deleting} onClick={clear}>
            {deleting ? "삭제하는 중…" : "모두 삭제"}
          </button>
        </div>
      </section>}
      {!hasLoaded && status === "loading" && <div className="isol-skeleton notification-skeleton" role="status" aria-label="알림을 확인 중이에요" aria-busy="true">
        <div className="isol-skeleton-line" /><div className="isol-skeleton-line" /><div className="isol-skeleton-line" />
      </div>}
      {status === "error" && <div className="notification-feedback" role="alert">
        <p>알림을 불러오지 못했어요.</p>
        <button type="button" className="notification-control" disabled={!canRefresh} onClick={() => dispatch(fetchNoti(owner))}>다시 조회</button>
      </div>}
      {deletionFailed && <p className="notification-feedback" role="alert">알림을 삭제하지 못했어요. 다시 시도해 주세요.</p>}
      {readFailed && <p className="notification-feedback" role="status">읽음 상태를 저장하지 못했어요. 알림을 다시 열어 주세요.</p>}
      <NotiList />
    </main>
  );
}
