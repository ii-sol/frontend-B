import { LuArrowLeft } from "react-icons/lu";
import { Link, useLocation } from "react-router-dom";
import styled from "styled-components";

export default function Header({ type, title = "투자" }) {
  const { pathname } = useLocation();
  const readView = /^\/invest\/(history|tradehistory|investhistory)(\/|$)/.test(pathname);
  const proposal = pathname.startsWith("/invest/history/");
  const backTo = proposal ? "/invest/history" : pathname === "/invest" ? "/" : "/invest";
  const backLabel = proposal ? "제안 내역" : backTo === "/" ? "홈으로" : "모의투자";

  return (
    <Container>
      <Actions>
        <Link className="isol-back-link" to={backTo}>
          <LuArrowLeft aria-hidden="true" />{backLabel}
        </Link>
        {!readView && (
          <Link className="isol-back-link" to={type ? "/invest" : "/invest/history"}>
            {type ? "취소" : "제안 내역"}
          </Link>
        )}
      </Actions>
      <h1>{title}</h1>
    </Container>
  );
}

const Container = styled.header`
  display: grid;
  gap: 9px;
  margin-bottom: 14px;

  h1 {
    margin: 0;
    color: #17345d;
    font-size: clamp(22px, 5vw, 30px);
    font-weight: 740;
    line-height: 1.2;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
`;
