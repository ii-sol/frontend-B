import { useCallback, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuListChecks, LuSend } from "react-icons/lu";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import MissionReview from "../../components/Mission/MissionReview";
import { acceptMissionRequest, fetchMissionDetail } from "../../services/mission";
import { useResource } from "../../utils/useResource";
import { normalizeNumber } from "../../utils/normalizeNumber";
import "../Investment/simulation/simulation.css";

const time = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });
const statuses = { 1: "보호자 응답 대기", 2: "자녀 응답 대기", 3: "진행 중", 4: "완료", 5: "취소", 6: "완료 확인 대기" };

function formatDate(date) {
  const value = date ? new Date(date) : null;
  return value && Number.isFinite(value.getTime()) ? time.format(value) : "지정되지 않음";
}

export default function ReceivedDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const child = useOutletContext();
  const parentSn = useSelector((state) => state.user.userInfo?.sn);
  const load = useCallback(async (signal) => {
    const item = await fetchMissionDetail(id, signal);
    if (String(item?.id) !== id || String(item.childSn) !== child.id || String(item.parentsSn) !== String(parentSn)) {
      throw new Error("선택한 자녀의 미션을 확인할 수 없습니다.");
    }
    return item;
  }, [id, child.id, parentSn]);
  const validId = /^[1-9]\d{0,9}$/.test(id) && Number(id) <= 2147483647;
  const resource = useResource(validId ? [parentSn, child.id, id].join(":") : null, load);
  const mission = resource.data;
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const inFlight = useRef(false);

  async function decide(answer) {
    if (mission?.status !== 1 || inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    setError("");
    try {
      await acceptMissionRequest({ id: mission.id, childSn: mission.childSn, parentsSn: mission.parentsSn, answer });
      navigate("/mission", { replace: true });
    } catch {
      setError("미션 요청을 처리하지 못했어요. 상태를 확인하고 다시 시도해 주세요.");
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  async function review(item, answer) {
    await acceptMissionRequest({ id: item.id, childSn: child.serial, parentsSn: parentSn, answer });
    setNotice(answer ? "미션을 완료 처리했어요." : "미션을 다시 진행 중으로 바꿨어요.");
    resource.refresh();
  }

  return (
    <main className="paper-workspace parent-feature-page" lang="ko">
      <ParentFeatureHeader title={mission?.status === 6 ? "미션 완료 확인" : "미션 요청"} actions={
        <Link className="parent-feature-row-link" to="/mission"><LuListChecks aria-hidden="true" />미션 목록</Link>
      } />
      <section className="paper-card">
        {!validId && <p>미션 번호를 확인해 주세요.</p>}
        {resource.status === "loading" && !mission && <p role="status">미션을 확인 중이에요.</p>}
        {resource.status === "error" && <div className="paper-inline-state" role="alert">
          <p>미션 요청을 불러오지 못했어요.</p>
          <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
        </div>}
        {mission && (
          <>
            <div className="paper-between parent-feature-row-head">
              <h2>{child.name}의 미션</h2>
              <span className="paper-badge">{statuses[mission.status] ?? "상태 확인 중"}</span>
            </div>
            <dl className="paper-transfer-details">
              <div><dt>미션 내용</dt><dd>{mission.content}</dd></div>
              <div><dt>약속한 보상</dt><dd>{normalizeNumber(mission.price)}원</dd></div>
              <div><dt>미션 마감일</dt><dd>{formatDate(mission.dueDate)}</dd></div>
            </dl>
            {mission.status === 1 ? <div className="paper-order-actions">
              <button className="paper-small-button" type="button" disabled={saving} onClick={() => decide(false)}>거절</button>
              <button className="paper-primary" type="button" disabled={saving} onClick={() => decide(true)}>수락</button>
            </div> : mission.status === 6
              ? <MissionReview mission={mission} onDecision={review} refreshing={resource.status !== "ready"} initiallyOpen />
              : mission.status === 4 && <div className="parent-feature-actions">
                <p className="paper-muted">약속한 보상은 계좌 송금에서 보낼 수 있어요.</p>
                <Link className="parent-feature-row-link" to="/account/select"><LuSend aria-hidden="true" />보상 송금</Link>
              </div>}
          </>
        )}
        {notice && <p className="paper-notice" role="status">{notice}</p>}
        {error && <p className="paper-error" role="alert">{error}</p>}
      </section>
    </main>
  );
}
