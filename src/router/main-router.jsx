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
      { path: "", element: <Home /> },
      { path: "signup", element: <Signup /> },
      { path: "login", element: <Login /> },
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
      { path: "notification", element: <Notification /> },
      {
        element: <ChildScope switchable />,
        children: [
          { path: "activity/calendar", element: <MoneyCalendar /> },
          { path: "education/goals", element: <SharedGoals /> },
        ],
      },
      {
        path: "mypage",
        children: [
          { path: "", element: <MyPage /> },
          { path: "child/:id", element: <ChildManagement /> },
        ],
      },
      {
        path: "account",
        children: [{ path: "history", element: <AccountHistory /> }],
      },
      {
        path: "allowance",
        element: <ChildScope />,
        children: [
          { path: "", element: <AllowanceManagement /> },
          { path: "registration", element: <AllowanceRegistration /> },
          { path: "update", element: <AllowanceUpdate /> },
          { path: "update/:id", element: <AllowanceUpdate /> },
          { path: "history", element: <AllowanceHistory /> },
          { path: "requests/:id", element: <AllowanceRequest /> },
          { path: "plans/:planId/occurrences", element: <AllowanceOccurrences /> },
        ],
      },
      {
        path: "mission",
        element: <ChildScope />,
        children: [
          { path: "", element: <Mission /> },
          { path: "history", element: <MissionHistory /> },
          {
            path: "create",
            children: [
              { path: "", element: <CreateMission /> },
              { path: "complete", element: <CreateMissionComplete /> },
            ],
          },
          {
            path: "request/receive/:id",
            children: [
              { path: "", element: <MissionReceiveDetail /> },
              { path: "complete", element: <MissionReceivedComplete /> },
            ],
          },
        ],
      },
      {
        path: "/account",
        children: [
          {
            path: "select",
            element: <SelectAccount />,
          },
          {
            path: "money",
            element: <AccountMoney />,
          },
          {
            path: "send",
            element: <Send />,
          },
          {
            path: "complete",
            element: <SendMoneyComplete />,
          },
          {
            path: "complete/:id",
            element: <SendMoneyComplete />,
          },
        ],
      },
      {
        path: "invest",
        children: [
          { path: "", element: <InvestMain /> },
          { path: "start", element: <Navigate to="/invest?view=market" replace /> },
          { path: "stocklist", element: <Navigate to="/invest?view=market" replace /> },
          {
            element: <ChildScope />,
            children: [
              { path: "history", element: <InvestHistory /> },
              { path: "tradehistory", element: <TradeHistory /> },
              { path: "investhistory", element: <InvestAccountHistory /> },
            ],
          },
          { path: "history/:id", element: <SuggestionDetail /> },
        ],
      },
      {
        path: "/loan",
        element: <ChildScope />,
        children: [
          { path: "main", element: <Main /> },
          { path: "history", element: <LoanHistory /> },
          { path: "detail/:loanId", element: <LoanDetail /> },
          { path: "detailOnGoing/:loanId", element: <LoanDetailOnGoing /> },
          { path: "credit", element: <CreditScoreInfo /> },
        ],
      },
    ],
  },
], { basename: import.meta.env.BASE_URL });

export default MainRouter;
