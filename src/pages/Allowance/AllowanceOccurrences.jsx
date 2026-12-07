import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { readAllowanceOccurrences } from "../../services/allowance-plans";
import { useResource } from "../../utils/useResource";
import { fullDateLabel, isCalendarDate } from "../Activity/calendarDate";

const statusLabels = {
  SCHEDULED: "지급 예정",
  PROCESSING: "지급 확인 중",
  PAID: "지급 완료",
  RETRYABLE: "다시 확인 예정",
  FAILED: "지급 실패",
  MISSED: "미지급 · 지급일 지남",
  CANCELLED: "지급 취소",
};

const formatWon = new Intl.NumberFormat("ko-KR");
const time = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul",
});

function timestamp(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? time.format(date) : null;
}

function OccurrenceRow({ occurrence }) {
  const dueDate = isCalendarDate(occurrence.dueDate) ? occurrence.dueDate : null;
  const paidAt = occurrence.status === "PAID" ? timestamp(occurrence.paidAt) : null;
  const scheduledAt = timestamp(occurrence.scheduledAt);
  const amount = Number.isSafeInteger(occurrence.amountWon) ? formatWon.format(occurrence.amountWon) + "원" : "—";
  return (
    <li>
      <div className="paper-between">
        {dueDate ? <strong><time dateTime={dueDate}>{fullDateLabel(dueDate)}</time></strong> : <strong>지급일 미확인</strong>}
        <span className="paper-badge">{statusLabels[occurrence.status] || "상태 미확인"}</span>
      </div>
      <div className="paper-between">
        <p className="paper-muted">{occurrence.status === "PAID" ? "지급액" : "약정 금액"}</p>
        <strong>{amount}</strong>
      </div>
      {paidAt && <p className="paper-muted">지급 확정 <time dateTime={occurrence.paidAt}>{paidAt}</time></p>}
      {!paidAt && scheduledAt && <p className="paper-muted">약정 시각 <time dateTime={occurrence.scheduledAt}>{scheduledAt}</time></p>}
    </li>
  );
}

export default function AllowanceOccurrences() {
  const child = useOutletContext();
  const parentId = useSelector((state) => state.user.userInfo?.sn);
  const { planId } = useParams();
  const valid = /^[1-9]\d{0,9}$/.test(planId) && Number(planId) <= 2147483647;
  const load = useCallback((signal) => readAllowanceOccurrences(planId, child.id, parentId, signal), [planId, child.id, parentId]);
  const resource = useResource(valid ? [parentId, child.id, planId].join(":") : null, load);
  return (
    <main className="paper-workspace" lang="ko">
      <Link className="isol-back-link" to="/allowance">용돈 관리로 돌아가기</Link>
      <header className="paper-header"><h1>{child.name}의 정기 용돈 지급 회차</h1></header>
      <section className="paper-card">
        {!valid && <p>약정 번호를 확인해 주세요.</p>}
        {resource.status === "loading" && !resource.data && <AccountSectionSkeleton label="지급 회차를 확인 중이에요." />}
        {resource.status === "error" && <div className="paper-inline-state" role="alert">
          <p>지급 회차를 불러오지 못했어요.</p>
          <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
        </div>}
        {resource.status === "ready" && !resource.data.length && <p className="paper-muted">표시할 지급 회차가 없어요.</p>}
        {resource.data?.length > 0 && (
          <ul className="paper-rows" aria-label="지급 회차 목록">
            {resource.data.map((item) => <OccurrenceRow key={item.dueDate} occurrence={item} />)}
          </ul>
        )}
      </section>
    </main>
  );
}
