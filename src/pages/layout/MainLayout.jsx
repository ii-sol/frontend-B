import React, { Suspense, useEffect } from "react";
import SolCharacter from "../../assets/img/common/character/character_sol.svg";
import { Outlet, useLocation, useMatches } from "react-router-dom";
import NotificationFeed from "../../components/Notification/NotificationFeed";

export default function MainLayout() {
  const matches = useMatches();
  const { search } = useLocation();
  const page = [...matches].reverse().find((match) => match.handle?.title)?.handle;
  const view = new URLSearchParams(search).get("view");
  const title = page?.views && view && Object.hasOwn(page.views, view) ? page.views[view] : page?.title || "홈";

  useEffect(() => {
    document.title = `${title} · iSOL 보호자`;
  }, [title]);

  return (
    <div className="isol-route-frame">
      <a className="isol-skip-link" href="#isol-route-content">본문으로 이동</a>
      <NotificationFeed />
      <div className="isol-route-content" id="isol-route-content" tabIndex={-1}>
        <Suspense fallback={<RouteSkeleton />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}

function RouteSkeleton() {
  return (
    <div className="isol-skeleton isol-route-skeleton" role="status" aria-label="화면을 불러오는 중이에요" aria-busy="true">
      <div className="isol-skeleton-line" style={{ "--isol-line-width": "40%", "--isol-line-height": "28px" }} />
      <div className="isol-route-skeleton-card" aria-hidden="true">
        <div className="isol-route-skeleton-content">
          <div className="isol-skeleton-line" style={{ "--isol-line-width": "55%" }} />
          <div className="isol-skeleton-line" />
          <div className="isol-skeleton-line" style={{ "--isol-line-width": "75%" }} />
        </div>
        <img src={SolCharacter} alt="" />
      </div>
    </div>
  );
}
