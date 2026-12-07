import React, { useState, useRef } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setContent, setPrice, setParentSn, setChildSn, setDueDate, setInitialState } from "../../store/reducers/Mission/mission";
import { createMissionRequest } from "../../services/mission";
import { styled } from "styled-components";

import Header from "~/components/common/Header";
import ConfirmAction from "~/components/common/ConfirmAction";
import MissionDeadline from "../../components/Mission/MissionDeadline.jsx";
import { missionDeadlineTimestamp } from "../../components/Mission/missionDeadlineUtils.js";
import { formatMoneyInput, readMoneyInput } from "../../utils/moneyInput";

import missionOptions from "~/assets/data/missionOptions.json";
import { missionList } from "~/assets/data/missionList.jsx";
import MissionMainImg from "~/assets/img/Mission/missionMain.svg";

const CreateMission = () => {
  const recommendations = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submission = useRef(false);
  const [selectedOption, setSelectedOption] = useState(missionOptions[0]);
  const navigate = useNavigate();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const child = useOutletContext();
  const csn = child.serial;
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
    recommendations.current.close();
  };

  const handlePriceChange = (e) => {
    dispatch(setPrice(readMoneyInput(e.currentTarget, 7)));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit || submission.current) return;
    submission.current = true;
    setSubmitting(true);
    setError("");

    try {
      const result = await createMissionRequest({ childSn: csn, parentsSn: psn, dueDate, price, content });
      if (!result?.id) throw new Error("Missing mission receipt");
      dispatch(setChildSn(csn));
      dispatch(setParentSn(psn));
      navigate("/mission/create/complete", { replace: true, state: { missionId: result.id } });
    } catch (requestError) {
      const message = requestError.response?.data?.error?.message;
      setError(typeof message === "string" && message ? message : "미션 요청을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.");
      submission.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Page>
      <Header onLeftClick={handleLeftClick} title="미션 보내기" right="취소" onRightClick={handleRightClick} />
      <StepWrapper onSubmit={handleSubmit}>
        <Recipient>
          <div><p>미션을 받을 자녀</p><h2>{child.name}</h2></div>
          <img src={MissionMainImg} alt="" />
        </Recipient>
        <div>
          <InputHeading>
            <FieldLabel htmlFor="mission-content">미션</FieldLabel>
            <button type="button" disabled={submitting} onClick={() => recommendations.current.showModal()}>추천 미션</button>
          </InputHeading>
          <StyledInputWrapper>
            <StyledInput id="mission-content" disabled={submitting} maxLength={20} placeholder="어떤 미션을 요청할까요?" onChange={handleInputChange} value={requestData.content} />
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
        <SubmitButton type="submit" disabled={!canSubmit || submitting}>
          {submitting ? "요청하는 중…" : "요청하기"}
        </SubmitButton>
      </StepWrapper>

      <RecommendationDialog ref={recommendations} aria-labelledby="mission-recommendation-title">
        <SheetTitle id="mission-recommendation-title">추천 미션</SheetTitle>
        <Recommendations>
          <MissionOptionWrapper role="group" aria-label="미션 분야">
            {missionOptions.map((option) => (
              <MissionOption key={option.status} type="button" aria-pressed={selectedOption.status === option.status}
                onClick={() => handleOptionClick(option)}>{option.label}</MissionOption>
            ))}
          </MissionOptionWrapper>
          <MissionCards>
            {filteredMissions.map((mission) => (
              <li key={mission.id}>
                <MissionCard type="button" onClick={() => handleMissionCardClick(mission.content)}>
                  <span>{mission.content}</span>
                  <img src={mission.img} alt="" />
                </MissionCard>
              </li>
            ))}
          </MissionCards>
        </Recommendations>
        <RecommendationFooter>
          <Create type="button" onClick={handleDismissMissionList}>직접 만들기</Create>
        </RecommendationFooter>
      </RecommendationDialog>

      <ConfirmAction open={confirmCancel} title="미션 작성을 취소할까요?"
        description="입력한 내용은 사라져요." cancelLabel="계속 작성" confirmLabel="작성 취소"
        onCancel={() => setConfirmCancel(false)} onConfirm={discardDraft} />
    </Page>
  );
};

