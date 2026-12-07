import React from "react";
import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import HistoryFilter from "~/components/common/History/HistoryFilter";
import "~/components/Loan/LoanHistory.css";

export default function LoanHistory() {
  return (
    <main className="loan-history-page" lang="ko">
      <header className="loan-history-header">
        <Link className="isol-back-link" to="/loan/main"><LuArrowLeft aria-hidden="true" />대출 관리로</Link>
        <h1>빌려준 기록</h1>
      </header>
      <HistoryFilter />
    </main>
  );
}
