import { useRef, useState } from "react";
import { LuChevronDown, LuClock, LuWallet } from "react-icons/lu";
import { normalizeNumber } from "../../utils/normalizeNumber";

export default function MissionReview({ mission, onDecision, onRefresh, refreshing, initiallyOpen }) {
  const [answer, setAnswer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);

  async function confirm(choice) {
    if (locked.current || choice === null || refreshing) return;
    locked.current = true;
    setSaving(true);
    setError("");
    try {
      await onDecision(mission, choice);
      setAnswer(null);
    } catch {
      setError("미션 처리 결과를 확인하지 못했어요. 다시 시도해 주세요.");
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  if (mission.rewardStatus === "PENDING" || mission.rewardStatus === "FAILED") {
    const failed = mission.rewardStatus === "FAILED";
    const Icon = failed ? LuWallet : LuClock;
    return (
      <div className="parent-mission-reward" data-failed={failed || undefined}>
        <div>
          <Icon aria-hidden="true" />
          <p role="status">{failed ? "보호자 계좌 잔액이 부족해요." : "자녀의 계좌에 보상을 보내고 있어요."}</p>
        </div>
        <div className="parent-feature-actions">
          {failed ? (
            <button className="paper-primary" type="button" disabled={saving || refreshing} onClick={() => confirm(true)}>
              {saving ? "다시 요청 중…" : "보상 다시 지급"}
            </button>
          ) : (
            <button className="paper-small-button" type="button" disabled={refreshing} onClick={onRefresh}>
              {refreshing ? "상태 확인 중…" : "지급 상태 새로고침"}
            </button>
          )}
        </div>
        {error && <p className="paper-error" role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <details className="parent-feature-review" open={initiallyOpen}>
      <summary className="paper-small-button parent-feature-row-link">검토 <LuChevronDown aria-hidden="true" /></summary>
      {answer === null ? (
        <div className="parent-feature-actions">
          <button className="paper-small-button" type="button" disabled={refreshing} onClick={() => setAnswer(false)}>다시 수행 요청</button>
          <button className="paper-primary" type="button" disabled={refreshing} onClick={() => setAnswer(true)}>완료 확인</button>
        </div>
      ) : (
        <div className="paper-confirm" role="group" aria-label="미션 처리 확인">
          <p>{answer ? "미션을 완료 처리할까요?" : "미션을 다시 수행하도록 요청할까요?"}</p>
          {answer && mission.price > 0 && <p className="paper-muted">
            보상 {normalizeNumber(mission.price)}원{mission.automaticReward === true ? " · 보호자 생활 계좌에서 지급" : ""}
          </p>}
          <div className="parent-feature-actions">
            <button className="paper-small-button" type="button" disabled={saving} onClick={() => { setAnswer(null); setError(""); }}>돌아가기</button>
            <button className="paper-primary" type="button" disabled={saving || refreshing} onClick={() => confirm(answer)}>{saving ? "처리 중…" : "확인"}</button>
          </div>
        </div>
      )}
      {error && <p className="paper-error" role="alert">{error}</p>}
    </details>
  );
}
