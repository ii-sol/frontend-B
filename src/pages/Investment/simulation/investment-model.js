const orderStatuses = {
  AWAITING_APPROVAL: "승인 대기",
  READY: "접수",
  FILLED: "모의 체결",
  REJECTED: "거절",
  CANCELLED: "취소",
  EXPIRED: "만료",
};

export function formatMoney(amount, currency) {
  return formatCurrency(amount, currency);
}

export function formatPrice(amount, currency) {
  return formatCurrency(amount, currency, currency === "USD" ? 4 : 0);
}

export function sourceLabel(source) {
  return source === "MERITZ_REST" ? "메리츠증권" : source;
}

function formatCurrency(amount, currency, maximumFractionDigits) {
  if (!/^-?\d+(\.\d+)?$/.test(String(amount)) || !["KRW", "USD"].includes(currency)) return "—";

  // Pass the decimal string directly so Intl formats it without rounding through Number.
  return new Intl.NumberFormat("ko-KR", {
    style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits,
  }).format(amount);
}

export function formatTime(value, timezone = "Asia/Seoul") {
  const time = instantMillis(value);
  if (!Number.isFinite(time)) return "—";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: timezone, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(time);
}

export function instantMillis(value) {
  if (typeof value === "number") return Math.abs(value) < 1e12 ? value * 1000 : value;
  if (value instanceof Date) return value.getTime();
  return typeof value === "string" ? Date.parse(value) : NaN;
}

export function orderStatus(value) {
  return orderStatuses[value] || "상태 미확인";
}

export function settledActivity(account) {
  const fills = account.orders.filter(({ status }) => status === "FILLED").map((order) => ({
    key: "order-" + order.id,
    title: order.name + (order.side === "BUY" ? " 매수" : " 매도"),
    detail: `${order.quantity}주 · 모의 체결`,
    date: order.filledAt || order.createdAt,
    amount: formatMoney(order.total, order.currency),
  }));
  const exchanges = account.exchanges.map((exchange) => ({
    key: "fx-" + exchange.id,
    title: `${exchange.fromCurrency} → ${exchange.toCurrency}`,
    detail: formatMoney(exchange.fromAmount, exchange.fromCurrency) + " 차감 · 모의 환전",
    date: exchange.createdAt,
    amount: formatMoney(exchange.toAmount, exchange.toCurrency) + " 받음",
  }));
  return [...fills, ...exchanges].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}
