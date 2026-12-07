import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import tw, { styled } from "twin.macro";
import { setMonth, setYear } from "../../../store/reducers/common/history";

const months = [
  "01월",
  "02월",
  "03월",
  "04월",
  "05월",
  "06월",
  "07월",
  "08월",
  "09월",
  "10월",
  "11월",
  "12월",
];

const FilterOptions = ({ onClose }) => {
  const dispatch = useDispatch();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const year = useSelector((state) => state.history.year);
  const month = useSelector((state) => state.history.month);
  const [yearState, setYearState] = useState(year);

  const handleMonthClick = (selectedMonth) => {
    dispatch(setMonth(selectedMonth + 1));
    dispatch(setYear(yearState));
    onClose();
  };

  const handleYearChange = (change) => {
    const newYear = yearState + change;
    setYearState(newYear);
  };

  return (
    <Container>
      <YearSelector>
        <YearButton
          type="button"
          aria-label="이전 해"
          onClick={() => handleYearChange(-1)}
        >
          {"<"}
        </YearButton>
        <p tw="text-xl">{yearState}년</p>
        <YearButton
          type="button"
          aria-label="다음 해"
          onClick={() => handleYearChange(1)}
          disabled={yearState === currentYear}
        >
          {">"}
        </YearButton>
      </YearSelector>
      <MonthGrid>
        {months.map((m, i) => (
          <MonthButton
            key={i}
            type="button"
            onClick={() => handleMonthClick(i)}
            aria-pressed={yearState === year && month - 1 === i}
            disabled={yearState === currentYear && i > currentMonth}
          >
            {m}
          </MonthButton>
        ))}
      </MonthGrid>
    </Container>
  );
};

export default FilterOptions;

const Container = styled.div`
  ${tw`flex flex-col items-center p-4`}
  width: min(100%, 460px);
  margin-inline: auto;
`;

const YearSelector = styled.div`
  ${tw`flex items-center justify-between w-full mb-4`}
`;

const YearButton = styled.button`
  min-width: 44px;
  min-height: 44px;
  border-radius: 9px;
  font-size: 20px;

  &:hover:not(:disabled) { background: #eef4ff; }
  &:disabled { opacity: .55; }
`;

const MonthGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  width: 100%;
`;

const MonthButton = styled.button`
  ${tw`rounded-2xl text-sm`}
  min-height: 44px;
  &[aria-pressed="true"], &:hover:not(:disabled) { background: #e9f1ff; color: #154b9b; }
  &:disabled {
    ${tw`cursor-not-allowed opacity-50 text-[#949494]`}
  }
`;
