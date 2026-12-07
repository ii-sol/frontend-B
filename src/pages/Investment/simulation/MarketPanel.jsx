import { useCallback, useEffect, useRef, useState } from "react";
import { readInstrument, readInstruments, readMarketData, simulationError } from "../../../services/simulation";
import { formatPrice, formatTime } from "./investment-model";
import FinancialChart from "./FinancialChart";
import { useResource } from "../../../utils/useResource";

const pageSize = 24;
const approvedStockLogos = new Set((import.meta.env.VITE_PAPER_LOGO_KEYS || "")
  .split(",").map((key) => key.trim()).filter((key) => /^[A-Z]{2}:[A-Z]{2,3}:[A-Z0-9.-]{1,15}$/.test(key)));

function StockMark({ assetType, logoKey }) {
  const [failedKey, setFailedKey] = useState(null);
  const showLogo = approvedStockLogos.has(logoKey) && failedKey !== logoKey;
  return (
    <span className={"paper-stock-mark " + (assetType === "ETF" ? "paper-stock-mark-etf" : "")} aria-hidden="true">
      {showLogo
        ? <img src={`${import.meta.env.BASE_URL}stock-logos/${logoKey.replaceAll(":", "_")}.png`} alt="" onError={() => setFailedKey(logoKey)} />
        : <><span /><span /><span /></>}
    </span>
  );
}

