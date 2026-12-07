import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { fundLoan, readLoanSettlement } from "../../services/loans";
import { useResource } from "../../utils/useResource";
import { dayLabel, isCalendarDate, seoulCalendarDate } from "../Activity/calendarDate";

const loanStatus = {
  APPROVED: "지급 대기",
  LEGACY: "이전 승인 기록",
  FUNDING: "지급 확인 중",
  ACTIVE: "지급 완료",
  REPAID: "상환 완료",
};
const installmentStatus = {
  UPCOMING: "납부 예정",
  DUE: "납부일",
  OVERDUE: "미상환",
  PAID: "납부 완료",
};
const repaymentStatus = {
  CONFIRMED: "상환 확정",
  PENDING: "상환 확인 중",
  DECLINED: "잔액 부족으로 납부 실패",
};
const currency = new Intl.NumberFormat("ko-KR");
const timestamp = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul",
});

function won(amount) {
  return Number.isSafeInteger(amount) ? currency.format(amount) + "원" : "—";
}

function days(value) {
  return isCalendarDate(value) ? dayLabel(value) : "날짜 미확인";
}

function calendarPath(date) {
  const params = new URLSearchParams({ kind: "loan" });
  if (isCalendarDate(date)) params.set("date", date);
  return "/activity/calendar?" + params;
}

function time(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? timestamp.format(date) : null;
}

