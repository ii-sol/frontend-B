import { Link } from "react-router-dom";
import { LuCalendarDays, LuChevronRight } from "react-icons/lu";
import { fullDateLabel, isCalendarDate } from "../../pages/Activity/calendarDate";
import "./payment-schedule.css";

export function PaymentStatus({ tone, role, children }) {
  return <span className="payment-status" data-tone={tone} role={role}>{children}</span>;
}

export function PaymentDate({ date, fallback = "날짜 미확인" }) {
  return isCalendarDate(date) ? <time dateTime={date}>{fullDateLabel(date)}</time> : fallback;
}

export function PaymentCalendarLink({ to, label = "달력 보기", date }) {
  return (
    <Link className="payment-calendar-link" to={to} aria-label={isCalendarDate(date) ? fullDateLabel(date) + " " + label : undefined}>
      <LuCalendarDays aria-hidden="true" />{label}<LuChevronRight aria-hidden="true" />
    </Link>
  );
}

export default function PaymentScheduleRow({ date, amount, status, tone, calendarTo, children }) {
  return (
    <li className="payment-row">
      <div className="payment-row-heading">
        <strong className="payment-row-date"><PaymentDate date={date} /></strong>
        <PaymentStatus tone={tone}>{status}</PaymentStatus>
      </div>
      <div className="payment-row-body">
        {children && <div className="payment-row-details">{children}</div>}
        <strong className="payment-row-amount">{amount}</strong>
      </div>
      {calendarTo && <PaymentCalendarLink to={calendarTo} date={date} />}
    </li>
  );
}
