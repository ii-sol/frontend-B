import { useState } from "react";
import { styled } from "styled-components";
import { BottomSheet } from "react-spring-bottom-sheet";
import "react-spring-bottom-sheet/dist/style.css";

import FilterOptions from "./FilterOptions";
import { useDispatch, useSelector } from "react-redux";
import { setMonth, setYear } from "../../../store/reducers/common/history";

const DateHeader = () => {
  const dispatch = useDispatch();
  const year = useSelector((state) => state.history.year);
  const month = useSelector((state) => state.history.month);
  const currentDate = new Date();

  const [openFilter, setOpenFilter] = useState(false);
  const title = `${year}년 ${month}월`;

  const handleOpenFilter = () => {
    setOpenFilter(true);
  };

  const handleDismiss = () => {
    setOpenFilter(false);
  };

  const onDecreaseMonth = () => {
    if (month === 1) {
      dispatch(setYear(year - 1));
      dispatch(setMonth(12));
    } else {
      dispatch(setMonth(month - 1));
    }
  };

  const onIncreaseMonth = () => {
    if (!isNextButtonDisabled()) {
      if (month === 12) {
        dispatch(setYear(year + 1));
        dispatch(setMonth(1));
      } else {
        dispatch(setMonth(month + 1));
      }
    }
  };

  const isNextButtonDisabled = () => {
    return (
      year === currentDate.getFullYear() && month - 1 === currentDate.getMonth()
    );
  };

  return (
    <Container>
      <MonthAction type="button" aria-label="이전 달" onClick={onDecreaseMonth}>{"<"}</MonthAction>
      <MonthAction type="button" aria-label={`${title} 조회 월 선택`} aria-haspopup="dialog" aria-expanded={openFilter} onClick={handleOpenFilter}>{title}</MonthAction>
      <MonthAction type="button" aria-label="다음 달" onClick={onIncreaseMonth} disabled={isNextButtonDisabled()}>
        {">"}
      </MonthAction>
      <BottomSheet open={openFilter} onDismiss={handleDismiss}>
        <FilterOptions onClose={handleDismiss} />
      </BottomSheet>
    </Container>
  );
};

export default DateHeader;

const Container = styled.div`
  display: flex;
  width: 100%;
  background: #f0f7ff;
  padding: 2px 4px;
  border-radius: 15px;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  font-weight: 500;
`;

const MonthAction = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  border-radius: 9px;
  padding: 0 6px;

  &:hover:not(:disabled) { background: #deebff; }
  &:disabled { opacity: .55; }
`;
