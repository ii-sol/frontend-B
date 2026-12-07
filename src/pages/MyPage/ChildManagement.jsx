import React, { useCallback, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import tw from "twin.macro";
import { styled } from "styled-components";
import * as S from "../../styles/GlobalStyles";
import { FiEdit2 } from "react-icons/fi";
import { FiSave } from "react-icons/fi";
import { deleteChild } from "../../services/user";
import { removeChild } from "../../store/reducers/Auth/user";
import { fetchChildManagementInfo, fetchUserInfo, updateChildManagementInfo } from "../../services/user";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import { useResource } from "../../utils/useResource";
import availableProfiles from "../../assets/data/profileImages";

import { normalizeNumber } from "../../utils/normalizeNumber";

import Header from "~/components/common/Header";
import ChildProfile from "~/components/MyPage/ChildProfile";

export default function ChildManagement() {
  const { id } = useParams();
  const navigate = useNavigate();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const family = useLinkedChildren(viewer);
  const child = family.data?.find((member) => member.id === id);

  return (
    <Page>
      <Header onLeftClick={() => navigate("/mypage")} title="아이 관리" right="" />
      {family.status === "loading" && <Waiting label="연결된 자녀를 확인 중이에요" />}
      {family.status === "error" && <Feedback role="alert">
        <p>연결된 자녀를 불러오지 못했어요.</p>
        <button type="button" onClick={family.refresh}>다시 시도</button>
      </Feedback>}
      {family.status === "ready" && !child && <p>관리할 수 있는 자녀를 찾지 못했어요.</p>}
      {child && <ChildSettings key={String(viewer) + ":" + id} child={child} />}
    </Page>
  );
}

function Waiting({ label }) {
  return <div className="isol-skeleton" role="status" aria-label={label} aria-busy="true">
    <div className="isol-skeleton-line" /><div className="isol-skeleton-line" />
  </div>;
}

function ChildSettings({ child }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const childSn = child.serial;
  const load = useCallback((signal) => Promise.all([
    fetchUserInfo(childSn, signal),
    fetchChildManagementInfo(childSn, signal),
  ]), [childSn]);
  const resource = useResource(child.id, load);
  const [person, current] = resource.data || [];
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const locked = useRef(false);

  async function update(operation) {
    if (locked.current) return;
    locked.current = true;
    setSaving(true);
    setMessage(null);
    try {
      await operation();
    } catch {
      setMessage({ error: true, text: "변경 사항을 처리하지 못했어요. 다시 시도해 주세요." });
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  function handleSaveClick() {
    const { baseRate, investLimit, loanLimit } = edit;
    const fields = [baseRate, investLimit, loanLimit];
    if (fields.some((value) => String(value).trim() === "" || !Number.isFinite(Number(value)) || Number(value) < 0)) {
      setMessage({ error: true, text: "금리와 한도를 올바르게 입력해 주세요." });
      return;
    }
    update(async () => {
      await updateChildManagementInfo({ childSn, baseRate: Number(baseRate), investLimit: Number(investLimit), loanLimit: Number(loanLimit) });
      setEdit(null);
      setMessage({ error: false, text: "관리 조건을 변경했어요." });
      resource.refresh();
    });
  }

  function handleDeleteClick() {
    if (!window.confirm(child.name + " 아이와의 연결을 삭제할까요?")) return;
    update(async () => {
      await deleteChild(childSn);
      dispatch(removeChild(childSn));
      navigate("/mypage", { replace: true });
    });
  }

  function handleInputChange({ target: { name, value } }) {
    const valid = name === "baseRate" ? /^\d*\.?\d*$/.test(value) : /^\d*$/.test(value);
    if (valid) setEdit((previous) => ({ ...previous, [name]: value }));
  }

  if (resource.status === "error") return <Feedback role="alert">
    <p>자녀의 관리 조건을 불러오지 못했어요.</p>
    <button type="button" onClick={resource.refresh}>다시 시도</button>
  </Feedback>;
  if (!person || !current) return <Waiting label="자녀의 관리 조건을 확인 중이에요" />;

  const profile = availableProfiles.find(({ id }) => id === (person.profileId || child.profileId)) || availableProfiles[0];
  const childInfo = { ...person, name: child.name, src: profile.src };
  const isEditing = Boolean(edit);
  const formData = edit || current;

  return (
    <S.StepWrapper>
        <ChildProfile childInfo={childInfo} />
        <Management>
          <S.Phrase>아이 관리</S.Phrase>
          {isEditing ? (
            <ManagementButton type="button" aria-label="관리 조건 저장" disabled={saving} onClick={handleSaveClick}>
              <FiSave size={18} aria-hidden="true" /> 저장
            </ManagementButton>
          ) : (
            <ManagementButton type="button" aria-label="관리 조건 수정" disabled={saving || resource.status === "loading"} onClick={() => setEdit(current)}>
              <FiEdit2 size={18} aria-hidden="true" /> 수정
            </ManagementButton>
          )}
        </Management>
        <ManagementDetails>
          <DetailItem>
            <DetailLabel>기준금리</DetailLabel>
            {isEditing ? <DetailInput type="text" aria-label="기준금리" name="baseRate" value={formData.baseRate} onChange={handleInputChange} /> : <DetailValue>{formData.baseRate} %</DetailValue>}
          </DetailItem>
          <DetailItem>
            <DetailLabel>주문당 투자상한액 (만원)</DetailLabel>
            {isEditing ? (
              <DetailInput type="text" aria-label="주문당 투자상한액 (만원)" name="investLimit" value={formData.investLimit} onChange={handleInputChange} />
            ) : (
              <DetailValue>{normalizeNumber(formData.investLimit)}만원</DetailValue>
            )}
          </DetailItem>
          <DetailItem>
            <DetailLabel>신청당 대출상한액 (만원)</DetailLabel>
            {isEditing ? <DetailInput type="text" aria-label="신청당 대출상한액 (만원)" name="loanLimit" value={formData.loanLimit} onChange={handleInputChange} /> : <DetailValue>{normalizeNumber(formData.loanLimit)}만원</DetailValue>}
          </DetailItem>
        </ManagementDetails>
        {message && <p role={message.error ? "alert" : "status"}>{message.text}</p>}
        <DeleteButton type="button" disabled={saving} onClick={handleDeleteClick}>아이 연결 삭제</DeleteButton>
    </S.StepWrapper>
  );
}

const Page = styled(S.Container)`
  width: min(100%, 560px);
  margin-inline: auto;
  color: #17345d;
`;

const Feedback = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px;
  border-radius: 10px;
  background: #fff1ed;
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

const Management = styled.div`
  ${tw`
  flex
  items-center
  justify-between
  `}
`;

const ManagementDetails = styled.div`
  ${tw`
  flex
  flex-col
  gap-4
  p-7
  rounded-lg
  shadow-md
  `}
  font-size: 18px;
  font-weight: 700;
  background-color: #f4f9ff;
`;

const DetailItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 12px;
`;

const DetailLabel = styled.span`
  ${tw`
  font-medium
  `}
`;

const DetailValue = styled.span`
  ${tw`
  `}
`;

const DetailInput = styled.input`
  box-sizing: border-box;
  width: min(100%, 170px);
  min-height: 44px;
  padding: 6px 8px;
  border: 1px solid #ccd9eb;
  border-radius: 7px;
  font: inherit;
`;

const ManagementButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  padding: 6px 12px;
  border: 1px solid #dce6f3;
  border-radius: 9px;
  background: #fff;
  color: #174985;
  font-size: 14px;
  font-weight: 700;

  &:hover:not(:disabled) { background: #eef4ff; }
`;

const DeleteButton = styled.button`
  align-self: flex-end;
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid #f2cdcd;
  border-radius: 9px;
  color: #9b1d15;
  background: #fff;
  font-size: 15px;
  font-weight: 700;

  &:hover:not(:disabled) { background: #fff1f1; }
`;
