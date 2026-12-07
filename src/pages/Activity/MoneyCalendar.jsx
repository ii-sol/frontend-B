import { useCallback, useRef } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { LuArrowLeft, LuChevronRight } from "react-icons/lu";
import { useSelector } from "react-redux";
import { baseInstance } from "../../services/api";
import { useResource } from "../../utils/useResource";
import { formatMoney } from "../Investment/simulation/investment-model";
import { dayLabel, isCalendarDate, isCalendarMonth, monthCells, monthLabel, nextMonth, todayInSeoul } from "./calendarDate";
import "../../components/common/parent-feature.css";
import "./MoneyCalendar.css";

const endpoint = "/v2/activity/calendar";
const week = ["월", "화", "수", "목", "금", "토", "일"];
const kinds = {
  ALLOWANCE: { title: "받은 용돈", source: "ALLOWANCE", filter: "allowance" },
  ALLOWANCE_SCHEDULED: { title: "정기 용돈 일정", source: "ALLOWANCE_SCHEDULE", filter: "allowance" },
  SIM_BUY: { title: "모의 매수", source: "SIMULATION", filter: "investment" },
  SIM_SELL: { title: "모의 매도", source: "SIMULATION", filter: "investment" },
  SIM_EXCHANGE: { title: "모의 환전", source: "SIMULATION", filter: "investment" },
  LOAN_DISBURSEMENT: { title: "대출금 받음", source: "LOAN", filter: "loan" },
  LOAN_REPAYMENT: { title: "대출 상환", source: "LOAN", filter: "loan" },
  LOAN_INSTALLMENT: { title: "상환 일정", source: "LOAN", filter: "loan" },
};
const sources = { ALLOWANCE: "용돈 지급", ALLOWANCE_SCHEDULE: "정기 용돈 일정", SIMULATION: "모의투자", LOAN: "대출·상환" };
const filters = [["all", "전체"], ["allowance", "용돈"], ["investment", "모의투자"], ["loan", "대출·상환"]];
const allowanceStatus = {
  SCHEDULED: "지급 예정", PROCESSING: "지급 확인 중", RETRYABLE: "지급 재시도 중", FAILED: "지급 실패", MISSED: "미지급",
};

function scheduledKind(kind) {
  return kind === "LOAN_INSTALLMENT" || kind === "ALLOWANCE_SCHEDULED";
}

function visibleKind(kind, filter) {
  return Object.hasOwn(kinds, kind) && (filter === "all" || kinds[kind].filter === filter);
}

async function read(path, params, signal) {
  const { data } = await baseInstance.get(path, { params, signal });
  if (data?.success !== true || !data.response) throw new Error("돈 캘린더를 확인할 수 없습니다.");
  return data.response;
}

function Issue({ resource, name }) {
  if (resource.status === "loading" && !resource.data) return <p className="paper-muted" role="status">{name}을 확인 중이에요.</p>;
  if (resource.status !== "error") return null;
  return (
    <div className="paper-inline-state" role="alert">
      <p>{name}을 불러오지 못했어요.</p>
      <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
    </div>
  );
}

function MonthlyTotals({ monthly, filter }) {
  const summary = [["ALLOWANCE", "KRW"], ["SIM_BUY", "KRW"], ["SIM_BUY", "USD"],
    ["LOAN_DISBURSEMENT", "KRW"], ["LOAN_REPAYMENT", "KRW"]];
  return (
    <dl className="paper-currencies parent-calendar-totals" aria-label="월간 확정 금액">
      {summary.filter(([kind]) => visibleKind(kind, filter)).map(([kind, currency]) => {
        const ready = monthly?.sources.some((source) => source.key === kinds[kind].source && source.status === "READY");
        const value = monthly?.totals.find((row) => row.kind === kind && row.currency === currency)?.amount || "0";
        return <div key={kind + ":" + currency}>
          <dt>{kinds[kind].title} · {currency}</dt>
          <dd>{ready ? formatMoney(value, currency) : "—"}</dd>
        </div>;
      })}
    </dl>
  );
}

