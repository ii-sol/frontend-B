import React, { useState, useEffect } from "react";
import tw from "twin.macro";
import { styled } from "styled-components";
import * as S from "../../styles/GlobalStyles";
import { useSelector, useDispatch } from "react-redux";
import { fetchAllowanceHistory } from "../../store/reducers/Allowance/allowance";
import { PuffLoader } from "react-spinners";

import RequestCardP from "~/components/Allowance/RequestCardP";
import RegularAllowanceHistoryCard from "~/components/Allowance/RegularAllowanceHistoryCard";

import CardImg from "~/assets/img/Allowance/allowanceRequest.svg";
import EmptyState from "~/components/common/EmptyState";

const HistoryListItem = () => {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.allowance.data);
  const loading = useSelector((state) => state.allowance.loading);
  const { year, month, status } = useSelector((state) => state.history);

  const selectedChildSn = useSelector((state) => state.user.selectedChildSn);

  useEffect(() => {
    dispatch(fetchAllowanceHistory({ year, month, csn: selectedChildSn }));
  }, [dispatch, year, month, selectedChildSn]);

  const filterData = (data) => {
    if (status === 0) {
      return data;
    } else if (status === 1) {
      return data.filter((item) => item.type === "일시용돈");
    } else if (status === 2) {
      return data.filter((item) => item.type === "정기용돈");
    }
    return data;
  };

  const filteredData = filterData(data).filter((item) =>
    item.type === "정기용돈" || (item.type === "일시용돈" && item.status === 4)
  );

  const renderItem = (item) => {
    if (item.type === "일시용돈" && item.status === 4) {
      return <RequestCardP key={item.id} allowance={item.amount} img={CardImg} message={item.content} createDate={item.createDate} />;
    } else if (item.type === "정기용돈") {
      return <RegularAllowanceHistoryCard key={item.id} allowance={item.amount} createDate={item.createDate} />;
    }
    return null;
  };

  return (
    <Container>
      <List>
        {loading ? (
          <LoadingState>
            <PuffLoader color="#4056c1" />
          </LoadingState>
        ) : (
          <>
            {filteredData.length === 0 ? (
              <EmptyState>용돈 내역이 없어요</EmptyState>
            ) : (
              <S.CardContainer>{filteredData.map((item) => renderItem(item))}</S.CardContainer>
            )}
          </>
        )}
      </List>
    </Container>
  );
};

export default HistoryListItem;

const Container = styled.div``;

const List = styled.ul`
  ${tw`list-none p-0`}
`;

const LoadingState = styled.div`
  ${tw`flex items-center justify-center h-full mt-20`}
`;
