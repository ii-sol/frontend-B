import React, { useState } from "react";
import { useHref } from "react-router-dom";
import styled from "styled-components";
import { removeCookie } from "../../services/cookie";
import { persistor } from "../../store/stores";

export default function LogoutButton() {
  const loginPath = useHref("/login");
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    removeCookie("accessToken");
    removeCookie("refreshToken");
    persistor.pause();
    await persistor.flush().catch(() => undefined);
    await persistor.purge().catch(() => undefined);
    window.location.replace(loginPath);
  }

  return (
    <Button type="button" disabled={pending} onClick={signOut}>
      {pending ? "로그아웃 중…" : "로그아웃"}
    </Button>
  );
}

const Button = styled.button`
  min-height: 44px;
  padding: 4px 9px;
  border: 1px solid #dce6f3;
  border-radius: 9px;
  background: #fff;
  color: #174985;
  font-size: 13px;
  font-weight: 680;
  white-space: nowrap;

  &:hover:not(:disabled) { background: #eef4ff; }
  &:focus-visible { outline: 2px solid #1b5fc4; outline-offset: 2px; }
`;
