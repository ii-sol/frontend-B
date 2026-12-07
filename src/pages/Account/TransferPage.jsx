import { Link } from "react-router-dom";
import "../Investment/simulation/simulation.css";

export function TransferPage({ title, back = "/", children }) {
  return (
    <main className="paper-workspace" lang="ko">
      <Link className="paper-inline-link" to={back}>돌아가기</Link>
      <header className="paper-header"><h1>{title}</h1></header>
      <section className="paper-card paper-transfer-card">{children}</section>
    </main>
  );
}

export const won = new Intl.NumberFormat("ko-KR");
