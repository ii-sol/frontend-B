import React, { useEffect, useId, useRef, useState } from "react";
import { CalendarDaysIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { dayLabel, isCalendarDate, monthCells, monthLabel, nextMonth } from "../Activity/calendarDate";
import "./BirthDatePicker.css";

const firstCalendarYear = 1900;
const weekdays = ["월", "화", "수", "목", "금", "토", "일"];
const arrowOffsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const formatMonth = (month) => String(month).padStart(2, "0");

function formatInput(value) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)].filter(Boolean).join("-");
}

export default function BirthDatePicker({ value, max, errorId, onChange }) {
  const fieldId = useId();
  const panelId = useId();
  const toggle = useRef(null);
  const yearSelect = useRef(null);
  const [opened, setOpened] = useState(false);
  const [month, setMonth] = useState(max.slice(0, 7));
  const [activeDay, setActiveDay] = useState("");
  const [year, monthNumber] = month.split("-").map(Number);
  const maxMonth = max.slice(0, 7);
  const [maxYear, maxMonthNumber] = maxMonth.split("-").map(Number);
  const dates = opened ? monthCells(month) : [];
  const selectedInView = dates.includes(value) && value <= max;
  const tabStop = dates.includes(activeDay) && activeDay <= max ? activeDay
    : selectedInView ? value : `${month}-01`;

  useEffect(() => {
    if (opened) yearSelect.current?.focus();
  }, [opened]);

  function closeCalendar() {
    setOpened(false);
    toggle.current?.focus();
  }

  function openCalendar() {
    const initialDay = isCalendarDate(value) && value <= max && Number(value.slice(0, 4)) >= firstCalendarYear
      ? value : max;
    setMonth(initialDay.slice(0, 7));
    setActiveDay(initialDay);
    setOpened(true);
  }

  function changeInput(event) {
    const input = event.currentTarget;
    const formatted = formatInput(input.value);
    if (formatted !== input.value) {
      const digitsBeforeCaret = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
      const separatorsBeforeCaret = Number(digitsBeforeCaret > 4) + Number(digitsBeforeCaret > 6);
      const caret = digitsBeforeCaret + separatorsBeforeCaret;
      input.value = formatted;
      input.setSelectionRange(caret, caret);
    }
    onChange(formatted);
  }

  function moveFocus(event, index) {
    const offset = arrowOffsets[event.key];
    if (!offset) return;
    event.preventDefault();
    const target = dates[index + offset];
    if (target && target <= max) {
      event.currentTarget.parentElement.querySelector(`[data-date="${target}"]`)?.focus();
    }
  }

  return (
    <div className="isol-birth" onKeyDown={(event) => {
      if (opened && event.key === "Escape") {
        event.preventDefault();
        closeCalendar();
      }
    }}>
      <label className="isol-birth-label" htmlFor={fieldId}>생년월일</label>
      <div className="isol-birth-field">
        <input id={fieldId} name="birthDate" className="isol-birth-input" type="text" inputMode="numeric"
          autoComplete="bday" placeholder="YYYY-MM-DD" value={value} onChange={changeInput}
          aria-invalid={errorId ? true : undefined} aria-describedby={errorId} />
        <button className="isol-birth-toggle" ref={toggle} type="button" aria-expanded={opened} aria-controls={opened ? panelId : undefined}
          aria-label={opened ? "달력 닫기" : "달력 열기"} onClick={opened ? closeCalendar : openCalendar}>
          <CalendarDaysIcon aria-hidden="true" />
        </button>
      </div>
      {opened && (
        <div className="isol-birth-calendar" id={panelId}>
          <div className="isol-birth-toolbar">
            <button type="button" className="isol-birth-arrow" aria-label="이전 달" disabled={month === `${firstCalendarYear}-01`}
              onClick={() => setMonth(nextMonth(month, -1))}>
              <ChevronLeftIcon aria-hidden="true" />
            </button>
            <label className="isol-birth-select">
              <select ref={yearSelect} aria-label="연도" value={year} onChange={(event) => {
                const choice = Number(event.target.value);
                setMonth(`${choice}-${formatMonth(choice === maxYear ? Math.min(monthNumber, maxMonthNumber) : monthNumber)}`);
              }}>
                {Array.from({ length: maxYear - firstCalendarYear + 1 }, (_, index) => maxYear - index)
                  .map((option) => <option key={option} value={option}>{option}년</option>)}
              </select>
              <ChevronDownIcon aria-hidden="true" />
            </label>
            <label className="isol-birth-select">
              <select aria-label="월" value={monthNumber} onChange={(event) => setMonth(`${year}-${formatMonth(event.target.value)}`)}>
                {Array.from({ length: year === maxYear ? maxMonthNumber : 12 }, (_, index) => index + 1)
                  .map((option) => <option key={option} value={option}>{option}월</option>)}
              </select>
              <ChevronDownIcon aria-hidden="true" />
            </label>
            <button type="button" className="isol-birth-arrow" aria-label="다음 달" disabled={month === maxMonth}
              onClick={() => setMonth(nextMonth(month, 1))}>
              <ChevronRightIcon aria-hidden="true" />
            </button>
          </div>
          <div className="isol-birth-days" role="group" aria-label={monthLabel(month)}>
            {weekdays.map((day) => <span className="isol-birth-weekday" key={day} aria-hidden="true">{day}</span>)}
            {dates.map((date, index) => date ? (
              <button key={date} type="button" className="isol-birth-day" disabled={date > max} data-date={date}
                aria-label={dayLabel(date)} aria-pressed={date === value} aria-current={date === max ? "date" : undefined}
                tabIndex={date === tabStop ? 0 : -1} onFocus={() => setActiveDay(date)}
                onKeyDown={(event) => moveFocus(event, index)} onClick={() => { onChange(date); closeCalendar(); }}>
                {Number(date.slice(-2))}
              </button>
            ) : <span key={`gap-${index}`} aria-hidden="true" />)}
          </div>
        </div>
      )}
    </div>
  );
}
