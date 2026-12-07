import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setContent, setPrice, setParentSn, setChildSn, setDueDate, setInitialState } from "../../store/reducers/Mission/mission";
import { createMissionRequest } from "../../services/mission";
import tw from "twin.macro";
import { styled } from "styled-components";
import * as S from "../../styles/GlobalStyles";
import { BottomSheet } from "react-spring-bottom-sheet";

import Header from "~/components/common/Header";
import ConfirmAction from "~/components/common/ConfirmAction";
import MissionDeadline from "../../components/Mission/MissionDeadline.jsx";
import { missionDeadlineTimestamp } from "../../components/Mission/missionDeadlineUtils.js";
import { formatMoneyInput, readMoneyInput } from "../../utils/moneyInput";

import missionOptions from "~/assets/data/missionOptions.json";
import { missionList } from "~/assets/data/missionList.jsx";

const CreateMission = () => {
  const [openMissionList, setOpenMissionList] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submission = useRef(false);
  const [selectedOption, setSelectedOption] = useState(missionOptions[0]);
  const navigate = useNavigate();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const csn = useSelector((state) => state.user.selectedChildSn);
  const psn = useSelector((state) => state.user.userInfo.sn);
  const requestData = useSelector((state) => state.mission);
  const dispatch = useDispatch();

  const dueDate = missionDeadlineTimestamp(requestData.dueDate);
  const content = requestData.content.trim();
  const price = Number(requestData.price);
  const canSubmit = Boolean(csn && psn && content && Number.isInteger(price) && price > 0 && dueDate !== undefined);

  const filteredMissions = selectedOption ? missionList.filter((mission) => mission.type === selectedOption.status) : missionList;

  const handleLeftClick = () => {
    if (!submission.current) navigate("/mission");
  };

  const handleRightClick = () => {
    if (!submission.current) setConfirmCancel(true);
  };

  const discardDraft = () => {
    dispatch(setInitialState());
    navigate("/mission");
  };

  const handleInputChange = (e) => {
    const inputValue = e.target.value.slice(0, 20);
    dispatch(setContent(inputValue));
  };

  const handleOptionClick = (option) => {
    setSelectedOption(option);
  };

  const handleMissionCardClick = (content) => {
    dispatch(setContent(content));
    handleDismissMissionList();
  };

  const handleDismissMissionList = () => {
    setOpenMissionList(false);
  };

  const handlePriceChange = (e) => {
    dispatch(setPrice(readMoneyInput(e.currentTarget, 7)));
  };

  const handleSubmit = async () => {
    if (!canSubmit || submission.current) return;
    submission.current = true;
    setSubmitting(true);
    setError("");

    try {
      const result = await createMissionRequest({ childSn: csn, parentsSn: psn, dueDate, price, content });
      if (!result?.id) throw new Error("Missing mission receipt");
      dispatch(setChildSn(csn));
      dispatch(setParentSn(psn));
      navigate("/mission/create/complete");
    } catch (requestError) {
      const message = requestError.response?.data?.error?.message;
      setError(typeof message === "string" && message ? message : "미션 요청을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.");
      submission.current = false;
      setSubmitting(false);
    }
  };

  return (
    <S.Container>
      <Header left={"<"} onLeftClick={handleLeftClick} title={"미션"} right={"취소"} onRightClick={handleRightClick} />
      <StepWrapper>
        <div>
          <InputHeading>
            <FieldLabel htmlFor="mission-content">미션</FieldLabel>
            <button type="button" disabled={submitting} onClick={() => setOpenMissionList(true)}>추천 미션</button>
          </InputHeading>
          <StyledInputWrapper>
            <StyledInput id="mission-content" disabled={submitting} placeholder="어떤 미션을 요청할까요?" onChange={handleInputChange} value={requestData.content}></StyledInput>
          </StyledInputWrapper>
        </div>
        <div>
          <FieldLabel htmlFor="mission-price">금액</FieldLabel>
          <StyledInputWrapper>
            <StyledInput id="mission-price" type="text" inputMode="numeric" disabled={submitting} placeholder="예: 20,000" value={requestData.price ? formatMoneyInput(requestData.price) : ""} onChange={handlePriceChange} />
            <StyledUnit>원</StyledUnit>
          </StyledInputWrapper>
        </div>
        <MissionDeadline value={requestData.dueDate} disabled={submitting} onChange={(date) => dispatch(setDueDate(date))} />
        {error && <ErrorMessage role="alert">{error}</ErrorMessage>}
        <SubmitButton type="button" onClick={handleSubmit} disabled={!canSubmit || submitting}>
          {submitting ? "요청하는 중…" : "요청하기"}
        </SubmitButton>
      </StepWrapper>

      <BottomSheet open={openMissionList} onDismiss={handleDismissMissionList}>
        <div style={{ height: "82vh", padding: "0 30px 30px 30px" }}>
          <S.Question>미션함</S.Question>
          <MissionOptionWrapper>
            {missionOptions.map((option) => (
              <MissionOption key={option.status} type="button" aria-pressed={selectedOption?.status === option.status} onClick={() => handleOptionClick(option)}>
                {option.label}
              </MissionOption>
            ))}
          </MissionOptionWrapper>
          <S.CardContainer tw="m-1">
            {filteredMissions.map((mission) => (
              <MissionCard type="button" key={mission.id} onClick={() => handleMissionCardClick(mission.content)}>
                <MissionContent>{mission.content}</MissionContent>
                <MissionImage src={mission.img} alt={mission.content} $special={mission.id === 8 || mission.id === 20} />
              </MissionCard>
            ))}
          </S.CardContainer>
          <Create type="button" onClick={handleDismissMissionList}>직접 만들기</Create>
        </div>
      </BottomSheet>

      <ConfirmAction open={confirmCancel} title="미션 작성을 취소할까요?"
        description="입력한 내용은 사라져요." cancelLabel="계속 작성" confirmLabel="작성 취소"
        onCancel={() => setConfirmCancel(false)} onConfirm={discardDraft} />
    </S.Container>
  );
};

