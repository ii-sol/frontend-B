import { lazy, Suspense, useRef } from "react";
import { useSelector } from "react-redux";
import { LuArrowLeft } from "react-icons/lu";
import { Link, useSearchParams } from "react-router-dom";
import { useActiveChild } from "../../utils/useActiveChild";
import AccountPanel from "./simulation/AccountPanel";
import ChildPicker from "../../components/common/ChildPicker";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import "./simulation/simulation.css";

const MarketPanel = lazy(() => import("./simulation/MarketPanel"));

const views = [
  ["account", "자녀 계좌"],
  ["market", "시장 탐색"],
  ["activity", "활동 내역"],
];

function InvestWorkspace({ viewerId }) {
  const [params, setParams] = useSearchParams();
  const family = useLinkedChildren(viewerId);
  const keys = useRef(new Map());
  const children = family.data || [];
  const { child, select } = useActiveChild(children);
  const view = views.some(([id]) => id === params.get("view")) ? params.get("view") : "account";
  const orderId = params.get("orderId");

  return (
    <main className="paper-workspace" lang="ko">
      <header className="paper-header">
        <div><Link to="/" className="isol-back-link"><LuArrowLeft aria-hidden="true" />홈으로</Link><h1>모의투자 관리</h1></div>
        <span className="paper-mode">보호자 · 모의투자</span>
      </header>
      <nav className="paper-nav" aria-label="모의투자 메뉴">
        {views.map(([id, label]) => (
          <button type="button" key={id} aria-current={view === id ? "page" : undefined} onClick={() => {
            const next = new URLSearchParams(params);
            next.set("view", id);
            next.delete("orderId");
            setParams(next);
          }}>{label}</button>
        ))}
      </nav>
      {view === "market" ? (
        <Suspense fallback={<p className="paper-card paper-muted" role="status">시장 탐색을 여는 중…</p>}>
          <MarketPanel instrumentId={params.get("instrument")} onSelect={(id) => {
            const next = new URLSearchParams(params);
            next.set("instrument", id);
            setParams(next);
          }} />
        </Suspense>
      ) : (
        <>
          <ChildPicker children={children} selectedId={child?.id} status={family.status}
            refresh={family.refresh} onSelect={select} />
          {child && <AccountPanel key={child.id + ":" + (orderId ?? "")} child={child} view={view}
            approvalKeys={keys.current} orderId={orderId} />}
        </>
      )}
    </main>
  );
}

export default function InvestMain() {
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  if (!viewer) return <p className="paper-card">보호자 정보를 확인할 수 없습니다. <Link className="paper-inline-link" to="/login">로그인</Link></p>;
  return <InvestWorkspace key={String(viewer)} viewerId={String(viewer)} />;
}
