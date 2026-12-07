import React, { useEffect, useId, useRef } from "react";
import { styled } from "styled-components";

export default function ConfirmAction({ open, title, description, confirmLabel, cancelLabel = "돌아가기", busy, error, onCancel, onConfirm }) {
  const ref = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <Dialog ref={ref} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={(event) => {
      event.preventDefault();
      if (!busy) onCancel();
    }}>
      <h2 id={titleId}>{title}</h2>
      {description && <p id={descriptionId}>{description}</p>}
      {error && <p role="alert">{error}</p>}
      <div>
        <button type="button" disabled={busy} onClick={onCancel}>{cancelLabel}</button>
        <button type="button" disabled={busy} onClick={onConfirm}>{busy ? "처리 중…" : confirmLabel}</button>
      </div>
    </Dialog>
  );
}

const Dialog = styled.dialog`
  width: min(410px, calc(100% - 28px));
  max-height: calc(100dvh - 28px);
  margin: auto;
  padding: clamp(14px, 4vw, 22px);
  overflow: auto;
  border: 1px solid #d7e7f5;
  border-radius: 22px;
  background: #fafdff;
  color: #1e416e;
  box-shadow: 0 20px 50px #23355c45;
  &[open] { display: grid; gap: 10px; }
  &::backdrop { background: #152b4c72; }
  h2 { font-size: 20px; font-weight: 750; overflow-wrap: anywhere; }
  p { color: #426285; font-size: .9rem; }
  p[role="alert"] { padding: 8px; border-radius: 8px; color: #85304a; background: #fceef2; }
  > div { display: flex; justify-content: flex-end; gap: 7px; }
  button { min-height: 44px; padding: 7px 12px; border: 1px solid #d6e5f6; border-radius: 12px; color: #2a578d; background: #fff; font-weight: 700; }
  button:last-child { border-color: #f1c7d1; color: #902c46; background: #fceaf0; }
  button:disabled { opacity: .7; }
  @media (max-width: 480px) { margin-block-end: max(8px, env(safe-area-inset-bottom)); }
`;
