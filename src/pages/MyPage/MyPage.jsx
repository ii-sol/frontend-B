import { useCallback } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { LuArrowRight } from "react-icons/lu";
import { fetchUserInfo } from "../../services/user";
import { useSelector } from "react-redux";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import { useResource } from "../../utils/useResource";
import Header from "~/components/common/Header";
import { useNavigate } from "react-router-dom";
import LogoutButton from "~/components/Auth/LogoutButton";
import Profile from "~/components/MyPage/Profile";
import availableProfiles from "../../assets/data/profileImages";

function Waiting({ label }) {
  return <div className="isol-skeleton" role="status" aria-label={label} aria-busy="true">
    <div className="isol-skeleton-line" /><div className="isol-skeleton-line" />
  </div>;
}

export default function MyPage() {
  const navigate = useNavigate();
  const sn = useSelector((state) => state.user.userInfo?.sn);
  const family = useLinkedChildren(sn);
  const load = useCallback((signal) => fetchUserInfo(sn, signal), [sn]);
  const user = useResource(sn ? String(sn) : null, load);
  const profiles = family.data ?? [];

  return (
    <Page>
      <Header onLeftClick={() => navigate("/")} title="마이페이지" right={<LogoutButton />} />
      {user.data && <Profile key={String(sn)} userInfo={user.data} />}
      {user.status === "loading" && <Waiting label="내 프로필을 확인 중이에요" />}
      {user.status === "error" && <Feedback role="alert">
        <p>내 프로필을 불러오지 못했어요.</p>
        <button type="button" onClick={user.refresh}>다시 조회</button>
      </Feedback>}
      <FamilyPanel aria-labelledby="linked-children-title">
        <h2 id="linked-children-title">연결된 자녀</h2>
        {family.status === "loading" && <Waiting label="연결된 자녀를 확인 중이에요" />}
        {family.status === "error" && <Feedback role="alert">
          <p>연결된 자녀를 불러오지 못했어요.</p>
          <button type="button" onClick={family.refresh}>다시 조회</button>
        </Feedback>}
        {family.status === "ready" && (profiles.length ? (
          <ChildList>
            {profiles.map((profile) => (
              <li key={profile.id}>
                <ChildLink to={"/mypage/child/" + profile.id}>
                  <img src={(availableProfiles.find(({ id }) => id === profile.profileId) ?? availableProfiles[0]).src} alt="" />
                  <span>{profile.name}</span>
                  <LuArrowRight aria-hidden="true" />
                </ChildLink>
              </li>
            ))}
          </ChildList>
        ) : <p>연결된 자녀가 없어요.</p>)}
      </FamilyPanel>
    </Page>
  );
}

const Page = styled.main`
  width: min(100%, 560px);
  margin-inline: auto;
  display: grid;
  gap: 14px;
  color: #17345d;
  & > header { margin-bottom: 0; }
`;

const FamilyPanel = styled.section`
  display: grid;
  gap: 12px;
  padding: clamp(13px, 3vw, 20px);
  background: #f6faff;
  border: 1px solid #dce6f3;
  border-radius: 16px;
  h2 { margin: 0; font-size: 17px; }
`;

const ChildList = styled.ul`
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;
`;

const ChildLink = styled(Link)`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  min-height: 54px;
  padding: 6px 10px;
  background: #fff;
  border: 1px solid #dce6f3;
  border-radius: 10px;
  text-decoration: none;
  color: #17345d;
  font-weight: 700;
  span { overflow-wrap: anywhere; }
  img { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; background: #eaf3ff; }
  &:hover { background: #edf6ff; }
`;

const Feedback = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: #813c30;
  button {
    min-height: 44px;
    border: 1px solid #cddcf0;
    border-radius: 9px;
    padding: 6px 11px;
    color: #184b90;
    background: #fff;
  }
`;