function CalendarRows({ items, heading = "확정 기록", planned = false }) {
  const child = useOutletContext();
  const scope = "?" + new URLSearchParams({ childId: child.id });
  if (!items.length) return null;
  return (
    <section className={planned ? "parent-calendar-planned" : undefined} aria-label={heading}>
      <h3>{heading}</h3>
      <ul className="paper-rows">
        {items.map((item) => (
          <li className="paper-between" key={item.source + ":" + item.id}>
            <div>
              <strong>{item.title || kinds[item.kind].title}</strong>
              <p className="paper-muted">{item.kind === "ALLOWANCE_SCHEDULED" ? allowanceStatus[item.state]
                : planned ? (item.state === "OVERDUE" ? "미상환 · 남은 납부액" : "납부 예정 · 남은 납부액") : kinds[item.kind].title}</p>
              {Number.isSafeInteger(item.relatedAllowancePlanId) && item.relatedAllowancePlanId > 0 && (
                <Link className="parent-feature-row-link parent-calendar-record-link"
                  to={`/allowance/plans/${item.relatedAllowancePlanId}/occurrences${scope}`}>
                  지급 회차 <LuChevronRight aria-hidden="true" />
                </Link>
              )}
              {Number.isSafeInteger(item.relatedLoanId) && item.relatedLoanId > 0 && (
                <Link className="parent-feature-row-link parent-calendar-record-link"
                  to={`/loan/detailOnGoing/${item.relatedLoanId}${scope}`}>
                  대출 상세 <LuChevronRight aria-hidden="true" />
                </Link>
              )}
            </div>
            <strong className="paper-right">{formatMoney(item.amount, item.currency)}
              {item.kind === "SIM_EXCHANGE" && " → " + formatMoney(item.toAmount, item.toCurrency)}
            </strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DayRecords({ result, date, page, filter, onPage }) {
  const rows = (result?.items || []).filter((item) => item.date === date && visibleKind(item.kind, filter)
    && kinds[item.kind].source === item.source);
  const settled = rows.filter((item) => !scheduledKind(item.kind) && item.state === "CONFIRMED");
  const planned = rows.filter((item) => item.kind === "LOAN_INSTALLMENT" && ["PLANNED", "OVERDUE"].includes(item.state));
  const allowance = rows.filter((item) => item.kind === "ALLOWANCE_SCHEDULED" && Object.hasOwn(allowanceStatus, item.state));
  return (
    <>
      {result && !settled.length && !planned.length && !allowance.length && <p className="paper-muted">표시할 기록이 없어요.</p>}
      <CalendarRows items={settled} />
      <CalendarRows items={planned} heading="상환 일정" planned />
      <CalendarRows items={allowance} heading="정기 용돈 일정" planned />
      {(page > 0 || result?.hasMore) && (
        <div className="paper-between paper-pagination" aria-label="날짜 기록 페이지" role="group">
          <button type="button" className="paper-small-button" disabled={page === 0} onClick={() => onPage(page - 1)}>이전 기록</button>
          <button type="button" className="paper-small-button" disabled={!result?.hasMore} onClick={() => onPage(page + 1)}>다음 기록</button>
        </div>
      )}
    </>
  );
}

export default function MoneyCalendar() {
  const child = useOutletContext();
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const [params, setParams] = useSearchParams();
  const detailHeading = useRef(null);
  const today = todayInSeoul();
  const queryMonth = params.get("month");
  const queryDate = params.get("date");
  const filter = filters.some(([id]) => id === params.get("kind")) ? params.get("kind") : "all";
  const dateMonth = isCalendarDate(queryDate) ? queryDate.slice(0, 7) : null;
  const month = isCalendarMonth(queryMonth) ? queryMonth : isCalendarMonth(dateMonth) ? dateMonth : today.slice(0, 7);
  const date = dateMonth === month ? queryDate
    : today.startsWith(month) ? today : month + "-01";
  const requestedPage = Number(params.get("page"));
  const page = Number.isInteger(requestedPage) && requestedPage > 0 && requestedPage <= 20000 ? requestedPage : 0;
  const childId = child.id;
  const scope = String(viewer) + ":" + childId;
  const loadMonth = useCallback(async (signal) => {
    const value = await read(endpoint, { childId, month }, signal);
    if (value.month !== month || ![value.days, value.sources, value.totals].every(Array.isArray)) {
      throw new Error("요청한 월의 돈 기록을 확인할 수 없습니다.");
    }
    return value;
  }, [childId, month]);
  const loadDay = useCallback(async (signal) => {
    const value = await read(endpoint + "/items", { childId, date, page, size: 20 }, signal);
    if (value.date !== date || !Array.isArray(value.items)) throw new Error("요청한 날짜의 돈 기록을 확인할 수 없습니다.");
    return value;
  }, [childId, date, page]);
  const monthly = useResource(scope + ":" + month, loadMonth);
  const details = useResource(scope + ":" + date + ":" + page, loadDay);
  const dayByDate = new Map((monthly.data?.days || []).map((day) => [day.date, day]));
  const unavailable = (monthly.data?.sources || [])
    .filter((source) => source.status !== "READY" && Object.hasOwn(sources, source.key))
    .map((source) => sources[source.key]);

  function setCalendarParams(nextMonthValue, nextDate, kind, nextPage = 0) {
    const next = new URLSearchParams({ month: nextMonthValue, date: nextDate });
    if (kind !== "all") next.set("kind", kind);
    if (nextPage > 0) next.set("page", String(nextPage));
    setParams(next);
  }

  function showDate(nextDate) {
    setCalendarParams(nextDate.slice(0, 7), nextDate, filter);
  }

  function moveMonth(offset) {
    const next = nextMonth(month, offset);
    showDate(today.startsWith(next) ? today : next + "-01");
  }

  function showDay(nextDate) {
    showDate(nextDate);
    if (window.matchMedia("(max-width: 760px)").matches) detailHeading.current?.focus();
  }

  return (
    <main className="paper-workspace" lang="ko">
      <header className="paper-header parent-calendar-heading">
        <Link className="isol-back-link" to="/"><LuArrowLeft aria-hidden="true" />홈으로</Link>
        <h1>{child.name}의 돈 캘린더</h1>
      </header>
      <div className="paper-choices parent-calendar-filters" role="group" aria-label="기록 유형">
        {filters.map(([id, title]) => <button type="button" key={id} aria-pressed={id === filter}
          onClick={() => setCalendarParams(month, date, id)}>{title}</button>)}
      </div>
      <MonthlyTotals monthly={monthly.data} filter={filter} />
      <div className="parent-calendar-layout">
        <section className="paper-card" aria-label="월별 돈 캘린더">
          <div className="paper-between parent-calendar-month">
            <button className="paper-small-button" type="button" aria-label="이전 달" disabled={!isCalendarMonth(nextMonth(month, -1))} onClick={() => moveMonth(-1)}>‹</button>
            <h2 aria-live="polite">{monthLabel(month)}</h2>
            <button className="paper-small-button" type="button" aria-label="다음 달" disabled={!isCalendarMonth(nextMonth(month, 1))} onClick={() => moveMonth(1)}>›</button>
            <button className="paper-small-button" type="button" onClick={() => showDate(today)}>오늘</button>
          </div>
          <Issue resource={monthly} name="월별 기록" />
          <div className="parent-calendar-grid">
            {week.map((day) => <span className="paper-muted" key={day} aria-hidden="true">{day}</span>)}
            {monthCells(month).map((day, index) => {
              if (!day) return <span key={index} aria-hidden="true" />;
              const summary = dayByDate.get(day);
              const marks = (summary?.kinds || []).filter((kind) => visibleKind(kind, filter));
              const labels = marks.map((kind) => kinds[kind].title);
              return <button key={day} className="parent-calendar-day" type="button" onClick={() => showDay(day)}
                aria-label={[dayLabel(day), ...labels].join(", ")} aria-current={day === today ? "date" : undefined} aria-pressed={day === date}>
                {Number(day.slice(-2))}
                <span className="parent-calendar-marks" aria-hidden="true">
                  {marks.some((kind) => !scheduledKind(kind)) && <span className="parent-calendar-marker" />}
                  {marks.some(scheduledKind) && <span className="parent-calendar-marker is-planned" />}
                </span>
              </button>;
            })}
          </div>
          {unavailable.length > 0 && <p className="paper-muted">조회할 수 없는 기록 · {unavailable.join(", ")}</p>}
        </section>
        <section className="paper-card" aria-labelledby="parent-calendar-day">
          <h2 ref={detailHeading} tabIndex={-1} id="parent-calendar-day">{dayLabel(date)}</h2>
          <Issue resource={details} name="날짜별 기록" />
          <DayRecords result={details.data} date={date} page={page} filter={filter}
            onPage={(value) => setCalendarParams(month, date, filter, value)} />
        </section>
      </div>
    </main>
  );
}
