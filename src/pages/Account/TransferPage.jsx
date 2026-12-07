import { Link } from "react-router-dom";
import "../Investment/simulation/simulation.css";
import "./transfer-recipients.css";

export function TransferPage({ title, back = "/", children }) {
  return (
    <main className="paper-workspace paper-transfer-page" lang="ko">
      <Link className="isol-back-link" to={back}>돌아가기</Link>
      <header className="paper-header"><h1>{title}</h1></header>
      <section className="paper-card paper-transfer-card">{children}</section>
    </main>
  );
}

export const won = new Intl.NumberFormat("ko-KR");
