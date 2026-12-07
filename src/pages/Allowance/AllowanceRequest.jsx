import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback, useRef, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { decideAllowanceRequest, readAllowanceRequest } from "../../services/allowance-requests";
import { useResource } from "../../utils/useResource";
import "../Investment/simulation/simulation.css";
import "./AllowanceRequest.css";

const statuses = {
  1: "승인 대기",
  4: "지급 완료",
  5: "거절",
  6: "취소",
  7: "지급 확인 중",
  8: "지급 실패",
};
const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });
const currency = new Intl.NumberFormat("ko-KR");

export function isChildAllowance(request, childId, parentId) {
  return String(request?.childId) === childId && String(request.parentId) === String(parentId);
}

function requestDate(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? dateFormat.format(date) : null;
}

export function AllowanceRequestRow({ request, child, refresh, showLink }) {
  const [localResult, setLocalResult] = useState(null);
  const [decision, setDecision] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);
  const display = localResult?.previous === request ? localResult.result : request;
  const status = display.status;
  const retry = status === 7 || status === 8;
  const canApprove = status === 1 || retry;
  const created = requestDate(display.createdAt);
  const due = requestDate(display.dueAt);

  async function confirm() {
    if (decision === null || locked.current || !canApprove || (decision === false && status !== 1)) return;
    locked.current = true;
    setPending(true);
    setError("");
    try {
      const result = await decideAllowanceRequest(display.id, decision);
      if (String(result?.id) !== String(request.id) || !isChildAllowance(result, child.id, request.parentId)) {
        throw new Error("요청 결과가 일치하지 않습니다.");
      }
      setLocalResult({ previous: request, result });
      setDecision(null);
      refresh();
    } catch {
      setError("처리 결과를 확인할 수 없어요. 같은 요청을 다시 확인해 주세요.");
      refresh();
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  return (
    <article className="paper-card">
      <div className="paper-between">
        {showLink
          ? <Link className="paper-inline-link" to={"/allowance/requests/" + display.id}>{currency.format(display.amountWon)}원</Link>
          : <h2>{currency.format(display.amountWon)}원</h2>}
        <span className="paper-badge" role="status">{statuses[status] || "상태 미확인"}</span>
      </div>
      {display.message && <p>{display.message}</p>}
      {created && <p className="paper-muted">요청 <time dateTime={display.createdAt}>{created}</time></p>}
      {due && <p className="paper-muted">응답 기한 <time dateTime={display.dueAt}>{due}</time></p>}
      {retry && <p className="paper-muted">같은 요청에서 지급 결과를 확인할 수 있어요.</p>}
      {canApprove && decision === null && <div className="paper-order-actions allowance-request-actions">
        {status === 1 && <button type="button" className="paper-small-button" onClick={() => setDecision(false)}>거절</button>}
        <button type="button" className="paper-primary" onClick={() => setDecision(true)}>{retry ? "지급 다시 확인" : "승인"}</button>
      </div>}
      {canApprove && decision !== null && <div className="paper-confirm" role="group" aria-label="용돈 요청 처리 확인">
        <p>{child.name} · {currency.format(display.amountWon)}원 · {decision ? "지급" : "거절"}</p>
        <div className="paper-order-actions allowance-request-actions">
          <button type="button" className="paper-small-button" disabled={pending} onClick={() => {
            setDecision(null);
            setError("");
          }}>돌아가기</button>
          <button type="button" className="paper-primary" disabled={pending} onClick={confirm}>{pending ? "처리 중…" : "확인"}</button>
        </div>
      </div>}
      {error && <p className="paper-error" role="alert">{error}</p>}
    </article>
  );
}

export default function AllowanceRequest() {
  const { id } = useParams();
  const child = useOutletContext();
  const parentId = useSelector((state) => state.user.userInfo?.sn);
  const key = /^[A-Za-z0-9-]{1,64}$/.test(id) ? [parentId, child.id, id].join(":") : null;
  const load = useCallback(async (signal) => {
    const request = await readAllowanceRequest(id, signal);
    if (String(request.id) !== id || !isChildAllowance(request, child.id, parentId)) {
      throw new Error("선택한 자녀의 용돈 요청을 확인할 수 없습니다.");
    }
    return request;
  }, [id, child.id, parentId]);
  const resource = useResource(key, load);
  return (
    <main className="paper-workspace" lang="ko">
      <header className="paper-header"><h1>용돈 요청</h1></header>
      {!key && <p>용돈 요청 번호를 확인해 주세요.</p>}
      {resource.status === "loading" && !resource.data && <AccountSectionSkeleton label="용돈 요청을 확인 중이에요." />}
      {resource.status === "error" && <div className="paper-card paper-inline-state" role="alert">
        <p>용돈 요청을 불러오지 못했어요.</p>
        <button type="button" className="paper-small-button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {resource.data && <AllowanceRequestRow request={resource.data} child={child} refresh={resource.refresh} />}
      <Link className="isol-back-link" to="/allowance">용돈 관리로 돌아가기</Link>
    </main>
  );
}