function Installments({ installments }) {
  if (!installments.length) return null;
  return (
    <section className="paper-card" aria-labelledby="loan-installments">
      <h2 id="loan-installments">상환 일정</h2>
      <ul className="paper-rows">
        {installments.map((item) => (
          <li key={item.id}>
            <div className="paper-between">
              {isCalendarDate(item.dueDate)
                ? <Link className="paper-inline-link" to={calendarPath(item.dueDate)}>{days(item.dueDate)}</Link>
                : <strong>{days(item.dueDate)}</strong>}
              <span className="paper-badge">{installmentStatus[item.status] || "상태 미확인"}</span>
            </div>
            <div className="paper-between">
              <p className="paper-muted">원금 {won(item.principalWon)} · 이자 {won(item.interestWon)}</p>
              <strong>{won(item.amountWon)}</strong>
            </div>
            {item.status !== "PAID" && Number.isSafeInteger(item.remainingWon) && <p className="paper-muted">남은 납부액 {won(item.remainingWon)}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Repayments({ repayments }) {
  return (
    <section className="paper-card" aria-labelledby="loan-repayments">
      <h2 id="loan-repayments">상환 내역</h2>
      {!repayments.length && <p className="paper-muted">상환 내역이 없어요.</p>}
      <ul className="paper-rows">
        {repayments.map((item) => (
          <li key={item.id}>
            <div className="paper-between">
              <span className="paper-badge">{repaymentStatus[item.status] || "상태 미확인"}</span>
              <strong>{won(item.amountWon)}</strong>
            </div>
            <p className="paper-muted">{item.status === "DECLINED"
              ? "납부 요청 금액"
              : <>원금 {won(item.principalWon)} · 이자 {won(item.interestWon)}</>}</p>
            {time(item.occurredAt) && <p className="paper-muted"><time dateTime={item.occurredAt}>{time(item.occurredAt)}</time></p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function LoanSettlement({ loanId, viewer, child, assigned, approved, children }) {
  const load = useCallback((signal) => readLoanSettlement(loanId, signal), [loanId]);
  const resource = useResource([viewer, child.id, loanId].join(":"), load);
  const [result, setResult] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const settlement = result?.previous === resource.data ? result.value : resource.data;
  const canFund = assigned && settlement?.enabled === true && settlement.canFund === true
    && (settlement.status === "APPROVED" || settlement.status === "FUNDING");
  const fundedAt = time(settlement?.fundedAt);
  const hasLedger = Boolean(fundedAt) || settlement?.installments.length > 0 || settlement?.repayments.length > 0;
  const recognized = Boolean(loanStatus[settlement?.status]);

  async function send() {
    if (!canFund || !confirming || lock.current || resource.status !== "ready") return;
    lock.current = true;
    setSending(true);
    setError("");
    try {
      const value = await fundLoan(loanId);
      setResult({ previous: resource.data, value });
    } catch (failure) {
      const status = failure?.response?.status;
      const message = failure?.response?.data?.error?.message || failure?.response?.data?.detail;
      setError(status >= 400 && status < 500 && typeof message === "string" && message.length < 180
        ? message : "지급 결과를 확인하지 못했어요. 같은 요청에서 다시 확인해 주세요.");
      resource.refresh();
    } finally {
      setConfirming(false);
      setSending(false);
      lock.current = false;
    }
  }

  if (resource.status === "error" && !settlement) {
    return <section className="paper-card paper-inline-state" role="alert">
      <p>지급·상환 현황을 불러오지 못했어요.</p>
      <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      {error && <p className="paper-error">{error}</p>}
    </section>;
  }
  if (!settlement) return <AccountSectionSkeleton label="지급·상환 현황을 확인 중이에요." />;

  return (
    <>
      {((settlement.enabled && recognized) || hasLedger) && (
        <section className="paper-card" aria-labelledby="loan-funding">
          <div className="paper-between">
            <h2 id="loan-funding">지급·상환 현황</h2>
            <span className="paper-badge" role="status">{loanStatus[settlement.status] || "상태 미확인"}</span>
          </div>
          <dl className="paper-transfer-details">
            <div><dt>대출 원금</dt><dd>{won(settlement.principalWon)}</dd></div>
            {hasLedger && <div><dt>남은 원금</dt><dd>{won(settlement.remainingPrincipalWon)}</dd></div>}
            {fundedAt && <div><dt>지급 확정 시각</dt><dd><time dateTime={settlement.fundedAt}>{fundedAt}</time></dd></div>}
          </dl>
          {settlement.status === "LEGACY" && <p className="paper-muted">기존 승인 기록의 지급·상환 내역은 제공되지 않아요.</p>}
          {settlement.status === "FUNDING" && <p className="paper-muted">계좌에서 지급 결과를 확인 중이에요.</p>}
          {settlement.status === "APPROVED" && !assigned && <p className="paper-muted">지정된 보호자가 지급할 수 있어요.</p>}
          {canFund && !confirming && (
            <div className="paper-order-actions">
              <button type="button" className="paper-primary" disabled={resource.status !== "ready"}
                onClick={() => { setConfirming(true); setError(""); }}>
                {settlement.status === "FUNDING" || error ? "같은 지급 다시 확인" : "대출금 지급"}
              </button>
            </div>
          )}
          {canFund && confirming && (
            <div className="paper-confirm" role="group" aria-label="대출 자금 지급 확인">
              <p>{child.name} 계좌에 {won(settlement.principalWon)}을 지급해요.</p>
              <div className="paper-order-actions">
                <button type="button" className="paper-small-button" disabled={sending} onClick={() => setConfirming(false)}>돌아가기</button>
                <button type="button" className="paper-primary" disabled={sending || resource.status !== "ready"} onClick={send}>
                  {sending ? "지급 확인 중…" : "지급 확인"}
                </button>
              </div>
            </div>
          )}
          {error && <p className="paper-error" role="alert">{error}</p>}
          {hasLedger && <div className="paper-between">
            <Link className="paper-small-button" to={calendarPath(fundedAt ? seoulCalendarDate(new Date(settlement.fundedAt)) : null)}>돈 캘린더에서 확인</Link>
            <button className="paper-small-button" type="button" disabled={resource.status !== "ready"} onClick={resource.refresh}>새로고침</button>
          </div>}
        </section>
      )}
      {!settlement.enabled && approved && !hasLedger &&
        <p className="paper-card paper-muted">신청을 승인했어요. 자금 지급과 상환 관리는 아직 제공되지 않아요.</p>}
      <Installments installments={settlement.installments} />
      {hasLedger && <Repayments repayments={settlement.repayments} />}
      {!hasLedger && children}
    </>
  );
}
