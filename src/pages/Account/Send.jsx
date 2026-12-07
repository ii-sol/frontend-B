import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { isTransferId, isWon, sendTransfer, transferError } from "../../services/transfers";
import { transferDestination } from "../../services/familyTransfers";
import { TransferPage, won } from "./TransferPage";
import { getTransferDraft, saveTransferDraft } from "./transfer-draft";

export default function Send() {
  const navigate = useNavigate();
  const owner = useSelector((state) => state.user.userInfo?.sn);
  const draft = getTransferDraft(owner);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  if (isTransferId(draft?.receiptId)) return <Navigate to={"/account/complete/" + draft.receiptId} replace />;

  const ready = draft?.recipient && transferDestination(draft)
    && isWon(draft.amountWon) && /^[a-f0-9]{32}$/.test(draft.key);

  async function confirm() {
    if (!ready || inFlight.current) return;
    inFlight.current = true;
    setSending(true);
    setError("");
    try {
      saveTransferDraft(owner, { ...draft, attempted: true });
      const result = await sendTransfer(draft);
      saveTransferDraft(owner, { receiptId: result.id });
      if (active.current) navigate("/account/complete/" + result.id, { replace: true });
    } catch (failure) {
      const status = failure?.response?.status;
      const knownFailure = status === 400 || status === 403 || status === 404 || status === 422;
      if (knownFailure) saveTransferDraft(owner, { ...draft, attempted: false });
      if (active.current) setError(transferError(failure, "송금 결과를 아직 확인하지 못했어요. 같은 요청으로 다시 확인해 주세요."));
    } finally {
      inFlight.current = false;
      if (active.current) setSending(false);
    }
  }

  return (
    <TransferPage title="송금 정보 확인" back={draft?.attempted ? "/" : "/account/money"}>
      {ready ? (
        <>
          <dl className="paper-transfer-details">
            <div><dt>받는 분</dt><dd>{draft.recipient.receiverName}</dd></div>
            <div><dt>입금 계좌</dt><dd>{draft.recipient.maskedAccountNum}</dd></div>
            <div><dt>보낼 금액</dt><dd>{won.format(draft.amountWon)}원</dd></div>
          </dl>
          {error && <p className="paper-error" role="alert">{error}</p>}
          <button className="paper-primary" type="button" onClick={confirm} disabled={sending}>
            {sending ? "송금 확인 중…" : draft.attempted ? "같은 요청 다시 확인" : "보내기"}
          </button>
        </>
      ) : (
        <><p>송금할 계좌와 금액을 먼저 입력해 주세요.</p><Link className="paper-small-button" to="/account/select">송금 시작</Link></>
      )}
    </TransferPage>
  );
}
