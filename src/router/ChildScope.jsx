import { useDispatch, useSelector } from "react-redux";
import { Link, Outlet } from "react-router-dom";
import { setActiveChild } from "../store/reducers/Auth/user";
import { useLinkedChildren } from "../utils/useLinkedChildren";
import ChildPicker from "../components/common/ChildPicker";
import { LuArrowLeft } from "react-icons/lu";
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
        <ChildPicker children={children} selectedId={child.id} status={family.status}
          refresh={family.refresh} onSelect={(member) => dispatch(setActiveChild(member))} />
      </div>}
      <Outlet key={String(viewer) + ":" + child.id} context={child} />
    </>
  );

  return (
    <main className="paper-workspace" lang="ko">
      <Link className="isol-back-link" to="/"><LuArrowLeft aria-hidden="true" />홈으로</Link>
      <h1 className="guardian-scope-heading">조회할 자녀를 선택해 주세요</h1>
      <ChildPicker children={children} status={family.status} refresh={family.refresh}
        onSelect={(member) => dispatch(setActiveChild(member))} />
    </main>
  );
}
