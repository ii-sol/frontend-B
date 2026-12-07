import { useCallback, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuChevronDown, LuChevronRight, LuPlus } from "react-icons/lu";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import { acceptMissionRequest, fetchOngoingMissions, fetchPendingMissions } from "../../services/mission";
import { useResource } from "../../utils/useResource";

const won = new Intl.NumberFormat("ko-KR");
const dateLabel = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" });
const labels = { 1: "보호자 응답 대기", 2: "자녀 응답 대기", 3: "진행 중", 6: "완료 확인 대기" };

function formatDate(date) {
  const value = date ? new Date(date) : null;
  return value && Number.isFinite(value.getTime()) ? dateLabel.format(value) : null;
}

function Review({ mission, onDecision, refreshing }) {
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
    <details className="parent-feature-review">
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

function MissionGroup({ title, rows, empty, onDecision, refreshing }) {
  return (
    <section className="paper-card" aria-label={title}>
      <h2>{title}</h2>
      {!rows.length && <p className="paper-muted">{empty}</p>}
      <ul className="paper-rows">
        {rows.map((mission) => {
          const deadline = formatDate(mission.dueDate);
          return (
            <li key={mission.id}>
              <div className="paper-between parent-feature-row-head">
                <strong>{mission.content}</strong>
                <span className="paper-badge">{labels[mission.status]}</span>
              </div>
              <div className="paper-between parent-feature-row-head">
                <p className="paper-muted">{deadline ? "완료일 " + deadline : "완료일 미지정"}</p>
                <strong className="parent-feature-value">{won.format(mission.price)}원</strong>
              </div>
              {mission.status === 1 && (
                <Link className="parent-feature-row-link" to={"/mission/request/receive/" + mission.id} aria-label={mission.content + " 상세"}>
                  미션 요청 상세 <LuChevronRight aria-hidden="true" />
                </Link>
              )}
              {mission.status === 6 && <Review mission={mission} onDecision={onDecision} refreshing={refreshing} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Mission() {
  const child = useOutletContext();
  const parent = useSelector((state) => state.user.userInfo?.sn);
  const load = useCallback(async (signal) => {
    const rows = await Promise.all([
      fetchOngoingMissions(child.id, signal), fetchPendingMissions(child.id, signal),
    ]);
    if (!rows.every(Array.isArray)) throw new Error("미션 목록을 확인할 수 없습니다.");
    return rows;
  }, [child.id]);
  const resource = useResource(String(parent) + ":" + child.id, load);
  const [ongoing = [], pending = []] = resource.data || [];
  const [notice, setNotice] = useState("");
  const belongsToChild = (mission) => String(mission.childSn) === child.id && String(mission.parentsSn) === String(parent);
  const requests = pending.filter(belongsToChild).filter(({ status }) => status === 1 || status === 2).reverse();
  const reviews = ongoing.filter(belongsToChild).filter(({ status }) => status === 6);
  const active = ongoing.filter(belongsToChild).filter(({ status }) => status === 3).sort((a, b) =>
    (Date.parse(a.dueDate) || Infinity) - (Date.parse(b.dueDate) || Infinity)
  );

  async function decide(mission, answer) {
    await acceptMissionRequest({ id: mission.id, childSn: child.serial, parentsSn: parent, answer });
    setNotice(answer ? "미션을 완료 처리했어요." : "미션을 다시 진행 중으로 바꿨어요.");
    resource.refresh();
  }

  return (
    <main className="paper-workspace parent-feature-page" lang="ko">
      <ParentFeatureHeader title={child.name + "의 미션 관리"} actions={<>
        <Link className="paper-small-button" to="/mission/history">지난 미션</Link>
        <Link className="paper-primary" to="/mission/create"><LuPlus aria-hidden="true" />미션 요청하기</Link>
      </>} />
      {notice && <p className="paper-notice" role="status">{notice}</p>}
      {resource.status === "loading" && !resource.data && <p className="paper-card paper-muted" role="status">미션을 확인 중이에요.</p>}
      {resource.status === "error" && <div className="paper-card paper-inline-state" role="alert">
        <p>미션을 불러오지 못했어요.</p>
        <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      </div>}
      {resource.data && (
        <div className="parent-feature-boards">
          <div className="parent-feature-stack">
            <MissionGroup title="완료 확인" rows={reviews} empty="확인할 완료 미션이 없어요."
              onDecision={decide} refreshing={resource.status !== "ready"} />
            <MissionGroup title="응답 대기" rows={requests} empty="응답을 기다리는 미션이 없어요." />
          </div>
          <MissionGroup title="진행 중" rows={active} empty="진행 중인 미션이 없어요." />
        </div>
      )}
    </main>
  );
}
