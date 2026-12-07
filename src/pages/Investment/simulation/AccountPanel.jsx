import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuChevronRight } from "react-icons/lu";
import { decideSimulationOrder, readSimulationAccount, simulationError } from "../../../services/simulation";
import { formatMoney, formatPrice, formatTime, orderStatus, settledActivity } from "./investment-model";
import { requestKey } from "../../../utils/requestKey";
import { useResource } from "../../../utils/useResource";

function PriceCondition({ order }) {
  if (order.limitPrice == null) return null;
  return (
    <p className="paper-order-condition">
      {order.side === "BUY" ? "매수 상한" : "매도 하한"} <strong>{formatPrice(order.limitPrice, order.currency)}</strong>
    </p>
  );
}

function OrderQueue({ orders, childName, refresh, refreshing, approvalKeys, orderId }) {
  const [draft, setDraft] = useState(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState(null);
  const requestInFlight = useRef(false);
  const target = orderId ? orders.find(({ id }) => id === orderId) : null;
  const requests = orders.filter(({ status, id }) => status === "AWAITING_APPROVAL" && (!orderId || id === orderId));
  const canConfirm = draft && requests.some((item) => item.id === draft.order.id && item.canDecide === true);

  async function confirm() {
    if (!canConfirm || refreshing || requestInFlight.current) return;
    const { order, decision } = draft;

    requestInFlight.current = true;
    setPending(true);
    setResult(null);
    try {
      const requestId = order.id + ":" + decision;
      if (!approvalKeys.has(requestId)) approvalKeys.set(requestId, requestKey());
      const updated = await decideSimulationOrder(order.id, decision, approvalKeys.get(requestId));
      if (!updated || updated.id !== order.id) throw new Error("요청과 응답이 일치하지 않습니다.");

      setDraft(null);
      setResult({ orderId: order.id, message: "결과 · " + orderStatus(updated.status) });
      refresh();
    } catch (error) {
      setResult({ error: simulationError(error, "처리 결과를 확인하지 못했습니다. 같은 요청을 다시 시도해 주세요.") });
    } finally {
      requestInFlight.current = false;
      setPending(false);
    }
  }

  return (
    <section className="paper-card" aria-labelledby="parent-approval-title">
      <div className="paper-between">
        <h2 id="parent-approval-title">{orderId ? "모의 주문 요청" : "승인 대기"}</h2>
        {!orderId && <span className="paper-badge">{requests.length}건</span>}
      </div>
      {!orderId && !requests.length && <p className="paper-muted">승인을 기다리는 모의 주문이 없습니다.</p>}
      {orderId && !target && <p className="paper-muted">해당 모의 주문을 확인할 수 없어요.</p>}
      {target && !requests.length && <div className="paper-between paper-order-row">
        <div><strong>{target.name}</strong><p className="paper-muted">{target.side === "BUY" ? "매수" : "매도"} · {target.quantity}주</p><PriceCondition order={target} /></div>
        <span className="paper-badge">{orderStatus(target.status)}</span>
      </div>}
      <ul className="paper-rows">
        {requests.map((order) => (
          <li key={order.id} className="paper-order-row">
            <div className="paper-between">
              <div>
                <strong>{order.name}</strong>
                <p className="paper-muted">{order.side === "BUY" ? "매수" : "매도"} · {order.quantity}주 · {order.currency}</p>
                <PriceCondition order={order} />
                {order.approvalExpiresAt && <p className="paper-muted">승인 기한 <time dateTime={order.approvalExpiresAt}>{formatTime(order.approvalExpiresAt)}</time></p>}
              </div>
              <strong>{formatMoney(order.total, order.currency)}</strong>
            </div>
            {order.canDecide === true && order.id !== result?.orderId && (
              <div className="paper-order-actions">
                <button type="button" className="paper-small-button" disabled={pending || refreshing} onClick={() => setDraft({ order, decision: "REJECT" })}>거절</button>
                <button type="button" className="paper-primary" disabled={pending || refreshing} onClick={() => setDraft({ order, decision: "APPROVE" })}>승인</button>
              </div>
            )}
            {order.canDecide !== true && <p className="paper-muted">지정된 보호자가 처리할 요청입니다.</p>}
          </li>
        ))}
      </ul>
      {draft && (
        <div className="paper-confirm" role="group" aria-label="모의 주문 처리 확인">
          <strong>{draft.decision === "APPROVE" ? "모의 주문 승인 확인" : "모의 주문 거절 확인"}</strong>
          <p>{childName} · {draft.order.name} · {draft.order.side === "BUY" ? "매수" : "매도"} {draft.order.quantity}주 · {formatMoney(draft.order.total, draft.order.currency)}</p>
          <PriceCondition order={draft.order} />
          <div className="paper-order-actions">
            <button className="paper-small-button" type="button" disabled={pending} onClick={() => {
              setDraft(null);
              setResult(null);
            }}>돌아가기</button>
            <button className="paper-primary" type="button" disabled={pending || refreshing || !canConfirm} onClick={confirm}>
              {pending ? "처리 중…" : draft.decision === "APPROVE" ? "승인 확인" : "거절 확인"}
            </button>
          </div>
        </div>
      )}
      {result?.message && <p className="paper-notice" role="status">{result.message}</p>}
      {result?.error && <p className="paper-error" role="alert">{result.error}</p>}
    </section>
  );
}

function Holdings({ positions, childId }) {
  return (
    <section className="paper-card" aria-labelledby="parent-holdings-title">
      <h2 id="parent-holdings-title">모의 보유 종목</h2>
      {positions.length ? (
        <ul className="paper-holdings">
          {positions.map((position) => (
            <li key={position.instrumentId}>
              <Link to={"/invest?" + new URLSearchParams({ view: "market", instrument: position.instrumentId, childId })}
                aria-label={position.name + " 시세 보기"}>
                <span><strong>{position.name}</strong><small>{position.quantity}주 · {position.currency}</small></span>
                <span><strong>{formatPrice(position.averagePrice, position.currency)}</strong><small>평균 매입가</small></span>
                <LuChevronRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="paper-muted">모의 보유 종목이 없습니다.</p>}
    </section>
  );
}

function Activity({ account }) {
  const events = settledActivity(account);
  const orders = [...account.orders].sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
  return (
    <div className="paper-account-columns">
      <section className="paper-card" aria-labelledby="parent-activity-title">
        <h2 id="parent-activity-title">모의 체결·환전</h2>
        {events.length ? (
          <ul className="paper-rows">
            {events.map((event) => (
              <li key={event.key} className="paper-between">
                <div><strong>{event.title}</strong><p className="paper-muted">{event.detail} · {formatTime(event.date)}</p></div>
                <strong className="paper-right">{event.amount}</strong>
              </li>
            ))}
          </ul>
        ) : <p className="paper-muted">모의 체결과 환전 내역이 없습니다.</p>}
      </section>
      <section className="paper-card" aria-labelledby="parent-orders-title">
        <h2 id="parent-orders-title">모의 주문 내역</h2>
        {orders.length ? (
          <ul className="paper-rows">
            {orders.map((order) => (
              <li key={order.id} className="paper-between">
                <div><strong>{order.name}</strong><p className="paper-muted">{order.side === "BUY" ? "매수" : "매도"} {order.quantity}주 · {formatTime(order.createdAt)}</p></div>
                <div className="paper-right"><span className="paper-badge">{orderStatus(order.status)}</span><p>{formatMoney(order.total, order.currency)}</p></div>
              </li>
            ))}
          </ul>
        ) : <p className="paper-muted">모의 주문 내역이 없습니다.</p>}
      </section>
    </div>
  );
}

export default function AccountPanel({ child, view, approvalKeys, orderId }) {
  const load = useCallback((signal) => readSimulationAccount(child.id, signal), [child.id]);
  const resource = useResource(child.id, load);
  const account = resource.data;

  if (resource.status === "error") return (
    <section className="paper-card paper-inline-state" role="alert">
      <p>{simulationError(resource.error, "모의 계좌를 불러오지 못했습니다.")}</p>
      <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
    </section>
  );
  if (!account) return <div className="paper-card paper-muted" role="status">{child.name}님의 모의 계좌를 불러오는 중…</div>;

  return (
    <>
      <section className="paper-balance" aria-labelledby="parent-balance-title">
        <div className="paper-between">
          <div><p>iSOL 모의계좌</p><h2 id="parent-balance-title">{child.name}님의 주문 가능액</h2></div>
          <button type="button" className="paper-small-button" onClick={resource.refresh} disabled={resource.status === "loading"}>새로고침</button>
        </div>
        <dl className="paper-currencies">
          {[["KRW", "원화"], ["USD", "달러"]].map(([currency, label]) => (
            <div key={currency}><dt>{label} · {currency}</dt><dd>{formatMoney(account.balances.find((entry) => entry.currency === currency)?.available, currency)}</dd></div>
          ))}
        </dl>
      </section>
      {view === "activity" ? <Activity account={account} /> : (
        <div className="paper-account-columns">
          <OrderQueue orders={account.orders} childName={child.name} refresh={resource.refresh}
            refreshing={resource.status === "loading"} approvalKeys={approvalKeys} orderId={orderId} />
          <Holdings positions={account.positions} childId={child.id} />
        </div>
      )}
      <nav className="paper-history-links" aria-label="기존 투자 내역">
        <Link className="paper-small-button" to="/invest/history">이전 투자 제안</Link>
        <Link className="paper-small-button" to="/invest/tradehistory">이전 거래 내역</Link>
        <Link className="paper-small-button" to="/invest/investhistory">이전 계좌 내역</Link>
      </nav>
    </>
  );
}
