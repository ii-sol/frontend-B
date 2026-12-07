import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import tw from "twin.macro";
import { styled } from "styled-components";
import { fetchUserInfo } from "../../services/user";
import { useSelector } from "react-redux";
import * as S from "../../styles/GlobalStyles";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import { useResource } from "../../utils/useResource";

import Header from "~/components/common/Header";
import LogoutButton from "~/components/Auth/LogoutButton";
import Profile from "~/components/MyPage/Profile";

import CustomerServiceImage from "~/assets/img/MyPage/service.svg";
import FAQImage from "~/assets/img/MyPage/faq.svg";

import availableProfiles from "../../assets/data/profileImages";

const MyPage = () => {
  const navigate = useNavigate();
  const sn = useSelector((state) => state.user.userInfo?.sn);
  const family = useLinkedChildren(sn);
  const load = useCallback((signal) => fetchUserInfo(sn, signal), [sn]);
  const user = useResource(sn ? String(sn) : null, load);
  const profiles = family.data || [];

  const handleLeftClick = () => navigate("/");

  return (
    <S.Container>
      <Header onLeftClick={handleLeftClick} title="마이페이지" right={<LogoutButton />} />
      <S.StepWrapper>
        {user.data && <Profile key={String(sn)} userInfo={user.data} />}
        {user.status === "loading" && <LoadingPlaceholder role="status">내 프로필을 확인 중이에요.</LoadingPlaceholder>}
        {user.status === "error" && <div role="alert">
          <p>내 프로필을 불러오지 못했어요.</p>
          <button type="button" onClick={user.refresh}>다시 시도</button>
        </div>}
        <Management>
          <S.Phrase>연결 관리</S.Phrase>
        </Management>
        {family.status === "loading" && <p role="status">연결된 자녀를 확인 중이에요.</p>}
        {family.status === "error" && <div role="alert">
          <p>연결된 자녀를 불러오지 못했어요.</p>
          <button type="button" onClick={family.refresh}>다시 시도</button>
        </div>}
        {family.status === "ready" && !profiles.length && <p>연결된 자녀가 없어요.</p>}
        <MemberGrid>
          {profiles.map((profile) => (
            <ProfileWrapper key={profile.id} type="button" onClick={() => navigate("/mypage/child/" + profile.id)}>
              <ProfileImage src={(availableProfiles.find(({ id }) => id === profile.profileId) || availableProfiles[0]).src} alt="" />
              <ProfileName>{profile.name}</ProfileName>
            </ProfileWrapper>
          ))}
        </MemberGrid>
        <MenuWrapper>
          <Menu>
            <img src={CustomerServiceImage} />
            <div>고객 센터 문의하기</div>
          </Menu>
          <Menu>
            <img src={FAQImage} />
            <div>Q&A</div>
          </Menu>
        </MenuWrapper>
      </S.StepWrapper>
    </S.Container>
  );
};

export default MyPage;

const Management = styled.div`
  ${tw`
  flex
  mb-2
  items-center
  justify-between
  `}
`;

const MemberGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
`;

const ProfileWrapper = styled.button`
  ${tw`
    flex
    flex-col
    items-center
  `}
`;

const ProfileImage = styled.img`
  ${tw`
    w-24
    h-24
    object-cover
    rounded-full
    cursor-pointer
  `}
  border: ${(props) => (props.isSelected ? "2px solid red" : "none")};
`;

const ProfileName = styled.div`
  ${tw`
    mt-2
    text-center
    text-lg
  `}
`;

const MenuWrapper = styled.div`
  ${tw`flex flex-col my-4 gap-4`}
`;

const Menu = styled.div`
  ${tw`flex gap-4 text-2xl items-center`}

  & > img {
    ${tw`
    w-14
    `}
  }
`;

const LoadingPlaceholder = styled.div`
  ${tw`
    flex
    items-center
    justify-center
    h-full
  `}
`;
