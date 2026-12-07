import { Navigate, useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { styled } from "styled-components";
import { setInitialState } from "../../store/reducers/Mission/mission";
import Header from "~/components/common/Header";
import { normalizeNumber } from "../../utils/normalizeNumber";
import { missionDeadlineLabel } from "../../components/Mission/missionDeadlineUtils";
import CompleteImage from "~/assets/img/common/complete.svg";

export default function CreateMissionComplete() {
  const request = useSelector((state) => state.mission);
  const child = useOutletContext();
  const missionId = useLocation().state?.missionId;
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function finish() {
    dispatch(setInitialState());
    navigate("/mission", { replace: true });
  }

  if (!missionId || !request.content || String(request.childSn) !== child.id) {
    return <Navigate to="/mission" replace />;
  }

  return (
    <Page>
      <Header onLeftClick={finish} title="미션 전송 완료" />
      <Receipt>
        <img src={CompleteImage} alt="" />
        <h2>{child.name}님에게 미션을 보냈어요</h2>
        <dl>
          <div><dt>미션</dt><dd>{request.content}</dd></div>
          <div><dt>보상</dt><dd>{normalizeNumber(request.price)}원</dd></div>
          <div><dt>완료일</dt><dd>{missionDeadlineLabel(request.dueDate)}</dd></div>
        </dl>
        <p>자녀가 응답하면 미션 관리에서 확인할 수 있어요.</p>
        <button type="button" onClick={finish}>미션 관리로</button>
      </Receipt>
    </Page>
  );
}

const Page = styled.main`
  width: min(100%, 500px);
  margin: 0 auto 24px;
`;

const Receipt = styled.section`
  display: grid;
  gap: 14px;
  padding: clamp(14px, 4vw, 22px);
  border: 1px solid #d9e8f5;
  border-radius: 22px;
  background: linear-gradient(118deg, #edf7ff, #f7f4ff);
  color: #17345d;

  img { display: block; width: 78px; height: auto; justify-self: center; }
  h2 { margin: 0; font-size: clamp(18px, 5vw, 24px); text-align: center; word-break: keep-all; overflow-wrap: anywhere; }
  dl { display: grid; gap: 10px; margin: 0; padding: 13px; border-radius: 14px; background: #fff; }
  dl div { display: flex; justify-content: space-between; gap: 12px; }
  dt { flex: none; color: #536b89; }
  dd { margin: 0; font-weight: 700; text-align: right; overflow-wrap: anywhere; }
  p { margin: 0; color: #536b89; font-size: 14px; text-align: center; word-break: keep-all; }
  button { min-height: 46px; border-radius: 12px; background: #245bac; color: #fff; font: inherit; font-size: 15px; font-weight: 700; }
  button:hover { background: #1a488f; }
`;
