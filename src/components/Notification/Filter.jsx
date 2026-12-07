import { useDispatch, useSelector } from "react-redux";
import { setFunctionCode } from "../../store/reducers/Noti/notification";

const options = [[0, "전체"], [3, "용돈"], [4, "미션"], [5, "대출"], [6, "투자"], [7, "기타"]];

export default function Filter() {
  const selected = useSelector((state) => state.noti.functionCode);
  const dispatch = useDispatch();
  return (
    <div className="notification-filter" role="group" aria-label="알림 종류">
      {options.map(([code, label]) => (
        <button key={code} className="notification-control" type="button" aria-pressed={selected === code}
          onClick={() => dispatch(setFunctionCode(code))}>{label}</button>
      ))}
    </div>
  );
}
