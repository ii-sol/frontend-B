import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { lookupTransferRecipient, transferError } from "../../services/transfers";
import { readFamilyTransferRecipients } from "../../services/familyTransfers";
import { useResource } from "../../utils/useResource";
import { TransferPage } from "./TransferPage";
import { FamilyTransferRecipients, ManualTransferRecipient } from "./TransferRecipientPicker";
import { getTransferDraft, saveTransferDraft } from "./transfer-draft";

export default function SelectAccount() {
  const navigate = useNavigate();
  const owner = useSelector((state) => state.user.userInfo?.sn);
  const draft = getTransferDraft(owner);
  const hasUnconfirmedTransfer = draft?.attempted && !draft.receiptId;
  const [account, setAccount] = useState("");
  const [error, setError] = useState("");
  const [selectionError, setSelectionError] = useState("");
  const [manualChoice, setManualChoice] = useState(null);
  const [loading, setLoading] = useState(false);
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const loadFamily = useCallback((signal) => readFamilyTransferRecipients(3, signal), []);
  const family = useResource(owner && !hasUnconfirmedTransfer ? owner : null, loadFamily);
  const manualOpen = manualChoice ?? (family.status === "error" || (family.status === "ready" && !family.data.length));

  function chooseFamily({ recipientId, receiverName, maskedAccountNum }) {
    if (request.current || !owner) return;
    try {
      saveTransferDraft(owner, { familyRecipientId: recipientId, recipient: { receiverName, maskedAccountNum } });
      navigate("/account/money");
    } catch {
      setSelectionError("송금 준비를 저장할 수 없어요. 다시 시도해 주세요.");
    }
  }

  async function next(event) {
    event.preventDefault();
    if (request.current) return;
    const receiverAccountNum = account.replaceAll("-", "");
    if (!/^\d{13}$/.test(receiverAccountNum)) {
      setError("계좌번호 13자리를 확인해 주세요.");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    try {
      const recipient = await lookupTransferRecipient(receiverAccountNum, controller.signal);
      if (controller.signal.aborted) return;
      saveTransferDraft(owner, { receiverAccountNum, recipient });
      navigate("/account/money");
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(transferError(failure, "받는 분을 확인하지 못했어요. 계좌번호를 확인하고 다시 시도해 주세요."));
      }
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  return (
    <TransferPage title="돈 보내기">
      {hasUnconfirmedTransfer ? (
        <>
          <p>처리 중인 송금이 있어요.</p>
          <Link className="paper-small-button" to="/account/send">이전 송금 결과 확인</Link>
        </>
      ) : (
        <>
          <FamilyTransferRecipients family={family} disabled={loading || !owner} onSelect={chooseFamily} />
          {selectionError && <p className="paper-error" role="alert">{selectionError}</p>}
          <ManualTransferRecipient open={manualOpen} disabled={loading} onToggle={() => setManualChoice(!manualOpen)}>
            <form className="paper-transfer-form" onSubmit={next}>
              <label htmlFor="receiver-account">받는 계좌번호</label>
              <input id="receiver-account" value={account} onChange={(event) => {
                setAccount(event.target.value.replace(/[^\d-]/g, "").slice(0, 16));
                setError("");
              }} type="text" inputMode="numeric" placeholder="계좌번호 13자리" autoComplete="off"
                aria-invalid={Boolean(error)} disabled={loading} />
              {error && <p className="paper-error" role="alert">{error}</p>}
              <button type="submit" className="paper-primary" disabled={loading || !owner}>
                {loading ? "받는 분 확인 중…" : "다음"}
              </button>
            </form>
          </ManualTransferRecipient>
        </>
      )}
    </TransferPage>
  );
}
