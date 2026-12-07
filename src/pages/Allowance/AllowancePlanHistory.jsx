import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { Link } from "react-router-dom";
import { LuCalendarDays, LuChevronRight } from "react-icons/lu";
import { PaymentDate, PaymentStatus } from "../../components/common/PaymentSchedule";
import { isCalendarDate } from "../Activity/calendarDate";

const formatWon = new Intl.NumberFormat("ko-KR");
const statuses = { ACTIVE: "진행 중", COMPLETED: "종료", CANCELLED: "해지" };
const tones = { ACTIVE: "scheduled", COMPLETED: "paid" };

export default function AllowancePlanHistory({ resource, page, size, onPage }) {
  const plans = resource.data || [];
  return (
    <section className="paper-card payment-card" aria-labelledby="allowance-plan-history">
      <div className="payment-heading"><LuCalendarDays aria-hidden="true" /><h2 id="allowance-plan-history">약정별 지급 내역</h2></div>
      {resource.status === "loading" && !resource.data && <AccountSectionSkeleton label="약정 내역을 확인 중이에요." />}
      {resource.status === "error" && <div className="paper-inline-state" role="alert">
        <p>약정 내역을 불러오지 못했어요.</p>
        <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {resource.status === "ready" && plans.length === 0 && <p className="paper-muted">이 페이지에 표시할 약정이 없어요.</p>}
      {plans.length > 0 && <ul className="payment-list" aria-label="정기 용돈 약정">
        {plans.map((plan) => (
          <li className="payment-row" key={plan.planId}>
            <div className="payment-row-heading">
              <strong className="payment-row-date">{formatWon.format(plan.amountWon)}원 약정</strong>
              <PaymentStatus tone={tones[plan.status]}>{statuses[plan.status] || "상태 미확인"}</PaymentStatus>
            </div>
            <div className="allowance-plan-actions">
              {isCalendarDate(plan.endsOn) && <p className="paper-muted">종료일 <PaymentDate date={plan.endsOn} /></p>}
              <Link className="parent-feature-row-link" to={"/allowance/plans/" + plan.planId + "/occurrences"}>
                지급 회차 <LuChevronRight aria-hidden="true" />
              </Link>
            </div>
          </li>
        ))}
      </ul>}
      {(page > 0 || plans.length === size) && <div className="paper-between paper-pagination" role="group" aria-label="약정 내역 페이지">
        <button type="button" className="paper-small-button" disabled={page === 0 || resource.status === "loading"} onClick={() => onPage(page - 1)}>이전</button>
        <span className="paper-muted" aria-live="polite">{page + 1}페이지</span>
        <button type="button" className="paper-small-button" disabled={plans.length !== size || resource.status === "loading"} onClick={() => onPage(page + 1)}>다음</button>
      </div>}
    </section>
  );
}
