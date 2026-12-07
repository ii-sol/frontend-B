import { useId, useRef, useState } from "react";
import { styled } from "styled-components";
import { FiEdit2 } from "react-icons/fi";
import { updateUserInfo } from "../../services/user";
import BirthDatePicker from "../../pages/Auth/BirthDatePicker";
import { isCalendarDate, todayInSeoul } from "../../pages/Activity/calendarDate";
import profiles from "../../assets/data/profileImages";

const fields = [["name", "이름"], ["birthDate", "생년월일"], ["phoneNum", "휴대전화 번호"]];

export default function Profile({ userInfo }) {
  const fieldId = useId();
  const [saved, setSaved] = useState(() => {
    const birth = new Date(userInfo.birthDate ?? "");
    return {
      name: userInfo.name ?? "",
      birthDate: Number.isFinite(birth.getTime()) ? birth.toISOString().slice(0, 10) : "",
      phoneNum: userInfo.phoneNum ?? "",
      profileId: userInfo.profileId,
    };
  });
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [issue, setIssue] = useState("");
  const [notice, setNotice] = useState("");
  const active = useRef(false);

  function change(name, value) {
    setDraft((previous) => ({ ...previous, [name]: value }));
    setIssue("");
  }

  async function save(event) {
    event.preventDefault();
    if (active.current) return;
    if (!/^[가-힣]{2,5}$/.test(draft.name) || !/^010-\d{4}-\d{4}$/.test(draft.phoneNum)
      || !isCalendarDate(draft.birthDate) || draft.birthDate >= todayInSeoul()) {
      setIssue("이름, 생년월일과 휴대전화 번호를 다시 확인해 주세요.");
      return;
    }
    active.current = true;
    setSaving(true);
    setIssue("");
    try {
      await updateUserInfo(draft);
      setSaved(draft);
      setDraft(null);
      setNotice("프로필을 저장했어요.");
    } catch {
      setIssue("프로필을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      active.current = false;
      setSaving(false);
    }
  }

  const picture = profiles.find((profile) => profile.id === saved.profileId) ?? profiles[0];
  return (
    <Container aria-label="내 프로필">
      <div className="profile-header">
        <h2>내 프로필</h2>
        {!draft && <EditButton type="button" aria-label="내 정보 수정" onClick={() => {
          setNotice("");
          setDraft({ ...saved });
        }}><FiEdit2 aria-hidden="true" /> 수정</EditButton>}
      </div>
      {draft ? (
        <form className="profile-form" onSubmit={save}>
          <label htmlFor={fieldId + "name"}>이름</label>
          <Input id={fieldId + "name"} value={draft.name} maxLength={5} onChange={(event) => change("name", event.target.value)} />
          <BirthDatePicker value={draft.birthDate} max={todayInSeoul()} onChange={(value) => change("birthDate", value)} />
          <label htmlFor={fieldId + "phone"}>휴대전화 번호</label>
          <Input id={fieldId + "phone"} type="tel" value={draft.phoneNum} maxLength={13}
            onChange={(event) => change("phoneNum", event.target.value)} />
          {issue && <p className="profile-issue" role="alert">{issue}</p>}
          <div className="profile-actions">
            <EditButton type="button" disabled={saving} onClick={() => { setDraft(null); setIssue(""); }}>취소</EditButton>
            <SaveButton type="submit" disabled={saving}>{saving ? "저장 중…" : "저장"}</SaveButton>
          </div>
        </form>
      ) : (
        <ProfileWrapper>
          <ProfileImage src={picture.src} alt="" width="128" height="128" />
          <InfoWrapper>
            {fields.map(([name, label]) => (
              <Info key={name}><strong>{label}</strong><span>{saved[name] || "—"}</span></Info>
            ))}
          </InfoWrapper>
        </ProfileWrapper>
      )}
      {notice && <p role="status">{notice}</p>}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
  min-height: 212px;
  padding: clamp(14px, 4vw, 20px);
  background-color: #ffffff;
  filter: drop-shadow(0px 0px 5px #c8ddff);
  margin: 20px 0;
  border: 1px solid #dce6f3;
  border-radius: 15px;

  .profile-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .profile-header h2 { margin: 0; font-size: 17px; }
  .profile-form { display: grid; gap: 7px; }
  .profile-form > label { font-weight: 680; }
  .profile-actions { display: flex; justify-content: flex-end; gap: 6px; }
  .profile-issue { padding: 8px; background: #fff0ed; border-radius: 8px; color: #913428; }
`;

const ProfileWrapper = styled.div`
  display: grid;
  grid-template-columns: clamp(64px, 24vw, 128px) minmax(0, 1fr);
  gap: clamp(12px, 4vw, 20px);
  align-items: center;

  &[data-editing="true"] { grid-template-columns: minmax(0, 1fr); }
`;

const ProfileImage = styled.img`
  width: 100%;
  height: auto;
  border-radius: 50%;
`;

const InfoWrapper = styled.div`
  display: grid;
  gap: 7px;
`;

const Info = styled.div`
  display: grid;
  grid-template-columns: 4em minmax(0, 1fr);
  align-items: center;
  gap: 6px;
  font-size: 15px;

  & > label, & > strong { font-weight: 700; }
  & > span { overflow-wrap: anywhere; }
`;

const Input = styled.input`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 6px 8px;
  border: 1px solid #ccd9eb;
  border-radius: 7px;
  font: inherit;
`;

const EditButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 4px 10px;
  font-weight: 680;
  min-width: 44px;
  min-height: 44px;
  border: 1px solid #dce6f3;
  border-radius: 9px;
  color: #174985;
  background: #fff;

  &:hover { background: #eef4ff; }
`;

const SaveButton = styled(EditButton)`
  padding: 8px 14px;
  font-weight: 700;
`;
