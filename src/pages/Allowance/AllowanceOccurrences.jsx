import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuCalendarDays } from "react-icons/lu";
import happySol from "../../assets/img/common/happySol.svg";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import PaymentScheduleRow, { PaymentDate } from "../../components/common/PaymentSchedule";
import { readAllowanceOccurrences } from "../../services/allowance-plans";
import { useResource } from "../../utils/useResource";
import { isCalendarDate, todayInSeoul } from "../Activity/calendarDate";

const statusLabels = {
  SCHEDULED: "지급 예정",
  PROCESSING: "지급 확인 중",
  PAID: "지급 완료",
  RETRYABLE: "다시 확인 예정",
  FAILED: "지급 실패",
  MISSED: "미지급 · 지급일 지남",
  CANCELLED: "지급 취소",
};

const statusTones = {
  SCHEDULED: "scheduled",
  PROCESSING: "pending",
  PAID: "paid",
  RETRYABLE: "pending",
  FAILED: "failed",
  MISSED: "failed",
};

const formatWon = new Intl.NumberFormat("ko-KR");
const time = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "long", timeStyle: "short", timeZone: "Asia/Seoul",
});
const clock = new Intl.DateTimeFormat("ko-KR", { timeStyle: "short", timeZone: "Asia/Seoul" });

function timestamp(value, format = time) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? format.format(date) : null;
}

function amountLabel(amount) {
  return Number.isSafeInteger(amount) ? formatWon.format(amount) + "원" : "금액 미확인";
}

function OccurrenceRow({ occurrence, childId }) {
  const dueDate = isCalendarDate(occurrence.dueDate) ? occurrence.dueDate : null;
  const paidAt = occurrence.status === "PAID" ? timestamp(occurrence.paidAt) : null;
  const scheduledAt = occurrence.status === "SCHEDULED" ? timestamp(occurrence.scheduledAt, clock) : null;
  const calendarTo = dueDate ? "/activity/calendar?" + new URLSearchParams({ date: dueDate, kind: "allowance", childId }) : null;
  return (
    <PaymentScheduleRow date={dueDate} amount={amountLabel(occurrence.amountWon)}
      status={statusLabels[occurrence.status] || "상태 미확인"} tone={statusTones[occurrence.status]} calendarTo={calendarTo}>
      {paidAt && <p>지급 확정 <time dateTime={occurrence.paidAt}>{paidAt}</time></p>}
      {scheduledAt && <p>지급 예정 시각 <time dateTime={occurrence.scheduledAt}>{scheduledAt}</time></p>}
    </PaymentScheduleRow>
  );
}

export default function AllowanceOccurrences() {
  const child = useOutletContext();
  const parentId = useSelector((state) => state.user.userInfo?.sn);
  const { planId } = useParams();
  const valid = /^[1-9]\d{0,9}$/.test(planId) && Number(planId) <= 2147483647;
  const load = useCallback((signal) => readAllowanceOccurrences(planId, child.id, parentId, signal), [planId, child.id, parentId]);
  const resource = useResource(valid ? [parentId, child.id, planId].join(":") : null, load);
  const today = todayInSeoul();
  const next = resource.data?.reduce((earliest, item) => {
    if (item.status !== "SCHEDULED" || !isCalendarDate(item.dueDate) || item.dueDate < today) return earliest;
    return !earliest || item.dueDate < earliest.dueDate ? item : earliest;
  }, null);
  return (
    <main className="paper-workspace payment-workspace" lang="ko">
      <ParentFeatureHeader title={child.name + "의 정기 용돈 지급 회차"} illustration={happySol}
        backTo="/allowance" backLabel="용돈 관리로 돌아가기" />
      <div className="payment-schedule-layout">
        {next && (
          <section className="payment-summary" aria-labelledby="next-allowance-payment">
            <h2 id="next-allowance-payment">다음에 줄 용돈</h2>
            <strong>{amountLabel(next.amountWon)}</strong>
            <PaymentDate date={next.dueDate} />
          </section>
        )}
        <section className="paper-card payment-card" aria-labelledby="allowance-schedule">
          <div className="payment-heading"><LuCalendarDays aria-hidden="true" /><h2 id="allowance-schedule">지급 일정</h2></div>
          {!valid && <p className="paper-muted">약정 번호를 확인해 주세요.</p>}
          {resource.status === "loading" && !resource.data && <AccountSectionSkeleton label="지급 회차를 확인 중이에요." />}
          {resource.status === "error" && <div className="paper-inline-state" role="alert">
            <p>지급 회차를 불러오지 못했어요.</p>
            <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
          </div>}
          {resource.status === "ready" && !resource.data.length && <p className="paper-muted">표시할 지급 회차가 없어요.</p>}
          {resource.data?.length > 0 && (
            <ul className="payment-list" aria-label="지급 회차 목록">
              {resource.data.map((item) => <OccurrenceRow key={item.dueDate} occurrence={item} childId={child.id} />)}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
