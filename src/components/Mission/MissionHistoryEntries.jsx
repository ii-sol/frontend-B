import React from "react";
import { Link } from "react-router-dom";
import { LuChevronRight } from "react-icons/lu";
import { styled } from "styled-components";
import { missionStatusLabel } from "./missionStatus";

const amount = new Intl.NumberFormat("ko-KR");
const date = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" });

function dateLabel(value) {
  const parsed = value == null ? null : new Date(value);
  return parsed && Number.isFinite(parsed.getTime()) ? date.format(parsed) : null;
}

export default function MissionHistoryEntries({ rows }) {
  return (
    <Records aria-label="지난 미션">
      {rows.map(({ id, status, content, price, createDate, completeDate, rewardStatus }) => (
        <li key={id}>
          <Entry to={"/mission/request/receive/" + id}>
            <div><strong>{content}</strong>{dateLabel(completeDate ?? createDate) && <small>{completeDate ? (status === 4 ? "완료 " : "취소 ") : "요청 "}{dateLabel(completeDate ?? createDate)}</small>}</div>
            <div className="mission-result">
              <span data-status={status}>{missionStatusLabel({ status, rewardStatus })}</span>
              <strong>{price == null ? "—" : amount.format(price) + "원"}</strong>
            </div>
            <LuChevronRight aria-hidden="true" />
          </Entry>
        </li>
      ))}
    </Records>
  );
}

const Records = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Entry = styled(Link)`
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
  small { display: block; margin-top: 4px; color: #526b86; font-size: 13px; }
  .mission-result { display: grid; justify-items: end; gap: 4px; font-variant-numeric: tabular-nums; }
  .mission-result span { padding: 3px 8px; border-radius: 18px; background: #ffedf0; color: #953b4d; font-size: 12px; font-weight: 700; }
  .mission-result span[data-status="4"] { background: #e6f5ed; color: #266251; }
`;
