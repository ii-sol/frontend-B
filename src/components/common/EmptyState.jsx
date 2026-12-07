import React from "react";
import styled from "styled-components";
import illustration from "~/assets/img/common/empty.svg";

export default function EmptyState({ children }) {
  return (
    <Panel role="status">
      <img src={illustration} alt="" width="72" height="72" />
      <p>{children}</p>
    </Panel>
  );
}

const Panel = styled.div`
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 8px;
  min-height: 156px;
  padding: clamp(14px, 3vw, 22px);
  border: 1px solid #dbe9f5;
  border-radius: 18px;
  background: #f5faff;
  color: #34547a;
  text-align: center;
  img { width: 72px; height: 72px; object-fit: contain; }
  p { margin: 0; font-size: 15px; font-weight: 670; }
`;
