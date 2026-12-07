import { useSelector } from "react-redux";
import { Link, Outlet } from "react-router-dom";
import { useActiveChild } from "../utils/useActiveChild";
import { useLinkedChildren } from "../utils/useLinkedChildren";
import ChildPicker from "../components/common/ChildPicker";
import AccountSectionSkeleton from "../components/common/AccountSectionSkeleton";
import { LuArrowLeft } from "react-icons/lu";
import "../pages/Investment/simulation/simulation.css";

export default function ChildScope({ switchable = false }) {
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const family = useLinkedChildren(viewer);
  const children = family.data || [];
  const { child, select, switching } = useActiveChild(children);
  if (switching) return <main className="paper-workspace" lang="ko">
    <AccountSectionSkeleton label="조회할 자녀를 적용 중이에요" />
  </main>;
  if (child) return (
    <>
      {switchable && <div className="paper-workspace paper-scoped-child" lang="ko">
        <ChildPicker children={children} selectedId={child.id} status={family.status}
          refresh={family.refresh} onSelect={select} />
      </div>}
      <Outlet key={String(viewer) + ":" + child.id} context={child} />
    </>
  );

  return (
    <main className="paper-workspace" lang="ko">
      <Link className="isol-back-link" to="/"><LuArrowLeft aria-hidden="true" />홈으로</Link>
      <h1 className="guardian-scope-heading">조회할 자녀를 선택해 주세요</h1>
      <ChildPicker children={children} status={family.status} refresh={family.refresh} onSelect={select} />
    </main>
  );
}
