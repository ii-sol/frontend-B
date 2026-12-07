import React from "react";
import { styled } from "styled-components";
import DateHeader from "./DateHeader";
import Filter from "./Filter";
import HistoryList from "./HistoryList";

export default function HistoryFilter() {
  return (
    <Container>
      <Toolbar aria-label="기록 조회">
        <DateHeader />
        <Filter />
      </Toolbar>
      <HistoryList />
    </Container>
  );
}

const Container = styled.div`
  display: grid;
  gap: 12px;
`;

const Toolbar = styled.section`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: clamp(8px, 2vw, 14px);
  border: 1px solid #d9e8f7;
  border-radius: 18px;
  background: #f8fbff;
`;
