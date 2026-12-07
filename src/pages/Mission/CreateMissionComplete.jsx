import React, { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setInitialState } from "../../store/reducers/Mission/mission";
import { fetchUserInfo } from "../../services/user";
import tw from "twin.macro";
import { styled } from "styled-components";
import * as S from "../../styles/GlobalStyles";

import Header from "~/components/common/Header";
import { normalizeNumber } from "../../utils/normalizeNumber";
import { missionDeadlineLabel } from "../../components/Mission/missionDeadlineUtils.js";

import CompleteImage from "~/assets/img/common/complete.svg";

const CreateMissionComplete = () => {
  const requestData = useSelector((state) => state.mission);
  const [childName, setChildName] = useState("");
  const dispatch = useDispatch();

  const navigate = useNavigate();

  useEffect(() => {
    if (!requestData.childSn) return;
    const fetchInfo = async () => {
      try {
        const userInfo = await fetchUserInfo(requestData.childSn);
        setChildName(userInfo.name);
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
    };

    fetchInfo();
  }, [requestData.childSn]);

  const handleLeftClick = () => {
    navigate("/mission");
  };

  const handleNext = () => {
    dispatch(setInitialState());
    navigate("/mission");
  };

  if (!requestData.content) return <Navigate to="/mission" replace />;
  return (
    <S.Container>
      <Header left={"<"} onLeftClick={handleLeftClick} title={"미션"} />
      <S.FormWrapper>
        <S.StepWrapper>
          <CompleteContainer>
            <Img src={CompleteImage} alt="" />
            <S.Question>미션 요청 완료</S.Question>
            <S.CompleteCard tw="text-[20px]">
              <div>{childName || "자녀"}에게</div>
              <div>"{requestData.content}"를 요청했습니다.</div>
              <div tw="text-[#154B9B]">{normalizeNumber(requestData.price)}원</div>
              <div>미션 완료일 : {missionDeadlineLabel(requestData.dueDate)}</div>
            </S.CompleteCard>
            <p role="status">응답을 기다리고 있어요.</p>
          </CompleteContainer>
        </S.StepWrapper>
        <S.ButtonWrapper>
          <FinishButton type="button" onClick={handleNext}>완료</FinishButton>
        </S.ButtonWrapper>
      </S.FormWrapper>
    </S.Container>
  );
};

export default CreateMissionComplete;

const Img = styled.img`
  width: clamp(80px, 25vw, 136px);
  height: auto;
`;

const CompleteContainer = styled.div`
  ${tw`flex
  flex-col
  items-center
  gap-2`}
`;

const FinishButton = styled.button`
  width: min(100%, 350px);
  min-height: 48px;
  margin: 12px auto 24px;
  border-radius: 15px;
  background: #285ca9;
  color: #fff;
  font-weight: 700;
`;
