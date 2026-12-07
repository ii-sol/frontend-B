import React, { useEffect, useRef, useState } from "react";
import { LuArrowLeft } from "react-icons/lu";
import authCharacter from "~/assets/img/common/character/character_moli.svg";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../../services/user";
import { loginSuccess } from "../../store/reducers/Auth/user";
import "./AuthLogin.css";

const otherRoleUrl = import.meta.env.VITE_OTHER_APP_URL;

function formatPhone(value) {
  const digits = value.replace(/[^0-9]/g, "").slice(0, 11);
  return digits.replace(/(^02.{0}|^01.{1}|[0-9]{3,4})([0-9]{3,4})([0-9]{4})/, "$1-$2-$3");
}

function signInDestination(value) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    && !value.includes("\\") && !/^\/(login|signup)([/?#]|$)/.test(value) ? value : "/";
}

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [issue, setIssue] = useState("");
  const inFlight = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => () => inFlight.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current) return;
    const controller = new AbortController();
    inFlight.current = controller;
    setIssue("");
    setPending(true);
    try {
      const result = await login(phone, password, controller.signal);
      if (controller.signal.aborted) return;
      dispatch(loginSuccess(result));
      navigate(signInDestination(location.state?.returnTo), { replace: true });
    } catch (error) {
      if (controller.signal.aborted) return;
      const status = error.response?.status;
      setIssue(!status || status >= 500
        ? "연결을 확인한 뒤 다시 시도해 주세요."
        : "전화번호와 비밀번호를 다시 확인해 주세요.");
    } finally {
      if (!controller.signal.aborted) {
        inFlight.current = null;
        setPending(false);
      }
    }
  }

  return (
    <main className="isol-auth">
      <Link className="isol-auth-home" to="/"><LuArrowLeft size={17} aria-hidden="true" /> 홈으로</Link>
      <section className="isol-auth-card" aria-labelledby="isol-login-title">
        <header className="isol-auth-heading">
          <p className="isol-auth-brand">iSOL</p>
          <img className="isol-auth-character" src={authCharacter} alt="" width="70" height="70" />
          <h1 id="isol-login-title">보호자 로그인</h1>
        </header>
        <form className="isol-auth-form" onSubmit={submit} aria-busy={pending}>
          <label htmlFor="isol-login-phone">전화번호</label>
          <input id="isol-login-phone" name="phoneNum" type="tel" autoComplete="username"
            value={phone} onChange={(event) => setPhone(formatPhone(event.target.value))}
            required maxLength={13} readOnly={pending} placeholder="010-0000-0000" />
          <label htmlFor="isol-login-password">비밀번호</label>
          <input id="isol-login-password" name="accountInfo" type="password" autoComplete="current-password"
            value={password} onChange={(event) => setPassword(event.target.value)}
            required readOnly={pending} />
          {issue && <p className="isol-auth-error" role="alert">{issue}</p>}
          <button className="isol-auth-submit" type="submit" disabled={pending}>
            {pending ? "로그인 확인 중…" : "로그인"}
          </button>
        </form>
        <p className="isol-auth-footer">
          <Link to="/signup">회원가입</Link>
          {otherRoleUrl && <a href={otherRoleUrl}>자녀 앱</a>}
        </p>
      </section>
    </main>
  );
}
