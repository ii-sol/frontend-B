import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon,
} from "@heroicons/react/24/outline";
import {
  CandlestickSeries, ColorType, HistogramSeries, LineSeries, TickMarkType, createChart,
} from "lightweight-charts";
import { instantMillis } from "./investment-model";
import "./MarketChart.css";

const UP = "#b62c47";
const DOWN = "#235eb2";
const volumeFormat = new Intl.NumberFormat("ko-KR");
const changeFormat = new Intl.NumberFormat("ko-KR", {
  style: "percent", signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const recentRanges = [20, 60, 120];
const navigationKeys = ["ArrowLeft", "ArrowRight", "Home", "End", "Escape"];

function tradingTime(value) {
  if (typeof value === "string") return value;
  const parts = Array.isArray(value) ? value : [value?.year, value?.month, value?.day];
  return parts.length === 3 && parts.every(Number.isInteger)
    ? parts.map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0")).join("-")
    : "";
}

function priceNumber(value) {
  return typeof value === "number" || (typeof value === "string" && /^\d+(\.\d+)?$/.test(value)) ? Number(value) : NaN;
}

function normalizeCandles(items, intraday) {
  const rows = new Map();
  if (!Array.isArray(items)) return [];
  for (const item of items) {
    if (!item) continue;
    const date = intraday ? "" : tradingTime(item.tradingDate);
    const millis = intraday ? instantMillis(item.startsAt) : Date.parse(date);
    if (!Number.isFinite(millis)) continue;
    if (!intraday && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(millis).toISOString().slice(0, 10) !== date)) continue;
    const time = intraday ? Math.floor(millis / 1000) : date;
    const [open, high, low, close] = [item.open, item.high, item.low, item.close].map(priceNumber);
    if (![open, high, low, close].every((value) => Number.isFinite(value) && value > 0)
      || high < Math.max(open, close) || low > Math.min(open, close)) continue;
    const volume = priceNumber(item.volume);
    rows.set(time, { time, open, high, low, close, volume: Number.isFinite(volume) && volume >= 0 ? volume : null });
  }
  return [...rows.values()].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
}

function createFormatters(currency, market) {
  const timezone = market === "US" ? "America/New_York" : "Asia/Seoul";
  const monthDay = new Intl.DateTimeFormat("ko-KR", { timeZone: timezone, month: "2-digit", day: "2-digit" });
  const clock = new Intl.DateTimeFormat("ko-KR", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const moment = new Intl.DateTimeFormat("ko-KR", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const price = new Intl.NumberFormat("ko-KR", {
    style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: currency === "USD" ? 4 : 0,
  });
  return {
    price: price.format,
    label: (time) => typeof time === "number" ? moment.format(new Date(time * 1000)) : tradingTime(time),
    scaleLabel: (time, tick) => {
      if (typeof time !== "number") return null;
      const date = new Date(time * 1000);
      return (tick === TickMarkType.Time || tick === TickMarkType.TimeWithSeconds ? clock : monthDay).format(date);
    },
  };
}

function setWindow(scale, length, from, to) {
  const span = Math.min(length, Math.max(Math.min(5, length), to - from));
  const first = Math.min(length - 0.5 - span, Math.max(-0.5, from));
  scale.setVisibleLogicalRange({ from: first, to: first + span });
}

function showRecent(scale, length, count) {
  setWindow(scale, length, length - count - 0.5, length - 0.5);
}

function visibleExtremes(rows, visible) {
  const sample = visible ? rows.slice(visible[0], visible[1] + 1) : rows;
  return sample.reduce((limits, row) => ({
    high: Math.max(limits.high, row.high),
    low: Math.min(limits.low, row.low),
  }), { high: 0, low: Infinity });
}

function CandleOverview({ active, previous, selected, format }) {
  const change = previous ? (active.close - previous.close) / previous.close : null;
  return (
    <figcaption className="market-chart-overview">
      <div className="market-chart-selection">
        <div><strong>{selected ? "선택 봉" : "최근 봉"}</strong><span>{format.label(active.time)}</span></div>
        {change !== null && (
          <span className="market-chart-change" data-direction={Math.sign(change)}>
            이전 봉 대비 <strong>{changeFormat.format(change)}</strong>
          </span>
        )}
      </div>
      <dl className="market-chart-values">
        <div><dt>시가</dt><dd>{format.price(active.open)}</dd></div>
        <div><dt>고가</dt><dd>{format.price(active.high)}</dd></div>
        <div><dt>저가</dt><dd>{format.price(active.low)}</dd></div>
        <div><dt>종가</dt><dd>{format.price(active.close)}</dd></div>
        <div><dt>거래량</dt><dd>{active.volume == null ? "—" : volumeFormat.format(active.volume)}</dd></div>
      </dl>
    </figcaption>
  );
}

function ChartSurface({ bars, instrument, intraday }) {
  const host = useRef(null);
  const surface = useRef(null);
  const instructions = useId();
  const [selectedTime, setSelectedTime] = useState(null);
  const [keyboardAnnouncement, setKeyboardAnnouncement] = useState("");
  const [visible, setVisible] = useState(null);
  const [style, setStyle] = useState("candle");
  const [failed, setFailed] = useState(false);
  const { name, market, currency } = instrument;
  const format = useMemo(() => createFormatters(currency, market), [currency, market]);
  const indices = useMemo(() => new Map(bars.map(({ time }, index) => [time, index])), [bars]);
  const hasVolume = bars.some(({ volume }) => volume != null);
  const index = indices.get(selectedTime) ?? bars.length - 1;
  const limits = visibleExtremes(bars, visible);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let chart;
    let selectionFrame = 0;
    let pointerTime = null;
    setFailed(false);
    try {
      chart = createChart(element, {
        autoSize: true,
        layout: {
          background: { type: ColorType.Solid, color: "#fff" },
          textColor: "#4e6480", fontFamily: 'Pretendard Variable, "Apple SD Gothic Neo", system-ui, sans-serif',
          fontSize: 11, attributionLogo: true,
          panes: { separatorColor: "#e0eaf7", separatorHoverColor: "#c9daf4" },
        },
        grid: { horzLines: { color: "#edf2f9" }, vertLines: { color: "#f0f4fa" } },
        rightPriceScale: { borderColor: "#dce6f3", scaleMargins: { top: 0.12, bottom: 0.1 } },
        timeScale: {
          timeVisible: intraday, secondsVisible: false, borderColor: "#dce6f3", tickMarkFormatter: format.scaleLabel,
          minBarSpacing: 0.25, fixLeftEdge: true, fixRightEdge: true,
        },
        crosshair: { vertLine: { color: "#7798c0" }, horzLine: { color: "#7798c0" } },
        handleScroll: { mouseWheel: false, vertTouchDrag: false },
        handleScale: { mouseWheel: false, pinch: true },
        localization: { locale: "ko-KR", timeFormatter: format.label },
      });
      const priceFormat = { type: "custom", minMove: currency === "USD" ? 0.0001 : 1, formatter: format.price };
      const candle = chart.addSeries(CandlestickSeries, {
        upColor: UP, wickUpColor: UP, downColor: DOWN, wickDownColor: DOWN, borderVisible: false, priceFormat,
      });
      const line = chart.addSeries(LineSeries, { color: "#215fc1", visible: false, lineWidth: 2, priceFormat });
      const volume = hasVolume ? chart.addSeries(HistogramSeries, {
        priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false,
      }, 1) : null;
      if (volume) {
        volume.getPane().setStretchFactor(0.26);
        volume.priceScale().applyOptions({ scaleMargins: { top: 0.16, bottom: 0 } });
      }

      const updateSelection = ({ time, sourceEvent }) => {
        if (!sourceEvent && time != null) return;
        pointerTime = tradingTime(time) ?? null;
        if (!selectionFrame) {
          selectionFrame = requestAnimationFrame(() => {
            selectionFrame = 0;
            setSelectedTime(pointerTime);
          });
        }
      };
      const cancelPointerSelection = () => {
        cancelAnimationFrame(selectionFrame);
        selectionFrame = 0;
      };
      chart.subscribeCrosshairMove(updateSelection);
      chart.subscribeClick(updateSelection);
      chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
        const length = surface.current?.bars.length ?? 0;
        if (!range || !length) return;
        const first = Math.max(0, Math.ceil(range.from));
        const last = Math.min(length - 1, Math.floor(range.to));
        setVisible((old) => (old?.[0] === first && old?.[1] === last ? old : [first, last]));
      });
      surface.current = { chart, candle, line, volume, bars: [], cancelPointerSelection };

      return () => {
        surface.current = null;
        cancelPointerSelection();
        chart.remove();
      };
    } catch {
      chart?.remove();
      setFailed(true);
    }
  }, [currency, format, hasVolume, intraday]);

  useEffect(() => {
    const view = surface.current;
    if (!view) return;
    const scale = view.chart.timeScale();
    const timeRange = scale.getVisibleRange();
    const logical = scale.getVisibleLogicalRange();
    const previousLatest = view.bars.at(-1)?.time;
    view.bars = bars;
    view.candle.setData(bars.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    view.line.setData(bars.map(({ time, close }) => ({ time, value: close })));
    view.volume?.setData(bars.filter(({ volume }) => volume != null).map(({ time, volume, close, open }) => ({
      time, value: volume, color: close >= open ? "#e2a4b2" : "#a6c4eb",
    })));
    if (timeRange && logical && tradingTime(timeRange.to) === previousLatest) {
      showRecent(scale, bars.length, Math.round(logical.to - logical.from));
    } else if (timeRange) {
      scale.setVisibleRange(timeRange);
    } else {
      showRecent(scale, bars.length, host.current.clientWidth < 460 ? 30 : 60);
    }
  }, [bars, currency, format, hasVolume, intraday]);

  useEffect(() => {
    const view = surface.current;
    view?.candle.applyOptions({ visible: style === "candle" });
    view?.line.applyOptions({ visible: style === "line" });
  }, [currency, format, hasVolume, intraday, style]);

  function updateWindow(zoom, slide = 0) {
    const scale = surface.current?.chart.timeScale();
    const range = scale?.getVisibleLogicalRange();
    if (!range) return;
    const width = range.to - range.from;
    const nextRight = range.to + slide * width * 0.65;
    setWindow(scale, bars.length, nextRight - width * zoom, nextRight);
  }

  function clearSelection() {
    surface.current?.cancelPointerSelection();
    surface.current?.chart.clearCrosshairPosition();
    setSelectedTime(null);
  }

  function revealRecent(count) {
    const scale = surface.current?.chart.timeScale();
    if (scale) showRecent(scale, bars.length, count);
    clearSelection();
  }

  function selectByKey(event) {
    if (!navigationKeys.includes(event.key) || !surface.current) return;
    event.preventDefault();
    const { chart, candle, line, cancelPointerSelection } = surface.current;
    if (event.key === "Escape") {
      clearSelection();
      setKeyboardAnnouncement("");
      return;
    }
    cancelPointerSelection();
    const last = bars.length - 1;
    let next = index;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = last;
    if (event.key === "ArrowLeft") next = Math.max(0, index - 1);
    if (event.key === "ArrowRight") next = Math.min(last, index + 1);
    const bar = bars[next];
    const scale = chart.timeScale();
    const range = scale.getVisibleLogicalRange();
    if (range && (next < range.from || next > range.to)) {
      const half = (range.to - range.from) / 2;
      setWindow(scale, bars.length, next - half, next + half);
    }
    chart.setCrosshairPosition(bar.close, bar.time, style === "line" ? line : candle);
    setSelectedTime(bar.time);
    setKeyboardAnnouncement(`${format.label(bar.time)}, 종가 ${format.price(bar.close)}`);
  }

  return (
    <figure className="paper-chart market-chart">
      <CandleOverview active={bars[index]} previous={bars[index - 1]} selected={indices.has(selectedTime)} format={format} />
      {!failed && (
        <div className="market-chart-tools">
          <div className="market-chart-switch" role="group" aria-label="차트 유형">
            <button type="button" aria-pressed={style === "candle"} onClick={() => setStyle("candle")}>캔들</button>
            <button type="button" aria-pressed={style === "line"} onClick={() => setStyle("line")}>라인</button>
          </div>
          <div className="market-chart-switch" role="group" aria-label="표시 구간">
            {recentRanges.filter((count) => count < bars.length).map((count) => (
              <button type="button" key={count} aria-label={`최근 ${count}개 봉`} onClick={() => revealRecent(count)}>{count}개</button>
            ))}
            <button type="button" onClick={() => revealRecent(bars.length)}>전체</button>
          </div>
        </div>
      )}
      <span id={instructions} className="market-chart-a11y">왼쪽과 오른쪽 방향키로 봉을 선택하세요. Home과 End는 첫 봉과 최근 봉으로 이동합니다.</span>
      <span className="market-chart-a11y" aria-live="polite">{keyboardAnnouncement}</span>
      <div ref={host} className="paper-chart-canvas market-chart-canvas" tabIndex={failed ? undefined : 0} role="group"
        aria-label={`${name} 가격${hasVolume ? " 및 거래량" : ""} 차트`} aria-describedby={instructions}
        hidden={failed} onKeyDown={selectByKey} onBlur={() => setKeyboardAnnouncement("")} />
      {failed ? <p className="paper-notice" role="status">이 브라우저에서 차트를 표시하지 못했어요.</p> : (
        <div className="market-chart-footer">
          {limits.high > 0 && (
            <p className="market-chart-extremes"><span>구간 최고 <strong>{format.price(limits.high)}</strong></span>
              <span>구간 최저 <strong>{format.price(limits.low)}</strong></span></p>
          )}
          <div className="market-chart-move" role="group" aria-label="차트 화면 조절">
            <button type="button" aria-label="이전 구간" onClick={() => updateWindow(1, -1)}><ChevronLeftIcon aria-hidden="true" /></button>
            <button type="button" aria-label="다음 구간" onClick={() => updateWindow(1, 1)}><ChevronRightIcon aria-hidden="true" /></button>
            <button type="button" aria-label="차트 확대" onClick={() => updateWindow(0.75)}><MagnifyingGlassPlusIcon aria-hidden="true" /></button>
            <button type="button" aria-label="차트 축소" onClick={() => updateWindow(1.35)}><MagnifyingGlassMinusIcon aria-hidden="true" /></button>
            <button type="button" onClick={() => {
              surface.current?.chart.timeScale().scrollToRealTime();
              clearSelection();
            }}>최근 봉</button>
          </div>
        </div>
      )}
    </figure>
  );
}

export default function FinancialChart({ candles, instrument, interval }) {
  const intraday = interval === "1m";
  const bars = useMemo(() => normalizeCandles(candles, intraday), [candles, intraday]);
  if (!bars.length) return <p className="paper-notice" role="status">표시할 차트 데이터가 없어요.</p>;
  return <ChartSurface bars={bars} instrument={instrument} intraday={intraday} />;
}
