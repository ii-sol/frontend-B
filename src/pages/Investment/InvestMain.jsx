import { lazy, Suspense, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuArrowLeft } from "react-icons/lu";
import { Link, useSearchParams } from "react-router-dom";
import { simulationError } from "../../services/simulation";
import { setActiveChild } from "../../store/reducers/Auth/user";
import AccountPanel from "./simulation/AccountPanel";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import "./simulation/simulation.css";

const MarketPanel = lazy(() => import("./simulation/MarketPanel"));

const views = [
  ["account", "자녀 계좌"],
  ["market", "시장 탐색"],
  ["activity", "활동 내역"],
];

function InvestWorkspace({ viewerId }) {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const selectedId = useSelector((state) => state.user.selectedChildSn);
  const family = useLinkedChildren(viewerId);
  const keys = useRef(new Map());
  const children = family.data || [];
  const child = children.find(({ id }) => id === String(selectedId));
  const view = views.some(([id]) => id === params.get("view")) ? params.get("view") : "account";

  function pickChild(event) {
    const next = children.find(({ id }) => id === event.target.value);
    dispatch(setActiveChild(next));
  }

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
          <section className="paper-card paper-child-picker">
            <label htmlFor="paper-child">조회 자녀</label>
            <select id="paper-child" value={child?.id ?? ""} onChange={pickChild} disabled={!children.length}>
              <option value="">자녀 선택</option>
              {children.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            {family.status === "loading" && <p className="paper-muted" role="status">연결된 자녀를 확인하는 중…</p>}
            {family.status === "ready" && !children.length && <p className="paper-muted">연결된 자녀가 없습니다. <Link className="paper-small-button" to="/mypage">가족 연결 확인</Link></p>}
            {family.status === "ready" && children.length > 0 && !child && <p className="paper-muted">모의 계좌를 확인할 자녀를 선택해 주세요.</p>}
            {family.status === "error" && <div className="paper-inline-state" role="alert">
              <p>{simulationError(family.error, "연결된 자녀를 확인하지 못했습니다.")}</p>
              <button className="paper-small-button" type="button" onClick={family.refresh}>다시 시도</button>
            </div>}
          </section>
          {child && <AccountPanel key={child.id} child={child} view={view} approvalKeys={keys.current} />}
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
