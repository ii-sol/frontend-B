import React, { useCallback } from "react";
import { useSelector } from "react-redux";
import EmptyState from "~/components/common/EmptyState";
import MissionHistoryEntries from "./MissionHistoryEntries";
import { useOutletContext } from "react-router-dom";
import { fetchMissionHistory } from "../../services/mission";
import { useResource } from "../../utils/useResource";

export default function MissionHistoryListItem() {
  const { year, month, status } = useSelector((state) => state.history);
  const parentSn = useSelector((state) => state.user.userInfo?.sn);
  const child = useOutletContext();
  const childId = child.id;
  const load = useCallback(async (signal) => {
    const rows = await fetchMissionHistory(childId, year, month, status, signal);
    return rows.filter((item) => String(item.childSn) === childId && String(item.parentsSn) === String(parentSn));
  }, [childId, month, parentSn, status, year]);
  const { data, error, refresh } = useResource(JSON.stringify([parentSn, childId, year, month, status]), load);
  if (error) return (
    <div role="alert">
      <p>미션 내역을 불러오지 못했어요.</p>
      <button type="button" className="isol-back-link" onClick={refresh}>다시 조회</button>
    </div>
  );
  if (!data) return (
    <div className="isol-skeleton" role="status" aria-label="미션 내역을 확인 중이에요" aria-busy="true">
      <div className="isol-skeleton-line" style={{ "--isol-line-height": "65px" }} />
    </div>
  );
  if (!data.length) return <EmptyState>선택한 달에 해당하는 미션이 없어요.</EmptyState>;
  return <MissionHistoryEntries rows={data} />;
}
