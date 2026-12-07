import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { isTransferId, readTransfer, transferError } from "../../services/transfers";
import { useResource } from "../../utils/useResource";
import { TransferPage, won } from "./TransferPage";

export default function SendMoneyComplete() {
  const { id } = useParams();
  const owner = useSelector((state) => state.user.userInfo?.sn);
  const key = owner && isTransferId(id) ? String(owner) + ":" + id : null;
  const load = useCallback((signal) => readTransfer(id, signal), [id]);
  const result = useResource(key, load);
  const receipt = result.data;

  return (
    <TransferPage title={receipt ? "돈 보내기 완료" : "송금 결과"}>
      {!key && <p>확인할 송금 기록이 없어요. <Link className="paper-small-button" to="/account/history">계좌 내역 확인</Link></p>}
      {result.status === "loading" && !receipt && <AccountSectionSkeleton label="송금 결과를 확인 중이에요." />}
      {result.status === "error" && <div className="paper-inline-state" role="alert">
        <p>{transferError(result.error, "송금 결과를 확인할 수 없어요.")}</p>
        <button className="paper-small-button" type="button" onClick={result.refresh}>다시 조회</button>
      </div>}
      {receipt && (
        <dl className="paper-transfer-details">
          <div><dt>받는 분</dt><dd>{receipt.receiverName}</dd></div>
          <div><dt>보낸 금액</dt><dd>{won.format(receipt.amountWon)}원</dd></div>
          <div><dt>송금 직후 잔액</dt><dd>{won.format(receipt.senderBalanceWon)}원</dd></div>
        </dl>
      )}
      <Link className="isol-back-link" to="/">홈으로 돌아가기</Link>
    </TransferPage>
  );
}
