import React, { useId, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import ko from "date-fns/locale/ko";
import { FiCalendar, FiCheck, FiChevronRight, FiX } from "react-icons/fi";
import { calendarDateKey, dateKeyToCalendarDate, missionDeadlineLabel, NO_MISSION_DEADLINE } from "./missionDeadlineUtils.js";
import "react-datepicker/dist/react-datepicker.css";
import "./missionDeadline.css";

const seoulDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });

export default function MissionDeadline({ value, onChange, disabled = false }) {
  const dialog = useRef(null);
  const titleId = useId();
  const dialogId = useId();
  const [draft, setDraft] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const todayKey = seoulDay.format();
  const today = dateKeyToCalendarDate(todayKey);
  const selected = dateKeyToCalendarDate(draft);
  const withoutDeadline = draft === NO_MISSION_DEADLINE;
  const draftLabel = missionDeadlineLabel(draft);
  const valueLabel = missionDeadlineLabel(value);

  const open = () => {
    setDraft(value);
    setCalendarOpen(true);
    dialog.current.showModal();
  };

  const close = () => dialog.current.close();

  const apply = () => {
    if (!draftLabel) return;
    onChange(draft);
    close();
  };

  return (
    <div className="mission-deadline">
      <button
        type="button"
        className="mission-deadline-trigger"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        aria-expanded={calendarOpen}
        disabled={disabled}
        onClick={open}
      >
        <span className="mission-deadline-icon"><FiCalendar aria-hidden="true" /></span>
        <span className="mission-deadline-trigger-text">
          <span>미션 완료일</span>
          <strong>{valueLabel || "완료일 선택"}</strong>
        </span>
        <FiChevronRight aria-hidden="true" />
      </button>
      <dialog
        className="mission-deadline-dialog"
        id={dialogId}
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setCalendarOpen(false)}
        onKeyDownCapture={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            close();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="mission-deadline-panel">
          <header className="mission-deadline-heading">
            <span className="mission-deadline-icon"><FiCalendar aria-hidden="true" /></span>
            <h2 id={titleId}>미션 완료일 선택</h2>
            <button type="button" className="mission-deadline-close" onClick={close} aria-label="달력 닫기"><FiX aria-hidden="true" /></button>
          </header>
          {calendarOpen && (
            <div className="mission-deadline-calendar">
              <DatePicker
                inline
                locale={ko}
                dateFormatCalendar="yyyy년 M월"
                minDate={today}
                openToDate={selected || today}
                selected={selected}
                dayClassName={(date) => calendarDateKey(date) === todayKey ? "mission-deadline-today" : undefined}
                showDisabledMonthNavigation
                onChange={(date) => date && setDraft(calendarDateKey(date))}
                previousMonthAriaLabel="이전 달"
                nextMonthAriaLabel="다음 달"
                previousMonthButtonLabel="이전 달"
                nextMonthButtonLabel="다음 달"
              />
            </div>
          )}
          <button
            type="button"
            className="mission-deadline-none"
            aria-pressed={withoutDeadline}
            onClick={() => setDraft(withoutDeadline ? "" : NO_MISSION_DEADLINE)}
          >
            <span className="mission-deadline-check" aria-hidden="true">{withoutDeadline && <FiCheck />}</span>
            완료일 없이 요청하기
          </button>
          <div className="mission-deadline-footer">
            <span aria-live="polite">{draftLabel || "날짜를 선택해 주세요"}</span>
            <button type="button" className="mission-deadline-confirm" disabled={!draftLabel} onClick={apply}>확인</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
