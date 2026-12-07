import { useCallback } from "react";
import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { readLegacyProposal, simulationError } from "../../services/simulation";
import { formatTime } from "../../pages/Investment/simulation/investment-model";
import { useResource } from "../../utils/useResource";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import "../../pages/Investment/simulation/simulation.css";

const proposalStatuses = { 1: "대기", 3: "승인", 4: "체결", 5: "거절" };

export default function SuggestionDetail() {
  const { id } = useParams();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const selected = useSelector((state) => state.user.selectedChildSn);
  const family = useLinkedChildren(viewer);
  const child = family.data?.find((item) => item.id === String(selected));
  const key = child && /^\d+$/.test(id) ? [viewer, child.id, id].join(":") : null;
  const load = useCallback((signal) => readLegacyProposal(id, String(selected), signal), [id, selected]);
  const detail = useResource(key, load);
  const proposal = detail.data?.requestProposal;
  const answer = detail.data?.responseProposal;

  return (
    <div className="paper-workspace" lang="ko">
      <section className="paper-card" aria-labelledby="legacy-proposal-title">
        <h2 id="legacy-proposal-title">{detail.data?.companyInfo?.companyName || proposal?.ticker || "이전 투자 제안"}</h2>
        {family.status === "error" && <div className="paper-inline-state" role="alert">
          <p>{simulationError(family.error, "연결된 자녀를 확인하지 못했습니다.")}</p>
          <button className="paper-small-button" type="button" onClick={family.refresh}>다시 시도</button>
        </div>}
        {family.status === "loading" && <p className="paper-muted" role="status">연결된 자녀를 확인하는 중…</p>}
        {family.status === "ready" && !child && <p className="paper-muted">조회할 자녀를 먼저 선택해 주세요.</p>}
        {child && !key && <p className="paper-muted">제안 번호를 확인해 주세요.</p>}
        {detail.status === "loading" && <p className="paper-muted" role="status">제안을 불러오는 중…</p>}
        {detail.status === "error" && <div className="paper-inline-state" role="alert">
          <p>{simulationError(detail.error, "이전 투자 제안을 불러오지 못했습니다.")}</p>
          <button className="paper-small-button" type="button" onClick={detail.refresh}>다시 시도</button>
        </div>}
        {proposal && (
          <>
            <p className="paper-muted">{child.name} · {proposal.tradingCode === 1 ? "매수" : "매도"} {proposal.quantity}주 · {proposalStatuses[proposal.status] || "이전 기록"}</p>
            <ul className="paper-rows">
              <li>
                <strong>자녀의 제안 메시지</strong>
                <p>{proposal.message || "등록된 메시지가 없습니다."}</p>
                <p className="paper-muted">{formatTime(proposal.createDate)}</p>
              </li>
              {answer && <li>
                <strong>거절 메시지</strong>
                <p>{answer.message || "등록된 메시지가 없습니다."}</p>
                <p className="paper-muted">{formatTime(answer.createDate)}</p>
              </li>}
            </ul>
          </>
        )}
      </section>
      <nav className="paper-history-links" aria-label="투자 제안 이동">
        <Link to="/invest/history">이전 투자 제안 목록</Link>
        <Link to="/invest">모의투자 관리</Link>
      </nav>
    </div>
  );
}
