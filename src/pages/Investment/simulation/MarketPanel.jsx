import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LuRefreshCw } from "react-icons/lu";
import { readInstrument, readInstruments, readMarketData, simulationError } from "../../../services/simulation";
import { formatChange, formatMarketCap, formatPrice, formatTime, sourceLabel } from "./investment-model";
import FinancialChart from "./FinancialChart";
import { useResource } from "../../../utils/useResource";
import StockMark from "./StockMark";
import MarketLoading from "./MarketLoading";

const pageSize = 24;
const markets = [["", "전체"], ["KR", "국내"], ["US", "미국"]];
const assetTypes = [["", "전체"], ["STOCK", "주식"], ["ETF", "ETF"]];
const sorts = [["marketCap", "시가총액순"], ["name", "종목명순"]];

function Choices({ label, values, value, onChange }) {
  return (
    <div className="paper-choices" role="group" aria-label={label}>
      {values.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

function MarketResult({ resource, label, children, loadingVariant }) {
  if (resource.status === "error") {
    return (
      <div className="paper-inline-state" role="status">
        <p>{simulationError(resource.error, label + " 불러오지 못했습니다.")}</p>
        <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
      </div>
    );
  }
  if (resource.data === null) {
    if (loadingVariant) return <MarketLoading label={label + " 불러오는 중…"} variant={loadingVariant} />;
    return <p className="paper-muted" role="status">{label} 불러오는 중…</p>;
  }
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
      <p className="paper-source">{[sourceLabel(book.source), book.delayed ? "지연 시세" : "조회 시세", time].filter(Boolean).join(" · ")}</p>
    </div>
  );
}

function PriceChange({ item, label, currency }) {
  const change = formatChange(item, currency);
  return change && (
    <p className="paper-price-change" data-direction={change.direction}>
      {label} <strong>{change.amount} ({change.percent})</strong>
    </p>
  );
}

function SessionQuote({ resource, currency }) {
  const phase = resource.data?.phase;
  const quote = resource.data?.quote;
  if (resource.status === "error") return <p role="status" className="paper-muted">시간외 시세를 불러오지 못했어요.</p>;
  if (!quote || resource.status !== "ready") {
    return (phase === "PRE" || phase === "AFTER") && <p className="paper-muted">확인된 시간외 시세가 없어요.</p>;
  }
  return (
    <div className="paper-session-quote" aria-label="시간외 시세">
      <span>{phase === "CLOSED" ? "최근 조회한 시간외 시세" : quote.session === "PRE" ? "프리마켓" : "애프터마켓"}</span>
      <strong className="paper-session-price">{formatPrice(quote.price, currency)}</strong>
      <PriceChange item={quote} currency={currency} label={quote.reference === "REGULAR_PRICE" ? "정규장 종가 대비" : "전일 종가 대비"} />
      <p className="paper-source">
        {quote.referencePrice != null && <>기준가 {formatPrice(quote.referencePrice, currency)} · </>}
        {sourceLabel(quote.source)} · {quote.delayed ? "지연 · " : ""}
        {quote.source === "MERITZ_REST_MINUTE" && "1분봉 · "}
        {quote.observedAt ? "관측" : "조회"} {formatTime(quote.observedAt || quote.receivedAt, "America/New_York")} (미 동부)
      </p>
    </div>
  );
}

function MarketDetail({ instrument, section }) {
  const [interval, setInterval] = useState("1d");
  const [active, setActive] = useState("chart");
  const { id, currency, market } = instrument;
  const timezone = market === "US" ? "America/New_York" : "Asia/Seoul";
  const quoteLoad = useCallback((signal) => readMarketData(id, "quote", undefined, signal), [id]);
  const extendedLoad = useCallback((signal) => readMarketData(id, "extended-quote", undefined, signal), [id]);
  const candleLoad = useCallback((signal) => readMarketData(id, "candles", { interval }, signal), [id, interval]);
  const orderBookLoad = useCallback((signal) => readMarketData(id, "order-book", undefined, signal), [id]);
  const quote = useResource(id, quoteLoad, true);
  const extended = useResource(market === "US" ? id : null, extendedLoad);
  const candles = useResource(active === "chart" ? id + ":" + interval : null, candleLoad);
  const orderBook = useResource(active === "book" ? id : null, orderBookLoad);

  function refresh() {
    quote.refresh();
    if (market === "US") extended.refresh();
    if (active === "chart") candles.refresh();
    else orderBook.refresh();
  }

  return (
    <section ref={section} className="paper-card paper-market-detail" aria-labelledby="paper-instrument-title" tabIndex={-1}>
      <div className="paper-between paper-instrument-header">
        <div className="paper-instrument-name">
          <StockMark instrument={instrument} />
          <div>
            <h2 id="paper-instrument-title">{instrument.name}</h2>
            <p className="paper-muted">{instrument.symbol} · {market === "US" ? "미국" : "국내"} · {currency}{instrument.assetType === "ETF" ? " · ETF" : ""}</p>
          </div>
        </div>
        <button className="paper-small-button paper-market-refresh" type="button" onClick={refresh}
          disabled={quote.status === "loading"} aria-label="시세 새로고침" title="시세 새로고침">
          <LuRefreshCw aria-hidden="true" />
        </button>
      </div>
      {quote.data && (
        <div className="paper-quote">
          <span className="paper-muted">{market === "US" ? "정규장 시세" : "현재가"}</span>
          <strong className="paper-quote-price">{formatPrice(quote.data.price, currency)}</strong>
          <PriceChange item={quote.data} label="전일 대비" currency={currency} />
          {quote.data.previousClose != null && <p className="paper-muted">전일 종가 {formatPrice(quote.data.previousClose, currency)}</p>}
          <p className="paper-source">
            {sourceLabel(quote.data.source)} · {quote.data.delayed ? "지연 시세 · " : ""}
            조회 {formatTime(quote.data.receivedAt)} (한국)
          </p>
        </div>
      )}
      {(!quote.data || quote.status === "error") && (
        <MarketResult resource={quote} label="현재가를" loadingVariant="quote">{() => null}</MarketResult>
      )}
      {market === "US" && <SessionQuote resource={extended} currency={currency} />}
      <Choices label="시세 화면" values={[["chart", "차트"], ["book", "호가"]]} value={active} onChange={setActive} />
      {active === "chart" ? (
        <>
          <div className="paper-between paper-chart-controls">
            <Choices label="봉 간격" values={[["1d", "일봉"], ["1m", "1분봉"]]} value={interval} onChange={setInterval} />
            <span className="paper-muted">{market === "US" ? "뉴욕 현지 시간" : "한국 시간"}</span>
          </div>
          <MarketResult resource={candles} label="차트를" loadingVariant="chart">
            {(item) => (
              <>
                <FinancialChart key={id + ":" + interval} instrument={instrument} interval={interval} candles={item.items || []} />
                <p className="paper-source">{[sourceLabel(item.source), item.delayed ? "지연 시세" : null].filter(Boolean).join(" · ")}</p>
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
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const market = markets.some(([value]) => value === params.get("market")) ? params.get("market") : "";
  const assetType = assetTypes.some(([value]) => value === params.get("assetType")) ? params.get("assetType") : "";
  const sort = params.get("sort") === "name" ? "name" : "marketCap";
  const [input, setInput] = useState({ query, value: query });
  const [paging, setPaging] = useState(null);
  const searchKey = JSON.stringify([query, market, assetType, sort]);
  const page = paging?.key === searchKey ? paging.page : 0;
  const [retainedInstrument, setRetainedInstrument] = useState(null);
  const requestedInstrument = useRef(null);
  const detailSection = useRef(null);
  const search = useCallback(
    (signal) => readInstruments({
      q: query || undefined, market: market || undefined, assetType: assetType || undefined,
      sort, offset: pageSize * page, limit: pageSize + 1,
    }, signal),
    [query, market, assetType, sort, page],
  );
  const list = useResource(searchKey + ":" + page, search);
  const visible = (list.data || []).slice(0, pageSize);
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

  function changeFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setPaging(null);
    setParams(next);
  }

  const searchInput = input.query === query ? input.value : query;

  return (
    <div className="paper-market">
      <section className="paper-card paper-market-list" aria-labelledby="paper-market-title">
        <div className="paper-between">
          <h2 id="paper-market-title">종목 찾기</h2>
          {list.data && <span className="paper-muted">이 페이지 {visible.length.toLocaleString("ko-KR")}종목</span>}
        </div>
        <form className="paper-search" onSubmit={(event) => {
          event.preventDefault();
          changeFilter("q", searchInput.trim());
        }}>
          <input value={searchInput} onChange={(event) => setInput({ query, value: event.target.value })} aria-label="종목명 또는 티커" maxLength={80} type="search" placeholder="종목명 또는 티커" />
          <button className="paper-primary" type="submit">검색</button>
        </form>
        <Choices label="시장" values={markets} value={market} onChange={(value) => changeFilter("market", value)} />
        <Choices label="자산 종류" values={assetTypes} value={assetType} onChange={(value) => changeFilter("assetType", value)} />
        <Choices label="종목 정렬" values={sorts} value={sort} onChange={(value) => changeFilter("sort", value)} />
        {sort === "marketCap" && (
          <p className="paper-muted">{assetType === "ETF" ? "ETF는 종목명순으로 보여요." : "시가총액은 원화 기준이에요. 금액이 없는 종목은 뒤에 보여요."}</p>
        )}
        {query && <p className="paper-muted">검색어와 일치하는 종목이 먼저 보여요.</p>}
        <MarketResult resource={list} label="종목을" loadingVariant="list">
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
                    <StockMark instrument={item} />
                    <span><strong>{item.name}</strong><span className="paper-muted">{item.symbol} · {item.market === "US" ? "미국" : "국내"}</span></span>
                    <span className="paper-stock-trailing">
                      {item.assetType === "ETF" && <span className="paper-badge">ETF</span>}
                      {sort === "marketCap" && formatMarketCap(item.marketCapKrw) && (
                        <span className="paper-muted">{formatMarketCap(item.marketCapKrw)}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="paper-muted">조건에 맞는 종목이 없습니다.</p>}
        </MarketResult>
        {(page > 0 || (list.data?.length ?? 0) > pageSize) && (
          <div className="paper-between paper-pagination" role="group" aria-label="종목 검색 페이지">
            <button type="button" className="paper-small-button" disabled={page === 0 || list.status === "loading"} onClick={() => setPaging({ key: searchKey, page: page - 1 })}>이전</button>
            <span className="paper-muted" aria-live="polite">{page + 1}페이지</span>
            <button type="button" className="paper-small-button" disabled={(list.data?.length ?? 0) <= pageSize} onClick={() => setPaging({ key: searchKey, page: page + 1 })}>다음</button>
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
