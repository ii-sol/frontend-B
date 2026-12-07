import { useEffect, useMemo, useRef, useState } from "react";
import { CandlestickSeries, ColorType, HistogramSeries, createChart } from "lightweight-charts";
import { chartData, formatPrice } from "./investment-model";

const upColor = "#bf2945";
const downColor = "#2462b9";

function formatAxisTime(time, timezone, includeDate = false) {
  if (typeof time === "number") {
    return new Intl.DateTimeFormat("ko-KR", {
      timeZone: timezone,
      ...(includeDate ? { month: "short", day: "numeric" } : {}),
      hour: "2-digit", minute: "2-digit", hour12: false,
    }).format(new Date(time * 1000));
  }
  if (typeof time === "string") return time;
  if (time) return [time.year, time.month, time.day].map((part) => String(part).padStart(2, "0")).join("-");
  return "—";
}

export default function FinancialChart({ instrument, interval, candles }) {
  const host = useRef(null);
  const instance = useRef(null);
  const dataRef = useRef([]);
  const [selected, setSelected] = useState(null);
  const rows = useMemo(() => chartData(candles, interval), [candles, interval]);
  const currency = instrument.currency;
  const timezone = instrument.market === "US" ? "America/New_York" : "Asia/Seoul";

  useEffect(() => {
    if (!host.current) return;
    const chart = createChart(host.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "#ffffff" },
        textColor: "#506683",
        attributionLogo: true,
      },
      grid: { vertLines: { color: "#edf2f9" }, horzLines: { color: "#edf2f9" } },
      rightPriceScale: { borderColor: "#e0e9f5" },
      localization: {
        locale: "ko-KR",
        timeFormatter: (time) => formatAxisTime(time, timezone, true),
      },
      timeScale: {
        timeVisible: interval === "1m",
        borderColor: "#e0e9f5",
        ...(interval === "1m" ? { tickMarkFormatter: (time) => formatAxisTime(time, timezone) } : {}),
      },
      handleScroll: { vertTouchDrag: false },
    });
    const price = chart.addSeries(CandlestickSeries, {
      upColor, wickUpColor: upColor, downColor, wickDownColor: downColor, borderVisible: false,
      priceFormat: {
        type: "custom",
        minMove: currency === "USD" ? 0.0001 : 1,
        formatter: (value) => formatPrice(value, currency),
      },
    });
    const volume = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false,
    }, 1);
    chart.panes()[1]?.setHeight(70);
    const handleCrosshair = ({ time }) => {
      const candle = typeof time === "object" && time ? formatAxisTime(time, timezone) : time;
      setSelected(dataRef.current.find((row) => row.time === candle) || null);
    };
    chart.subscribeCrosshairMove(handleCrosshair);
    instance.current = { chart, price, volume, initialized: false };

    return () => {
      instance.current = null;
      chart.unsubscribeCrosshairMove(handleCrosshair);
      chart.remove();
    };
  }, [currency, interval, timezone]);

  useEffect(() => {
    const current = instance.current;
    if (!current) return;
    const logicalRange = current.chart.timeScale().getVisibleLogicalRange();
    const previousFirst = dataRef.current[0]?.time;
    const prepend = previousFirst == null ? 0 : Math.max(0, rows.findIndex((row) => row.time === previousFirst));
    dataRef.current = rows;
    current.price.setData(rows.map(({ time, open, high, low, close }) => ({ time, open, high, low, close })));
    current.volume.setData(rows.filter(({ volume }) => volume != null).map(({ time, volume, open, close }) => ({
      time, value: volume, color: close >= open ? upColor : downColor,
    })));
    if (current.initialized && logicalRange) {
      current.chart.timeScale().setVisibleLogicalRange({ from: logicalRange.from + prepend, to: logicalRange.to + prepend });
    } else {
      current.chart.timeScale().fitContent();
    }
    current.initialized = rows.length > 0;
    setSelected(null);
  }, [rows, currency, interval, timezone]);

  const current = selected || rows.at(-1);
  return (
    <div className="paper-chart">
      {current && (
        <dl className="paper-ohlc" aria-label="선택한 봉">
          <div><dt>시점</dt><dd>{formatAxisTime(current.time, timezone, true)}</dd></div>
          <div><dt>시가</dt><dd>{formatPrice(current.open, currency)}</dd></div>
          <div><dt>고가</dt><dd>{formatPrice(current.high, currency)}</dd></div>
          <div><dt>저가</dt><dd>{formatPrice(current.low, currency)}</dd></div>
          <div><dt>종가</dt><dd>{formatPrice(current.close, currency)}</dd></div>
          <div><dt>거래량</dt><dd>{current.volume?.toLocaleString("ko-KR") ?? "—"}</dd></div>
        </dl>
      )}
      <div ref={host} className="paper-chart-canvas" role="img" aria-label={instrument.name + " 가격 캔들 및 거래량 차트"} />
      {!current && <p className="paper-muted">표시할 차트 데이터가 없습니다.</p>}
      {current && <button className="paper-small-button" type="button" onClick={() => instance.current?.chart.timeScale().scrollToRealTime()}>최신 봉 보기</button>}
    </div>
  );
}
