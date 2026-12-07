import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";
import FetchSSE from "../../utils/FetchSSE";

export default function MainLayout() {
  return (
    <div className="isol-route-frame">
      <a className="isol-skip-link" href="#isol-route-content">본문으로 이동</a>
      <FetchSSE />
      <div className="isol-route-content" id="isol-route-content" tabIndex={-1}>
        <Suspense fallback={<p className="isol-route-feedback" role="status">화면을 불러오는 중이에요…</p>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
