import React, { useEffect, useRef, useState } from "react";
import { LuArrowLeft } from "react-icons/lu";
import authCharacter from "~/assets/img/common/character/character_moli.svg";
import { Link } from "react-router-dom";
import { checkPhoneNum, join } from "../../services/user";
import Profile from "../../components/Auth/Profile";
import BirthDatePicker from "./BirthDatePicker";
import { isCalendarDate, todayInSeoul } from "../Activity/calendarDate";
import "./AuthLogin.css";

const steps = ["이름", "전화번호", "비밀번호", "생년월일", "프로필"];
const initial = { name: "", phoneNum: "", accountInfo: "", birthDate: "", profileId: 0 };

function mobileNumber(value) {
  const digits = value.replace(/[^0-9]/g, "").slice(0, 11);
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join("-");
}

export default function Signup() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(initial);
  const [confirmation, setConfirmation] = useState("");
  const [accountPending, setAccountPending] = useState(false);
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState("");
  const request = useRef(null);
  const heading = useRef(null);
  const complete = step === steps.length;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { heading.current?.focus(); }, [step]);

  function update(name, value) {
    setDraft((current) => ({ ...current, [name]: value }));
    setIssue("");
  }

  function validate() {
    if (step === 0 && !/^[가-힣]{2,5}$/.test(draft.name.trim())) return "이름은 한글 2~5글자로 입력해 주세요.";
    if (step === 1 && !/^010-\d{4}-\d{4}$/.test(draft.phoneNum)) return "전화번호를 010-0000-0000 형식으로 입력해 주세요.";
    if (step === 2 && !/^[0-9]{6}$/.test(draft.accountInfo)) return "숫자 6자리로 비밀번호를 정해 주세요.";
    if (step === 2 && draft.accountInfo !== confirmation) return "입력한 비밀번호가 서로 달라요.";
    if (step === 3 && (!isCalendarDate(draft.birthDate) || draft.birthDate > todayInSeoul())) {
      return "오늘까지의 날짜를 YYYY-MM-DD 형식으로 입력해 주세요.";
    }
    if (step === 4 && !draft.profileId) return "사용할 프로필을 선택해 주세요.";
    return "";
  }

  async function submit(event) {
    event.preventDefault();
    if (request.current) return;
    const invalid = validate();
    if (invalid) {
      setIssue(invalid);
      return;
    }
    setIssue("");
    if (step !== 1 && step !== 4) {
      setStep(step + 1);
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    try {
      if (step === 1) {
        if (!(await checkPhoneNum(draft.phoneNum, controller.signal))) {
          if (!controller.signal.aborted) setIssue("이미 가입한 전화번호예요.");
          return;
        }
      } else {
        const result = await join({ ...draft, name: draft.name.trim() }, controller.signal);
        if (!controller.signal.aborted) setAccountPending(result.accountPending);
      }
      if (!controller.signal.aborted) setStep(step + 1);
    } catch (error) {
      if (!controller.signal.aborted) {
        const status = error.response?.status;
        setIssue(status === 409 && step === 1 ? "이미 가입한 전화번호예요."
          : !status || status >= 500 ? "연결을 확인한 뒤 다시 시도해 주세요." : "가입 정보를 확인한 뒤 다시 시도해 주세요.");
      }
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setPending(false);
      }
    }
  }

  return (
    <main className="isol-auth">
      <Link className="isol-auth-home" to="/"><LuArrowLeft size={17} aria-hidden="true" /> 홈으로</Link>
      <section className="isol-auth-card" aria-labelledby="isol-signup-title">
        <header className="isol-auth-heading">
          <p className="isol-auth-brand">iSOL</p>
          <img className="isol-auth-character" src={authCharacter} alt="" width="70" height="70" />
          <h1 id="isol-signup-title">보호자 회원가입</h1>
        </header>
        {complete ? (
          <div className="isol-auth-form">
            <h2 className="isol-signup-step" ref={heading} tabIndex={-1}>
              {accountPending ? "회원 정보를 저장했어요" : "가입을 완료했어요"}
            </h2>
            {accountPending && <p>계좌를 준비 중이에요. 로그인하면 개설 상태를 다시 확인해요.</p>}
            <Link className="isol-auth-submit isol-auth-link-button" to="/login">로그인하기</Link>
          </div>
        ) : (
          <form className="isol-auth-form" onSubmit={submit} noValidate aria-busy={pending}>
            <p className="isol-signup-progress">{step + 1} / {steps.length}</p>
            <h2 className="isol-signup-step" ref={heading} tabIndex={-1}>{steps[step]}</h2>
            {step === 0 && <>
              <label htmlFor="isol-signup-name">이름</label>
              <input id="isol-signup-name" name="name" autoComplete="name" maxLength={5} value={draft.name}
                onChange={(event) => update("name", event.target.value)} />
            </>}
            {step === 1 && <>
              <label htmlFor="isol-signup-phone">휴대전화 번호</label>
              <input id="isol-signup-phone" name="phoneNum" type="tel" autoComplete="tel-national" placeholder="010-0000-0000"
                value={draft.phoneNum} readOnly={pending} onChange={(event) => update("phoneNum", mobileNumber(event.target.value))} />
            </>}
            {step === 2 && <>
              <label htmlFor="isol-signup-password">6자리 숫자 비밀번호</label>
              <input id="isol-signup-password" name="accountInfo" type="password" inputMode="numeric" maxLength={6}
                autoComplete="new-password" value={draft.accountInfo} onChange={(event) => update("accountInfo", event.target.value)} />
              <label htmlFor="isol-signup-repeat">비밀번호 확인</label>
              <input id="isol-signup-repeat" name="confirmAccountInfo" type="password" inputMode="numeric" maxLength={6}
                autoComplete="new-password" value={confirmation} onChange={(event) => { setConfirmation(event.target.value); setIssue(""); }} />
            </>}
            {step === 3 && (
              <BirthDatePicker value={draft.birthDate} max={todayInSeoul()} errorId={issue ? "isol-signup-error" : undefined}
                onChange={(value) => update("birthDate", value)} />
            )}
            {step === 4 && <Profile selectedProfileId={draft.profileId} onSelectProfile={(id) => update("profileId", id)} disabled={pending} />}
            {issue && <p className="isol-auth-error" id="isol-signup-error" role="alert">{issue}</p>}
            <div className="isol-signup-actions">
              {step > 0 && (
                <button className="isol-auth-secondary" type="button" disabled={pending} onClick={() => {
                  setIssue("");
                  setStep(step - 1);
                }}>이전</button>
              )}
              <button className="isol-auth-submit" type="submit" disabled={pending}>
                {pending ? "확인 중…" : step === 4 ? "가입하기" : "다음"}
              </button>
            </div>
          </form>
        )}
        {!complete && <p className="isol-auth-footer"><Link to="/login">이미 계정이 있어요</Link></p>}
      </section>
    </main>
  );
}
