import React, { useCallback } from "react";
import tw from "twin.macro";
import { styled } from "styled-components";
import * as S from "../../styles/GlobalStyles";
import { useSelector } from "react-redux";
import { fetchMissionHistory } from "../../services/mission";
import { useOutletContext } from "react-router-dom";
import { useResource } from "../../utils/useResource";
import { PuffLoader } from "react-spinners";

import MissionCard from "./MissionCard";

import EmptyImage from "~/assets/img/common/empty.svg";

const MissionHistoryListItem = () => {
  const { year, month, status } = useSelector((state) => state.history);
  const parentSn = useSelector((state) => state.user.userInfo?.sn);
  const child = useOutletContext();
  const childId = child.id;
  const load = useCallback((signal) => fetchMissionHistory(childId, year, month, status, signal), [childId, year, month, status]);
  const resource = useResource(JSON.stringify([parentSn, childId, year, month, status]), load);
  const data = (resource.data || []).filter((item) =>
    String(item.childSn) === childId && String(item.parentsSn) === String(parentSn)
  );

  return (
    <Container>
      <List>
        {resource.status === "error" ? (
          <div role="alert"><p>미션 내역을 불러오지 못했어요.</p><button type="button" onClick={resource.refresh}>다시 시도</button></div>
        ) : resource.status === "loading" ? (
          <LoadingState>
            <PuffLoader color="#4056c1" />
          </LoadingState>
        ) : (
          <>
            {data.length === 0 ? (
              <EmptyState>
                <Img src={EmptyImage} alt="No data" />
                <EmptyText>미션 내역이 없어요</EmptyText>
              </EmptyState>
            ) : (
              <S.CardContainer>
                {data.map((item) => (
                  <MissionCard
                    key={item.id}
                    status={item.status}
                    mission={item.content}
                    allowance={item.price}
                  />
                ))}
              </S.CardContainer>
            )}
          </>
        )}
      </List>
    </Container>
  );
};

export default MissionHistoryListItem;

const Container = styled.div``;

const List = styled.ul`
  ${tw`list-none p-0`}
`;

const EmptyState = styled.div`
  ${tw`flex flex-col items-center justify-center h-full mt-20`}
`;

const Img = styled.img`
  ${tw`h-auto mb-4`}
  width: 40%
`;

const EmptyText = styled.div`
  ${tw`text-2xl`}
`;

const LoadingState = styled.div`
  ${tw`flex items-center justify-center h-full mt-20`}
`;
