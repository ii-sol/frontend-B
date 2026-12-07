import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback, useState } from "react";
import { Link, useLocation, useOutletContext } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuHistory } from "react-icons/lu";
import happySol from "../../assets/img/common/happySol.svg";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import { fetchMyAccount } from "../../services/account";
import { fetchRegularAllowance } from "../../services/allowance";
import { readAllowanceRequests } from "../../services/allowance-requests";
import { readAllowancePlans } from "../../services/allowance-plans";
import { useResource } from "../../utils/useResource";
import { AllowanceRequestRow, availableFunds, isChildAllowance } from "./AllowanceRequest";
import AllowancePlanHistory from "./AllowancePlanHistory";
import RegularAllowanceCard from "../../components/Allowance/RegularAllowanceCard";
import "../Investment/simulation/simulation.css";

const pageSize = 20;
const formatWon = new Intl.NumberFormat("ko-KR");

export default function Management() {
  const child = useOutletContext();
  const notice = useLocation().state?.regularNotice;
  const parentId = useSelector((state) => state.user.userInfo?.sn);
  const [page, setPage] = useState(0);
  const [planPage, setPlanPage] = useState(0);
  const regularLoad = useCallback((signal) => fetchRegularAllowance(child.id, signal), [child.id]);
  const requestsLoad = useCallback(async (signal) => {
    const rows = await readAllowanceRequests(child.id, page, pageSize, signal);
    if (!Array.isArray(rows)) throw new Error("용돈 요청 목록을 확인할 수 없습니다.");
    return rows;
  }, [child.id, page]);
  const plansLoad = useCallback((signal) => readAllowancePlans(child.id, parentId, planPage, pageSize, signal), [child.id, parentId, planPage]);
  const scope = String(parentId) + ":" + child.id;
  const regular = useResource(scope, regularLoad);
  const requests = useResource(scope + ":" + page, requestsLoad);
  const plans = useResource(scope + ":" + planPage, plansLoad);
  const account = useResource(parentId == null ? null : String(parentId), fetchMyAccount);
  const balance = availableFunds(account);
  const rows = (requests.data || []).filter((request) => isChildAllowance(request, child.id, parentId));

  return (
    <main className="paper-workspace parent-feature-page" lang="ko">
      <ParentFeatureHeader title={child.name + "의 용돈 관리"} illustration={happySol} actions={
        <Link className="parent-feature-row-link" to="/allowance/history"><LuHistory aria-hidden="true" />용돈 지급 기록</Link>
      } />
      {notice && <p className="paper-notice" role="status">{notice}</p>}
      <div className="parent-feature-boards">
        <section className="allowance-inbox" aria-labelledby="allowance-requests-heading">
          <div className="allowance-inbox-head">
            <h2 id="allowance-requests-heading">용돈 요청</h2>
            {balance !== null && <p>지급 계좌 잔액 <strong>{formatWon.format(balance)}원</strong></p>}
          </div>
          {requests.status === "loading" && !requests.data && <AccountSectionSkeleton label="용돈 요청을 확인 중이에요." />}
          {requests.status === "error" && <div className="paper-inline-state" role="alert">
            <p>용돈 요청을 불러오지 못했어요.</p>
            <button className="paper-small-button" type="button" onClick={requests.refresh}>다시 시도</button>
          </div>}
          {requests.status === "ready" && !rows.length && <p className="paper-muted">표시할 용돈 요청이 없어요.</p>}
          <div className="paper-request-list">
            {rows.map((request) => (
              <AllowanceRequestRow key={request.id} request={request} child={child} account={account} refresh={requests.refresh} showLink />
            ))}
          </div>
          {(page > 0 || requests.data?.length === pageSize) && (
            <div className="paper-between paper-pagination" role="group" aria-label="용돈 요청 페이지">
              <button type="button" className="paper-small-button" disabled={!page || requests.status === "loading"} onClick={() => setPage((current) => current - 1)}>이전</button>
              <span className="paper-muted" aria-live="polite">{page + 1}페이지</span>
              <button type="button" className="paper-small-button" disabled={requests.data?.length !== pageSize} onClick={() => setPage((current) => current + 1)}>다음</button>
            </div>
          )}
        </section>
        <div className="parent-feature-stack">
          <section className="paper-card" aria-labelledby="regular-allowance-heading">
            <h2 id="regular-allowance-heading">정기 용돈 설정</h2>
            {regular.status === "loading" && !regular.data && <AccountSectionSkeleton label="정기 용돈을 확인 중이에요." />}
            {regular.status === "error" && <div className="paper-inline-state" role="alert">
              <p>정기 용돈을 불러오지 못했어요.</p>
              <button className="paper-small-button" type="button" onClick={regular.refresh}>다시 시도</button>
            </div>}
            {regular.data && <RegularAllowanceCard regularAllowance={regular.data} childId={child.serial} refresh={() => {
              regular.refresh();
              plans.refresh();
            }} />}
          </section>
          <AllowancePlanHistory resource={plans} page={planPage} size={pageSize} onPage={setPlanPage} />
        </div>
      </div>
    </main>
  );
}
