import { useCallback } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuCalendarDays, LuChevronRight, LuGift } from "react-icons/lu";
import AccountSectionSkeleton from "../common/AccountSectionSkeleton";
import EmptyState from "../common/EmptyState";
import { PaymentDate, PaymentStatus } from "../common/PaymentSchedule";
import { fetchAllowanceHistory } from "../../services/allowance";
import { useResource } from "../../utils/useResource";

const won = new Intl.NumberFormat("ko-KR");

function recordDate(value) {
  if (Array.isArray(value) && value.length >= 3) {
    const [year, month, day] = value;
    return [year, month, day].map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0")).join("-");
  }
  return typeof value === "string" ? value.slice(0, 10) : null;
}

function AllowancePaymentRecord({ item }) {
  const regular = item.type === "정기용돈";
  const Icon = regular ? LuCalendarDays : LuGift;
  return (
    <li className="payment-row">
      <article className="payment-record" data-type={regular ? "regular" : "single"}>
        <Icon aria-hidden="true" />
        <div>
          <div className="payment-row-heading">
            <strong className="payment-row-date">{regular ? "정기 용돈" : "일시 용돈"}</strong>
            <PaymentStatus tone={regular ? "scheduled" : "paid"}>{regular ? "약정 기록" : "지급 완료"}</PaymentStatus>
          </div>
          <div className="payment-row-body">
            <p className="payment-row-details">
              <span>{regular ? "약정일" : "요청일"} <PaymentDate date={recordDate(item.createDate)} /></span>
            </p>
            <strong className="payment-row-amount">{Number.isFinite(item.amount) ? won.format(item.amount) + "원" : "금액 미확인"}</strong>
          </div>
          {!regular && item.content && <p className="payment-row-details">{item.content}</p>}
          {regular && <Link className="parent-feature-row-link" to={"/allowance/plans/" + item.id + "/occurrences"}>
            지급 회차 <LuChevronRight aria-hidden="true" />
          </Link>}
        </div>
      </article>
    </li>
  );
}

export default function HistoryListItem() {
  const child = useOutletContext();
  const { status, year, month } = useSelector((state) => state.history);
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const load = useCallback((signal) => fetchAllowanceHistory(year, month, child.serial, signal), [child.serial, month, year]);
  const resource = useResource([viewer, child.id, year, month].join(":"), load);

  if (resource.status === "error") return (
    <div className="paper-card payment-card paper-inline-state" role="alert">
      <p>용돈 지급 기록을 불러오지 못했어요.</p>
      <button type="button" className="paper-small-button" onClick={resource.refresh}>다시 조회</button>
    </div>
  );
  if (!resource.data) return <AccountSectionSkeleton label="용돈 지급 기록을 확인 중이에요." />;

  const rows = resource.data.filter((item) => {
    if (item.type === "정기용돈") return status !== 1;
    return item.type === "일시용돈" && item.status === 4 && status !== 2;
  });
  if (!rows.length) return <EmptyState>선택한 달에 해당하는 용돈 지급 기록이 없어요.</EmptyState>;

  return (
    <section className="paper-card payment-card" aria-label="용돈 지급 기록">
      <ul className="payment-list" aria-label="용돈 지급 목록">
        {rows.map((item) => <AllowancePaymentRecord key={item.type + ":" + item.id} item={item} />)}
      </ul>
    </section>
  );
}
