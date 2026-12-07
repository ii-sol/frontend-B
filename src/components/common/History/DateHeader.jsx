import React, { useId, useRef, useState } from "react";
import { styled } from "styled-components";
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import FilterOptions from "./FilterOptions";
import { setMonth, setYear } from "../../../store/reducers/common/history";

const seoulMonth = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit" });

export default function DateHeader() {
  const dispatch = useDispatch();
  const { year, month } = useSelector((state) => state.history);
  const [currentYear, currentMonth] = seoulMonth.format().split("-").map(Number);
  const [open, setOpen] = useState(false);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const titleId = useId();
  const title = `${year}년 ${month}월`;

  function move(offset) {
    const date = new Date(Date.UTC(year, month - 1 + offset, 1));
    dispatch(setYear(date.getUTCFullYear()));
    dispatch(setMonth(date.getUTCMonth() + 1));
  }

  return (
    <Container>
      <MonthAction type="button" aria-label="이전 달" disabled={year <= 1000 && month === 1} onClick={() => move(-1)}><LuChevronLeft aria-hidden="true" /></MonthAction>
      <MonthAction ref={trigger} type="button" aria-label={`${title} 조회 월 선택`} aria-haspopup="dialog" aria-expanded={open} onClick={() => {
        setOpen(true);
        dialog.current.showModal();
      }}>
        <LuCalendarDays aria-hidden="true" />{title}
      </MonthAction>
      <MonthAction type="button" aria-label="다음 달" disabled={year === currentYear && month === currentMonth} onClick={() => move(1)}>
        <LuChevronRight aria-hidden="true" />
      </MonthAction>
      <MonthDialog ref={dialog} aria-labelledby={titleId} onClose={() => {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }}>
        <div className="month-heading">
          <h2 id={titleId}>조회할 달 선택</h2>
          <MonthAction type="button" aria-label="달 선택 닫기" onClick={() => dialog.current.close()}><LuX aria-hidden="true" /></MonthAction>
        </div>
        {open && <FilterOptions currentYear={currentYear} currentMonth={currentMonth} onClose={() => dialog.current.close()} />}
      </MonthDialog>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  align-items: center;
  width: max-content;
  max-width: 100%;
  gap: 4px;
  padding: 2px 4px;
  border-radius: 13px;
  background: #eaf4ff;
`;

const MonthAction = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 44px;
  min-height: 44px;
  border-radius: 9px;
  padding: 0 8px;
  color: #214e8a;
  font-size: 14px;
  font-weight: 680;
  white-space: nowrap;

  &:hover:not(:disabled) { background: #deebff; }
  &:disabled { opacity: .55; }
`;

const MonthDialog = styled.dialog`
  width: min(390px, calc(100% - 24px));
  max-height: calc(100dvh - 24px);
  margin: auto;
  padding: 12px;
  border: 1px solid #d7e7f6;
  border-radius: 22px;
  background: #f8fbff;
  color: #21466f;
  box-shadow: 0 16px 55px #172e5252;
  &::backdrop { background: #16294470; }
  .month-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-inline: 6px; }
  h2 { font-size: 18px; font-weight: 720; }
  @media (max-width: 520px) { margin-block-end: max(8px, env(safe-area-inset-bottom)); }
`;
