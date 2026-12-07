import React, { useCallback } from "react";
import { useSelector } from "react-redux";
import { Link, useOutletContext } from "react-router-dom";
import { LuChevronRight } from "react-icons/lu";
import styled from "styled-components";
import EmptyState from "~/components/common/EmptyState";
import { normalizeSeoulDate } from "../../pages/Activity/calendarDate";
import { baseInstance } from "../../services/api";
import { useResource } from "../../utils/useResource";

const filters = { 1: [3, 4], 2: [1], 3: [5] };
const labels = { 1: "대기", 3: "수락", 4: "수락", 5: "거절", 6: "불가" };
const quantity = new Intl.NumberFormat("ko-KR");

export default function SuggestHistoryList() {
  const { status, year, month } = useSelector((state) => state.history);
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const childId = useOutletContext().id;
  const load = useCallback(async (signal) => {
    const { data } = await baseInstance.get("/proposal/invest/history/0", {
      params: { csn: childId, year, month }, signal,
    });
    if (!data?.success || !Array.isArray(data.response)) throw new Error("Invalid investment proposal history");
    return data.response;
  }, [childId, year, month]);
  const { data, error, refresh } = useResource(`${viewer}:${childId}:${year}:${month}`, load);
  const entries = data?.filter((entry) => status === 0 || filters[status]?.includes(entry.status));

  if (error) return <div role="alert">
    <p>투자 제안 내역을 불러오지 못했어요.</p>
    <button type="button" className="isol-back-link" onClick={refresh}>다시 조회</button>
  </div>;
  if (!entries) return <div className="isol-skeleton" aria-busy="true" role="status" aria-label="투자 제안 내역을 확인 중이에요">
    <div className="isol-skeleton-line" style={{ "--isol-line-height": "68px" }} />
  </div>;
  if (!entries.length) return <EmptyState>선택한 달에 해당하는 투자 제안이 없어요.</EmptyState>;
  return (
    <History aria-label="이전 투자 제안">
      {entries.map((entry) => ({ ...entry, date: normalizeSeoulDate(entry.createDate) }))
        .sort((left, right) => right.date.localeCompare(left.date) || right.proposeId - left.proposeId)
        .map((entry) => (
          <li key={entry.proposeId}>
            <Record to={"/invest/history/" + entry.proposeId}>
              <div>
                <strong>{entry.message || "투자 제안"}</strong>
                <small>{entry.companyName || entry.ticker} · {quantity.format(entry.quantity)}주</small>
                {(entry.recieverName || entry.date) && <small>{[entry.recieverName, entry.date].filter(Boolean).join(" · ")}</small>}
              </div>
              <span>{labels[entry.status] || "상태 미확인"}</span>
              <LuChevronRight aria-hidden="true" />
            </Record>
          </li>
        ))}
    </History>
  );
}

const History = styled.ul`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Record = styled(Link)`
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
  span { padding: 3px 8px; border-radius: 18px; background: #e7f1fe; color: #2d547d; font-size: 12px; font-weight: 700; }
`;
