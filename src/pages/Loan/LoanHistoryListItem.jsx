import React, { useCallback } from "react";
import { useSelector } from "react-redux";
import AccountSectionSkeleton from "~/components/common/AccountSectionSkeleton";
import EmptyState from "~/components/common/EmptyState";
import LoanHistoryCard from "~/components/Loan/LoanHistoryCard";
import { baseInstance } from "../../services/api";
import { useResource } from "../../utils/useResource";

const monthFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit" });
const dateFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" });

function dateLabel(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? dateFormat.format(date) : null;
}

export default function LoanHistoryListItem() {
  const { status, year, month } = useSelector((state) => state.history);
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const childId = useSelector((state) => state.user.selectedChildSn);
  const load = useCallback(async (signal) => {
    const { data } = await baseInstance.get(`/loan/${childId}`, { signal });
    if (!data?.success || !Array.isArray(data.response)) throw new Error("Invalid loan history");
    return data.response;
  }, [childId]);
  const { data, error, refresh } = useResource(viewer && childId ? `${viewer}:${childId}` : null, load);
  const selectedMonth = year + "-" + String(month).padStart(2, "0");
  const history = (data || []).filter((item) => {
    if ((item.status !== 4 && item.status !== 5) || (status !== 0 && status !== item.status)) return false;
    const date = new Date(item.createDate);
    return Number.isFinite(date.getTime()) && monthFormat.format(date) === selectedMonth;
  });

  if (error) return (
    <div className="loan-history-error" role="alert">
      <p>대출 기록을 불러오지 못했어요.</p>
      <button className="isol-back-link" type="button" onClick={refresh}>다시 조회</button>
    </div>
  );
  if (!data) return <AccountSectionSkeleton label="대출 기록을 확인 중이에요." />;
  if (!history.length) return <EmptyState>선택한 달에 해당하는 대출 기록이 없어요.</EmptyState>;
  return (
    <ul className="loan-history-list" aria-label="대출 기록">
      {history.map((loan) => (
        <li key={loan.id}>
          <LoanHistoryCard status={loan.status} title={loan.title} amount={loan.amount}
            to={"/loan/detailOnGoing/" + loan.id} createDate={dateLabel(loan.createDate) || "날짜 미확인"} dueDate={dateLabel(loan.dueDate)} />
        </li>
      ))}
    </ul>
  );
}
