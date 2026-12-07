import { formatMoneyInput, readMoneyInput } from "../../utils/moneyInput";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createRegularAllowance, updateRegularAllowance } from "../../services/allowance";
import "../Investment/simulation/simulation.css";

const won = new Intl.NumberFormat("ko-KR");

export default function RegularAllowanceForm({ child, existing }) {
  const navigate = useNavigate();
  const [amount, setAmount] = useState(existing ? String(existing.amount) : "");
  const [period, setPeriod] = useState(existing ? String(existing.period) : "");
  const [review, setReview] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const title = existing ? "정기 용돈 변경" : "정기 용돈 등록";

  function next(event) {
    event.preventDefault();
    const amountWon = Number(amount);
    const months = Number(period);
    if (!Number.isSafeInteger(amountWon) || amountWon < 1 || amountWon > 2147483647) {
      setError("보낼 금액을 원 단위로 입력해 주세요.");
      return;
    }
    if (!Number.isInteger(months) || months < 1 || months > 12) {
      setError("기간을 1개월에서 12개월 사이로 입력해 주세요.");
      return;
    }
    setError("");
    setReview(true);
  }

  async function submit() {
    if (!review || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError("");
    const values = { childSerialNumber: child.serial, amount: Number(amount), period: Number(period) };
    try {
      if (existing) await updateRegularAllowance({ ...values, idBeforeChange: existing.id });
      else await createRegularAllowance(values);
      navigate("/allowance", { replace: true, state: { regularNotice: existing ? "정기 용돈을 변경했어요." : "정기 용돈을 등록했어요." } });
    } catch (failure) {
      const detail = failure?.response?.data?.error?.message || failure?.response?.data?.detail;
      setError(typeof detail === "string" && detail.length <= 180 ? detail : "정기 용돈을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <main className="paper-workspace" lang="ko">
      <Link className="isol-back-link" to="/allowance">용돈 관리로 돌아가기</Link>
      <header className="paper-header"><h1>{title}</h1></header>
      <section className="paper-card paper-transfer-card">
        {review ? (
          <>
            <dl className="paper-transfer-details">
              <div><dt>받는 자녀</dt><dd>{child.name}</dd></div>
              <div><dt>매달 보낼 금액</dt><dd>{won.format(Number(amount))}원</dd></div>
              <div><dt>기간</dt><dd>{period}개월</dd></div>
            </dl>
            <p>{existing ? "기존 월 지급일의 오후 1시(한국 시간)에 이어서 지급해요." : "첫 지급은 다음 달 오후 1시(한국 시간)에 시작해요."}</p>
            <div className="paper-order-actions">
              <button type="button" className="paper-small-button" disabled={pending} onClick={() => {
                setReview(false);
                setError("");
              }}>다시 입력</button>
              <button type="button" className="paper-primary" disabled={pending} onClick={submit}>{pending ? "저장 중…" : title}</button>
            </div>
          </>
        ) : (
          <form className="paper-transfer-form" onSubmit={next}>
            <label htmlFor="regular-amount">매달 보낼 금액 (원)</label>
            <input id="regular-amount" value={formatMoneyInput(amount)} onChange={(event) => {
              setAmount(readMoneyInput(event.currentTarget, 10));
              setError("");
            }} type="text" inputMode="numeric" required />
            <label htmlFor="regular-period">지급 기간 (개월)</label>
            <input id="regular-period" value={period} onChange={(event) => {
              setPeriod(event.target.value.replace(/\D/g, "").slice(0, 2));
              setError("");
            }} type="text" inputMode="numeric" required />
            <button type="submit" className="paper-primary">다음</button>
          </form>
        )}
        {error && <p className="paper-error" role="alert">{error}</p>}
      </section>
    </main>
  );
}
