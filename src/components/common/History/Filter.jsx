import React, { useEffect } from "react";
import { styled } from "styled-components";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setStatus } from "../../../store/reducers/common/history";

const filters = {
  "/invest/history": [[0, "전체"], [1, "수락"], [2, "대기"], [3, "거절"]],
  "/invest/tradehistory": [[0, "전체"], [1, "구매"], [2, "판매"]],
  "/allowance/history": [[0, "전체"], [1, "일시 용돈"], [2, "정기 용돈"]],
  "/allowance/irregular/history": [[0, "전체"], [1, "완료"], [2, "취소"]],
  "/mission/history": [[0, "전체"], [1, "완료"], [2, "취소"]],
  "/loan/history": [[0, "전체"], [4, "완료"], [5, "거절"]],
};

export default function Filter() {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const status = useSelector((state) => state.history.status);
  const options = filters[pathname];

  useEffect(() => {
    dispatch(setStatus(0));
  }, [dispatch, pathname]);

  if (!options) return null;
  return (
    <Options role="group" aria-label="기록 상태 필터">
      {options.map(([value, label]) => (
        <Button key={value} type="button" aria-pressed={status === value} onClick={() => dispatch(setStatus(value))}>
          {label}
        </Button>
      ))}
    </Options>
  );
}

const Options = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
`;

const Button = styled.button`
  min-height: 44px;
  padding: 7px 13px;
  border: 1px solid #d5e4f2;
  border-radius: 12px;
  background: #fff;
  color: #405f85;
  font-size: 14px;
  font-weight: 670;

  &:hover { background: #f0f7ff; }
  &[aria-pressed="true"] { border-color: #a5c6ec; background: #e7f2ff; color: #1b4a86; }
`;
