import { useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import { useSelector } from "react-redux";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import { readSharedGoals } from "../../services/education";
import { useResource } from "../../utils/useResource";
import { fullDateLabel, isCalendarDate } from "../Activity/calendarDate";
import "./SharedGoals.css";

const money = new Intl.NumberFormat("ko-KR");

function won(amount) {
  return Number.isSafeInteger(amount) && amount >= 0 ? money.format(amount) + "원" : "—";
}

function SavingsGoal({ goal }) {
  const hasProgress = Number.isSafeInteger(goal.targetWon) && goal.targetWon > 0
    && Number.isSafeInteger(goal.savedWon) && goal.savedWon >= 0;
  const progress = hasProgress ? Math.min(goal.savedWon, goal.targetWon) : null;
  const targetDate = isCalendarDate(goal.targetDate) ? goal.targetDate : null;

  return (
    <article className="paper-card shared-goal" aria-label={goal.title}>
      <div className="paper-between">
        <h2>{goal.title}</h2>
        {hasProgress && progress === goal.targetWon && <span className="paper-badge">목표 달성</span>}
      </div>
      <div className="shared-goal-progress">
        <p>모은 금액</p>
        <strong>{won(goal.savedWon)}</strong>
        <p>목표 {won(goal.targetWon)}</p>
        {hasProgress && <progress aria-label={goal.title + " 진행률"} max={goal.targetWon} value={progress} />}
      </div>
      {(goal.weeklyWon != null || targetDate) && <dl className="shared-goal-figures">
        {goal.weeklyWon != null && <div><dt>매주 저축 계획</dt><dd>{won(goal.weeklyWon)}</dd></div>}
        {targetDate && <div><dt>목표 날짜</dt><dd><time dateTime={targetDate}>{fullDateLabel(targetDate)}</time></dd></div>}
      </dl>}
    </article>
  );
}

export default function SharedGoals() {
  const child = useOutletContext();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const load = useCallback((signal) => readSharedGoals(child.id, signal), [child.id]);
  const resource = useResource([viewer, child.id].join(":"), load);

  return (
    <main className="paper-workspace" lang="ko">
      <ParentFeatureHeader title={`${child.name}의 공유 저축 목표`} />
      <p className="paper-muted">자녀가 공유 중인 목표만 표시돼요. 모은 금액은 목표에 기록한 금액이에요.</p>
      {resource.status === "loading" && !resource.data && <p className="paper-card paper-muted" role="status">저축 목표를 확인 중이에요.</p>}
      {resource.status === "error" && <div className="paper-card paper-inline-state" role="alert">
        <p>공유 저축 목표를 불러오지 못했어요.</p>
        <button type="button" className="paper-small-button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {resource.status === "ready" && !resource.data.length &&
        <p className="paper-card">현재 공유 중인 저축 목표가 없어요.</p>}
      {resource.data?.length > 0 && (
        <div className="shared-goal-list" aria-label="공유 저축 목표">
          {resource.data.map((goal) => <SavingsGoal key={goal.id} goal={goal} />)}
        </div>
      )}
    </main>
  );
}
