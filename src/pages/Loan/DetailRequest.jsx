import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback, useRef, useState } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import happySol from "../../assets/img/common/happySol.svg";
import { decideLoanRequest, readLoanRequest } from "../../services/loans";
import { useResource } from "../../utils/useResource";
import LoanSettlement from "./LoanSettlement";
import "../Investment/simulation/simulation.css";

const won = new Intl.NumberFormat("ko-KR");
const date = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });
const statuses = { 1: "승인 대기", 2: "취소", 3: "신청 승인", 4: "이전 완료 기록", 5: "거절" };

function labelDate(value) {
  const stamp = value ? new Date(value) : null;
  return stamp && Number.isFinite(stamp.getTime()) ? date.format(stamp) : "—";
}

function repaymentExample({ amount, interestRate, period }) {
  if (!Number.isInteger(amount) || amount < 1 || !Number.isFinite(interestRate) || interestRate < 0
      || !Number.isInteger(period) || period < 1 || period > 120) return [];
  const rate = interestRate / 1200;
  const payment = Math.round(rate === 0 ? amount / period : amount * rate / -Math.expm1(-period * Math.log1p(rate)));
  let remaining = amount;
  return Array.from({ length: period }, (_, index) => {
    const interest = Math.round(remaining * rate);
    const principal = index === period - 1 ? remaining : Math.min(remaining, Math.max(payment - interest, 0));
    remaining -= principal;
    return { month: index + 1, principal, interest, amount: principal + interest };
  });
}

export default function LoanDetail({ readOnly = false }) {
  const { loanId } = useParams();
  const child = useOutletContext();
  const parentId = useSelector((state) => state.user.userInfo?.sn);
  const valid = /^[1-9]\d{0,9}$/.test(loanId) && Number(loanId) <= 2147483647;
  const load = useCallback((signal) => readLoanRequest(loanId, child.id, signal), [loanId, child.id]);
  const resource = useResource(valid ? [parentId, child.id, loanId].join(":") : null, load);
  const request = resource.data;
  const [decision, setDecision] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);
  const canDecide = !readOnly && request?.status === 1 && String(request.parentId) === String(parentId);

  async function confirm() {
    if (!canDecide || decision === null || locked.current) return;
    locked.current = true;
    setPending(true);
    setError("");
    try {
      await decideLoanRequest(loanId, decision);
      setDecision(null);
      resource.refresh();
    } catch {
      setError("대출 신청 처리 결과를 확인하지 못했어요. 상태를 확인하고 다시 시도해 주세요.");
      resource.refresh();
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  const example = request ? repaymentExample(request) : [];
  return (
    <main className="paper-workspace payment-workspace" lang="ko">
      <ParentFeatureHeader title="대출 신청" illustration={happySol} backTo="/loan/main" backLabel="대출 관리로 돌아가기" />
      {!valid && <p>대출 신청 번호를 확인해 주세요.</p>}
      {resource.status === "loading" && !request && <AccountSectionSkeleton label="대출 신청을 확인 중이에요." />}
      {resource.status === "error" && <div className="paper-card paper-inline-state" role="alert">
        <p>대출 신청을 불러오지 못했어요.</p>
        <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {request && (
        <>
          <section className="paper-card">
            <div className="paper-between">
              <h2>{request.title}</h2>
              <span className="paper-badge" role="status">{statuses[request.status] || "이전 기록"}</span>
            </div>
            {request.message && <p>{request.message}</p>}
            <dl className="paper-transfer-details">
              <div><dt>신청 자녀</dt><dd>{child.name}</dd></div>
              <div><dt>신청 금액</dt><dd>{won.format(request.amount)}원</dd></div>
              <div><dt>신청 조건</dt><dd>{request.period}개월 · 연 {request.interestRate}%</dd></div>
              <div><dt>신청일</dt><dd>{labelDate(request.createDate)}</dd></div>
            </dl>
            {request.status === 1 && !readOnly && !canDecide && <p className="paper-muted">지정된 보호자가 처리할 신청이에요.</p>}
            {canDecide && decision === null && <div className="paper-order-actions">
              <button className="paper-small-button" type="button" disabled={pending || resource.status === "loading"} onClick={() => setDecision(false)}>거절</button>
              <button className="paper-primary" type="button" disabled={pending || resource.status === "loading"} onClick={() => setDecision(true)}>신청 승인</button>
            </div>}
            {canDecide && decision !== null && (
              <div className="paper-confirm" role="group" aria-label="대출 신청 처리 확인">
                <p>{child.name} · {won.format(request.amount)}원 · {decision ? "신청 승인" : "거절"}</p>
                <div className="paper-order-actions">
                  <button className="paper-small-button" type="button" disabled={pending} onClick={() => setDecision(null)}>돌아가기</button>
                  <button className="paper-primary" type="button" disabled={pending || resource.status === "loading"} onClick={confirm}>{pending ? "처리 중…" : "확인"}</button>
                </div>
              </div>
            )}
            {error && <p className="paper-error" role="alert">{error}</p>}
          </section>
          <LoanSettlement key={request.id + ":" + request.status} loanId={loanId} viewer={parentId} child={child}
            assigned={String(request.parentId) === String(parentId)} approved={request.status === 3}>
          {example.length > 0 && (
            <section className="paper-card" aria-labelledby="repayment-example">
              <h2 id="repayment-example">상환 계산 예시</h2>
              <p className="paper-muted">신청 조건으로 원리금균등 상환을 연습해요.</p>
              <table className="paper-book">
                <thead><tr><th scope="col">회차</th><th scope="col">원금</th><th scope="col">이자</th><th scope="col">월 상환액</th></tr></thead>
                <tbody>
                  {example.map((row) => <tr key={row.month}>
                    <th scope="row">{row.month}</th><td>{won.format(row.principal)}원</td><td>{won.format(row.interest)}원</td><td>{won.format(row.amount)}원</td>
                  </tr>)}
                </tbody>
              </table>
            </section>
          )}
          </LoanSettlement>
        </>
      )}
    </main>
  );
}
