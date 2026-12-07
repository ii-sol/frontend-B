import { useOutletContext } from "react-router-dom";
import HistoryFilter from "~/components/common/History/HistoryFilter";
import ParentFeatureHeader from "../../components/common/ParentFeatureHeader";
import happySol from "../../assets/img/common/happySol.svg";
import "../Investment/simulation/simulation.css";

export default function History() {
  const child = useOutletContext();
  return (
    <main className="paper-workspace payment-workspace payment-history" lang="ko">
      <ParentFeatureHeader title={child.name + "의 용돈 지급 기록"} illustration={happySol}
        backTo="/allowance" backLabel="용돈 관리로 돌아가기" />
      <HistoryFilter />
    </main>
  );
}