function Choices({ label, values, value, onChange }) {
  return (
    <div className="paper-choices" role="group" aria-label={label}>
      {values.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

function MarketResult({ resource, label, children }) {
  if (resource.status === "error") {
    return (
      <div className="paper-inline-state" role="status">
        <p>{simulationError(resource.error, label + " 불러오지 못했습니다.")}</p>
        <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      </div>
    );
  }
  if (resource.data === null) return <p className="paper-muted" role="status">{label} 불러오는 중…</p>;
  return children(resource.data);
}

function OrderBook({ book, currency, timezone }) {
  const asks = book.asks || [];
  const bids = book.bids || [];
  const time = formatTime(book.receivedAt, timezone);
  if (!asks.length && !bids.length) return <p className="paper-muted">표시할 호가가 없습니다.</p>;
  return (
    <div>
      <div className="paper-book-grid">
        {[[asks, "매도 호가", "ask"], [bids, "매수 호가", "bid"]].map(([levels, title, variant]) => (
          <table key={variant} className={"paper-book paper-book-" + variant} aria-label={title}>
            <thead><tr><th scope="col">{title}</th><th scope="col">잔량</th></tr></thead>
            <tbody>
              {levels.length === 0 && <tr><td colSpan={2}>제공 없음</td></tr>}
              {levels.slice(0, 10).map(({ price, quantity }, index) => (
                <tr key={price + ":" + index}>
                  <td>{formatPrice(price, currency)}</td><td>{quantity == null ? "—" : Number(quantity).toLocaleString("ko-KR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <p className="paper-source">{[book.source, book.delayed ? "지연 시세" : "조회 시세", time].filter(Boolean).join(" · ")}</p>
    </div>
  );
}

function MarketDetail({ instrument, section }) {
  const [interval, setInterval] = useState("1d");
  const [active, setActive] = useState("chart");
  const { id, currency, market } = instrument;
  const timezone = market === "US" ? "America/New_York" : "Asia/Seoul";
  const quoteLoad = useCallback((signal) => readMarketData(id, "quote", undefined, signal), [id]);
  const candleLoad = useCallback((signal) => readMarketData(id, "candles", { interval }, signal), [id, interval]);
  const orderBookLoad = useCallback((signal) => readMarketData(id, "order-book", undefined, signal), [id]);
  const quote = useResource(id, quoteLoad);
  const candles = useResource(active === "chart" ? id + ":" + interval : null, candleLoad);
  const orderBook = useResource(active === "book" ? id : null, orderBookLoad);

  function refresh() {
    quote.refresh();
    if (active === "chart") candles.refresh();
    else orderBook.refresh();
  }

  return (
    <section ref={section} className="paper-card paper-market-detail" aria-labelledby="paper-instrument-title" tabIndex={-1}>
      <div className="paper-between paper-instrument-header">
        <div className="paper-instrument-name">
          <StockMark assetType={instrument.assetType} logoKey={instrument.logoKey} />
          <div>
            <h2 id="paper-instrument-title">{instrument.name}</h2>
            <p className="paper-muted">{instrument.symbol} · {market === "US" ? "미국" : "국내"} · {currency}{instrument.assetType === "ETF" ? " · ETF" : ""}</p>
          </div>
        </div>
        <button className="paper-small-button" type="button" onClick={refresh}>시세 새로고침</button>
      </div>
      <MarketResult resource={quote} label="현재가를">
        {(item) => (
          <div className="paper-quote">
            <strong>{formatPrice(item.price, currency)}</strong>
            <p className="paper-source">{[item.source, item.delayed ? "지연 시세" : "조회 시세", formatTime(item.receivedAt, timezone)].filter(Boolean).join(" · ")}</p>
          </div>
        )}
      </MarketResult>
      <Choices label="시세 화면" values={[["chart", "차트"], ["book", "호가"]]} value={active} onChange={setActive} />
      {active === "chart" ? (
        <>
          <div className="paper-between paper-chart-controls">
            <Choices label="봉 간격" values={[["1d", "일봉"], ["1m", "1분봉"]]} value={interval} onChange={setInterval} />
            <span className="paper-muted">{market === "US" ? "뉴욕 현지 시간" : "한국 시간"}</span>
          </div>
          <MarketResult resource={candles} label="차트를">
            {(item) => (
              <>
                <FinancialChart key={id + ":" + interval} instrument={instrument} interval={interval} candles={item.items || []} />
                <p className="paper-source">{[item.source, item.delayed ? "지연 시세" : null].filter(Boolean).join(" · ")}</p>
              </>
            )}
          </MarketResult>
        </>
      ) : (
        <MarketResult resource={orderBook} label="호가를">
          {(item) => <OrderBook book={item} currency={currency} timezone={timezone} />}
        </MarketResult>
      )}
    </section>
  );
}

export default function MarketPanel({ instrumentId, onSelect }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [market, setMarket] = useState("");
  const [assetType, setAssetType] = useState("");
  const [page, setPage] = useState(0);
  const [retainedInstrument, setRetainedInstrument] = useState(null);
  const requestedInstrument = useRef(null);
  const detailSection = useRef(null);
  const search = useCallback(
    (signal) => readInstruments({
      q: query || undefined, market: market || undefined, assetType: assetType || undefined,
      offset: pageSize * page, limit: pageSize + 1,
    }, signal),
    [query, market, assetType, page],
  );
  const list = useResource(JSON.stringify([query, market, assetType, page]), search);
  const found = (list.data || []).find(({ id }) => id === instrumentId)
    || (retainedInstrument?.id === instrumentId ? retainedInstrument : null);
  const findInstrument = useCallback((signal) => readInstrument(instrumentId, signal), [instrumentId]);
  const detail = useResource(instrumentId && !found ? instrumentId : null, findInstrument);
  const instrument = found || detail.data;

  useEffect(() => {
    if (!instrument) return;
    setRetainedInstrument(instrument);
    if (requestedInstrument.current !== instrument.id) return;
    requestedInstrument.current = null;
    if (window.matchMedia("(max-width: 730px)").matches) detailSection.current?.focus();
  }, [instrument]);

  return (
    <div className="paper-market">
      <section className="paper-card paper-market-list" aria-labelledby="paper-market-title">
        <h2 id="paper-market-title">종목 찾기</h2>
        <form className="paper-search" onSubmit={(event) => {
          event.preventDefault();
          setQuery(input.trim());
          setPage(0);
        }}>
          <input value={input} onChange={(event) => setInput(event.target.value)} aria-label="종목명 또는 티커" maxLength={80} type="search" placeholder="종목명 또는 티커" />
          <button className="paper-primary" type="submit">검색</button>
        </form>
        <Choices label="시장" values={[["", "전체"], ["KR", "국내"], ["US", "미국"]]} value={market} onChange={(value) => {
          setMarket(value);
          setPage(0);
        }} />
        <Choices label="자산 종류" values={[["", "전체"], ["STOCK", "주식"], ["ETF", "ETF"]]} value={assetType} onChange={(value) => {
          setAssetType(value);
          setPage(0);
        }} />
        <MarketResult resource={list} label="종목을">
          {(items) => items.length ? (
            <ul className="paper-stock-list">
              {items.slice(0, pageSize).map((item) => (
                <li key={item.id}>
                  <button type="button" className="paper-stock-row" aria-pressed={item.id === instrumentId} onClick={() => {
                    if (item.id === instrumentId) {
                      detailSection.current?.focus();
                      return;
                    }
                    requestedInstrument.current = item.id;
                    onSelect(item.id);
                  }}>
                    <StockMark assetType={item.assetType} logoKey={item.logoKey} />
                    <span><strong>{item.name}</strong><span className="paper-muted">{item.symbol} · {item.market === "US" ? "미국" : "국내"}</span></span>
                    {item.assetType === "ETF" && <span className="paper-badge">ETF</span>}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="paper-muted">조건에 맞는 종목이 없습니다.</p>}
        </MarketResult>
        {(page > 0 || (list.data?.length ?? 0) > pageSize) && (
          <div className="paper-between paper-pagination" role="group" aria-label="종목 검색 페이지">
            <button type="button" className="paper-small-button" disabled={page === 0 || list.status === "loading"} onClick={() => setPage((current) => current - 1)}>이전</button>
            <span className="paper-muted" aria-live="polite">{page + 1}페이지</span>
            <button type="button" className="paper-small-button" disabled={(list.data?.length ?? 0) <= pageSize} onClick={() => setPage((current) => current + 1)}>다음</button>
          </div>
        )}
      </section>
      {instrument ? (
        <MarketDetail key={instrument.id} instrument={instrument} section={detailSection} />
      ) : (
        <section className="paper-card">
          {instrumentId
            ? <MarketResult resource={detail} label="선택한 종목을">{() => null}</MarketResult>
            : <p className="paper-muted">종목을 선택하면 현재가, 차트, 호가를 볼 수 있습니다.</p>}
        </section>
      )}
    </div>
  );
}
