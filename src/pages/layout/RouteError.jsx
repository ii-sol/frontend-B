import React, { useEffect } from "react";
import SolCharacter from "../../assets/img/common/character/character_sol.svg";
import { LuArrowLeft } from "react-icons/lu";
import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();
  const missing = isRouteErrorResponse(error) && error.status === 404;
  useEffect(() => {
    const title = missing ? "페이지를 찾을 수 없어요" : "화면을 불러오지 못했어요";
    document.title = `${title} · iSOL 보호자`;
  }, [missing]);

  return (
    <main className="isol-route-frame">
      <section className="isol-route-feedback isol-error-card" aria-labelledby="isol-route-error">
        <img src={SolCharacter} alt="" />
        <h1 id="isol-route-error">{missing ? "페이지를 찾을 수 없어요." : "화면을 불러오지 못했어요."}</h1>
        {missing && <p>주소가 바뀌었을 수 있어요.</p>}
        <Link className="isol-back-link" to="/"><LuArrowLeft aria-hidden="true" />홈으로</Link>
      </section>
    </main>
  );
}
