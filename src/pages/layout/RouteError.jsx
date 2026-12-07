import React from "react";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="isol-route-frame">
      <section className="isol-route-feedback" aria-labelledby="isol-route-error">
        <h1 id="isol-route-error">{missing ? "페이지를 찾을 수 없어요." : "화면을 불러오지 못했어요."}</h1>
        {missing && <p>주소가 바뀌었을 수 있어요.</p>}
        <Link to="/">홈으로 돌아가기</Link>
      </section>
    </main>
  );
}
