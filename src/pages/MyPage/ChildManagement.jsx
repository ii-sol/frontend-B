import ConfirmAction from "~/components/common/ConfirmAction";
import React, { useCallback, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { styled } from "styled-components";
import * as S from "../../styles/GlobalStyles";
import { FiEdit2, FiSave } from "react-icons/fi";
import { deleteChild } from "../../services/user";
import { removeChild } from "../../store/reducers/Auth/user";
import { fetchChildManagementInfo, fetchUserInfo, updateChildManagementInfo } from "../../services/user";
import { useLinkedChildren } from "../../utils/useLinkedChildren";
import { useResource } from "../../utils/useResource";
import availableProfiles from "../../assets/data/profileImages";

import { formatMoneyInput, readMoneyInput } from "../../utils/moneyInput";

import Header from "~/components/common/Header";
import ChildProfile from "~/components/MyPage/ChildProfile";

const limitUnitWon = 10_000;
const maxLimitWon = 8_300_000 * limitUnitWon;
const limitFields = [
  { name: "investLimit", label: "주문당 투자 상한액" },
  { name: "loanLimit", label: "신청당 대출 상한액" },
];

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
  const [confirmUnlink, setConfirmUnlink] = useState(false);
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

  function startEditing() {
    setMessage(null);
    setEdit({
      baseRate: String(current.baseRate),
      investLimit: String(current.investLimit * limitUnitWon),
      loanLimit: String(current.loanLimit * limitUnitWon),
    });
  }

  function handleSave(event) {
    event.preventDefault();
    if (!edit || locked.current) return;
    const baseRate = Number(edit.baseRate);
    if (!edit.baseRate || !Number.isFinite(baseRate) || baseRate < 0 || baseRate > 100) {
      setMessage({ error: true, text: "기준금리를 0%부터 100% 사이로 입력해 주세요." });
      return;
    }
    const investWon = Number(edit.investLimit);
    const loanWon = Number(edit.loanLimit);
    if (limitFields.some(({ name }) => !edit[name] || Number(edit[name]) > maxLimitWon || Number(edit[name]) % limitUnitWon !== 0)) {
      setMessage({ error: true, text: `한도는 0원부터 ${formatMoneyInput(maxLimitWon)}원까지 10,000원 단위로 입력해 주세요.` });
      return;
    }
    update(async () => {
      const investLimit = investWon / limitUnitWon;
      const loanLimit = loanWon / limitUnitWon;
      const saved = await updateChildManagementInfo({ childSn, baseRate, investLimit, loanLimit });
      if (saved?.investLimit !== investLimit || saved?.loanLimit !== loanLimit || Math.fround(saved.baseRate) !== Math.fround(baseRate)) {
        throw new Error("저장한 설정을 확인하지 못했어요.");
      }
      setEdit(null);
      setMessage({ error: false, text: "관리 조건을 변경했어요." });
      resource.refresh();
    });
  }

  function handleDeleteClick() {
    update(async () => {
      await deleteChild(childSn);
      dispatch(removeChild(childSn));
      navigate("/mypage", { replace: true });
    });
  }

  function updateField(name, value) {
    setEdit((previous) => ({ ...previous, [name]: value }));
    setMessage(null);
  }

  if (resource.status === "error") return <Feedback role="alert">
    <p>자녀의 관리 조건을 불러오지 못했어요.</p>
    <button type="button" onClick={resource.refresh}>다시 시도</button>
  </Feedback>;
  if (!person || !current) return <Waiting label="자녀의 관리 조건을 확인 중이에요" />;

  const profile = availableProfiles.find(({ id }) => id === (person.profileId || child.profileId)) || availableProfiles[0];
  const childInfo = { ...person, name: child.name, src: profile.src };
  const isEditing = Boolean(edit);

  return (
    <S.StepWrapper>
      <ChildProfile childInfo={childInfo} />
      <SettingsForm onSubmit={handleSave} aria-labelledby="child-settings-heading">
        <Management>
          <h2 id="child-settings-heading">대출·투자 조건</h2>
          {isEditing ? (
            <ManagementActions>
              <ManagementButton type="button" disabled={saving} onClick={() => { setEdit(null); setMessage(null); }}>취소</ManagementButton>
              <ManagementButton type="submit" aria-label="관리 조건 저장" $primary disabled={saving}>
                <FiSave size={17} aria-hidden="true" /> {saving ? "저장 중" : "저장"}
              </ManagementButton>
            </ManagementActions>
          ) : (
            <ManagementButton type="button" aria-label="관리 조건 수정" disabled={saving || resource.status === "loading"} onClick={startEditing}>
              <FiEdit2 size={17} aria-hidden="true" /> 수정
            </ManagementButton>
          )}
        </Management>
        {isEditing ? <ManagementDetails>
          <EditField>
            <label htmlFor="child-policy-base-rate">기준금리</label>
            <InputGroup>
              <DetailInput id="child-policy-base-rate" type="text" inputMode="decimal" value={edit.baseRate} disabled={saving}
                onChange={(event) => {
                  const value = event.target.value.replace(",", ".");
                  if (/^\d*\.?\d*$/.test(value)) updateField("baseRate", value);
                }} />
              <span aria-hidden="true">%</span>
            </InputGroup>
          </EditField>
          {limitFields.map(({ name, label }) => <EditField key={name}>
            <label htmlFor={`child-policy-${name}`}>{label} (원)</label>
            <InputGroup>
              <DetailInput id={`child-policy-${name}`} type="text" inputMode="numeric" value={formatMoneyInput(edit[name])}
                disabled={saving} aria-describedby="child-policy-limit-unit" onChange={(event) => updateField(name, readMoneyInput(event.target))} />
              <span aria-hidden="true">원</span>
            </InputGroup>
          </EditField>)}
          <LimitHint id="child-policy-limit-unit">한도는 10,000원 단위로 입력할 수 있어요.</LimitHint>
        </ManagementDetails> : <PolicySummary>
          <div><dt>기준금리</dt><dd>{current.baseRate} %</dd></div>
          {limitFields.map(({ name, label }) => <div key={name}>
            <dt>{label}</dt><dd>{formatMoneyInput(current[name] * limitUnitWon)}원</dd>
          </div>)}
        </PolicySummary>}
        {message && !confirmUnlink && (message.error ? <Feedback role="alert">{message.text}</Feedback> : <Saved role="status">{message.text}</Saved>)}
      </SettingsForm>
      <DeleteButton type="button" disabled={saving} onClick={() => { setMessage(null); setConfirmUnlink(true); }}>아이 연결 삭제</DeleteButton>
      <ConfirmAction open={confirmUnlink} title={child.name + " 아이와 연결을 해제할까요?"}
        description="연결을 해제하면 이 자녀의 요청과 금융 기록을 관리할 수 없어요."
        confirmLabel="연결 해제 확정" busy={saving} error={message?.error ? message.text : undefined}
        onCancel={() => setConfirmUnlink(false)} onConfirm={handleDeleteClick} />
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;

  h2 { margin: 0; font-size: 18px; font-weight: 750; }
`;

const ManagementActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const SettingsForm = styled.form`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  width: 100%;
  margin-bottom: 18px;
  padding: clamp(12px, 4vw, 21px);
  border: 1px solid #d4e6f6;
  border-radius: 18px;
  background: #eef7ff;
`;

const ManagementDetails = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
`;

const PolicySummary = styled.dl`
  margin: 0;
  display: grid;
  gap: 7px;

  > div { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; padding: 10px 12px; border-radius: 11px; background: #fff; }
  dt { font-size: 14px; color: #435e7f; }
  dd { margin: 0; font-size: 16px; font-weight: 700; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
`;

const EditField = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 5px;
  label { font-size: 14px; font-weight: 650; }
`;

const InputGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding-inline-end: 12px;
  border: 1px solid #c3d9ef;
  border-radius: 11px;
  background: #fff;
  color: #425c7d;
  &:focus-within { outline: 2px solid #2d66aa; outline-offset: 1px; }
`;

const DetailInput = styled.input`
  flex: 1;
  min-width: 0;
  width: 0;
  min-height: 44px;
  padding: 6px 12px;
  border-radius: 10px;
  color: #17345d;
  background: transparent;
  font: inherit;
  font-variant-numeric: tabular-nums;
  &:focus-visible { outline: none; }
`;

const LimitHint = styled.p`
  margin: 0;
  color: #435e7f;
  font-size: 13px;
`;

const Saved = styled.p`
  margin: 0;
  padding: 10px;
  border-radius: 10px;
  color: #1b6149;
  background: #e2f6eb;
`;

const ManagementButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  padding: 6px 12px;
  border: 1px solid ${({ $primary }) => $primary ? "#2f60a3" : "#d3e4f4"};
  border-radius: 11px;
  background: ${({ $primary }) => $primary ? "#3269af" : "#fff"};
  color: ${({ $primary }) => $primary ? "#fff" : "#174985"};
  font-size: 14px;
  font-weight: 700;

  &:hover:not(:disabled) { background: ${({ $primary }) => $primary ? "#275898" : "#e0effe"}; }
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
