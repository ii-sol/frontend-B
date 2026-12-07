import { formatMoneyInput, readMoneyInput } from "../../utils/moneyInput";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { isWon } from "../../services/transfers";
import { transferDestination } from "../../services/familyTransfers";
import { requestKey } from "../../utils/requestKey";
import { TransferPage } from "./TransferPage";
import { getTransferDraft, saveTransferDraft } from "./transfer-draft";

export default function AccountMoney() {
  const owner = useSelector((state) => state.user.userInfo?.sn);
  const navigate = useNavigate();
  const draft = getTransferDraft(owner);
  const [amount, setAmount] = useState(() => draft?.amountWon ? String(draft.amountWon) : "");
  const [error, setError] = useState("");
  if (draft?.attempted) return <Navigate to="/account/send" replace />;

  function next(event) {
    event.preventDefault();
    const amountWon = Number(amount);
    if (!isWon(amountWon)) {
      setError("보낼 원화 금액을 확인해 주세요.");
      return;
    }
    try {
      saveTransferDraft(owner, { ...draft, amountWon, key: requestKey() });
      navigate("/account/send");
    } catch {
      setError("송금 준비를 저장할 수 없어요. 다시 시도해 주세요.");
    }
  }

  return (
    <TransferPage title="보낼 금액" back="/account/select">
      {draft?.recipient && transferDestination(draft) ? (
        <form className="paper-transfer-form" onSubmit={next}>
          <p>{draft.recipient.receiverName} · {draft.recipient.maskedAccountNum}</p>
          <label htmlFor="transfer-amount">보낼 금액 (원)</label>
          <input id="transfer-amount" value={formatMoneyInput(amount)} onChange={(event) => {
            setAmount(readMoneyInput(event.currentTarget, 10));
            setError("");
          }} type="text" inputMode="numeric" placeholder="금액을 입력해 주세요" aria-invalid={Boolean(error)} />
          {error && <p className="paper-error" role="alert">{error}</p>}
          <button type="submit" className="paper-primary">다음</button>
        </form>
      ) : (
        <><p>송금을 시작하려면 받는 계좌를 먼저 확인해 주세요.</p><Link className="paper-small-button" to="/account/select">받는 계좌 확인</Link></>
      )}
    </TransferPage>
  );
}