export default CreateMission;

const Page = styled.main`
  width: min(100%, 520px);
  margin: 0 auto 24px;
`;

const StepWrapper = styled.form`
  display: grid;
  gap: 16px;
  padding: clamp(14px, 4vw, 22px);
  border: 1px solid #dfebf7;
  border-radius: 22px;
  background: #f8fbff;
  box-shadow: 0 10px 26px #2449790a;
`;

const Recipient = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 76px;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 16px;
  background: linear-gradient(115deg, #eaf7ff, #f1ecfd);

  p { margin: 0 0 4px; color: #4b6381; font-size: 14px; }
  h2 { margin: 0; color: #17345d; font-size: 22px; line-height: 1.3; overflow-wrap: anywhere; }
  img { display: block; width: 100%; height: 68px; object-fit: contain; }
`;

const StyledInputWrapper = styled.div`
  box-sizing: border-box;
  background-color: #fff;
  border: 1px solid #cbdcf0;
  padding: 0 12px;
  border-radius: 12px;
  width: 100%;
  position: relative;
  display: flex;
  align-items: center;
`;

const StyledInput = styled.input`
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  min-height: 48px;
  font-size: 16px;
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
    min-height: 44px;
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
  font-size: 16px;
  margin-left: 10px;
`;

const SubmitButton = styled.button`
  min-height: 46px;
  border-radius: 12px;
  background: #245bac;
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;

  &:hover:not(:disabled) { background: #1a488f; }
  &:disabled { background: #e7eef9; color: #546c8e; cursor: default; }
`;

const ErrorMessage = styled.p`
  margin: 0;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fff1ef;
  color: #9b2d25;
`;

const RecommendationDialog = styled.dialog`
  width: min(calc(100% - 28px), 590px);
  max-height: min(620px, 88dvh);
  margin: auto;
  padding: 0;
  border: 1px solid #dae8f7;
  border-radius: 22px;
  background: #fbfdff;
  color: #17345d;
  box-shadow: 0 20px 65px #1e3d6640;

  &[open] { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; }
  &::backdrop { background: #142c4e70; }

  @media (max-width: 639px) {
    width: 100%;
    max-width: 100%;
    margin: auto 0 0;
    border-radius: 22px 22px 0 0;
  }
`;

const SheetTitle = styled.h2`
  margin: 0;
  padding: 16px 16px 0;
  color: #17345d;
  font-size: 20px;
`;

const Recommendations = styled.div`
  min-height: 0;
  padding: 12px 16px 14px;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

const MissionOptionWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 14px;
`;

const MissionOption = styled.button`
  min-height: 44px;
  padding: 7px 12px;
  border: 1px solid #dce8f6;
  border-radius: 12px;
  background: #f7faff;
  color: #315477;
  font: inherit;
  font-size: 14px;
  font-weight: 700;

  &[aria-pressed="true"] { background: #e4efff; color: #194b89; border-color: #a9c9f1; }
  &:hover { border-color: #a9c9f1; }
`;

const MissionCards = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 124px), 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const MissionCard = styled.button`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 35px;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  min-height: 74px;
  padding: 10px;
  color: #244361;
  border: 1px solid #dce8f6;
  border-radius: 14px;
  background: #f5f9ff;
  text-align: left;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;

  &:hover { background: #e8f2ff; }
  img { display: block; width: 100%; height: 39px; object-fit: contain; }
`;

const RecommendationFooter = styled.div`
  padding: 10px 16px max(10px, env(safe-area-inset-bottom));
  border-top: 1px solid #e2ecf7;
`;

const Create = styled.button`
  display: block;
  width: min(100%, 260px);
  min-height: 44px;
  margin: auto;
  padding: 0 16px;
  border-radius: 11px;
  background: #e7f0ff;
  color: #245bac;
  font: inherit;
  font-weight: 700;

  &:hover { background: #d9e8fe; }
`;
