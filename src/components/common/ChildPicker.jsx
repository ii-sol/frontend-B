import { LuCheck, LuChevronRight, LuUsers } from "react-icons/lu";
import { Link } from "react-router-dom";
import profiles from "../../assets/data/profileImages";
import AccountSectionSkeleton from "./AccountSectionSkeleton";
import "./child-picker.css";

function ChildIdentity({ child }) {
  const avatar = profiles.find(({ id }) => id === Number(child.profileId)) ?? profiles[0];
  return <><img src={avatar.src} alt="" /><strong>{child.name}</strong></>;
}

export default function ChildPicker({ children, selectedId, status, refresh, onSelect }) {
  const onlyChild = children.length === 1 && children[0].id === selectedId;
  return (
    <section className="guardian-child-picker" aria-label="조회 자녀">
      <span className="guardian-child-picker-label"><LuUsers aria-hidden="true" />조회 자녀</span>
      {status === "loading" && !children.length && <AccountSectionSkeleton label="연결된 자녀를 확인 중이에요" />}
      {status === "error" && <div className="guardian-child-picker-notice" role="alert">
        <p>자녀 목록을 불러오지 못했어요.</p>
        <button type="button" className="isol-back-link" onClick={refresh}>다시 조회</button>
      </div>}
      {status === "ready" && !children.length && <div className="guardian-child-picker-notice">
        <p>연결된 자녀가 없어요.</p>
        <Link className="isol-back-link" to="/mypage">가족 관리 <LuChevronRight aria-hidden="true" /></Link>
      </div>}
      {onlyChild && <span className="guardian-child-chip guardian-child-chip-current">
        <ChildIdentity child={children[0]} />
      </span>}
      {children.length > 0 && !onlyChild && <div className="guardian-child-options" role="group" aria-label="자녀 선택">
        {children.map((child) => (
          <button key={child.id} type="button" className="guardian-child-chip" aria-pressed={child.id === selectedId}
            onClick={() => onSelect(child)}>
            <ChildIdentity child={child} />
            {child.id === selectedId && <LuCheck aria-hidden="true" />}
          </button>
        ))}
      </div>}
    </section>
  );
}
