import * as React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import MainLayout from "../pages/layout/MainLayout";
import RouteError from "../pages/layout/RouteError";

//pages
import Home from "../pages/Home/Home";
import NavLayout from "../pages/layout/NavLayout";
import InsideLayout from "../pages/layout/InsideLayout";

import Signup from "../pages/Auth/Signup";
import Login from "../pages/Auth/Login";
import Notification from "../pages/Notification/Notification";

import MyPage from "../pages/MyPage/MyPage";
import ChildManagement from "../pages/MyPage/ChildManagement";

import AccountHistory from "../pages/Account/History.jsx";

import AllowanceManagement from "../pages/Allowance/Management.jsx";
import AllowanceRegistration from "../pages/Allowance/Registration.jsx";
import AllowanceHistory from "../pages/Allowance/History.jsx";
import AllowanceUpdate from "../pages/Allowance/Update.jsx";
import AllowanceRequest from "../pages/Allowance/AllowanceRequest";
import AllowanceOccurrences from "../pages/Allowance/AllowanceOccurrences";

import Mission from "../pages/Mission/Mission.jsx";
import CreateMission from "../pages/Mission/CreateMission.jsx";
import CreateMissionComplete from "../pages/Mission/CreateMissionComplete.jsx";
import MissionReceiveDetail from "../pages/Mission/ReceivedDetail.jsx";
import MissionReceivedComplete from "../pages/Mission/ReceivedComplete.jsx";
import MissionHistory from "../pages/Mission/MissionHistory.jsx";

import Main from "../pages/Loan/Main";
import LoanHistory from "../pages/Loan/LoanHistory";
import LoanDetail from "../pages/Loan/DetailRequest.jsx";
import LoanDetailOnGoing from "../pages/Loan/DetailAccept.jsx";
import SelectAccount from "../pages/Account/SelectAccount.jsx";
import AccountMoney from "../pages/Account/Money.jsx";
import Send from "../pages/Account/Send.jsx";
import SendMoneyComplete from "../pages/Account/SendComplete.jsx";
import CreditScoreInfo from "../pages/Loan/Credit.jsx";

import PrivateRoute from "../utils/PrivateRoute";
import ChildScope from "./ChildScope";
import SharedGoals from "../pages/Education/SharedGoals";

const InvestMain = React.lazy(() => import("../pages/Investment/InvestMain"));
const InvestHistory = React.lazy(() => import("../pages/Investment/InvestHistory"));
const SuggestionDetail = React.lazy(() => import("../pages/Investment/SuggestionDetail"));
const TradeHistory = React.lazy(() => import("../pages/Investment/TradeHistory"));
const InvestAccountHistory = React.lazy(() => import("../pages/Investment/InvestAccountHistory"));
const MoneyCalendar = React.lazy(() => import("../pages/Activity/MoneyCalendar"));

