import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { deleteRegularAllowance } from "../../services/allowance";
import { fullDateLabel, isCalendarDate } from "../../pages/Activity/calendarDate";

const won = new Intl.NumberFormat("ko-KR");

function formatDate(value) {
  const date = Array.isArray(value)
    ? value.slice(0, 3).map((part) => String(part).padStart(2, "0")).join("-")
    : typeof value === "string" ? value.slice(0, 10) : null;
  return isCalendarDate(date) ? fullDateLabel(date) : "—";
}

export default function RegularAllowanceCard({ regularAllowance, childId, refresh }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const plan = regularAllowance[0];

  async function cancel() {
    if (lock.current || !confirming || !plan) return;
    lock.current = true;
    setPending(true);
    setError("");
    try {
      await deleteRegularAllowance(plan.id, childId);
      setConfirming(false);
      refresh();
    } catch {
      setError("정기 용돈을 해지하지 못했어요. 다시 시도해 주세요.");
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  if (!plan) {
    return (
      <div className="parent-feature-stack">
        <p className="paper-muted">등록된 정기 용돈이 없어요.</p>
        <div className="parent-feature-actions">
          <Link className="paper-primary" to="/allowance/registration">정기 용돈 등록하기</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="parent-feature-stack">
      <div className="paper-between parent-feature-row-head">
        <p>매달 <strong className="parent-feature-value">{won.format(plan.amount)}원</strong> · {plan.period}개월</p>
        {plan.paymentsEnabled === false && <span className="paper-badge">지급 중지</span>}
      </div>
      <dl className="paper-transfer-details">
        <div><dt>시작일</dt><dd>{formatDate(plan.createDate)}</dd></div>
        <div><dt>종료일</dt><dd>{formatDate(plan.dueDate)}</dd></div>
      </dl>
      {!confirming ? (
        <div className="parent-feature-actions">
          {plan.paymentsEnabled !== false && <Link className="paper-small-button" to={"/allowance/update/" + plan.id}>변경하기</Link>}
          <button className="paper-small-button" type="button" disabled={pending} onClick={() => setConfirming(true)}>해지하기</button>
        </div>
      ) : (
        <div className="paper-confirm" role="group" aria-label="정기 용돈 해지 확인">
          <p>정기 용돈 약정을 해지할까요?</p>
          <div className="parent-feature-actions">
            <button className="paper-small-button" type="button" disabled={pending} onClick={() => { setConfirming(false); setError(""); }}>돌아가기</button>
            <button className="paper-primary" type="button" disabled={pending} onClick={cancel}>{pending ? "해지 확인 중…" : "해지 확인"}</button>
          </div>
        </div>
      )}
      {error && <p className="paper-error" role="alert">{error}</p>}
    </div>
  );
}
