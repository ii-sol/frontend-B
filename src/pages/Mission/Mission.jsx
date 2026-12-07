import { useCallback, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuChevronRight, LuPlus } from "react-icons/lu";
import happySol from "../../assets/img/common/happySol.svg";
import MissionReview from "../../components/Mission/MissionReview";
import { missionDecisionNotice, missionStatusLabel } from "../../components/Mission/missionStatus";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import { acceptMissionRequest, fetchOngoingMissions, fetchPendingMissions } from "../../services/mission";
import { useResource } from "../../utils/useResource";

const won = new Intl.NumberFormat("ko-KR");
const dateLabel = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium" });

function formatDate(date) {
  const value = date ? new Date(date) : null;
  return value && Number.isFinite(value.getTime()) ? dateLabel.format(value) : null;
}

function MissionGroup({ title, rows, empty, onDecision, onRefresh, refreshing }) {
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
                <span className="paper-badge">{missionStatusLabel(mission)}</span>
              </div>
              <div className="paper-between parent-feature-row-head">
                <p className="paper-muted">{deadline ? "완료일 " + deadline : "완료일 미지정"}</p>
                <strong className="parent-feature-value">{won.format(mission.price)}원</strong>
              </div>
              {(mission.status !== 6 || mission.rewardStatus) && (
                <Link className="parent-feature-row-link" to={"/mission/request/receive/" + mission.id} aria-label={mission.content + " 상세"}>
                  {mission.status === 1 ? "미션 요청 상세" : "미션 상세"} <LuChevronRight aria-hidden="true" />
                </Link>
              )}
              {mission.status === 6 && <MissionReview mission={mission} onDecision={onDecision} onRefresh={onRefresh} refreshing={refreshing} />}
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
  const requests = pending.filter(belongsToChild).slice().reverse();
  const received = requests.filter(({ status }) => status === 1);
  const sent = requests.filter(({ status }) => status === 2);
  const reviews = ongoing.filter(belongsToChild).filter(({ status }) => status === 6);
  const active = ongoing.filter(belongsToChild).filter(({ status }) => status === 3).sort((a, b) =>
    (Date.parse(a.dueDate) || Infinity) - (Date.parse(b.dueDate) || Infinity)
  );

  async function decide(mission, answer) {
    const saved = await acceptMissionRequest({ id: mission.id, childSn: child.serial, parentsSn: parent, answer });
    setNotice(missionDecisionNotice(answer, saved));
    resource.refresh();
  }

  return (
    <main className="paper-workspace parent-feature-page" lang="ko">
      <ParentFeatureHeader title={child.name + "의 미션 관리"} illustration={happySol} actions={<>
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
              onDecision={decide} onRefresh={resource.refresh} refreshing={resource.status !== "ready"} />
            <MissionGroup title="받은 미션 요청" rows={received} empty="받은 미션 요청이 없어요." />
          </div>
          <div className="parent-feature-stack">
            <MissionGroup title="보낸 미션" rows={sent} empty="자녀의 응답을 기다리는 미션이 없어요." />
            <MissionGroup title="진행 중" rows={active} empty="진행 중인 미션이 없어요." />
          </div>
        </div>
      )}
    </main>
  );
}