export default CreateMission;

const StepWrapper = styled.div`
  display: grid;
  gap: 16px;
  width: min(100%, 520px);
  margin: 22px auto 24px;
`;

const StyledInputWrapper = styled.div`
  box-sizing: border-box;
  background-color: #e9f2ff;
  padding: 7px 20px;
  border-radius: 15px;
  width: 100%;
  margin-bottom: 10px;
  position: relative;
  display: flex;
  align-items: center;
`;

const StyledInput = styled.input`
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  height: 56px;
  font-size: 18px;
  border: none;
  background: transparent;
  &:focus-visible { outline: 2px solid #245bac; outline-offset: 2px; }
  &::placeholder { color: #65758a; }
`;

const InputHeading = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;

  button {
    min-height: 40px;
    padding: 0 12px;
    border-radius: 10px;
    background: #edf4ff;
    color: #245bac;
    font-size: 14px;
    font-weight: 700;
  }

  label { margin: 0; }
`;

const FieldLabel = styled.label`
  display: block;
  margin-bottom: 6px;
  color: #18365d;
  font-weight: 700;
`;

const StyledUnit = styled.span`
  ${tw`text-lg`}
  margin-left: 10px;
`;

const SubmitButton = styled.button`
  min-height: 46px;
  border-radius: 12px;
  background: #245bac;
  color: #fff;
  font-weight: 700;
  cursor: pointer;

  &:disabled { background: #e7eef9; color: #546c8e; cursor: default; }
`;

const ErrorMessage = styled.p`
  margin: 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fff1ef;
  color: #9b2d25;
`;

const MissionOptionWrapper = styled.div`
  ${tw`flex gap-3 my-7 overflow-x-auto`}
`;

const MissionOption = styled.button`
  ${tw`px-4 py-2 rounded-[15px] font-bold border-none whitespace-nowrap`}
  filter: drop-shadow(0px 0px 2px rgba(151, 178, 221, 0.40));

  &[aria-pressed="true"] { ${tw`bg-[#CDE1FF] text-[#154B9B]`} }
  &[aria-pressed="false"] { ${tw`bg-[#F5F5F5] text-[#000]`} }
`;

const MissionCard = styled.button`
  ${tw`
    flex
    flex-col
    justify-between
    p-5
    gap-1
    relative
  `}
  font-size: 18px;
  width: 143px;
  height: 120px;
  border-radius: 15px;
  box-shadow: 0px 0px 15px 0px rgba(151, 178, 221, 0.4);
  cursor: pointer;
  position: relative;
`;

const MissionContent = styled.div`
  ${tw`text-lg font-bold text-left`}
`;

const Create = styled.button`
  position: fixed;
  left: 50%;
  transform: translate(-50%, 0);
  bottom: 15px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  background: #e7f0ff;
  color: #245bac;
  font-weight: 700;
`;

const MissionImage = styled.img`
  position: absolute;
  right: 10px;
  bottom: 10px;
  width: ${({ $special }) => ($special ? "auto" : "40%")};
  height: ${({ $special }) => ($special ? "55%" : "auto")};
  object-fit: cover;
`;