const MainRouter = createBrowserRouter([
  {
    path: "/",
    errorElement: <RouteError />,
    element: <MainLayout />,
    children: [
      { path: "", handle: { title: "홈" }, element: <Home /> },
      { path: "signup", handle: { title: "회원가입" }, element: <Signup /> },
      { path: "login", handle: { title: "로그인" }, element: <Login /> },
    ],
  },
  {
    path: "/",
    errorElement: <RouteError />,
    element: (
      <PrivateRoute>
        <MainLayout />
      </PrivateRoute>
    ),
    children: [
      { path: "notification", handle: { title: "알림" }, element: <Notification /> },
      {
        element: <ChildScope switchable />,
        children: [
          { path: "activity/calendar", handle: { title: "돈 캘린더" }, element: <MoneyCalendar /> },
          { path: "education/goals", handle: { title: "공유 저축 목표" }, element: <SharedGoals /> },
        ],
      },
      {
        path: "mypage",
        children: [
          { path: "", handle: { title: "마이페이지" }, element: <MyPage /> },
          { path: "child/:id", handle: { title: "자녀 관리" }, element: <ChildManagement /> },
        ],
      },
      {
        path: "account",
        children: [{ path: "history", handle: { title: "계좌 입출금 내역" }, element: <AccountHistory /> }],
      },
      {
        path: "allowance",
        element: <ChildScope />,
        children: [
          { path: "", handle: { title: "용돈 관리" }, element: <AllowanceManagement /> },
          { path: "registration", handle: { title: "정기 용돈 등록" }, element: <AllowanceRegistration /> },
          { path: "update", handle: { title: "정기 용돈 수정" }, element: <AllowanceUpdate /> },
          { path: "update/:id", handle: { title: "정기 용돈 수정" }, element: <AllowanceUpdate /> },
          { path: "history", handle: { title: "용돈 지급 기록" }, element: <AllowanceHistory /> },
          { path: "requests/:id", handle: { title: "용돈 요청 상세" }, element: <AllowanceRequest /> },
          { path: "plans/:planId/occurrences", handle: { title: "정기 용돈 지급 회차" }, element: <AllowanceOccurrences /> },
        ],
      },
      {
        path: "mission",
        element: <ChildScope />,
        children: [
          { path: "", handle: { title: "미션 관리" }, element: <Mission /> },
          { path: "history", handle: { title: "미션 기록" }, element: <MissionHistory /> },
          {
            path: "create",
            children: [
              { path: "", handle: { title: "미션 보내기" }, element: <CreateMission /> },
              { path: "complete", handle: { title: "미션 전송 완료" }, element: <CreateMissionComplete /> },
            ],
          },
          {
            path: "request/receive/:id",
            children: [
              { path: "", handle: { title: "미션 요청 상세" }, element: <MissionReceiveDetail /> },
              { path: "complete", handle: { title: "미션 응답 완료" }, element: <MissionReceivedComplete /> },
            ],
          },
        ],
      },
      {
        path: "/account",
        children: [
          {
            path: "select",
            handle: { title: "보낼 계좌 선택" }, element: <SelectAccount />,
          },
          {
            path: "money",
            handle: { title: "보낼 금액 입력" }, element: <AccountMoney />,
          },
          {
            path: "send",
            handle: { title: "송금 확인" }, element: <Send />,
          },
          {
            path: "complete",
            handle: { title: "송금 완료" }, element: <SendMoneyComplete />,
          },
          {
            path: "complete/:id",
            handle: { title: "송금 완료" }, element: <SendMoneyComplete />,
          },
        ],
      },
      {
        path: "invest",
        children: [
          { path: "", handle: { title: "모의투자", views: { market: "시장 탐색", account: "모의 계좌", activity: "모의투자 거래 기록", fx: "모의 환전" } }, element: <InvestMain /> },
          { path: "start", element: <Navigate to="/invest?view=market" replace /> },
          { path: "stocklist", element: <Navigate to="/invest?view=market" replace /> },
          {
            element: <ChildScope />,
            children: [
              { path: "history", handle: { title: "모의투자 제안 기록" }, element: <InvestHistory /> },
              { path: "tradehistory", handle: { title: "모의투자 거래 기록" }, element: <TradeHistory /> },
              { path: "investhistory", handle: { title: "모의투자 계좌 기록" }, element: <InvestAccountHistory /> },
            ],
          },
          { path: "history/:id", handle: { title: "모의투자 제안 상세" }, element: <SuggestionDetail /> },
        ],
      },
      {
        path: "/loan",
        element: <ChildScope />,
        children: [
          { path: "main", handle: { title: "대출 관리" }, element: <Main /> },
          { path: "history", handle: { title: "대출 기록" }, element: <LoanHistory /> },
          { path: "detail/:loanId", handle: { title: "대출 요청 상세" }, element: <LoanDetail /> },
          { path: "detailOnGoing/:loanId", handle: { title: "진행 중인 대출" }, element: <LoanDetailOnGoing /> },
          { path: "credit", handle: { title: "신뢰도" }, element: <CreditScoreInfo /> },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL });

export default MainRouter;
