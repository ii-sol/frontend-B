import { useRef, useState } from "react";
import { LuChevronDown } from "react-icons/lu";

export default function MissionReview({ mission, onDecision, refreshing, initiallyOpen }) {
  const [answer, setAnswer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const locked = useRef(false);

  async function confirm() {
    if (locked.current || answer === null || refreshing) return;
    locked.current = true;
    setSaving(true);
    setError("");
    try {
      await onDecision(mission, answer);
      setAnswer(null);
    } catch {
      setError("미션 처리 결과를 확인하지 못했어요. 다시 시도해 주세요.");
    } finally {
      locked.current = false;
      setSaving(false);
    }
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
          <div className="parent-feature-actions">
            <button className="paper-small-button" type="button" disabled={saving} onClick={() => { setAnswer(null); setError(""); }}>돌아가기</button>
            <button className="paper-primary" type="button" disabled={saving || refreshing} onClick={confirm}>{saving ? "처리 중…" : "확인"}</button>
          </div>
        </div>
      )}
      {error && <p className="paper-error" role="alert">{error}</p>}
    </details>
  );
}
