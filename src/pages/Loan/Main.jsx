import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuChevronRight } from "react-icons/lu";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import { readChildLoans, readChildScore } from "../../services/loans";
import { fetchChildManagementInfo } from "../../services/user";
import { useResource } from "../../utils/useResource";
import { getCredibility } from "../../utils/getCredibility";

const won = new Intl.NumberFormat("ko-KR");
const dateLabel = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" });

function openDate(date) {
  const value = date ? new Date(date) : null;
  return value && Number.isFinite(value.getTime()) ? dateLabel.format(value) : null;
}

function LoanRequests({ title, rows, detailPath, pending, viewerId }) {
  return (
    <section className="paper-card" aria-label={title}>
      <h2>{title}</h2>
      {!rows.length && <p className="paper-muted">{pending ? "검토할 대출 신청이 없어요." : "승인된 대출 신청이 없어요."}</p>}
      <ul className="paper-rows">
        {rows.map((item) => (
          <li key={item.id}>
            <div className="paper-between parent-feature-row-head">
              <strong>{item.title}</strong>
              <span className="paper-badge">{pending ? "승인 대기" : "신청 승인"}</span>
            </div>
            <div className="paper-between parent-feature-row-head">
              <p className="paper-muted">{openDate(item.createDate) || "신청일 미확인"} · {item.period}개월</p>
              <strong className="parent-feature-value">{won.format(item.amount)}원</strong>
            </div>
            <Link className="parent-feature-row-link" to={detailPath + item.id}
              aria-label={item.title + (pending ? " 신청 상세" : " 지급·상환 현황")}>
              {pending ? "신청 상세" : "지급·상환 현황"} <LuChevronRight aria-hidden="true" />
            </Link>
            {pending && String(item.parentId) !== String(viewerId) &&
              <p className="paper-muted">지정된 보호자가 처리할 신청이에요.</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Main() {
  const child = useOutletContext();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const key = String(viewer) + ":" + child.id;
  const loanLoad = useCallback((signal) => readChildLoans(child.id, signal), [child.id]);
  const creditLoad = useCallback((signal) => Promise.all([
    fetchChildManagementInfo(child.id, signal), readChildScore(child.id, signal),
  ]), [child.id]);
  const loans = useResource(key, loanLoad);
  const credit = useResource(key, creditLoad);
  const [policy, score] = credit.data || [];
  const recent = [...(loans.data || [])].sort((a, b) => (Date.parse(b.createDate) || 0) - (Date.parse(a.createDate) || 0));

  return (
    <main className="paper-workspace parent-feature-page" lang="ko">
      <ParentFeatureHeader title={child.name + "의 대출 관리"} actions={
        <Link className="paper-small-button" to="/loan/history">지난 대출</Link>
      } />
      <section className="paper-card" aria-labelledby="loan-conditions">
        <div className="paper-between parent-feature-row-head">
          <h2 id="loan-conditions">대출 조건</h2>
          <Link className="parent-feature-row-link" to="/loan/credit">신뢰도 안내 <LuChevronRight aria-hidden="true" /></Link>
        </div>
        {credit.status === "loading" && !credit.data && <AccountSectionSkeleton label="대출 조건을 확인 중이에요." />}
        {credit.status === "error" && <div className="paper-inline-state" role="alert">
          <p>대출 조건을 불러오지 못했어요.</p>
          <button className="paper-small-button" type="button" onClick={credit.refresh}>다시 시도</button>
        </div>}
        {credit.data && <dl className="parent-feature-facts">
          <div><dt>신뢰도</dt><dd>{Number.isFinite(score) ? getCredibility(score) : "—"}</dd></div>
          <div><dt>기준 금리</dt><dd>{policy?.baseRate == null ? "—" : won.format(policy.baseRate) + "%"}</dd></div>
        </dl>}
      </section>
      {loans.status === "loading" && !loans.data && <AccountSectionSkeleton label="대출 신청을 확인 중이에요." />}
      {loans.status === "error" && <div className="paper-card paper-inline-state" role="alert">
        <p>대출 신청을 불러오지 못했어요.</p>
        <button className="paper-small-button" type="button" onClick={loans.refresh}>다시 시도</button>
      </div>}
      {loans.data && <div className="parent-feature-boards">
        <LoanRequests title="검토할 신청" rows={recent.filter(({ status }) => status === 1)}
          detailPath="/loan/detail/" pending viewerId={viewer} />
        <LoanRequests title="승인된 신청" rows={recent.filter(({ status }) => status === 3)}
          detailPath="/loan/detailOnGoing/" />
      </div>}
    </main>
  );
}
