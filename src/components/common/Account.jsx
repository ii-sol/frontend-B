import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuList, LuSend, LuWallet } from "react-icons/lu";
import AccountSectionSkeleton from "./AccountSectionSkeleton";

const won = new Intl.NumberFormat("ko-KR");

export default function Account({ onRetry }) {
  const name = useSelector((state) => state.user.userInfo?.name);
  const account = useSelector((state) => state.account.accountNum1);
  const balance = useSelector((state) => state.account.balance1);
  const status = useSelector((state) => state.account.accountStatus);
  const hasBalance = balance != null && Number.isFinite(Number(balance));

  return (
    <section className="parent-home-account" aria-labelledby="parent-home-account-title">
      <div className="paper-between">
        <div>
          <h2 id="parent-home-account-title">{name ? name + "님의 계좌" : "보호자 계좌"}</h2>
          {account && <p className="parent-home-account-id">{account}</p>}
        </div>
        <span className="parent-home-account-icon" aria-hidden="true"><LuWallet /></span>
      </div>
      <div className="parent-home-balance">
        <p>원화 잔액</p>
        {hasBalance ? <strong>{won.format(balance)}원</strong>
          : status === "error" ? <p role="alert">잔액을 불러오지 못했어요.</p>
          : <AccountSectionSkeleton label="계좌 잔액 확인 중" />}
        {status === "error" && <button className="parent-home-secondary" type="button" onClick={onRetry}>다시 시도</button>}
      </div>
      <nav className="parent-home-actions" aria-label="보호자 계좌 메뉴">
        <Link to="/account/select" className="parent-home-primary"><LuSend aria-hidden="true" />돈 보내기</Link>
        <Link to="/account/history" className="parent-home-secondary"><LuList aria-hidden="true" />계좌 입출금 내역</Link>
      </nav>
    </section>
  );
}
