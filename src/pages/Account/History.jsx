import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { LuArrowDownLeft, LuArrowLeft, LuArrowUpRight } from "react-icons/lu";
import styled from "styled-components";
import DateHeader from "../../components/common/History/DateHeader";
import { baseInstance } from "../../services/api";
import emptySol from "../../assets/img/common/happySol.svg";

const movementLabels = { 1: "송금", 2: "이전 거래", 3: "요청 용돈", 4: "정기 용돈", 5: "대출금", 6: "대출 상환", 7: "가입 지원금", 8: "미션 보상" };
const won = new Intl.NumberFormat("ko-KR");

function ledgerTime(value) {
  if (typeof value === "string") return value.slice(0, 19);
  if (!Array.isArray(value) || value.length < 3) return "";
  const [year, month, day, hour = 0, minute = 0, second = 0] = value;
  const pad = (part) => String(part).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
}

function groupHistory(rows) {
  const sorted = rows.map((item) => ({ ...item, timestamp: ledgerTime(item.createDate) }))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp) || b.id - a.id);
  const dates = new Map();
  for (const item of sorted) {
    const day = item.timestamp.slice(0, 10);
    if (!dates.has(day)) dates.set(day, []);
    dates.get(day).push(item);
  }
  return [...dates.entries()];
}

export default function AccountHistoryPage({ status = 3 }) {
  const viewer = useSelector((state) => state.user.userInfo?.sn);
  const { year, month } = useSelector((state) => state.history);
  const [request, setRequest] = useState(null);
  const [revision, setRevision] = useState(0);
  const key = [viewer, year, month, status, revision].join(":");
  const current = request?.key === key ? request : null;

  useEffect(() => {
    if (!viewer) return;
    const controller = new AbortController();
    baseInstance.get("/account/history", { params: { year, month, status }, signal: controller.signal })
      .then(({ data }) => {
        if (!data?.success || !Array.isArray(data.response)) throw new Error("Unreadable account history");
        if (!controller.signal.aborted) setRequest({ key, rows: data.response });
      })
      .catch(() => {
        if (!controller.signal.aborted) setRequest({ key, error: true });
      });
    return () => controller.abort();
  }, [key, viewer, year, month, status]);

  return (
    <Workspace>
      <Link to="/" className="isol-back-link"><LuArrowLeft aria-hidden="true" />홈으로</Link>
      <h1>계좌 입출금 내역</h1>
      <DateHeader />
      {!current && <div className="isol-skeleton" role="status" aria-label="입출금 내역 확인 중" aria-busy="true">
        <div className="isol-skeleton-line" />
        <div className="isol-skeleton-line" />
        <div className="isol-skeleton-line" />
      </div>}
      {current?.error && <State role="alert">
        <p>입출금 내역을 불러오지 못했어요.</p>
        <button type="button" className="isol-back-link" onClick={() => setRevision((value) => value + 1)}>다시 조회</button>
      </State>}
      {current?.rows?.length === 0 && <State>
        <img src={emptySol} alt="" width="74" height="74" />
        <p>선택한 달의 입출금 내역이 없어요.</p>
      </State>}
      {current?.rows?.length > 0 && groupHistory(current.rows).map(([day, transactions]) => (
        <Day key={day}>
          <h2>{day ? <time dateTime={day}>{day}</time> : "일자 확인 중"}</h2>
          <ul>
            {transactions.map((item, index) => <Transaction key={item.id ?? index} item={item} />)}
          </ul>
        </Day>
      ))}
    </Workspace>
  );
}

function Transaction({ item }) {
  const credit = item.direction === "CREDIT";
  const debit = item.direction === "DEBIT";
  const direction = credit ? "입금" : debit ? "출금" : "거래";
  const party = credit ? item.senderName : debit ? item.recieverName : null;
  const remaining = credit ? item.receiverBalance : debit ? item.senderBalance : null;
  return (
    <Movement>
      <span className="movement-icon" aria-hidden="true">{credit ? <LuArrowDownLeft /> : debit ? <LuArrowUpRight /> : null}</span>
      <div className="movement-description">
        <strong>{movementLabels[item.messageCode] ?? "계좌 거래"}</strong>
        <span>{[direction, party, item.timestamp.slice(11, 16)].filter(Boolean).join(" · ")}</span>
      </div>
      <div className="movement-total">
        <strong className={credit ? "movement-credit" : undefined}>{credit ? "+" : debit ? "−" : ""}{won.format(item.amount)}원</strong>
        {Number.isSafeInteger(remaining) && <span>잔액 {won.format(remaining)}원</span>}
      </div>
    </Movement>
  );
}

const Workspace = styled.main`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  max-width: 690px;
  margin: 20px auto;
  color: #16315c;

  > h1 { font-size: clamp(23px, 5vw, 33px); font-weight: 740; }
`;

const State = styled.div`
  display: grid;
  gap: 12px;
  padding: 20px;
  justify-items: start;
  border-radius: 14px;
  border: 1px solid #d6e4f6;
  background: #edf5ff;
`;

const Day = styled.section`
  overflow: hidden;
  border: 1px solid #d6e4f6;
  border-radius: 14px;
  background: #f9fbff;

  h2 { padding: 9px 13px; font-size: 13px; font-weight: 700; background: #eaf3ff; }
`;

const Movement = styled.li`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, auto);
  gap: clamp(5px, 2vw, 11px);
  align-items: center;
  padding: 11px clamp(8px, 2vw, 14px);
  overflow-wrap: anywhere;

  & + & { border-top: 1px solid #e0eaf8; }
  .movement-icon { display: grid; place-items: center; width: 31px; height: 31px; border-radius: 9px; background: #e5eefb; color: #235799; }
  .movement-description, .movement-total { display: grid; gap: 3px; min-width: 0; }
  .movement-description span, .movement-total span { color: #536782; font-size: 12px; }
  .movement-total { text-align: right; font-variant-numeric: tabular-nums; }
  .movement-credit { color: #1c5c98; }
`;
