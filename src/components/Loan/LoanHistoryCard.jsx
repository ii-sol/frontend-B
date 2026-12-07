import React from "react";
import { Link } from "react-router-dom";
import { LuChevronRight } from "react-icons/lu";
import { styled } from "styled-components";

const won = new Intl.NumberFormat("ko-KR");

export default function LoanHistoryCard({ status, title, amount, createDate, dueDate, to }) {
  return (
    <Card to={to}>
      <div><strong>{title}</strong><small>신청 {createDate}{dueDate && " · 만기 " + dueDate}</small></div>
      <Summary>
        <span data-status={status}>{status === 4 ? "완료" : "거절"}</span>
        <strong>{won.format(amount)}원</strong>
      </Summary>
      <LuChevronRight aria-hidden="true" />
    </Card>
  );
}

const Card = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 16px;
  align-items: center;
  gap: 9px;
  padding: clamp(11px, 2vw, 16px);
  border: 1px solid #d7e6f5;
  border-radius: 14px;
  background: #fff;
  color: #21456e;
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover { border-color: #a6c7ee; background: #f7fbff; }
  small { display: block; margin-top: 5px; font-size: 13px; color: #526b86; }
`;

const Summary = styled.div`
  display: grid;
  justify-items: end;
  gap: 4px;
  text-align: right;
  font-variant-numeric: tabular-nums;
  span { padding: 3px 8px; border-radius: 20px; color: #953b4d; background: #ffedf0; font-size: 12px; font-weight: 700; }
  span[data-status="4"] { color: #266251; background: #e6f5ed; }
`;
