import styled from "styled-components";
import { MdArrowBackIos } from "react-icons/md";

export default function Header({ onLeftClick, title, right, onRightClick }) {
  return (
    <Container>
      {onLeftClick ? (
        <Action type="button" aria-label="뒤로 가기" onClick={onLeftClick}>
          <MdArrowBackIos aria-hidden="true" />
        </Action>
      ) : <span />}
      <Title>{title}</Title>
      {right && onRightClick ? <RightAction type="button" onClick={onRightClick}>{right}</RightAction>
        : right ? <RightText>{right}</RightText> : <span />}
    </Container>
  );
}

const Container = styled.header`
  display: grid;
  grid-template-columns: minmax(44px, 1fr) auto minmax(44px, 1fr);
  align-items: center;
  gap: 6px;
  margin: 0 0 14px;
  color: #17345d;
`;

const Action = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 44px;
  min-block-size: 44px;
  padding: 4px 6px;
  border: 1px solid #dce6f3;
  border-radius: 9px;
  background: #fff;
  justify-self: start;
  font-size: 19px;

  &:hover { background: #eef4ff; }
  &:focus-visible { outline: 2px solid #1b5fc4; outline-offset: 2px; }
`;

const RightAction = styled(Action)`
  justify-self: end;
  color: #1b5fc4;
  font-size: 14px;
  font-weight: 680;
  white-space: nowrap;
`;

const RightText = styled.span`
  justify-self: end;
  color: #52677f;
  font-size: 14px;
`;

const Title = styled.h1`
  text-align: center;
  font-size: clamp(20px, 4.5vw, 27px);
  font-weight: 740;
  line-height: 1.25;
`;
