import { useDispatch, useSelector } from "react-redux";
import { Link, Outlet } from "react-router-dom";
import { setActiveChild } from "../store/reducers/Auth/user";
import { useLinkedChildren } from "../utils/useLinkedChildren";
import "../pages/Investment/simulation/simulation.css";

export default function ChildScope({ switchable = false }) {
  const dispatch = useDispatch();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const selected = useSelector((state) => state.user.selectedChildSn);
  const family = useLinkedChildren(viewer);
  const children = family.data || [];
  const child = children.find((member) => member.id === String(selected));
  if (child) return (
    <>
      {switchable && <div className="paper-workspace paper-scoped-child" lang="ko">
        <div className="paper-card paper-child-picker">
          <label htmlFor="scoped-child">조회 자녀</label>
          <select id="scoped-child" value={child.id} onChange={(event) => {
            dispatch(setActiveChild(children.find((member) => member.id === event.target.value)));
          }}>
            {children.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
          </select>
        </div>
      </div>}
      <Outlet key={String(viewer) + ":" + child.id} context={child} />
    </>
  );

  return (
    <main className="paper-workspace" lang="ko">
      <section className="paper-card" aria-labelledby="child-scope-title">
        <h2 id="child-scope-title">조회할 자녀를 선택해 주세요</h2>
        {family.status === "loading" && <p className="paper-muted" role="status">연결된 자녀를 확인하고 있어요.</p>}
        {family.status === "error" && <div className="paper-inline-state" role="alert">
          <p>연결된 자녀를 불러오지 못했어요.</p>
          <button className="paper-small-button" type="button" onClick={family.refresh}>다시 시도</button>
        </div>}
        {family.status === "ready" && !children.length &&
          <p className="paper-muted">연결된 자녀가 없어요. <Link className="paper-inline-link" to="/mypage">가족 연결 확인</Link></p>}
        {children.length > 0 && <ul className="paper-rows">
          {children.map((member) => (
            <li key={member.id}><button type="button" className="paper-small-button" onClick={() => dispatch(setActiveChild(member))}>{member.name}</button></li>
          ))}
        </ul>}
      </section>
      <Link className="paper-inline-link" to="/">홈으로 돌아가기</Link>
    </main>
  );
}
