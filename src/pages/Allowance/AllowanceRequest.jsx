import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuArrowRight, LuCalendarDays, LuRefreshCw, LuWallet } from "react-icons/lu";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import { fetchMyAccount } from "../../services/account";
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
const insufficientFunds = "보호자 지급 계좌의 잔액이 부족해요.";

export function isChildAllowance(request, childId, parentId) {
  return String(request?.childId) === childId && String(request.parentId) === String(parentId);
}

function requestDate(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? dateFormat.format(date) : null;
}

export function availableFunds(account) {
  const balance = account.data?.response?.balance;
  return account.status === "ready" && Number.isSafeInteger(balance) && balance >= 0 ? balance : null;
}

export function AllowanceRequestRow({ request, child, refresh, account, showLink }) {
  const [localResult, setLocalResult] = useState(null);
  const [decision, setDecision] = useState(null);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const locked = useRef(false);
  const dialog = useRef(null);
  const reviewTitle = useId();
  const display = localResult?.previous === request ? localResult.result : request;
  const status = display.status;
  const canApprove = status === 1 || status === 7 || status === 8;
  const balance = availableFunds(account);
  const lowBalance = (status === 1 || status === 8) && balance !== null && balance < display.amountWon;
  const created = requestDate(display.createdAt);
  const due = requestDate(display.dueAt);
  const showFailure = canApprove && failure;

  useEffect(() => {
    const review = dialog.current;
    if (decision !== null && !review.open) review.showModal();
    if (decision === null && review.open) review.close();
  }, [decision]);

  function reloadRequest() {
    setFailure("");
    refresh();
    account.refresh();
  }

  async function confirm() {
    if (decision === null || locked.current || !canApprove || (decision === false && status !== 1)) return;
    if (decision && lowBalance) return;
    locked.current = true;
    setPending(true);
    setFailure("");
    try {
      const result = await decideAllowanceRequest(display.id, decision);
      if (String(result?.id) !== String(request.id) || !isChildAllowance(result, child.id, request.parentId)) {
        throw new Error("요청 결과가 일치하지 않습니다.");
      }
      setLocalResult({ previous: request, result });
    } catch (error) {
      const httpStatus = error.response?.status;
      const definitive = httpStatus >= 400 && httpStatus < 500 && httpStatus !== 408 && httpStatus !== 429;
      const reason = error.response?.data?.error?.message;
      setFailure(definitive
          ? (reason === "해당 계좌에 잔고가 부족합니다." ? insufficientFunds : reason || "용돈 요청을 처리하지 못했어요.")
          : "처리 결과를 아직 확인하지 못했어요. 요청 상태를 새로고침할 수 있어요.");
    } finally {
      setDecision(null);
      locked.current = false;
      setPending(false);
      refresh();
      account.refresh();
    }
  }

  const payLabel = status === 7 ? "지급 다시 확인" : status === 8 ? "지급 다시 시도" : "지급하기";
  const AmountHeading = showLink ? "h3" : "h2";
  return (
    <article className="allowance-request-card">
      <div className="allowance-request-head">
        <span className="allowance-wallet" aria-hidden="true"><LuWallet /></span>
        <AmountHeading>{currency.format(display.amountWon)}원</AmountHeading>
        <span className="allowance-status" data-status={status} role="status">{statuses[status] || "상태 미확인"}</span>
      </div>
      {display.message && <p className="allowance-request-message">{display.message}</p>}
      {(created || due) && <div className="allowance-request-dates">
        <LuCalendarDays aria-hidden="true" />
        <div>
          {created && <p>요청 <time dateTime={display.createdAt}>{created}</time></p>}
          {due && <p>응답 기한 <time dateTime={display.dueAt}>{due}</time></p>}
        </div>
      </div>}
      {(showFailure || lowBalance) && <p className="allowance-request-warning" role="alert">
        {showFailure || insufficientFunds}
      </p>}
      {(showLink || canApprove) && <div className="allowance-request-actions">
        {showLink && <Link className="parent-feature-row-link" to={"/allowance/requests/" + display.id}>요청 상세 <LuArrowRight aria-hidden="true" /></Link>}
        {(lowBalance || status === 7 || showFailure) && <button className="paper-small-button" type="button" onClick={reloadRequest}>
          <LuRefreshCw aria-hidden="true" />새로고침
        </button>}
        {status === 1 && <button type="button" className="paper-small-button" onClick={() => setDecision(false)}>거절</button>}
        {canApprove && <button type="button" className="allowance-pay-button" disabled={lowBalance || account.status === "loading" || pending} onClick={() => setDecision(true)}>{payLabel}</button>}
      </div>}
      <dialog ref={dialog} className="allowance-review" aria-labelledby={reviewTitle} onCancel={(event) => {
        event.preventDefault();
        if (!locked.current) setDecision(null);
      }}>
        <h2 id={reviewTitle}>{decision ? "용돈 지급 확인" : "용돈 요청 거절"}</h2>
        <dl className="allowance-review-summary">
          <div><dt>받는 자녀</dt><dd>{child.name}</dd></div>
          <div><dt>요청 금액</dt><dd>{currency.format(display.amountWon)}원</dd></div>
          {decision && balance !== null && <div><dt>지급 계좌 잔액</dt><dd>{currency.format(balance)}원</dd></div>}
        </dl>
        {decision && lowBalance && <p className="allowance-request-warning" role="alert">{insufficientFunds}</p>}
        <div className="allowance-request-actions">
          <button type="button" className="paper-small-button" disabled={pending} onClick={() => setDecision(null)}>닫기</button>
          <button type="button" className={decision ? "allowance-pay-button" : "allowance-reject-button"} disabled={pending || (decision && lowBalance)} onClick={confirm}>
            {pending ? "처리 중…" : decision ? "지급 확정" : "거절 확정"}
          </button>
        </div>
      </dialog>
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
  const account = useResource(parentId == null ? null : String(parentId), fetchMyAccount);
  return (
    <main className="paper-workspace parent-feature-page allowance-detail" lang="ko">
      <ParentFeatureHeader title="용돈 요청" actions={<Link className="paper-small-button" to="/allowance">용돈 관리로</Link>} />
      {!key && <p>용돈 요청 번호를 확인해 주세요.</p>}
      {resource.status === "loading" && !resource.data && <AccountSectionSkeleton label="용돈 요청을 확인 중이에요." />}
      {resource.status === "error" && <div className="paper-card paper-inline-state" role="alert">
        <p>용돈 요청을 불러오지 못했어요.</p>
        <button type="button" className="paper-small-button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {resource.data && <AllowanceRequestRow key={id} request={resource.data} child={child} account={account} refresh={resource.refresh} />}
    </main>
  );
}
