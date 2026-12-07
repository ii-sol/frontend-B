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

function formatCurrency(amount, currency, maximumFractionDigits) {
  if (!/^-?\d+(\.\d+)?$/.test(String(amount)) || !["KRW", "USD"].includes(currency)) return "—";

  // Pass the decimal string directly so Intl formats it without rounding through Number.
  return new Intl.NumberFormat("ko-KR", { style: "currency", currency, maximumFractionDigits }).format(amount);
}

export function formatTime(value, timezone = "Asia/Seoul") {
  if (!value) return "—";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: timezone, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(date);
}

export function orderStatus(value) {
  return orderStatuses[value] || "상태 미확인";
}

function chartNumber(value) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function chartData(items, interval) {
  const rows = new Map();
  if (!Array.isArray(items)) return [];
  for (const item of items) {
    if (!item) continue;
    const time = interval === "1m" ? Math.floor(Date.parse(item.startsAt) / 1000) : item.tradingDate;
    if (interval === "1m" ? !Number.isFinite(time) : !/^\d{4}-\d{2}-\d{2}$/.test(time || "")) continue;
    const [open, high, low, close] = [item.open, item.high, item.low, item.close].map(chartNumber);
    if ([open, high, low, close].some((value) => value == null || value <= 0)) continue;
    if (high < Math.max(open, close) || low > Math.min(open, close)) continue;
    const volume = chartNumber(item.volume);
    rows.set(time, { time, open, high, low, close, volume: volume !== null && volume >= 0 ? volume : null });
  }
  return [...rows.values()].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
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
