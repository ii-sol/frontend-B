import AccountSectionSkeleton from "../../components/common/AccountSectionSkeleton";
import { useCallback } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { fetchRegularAllowance } from "../../services/allowance";
import { useResource } from "../../utils/useResource";
import RegularAllowanceForm from "./RegularAllowanceForm";

export default function Update() {
  const child = useOutletContext();
  const { id } = useParams();
  const key = id && /^[1-9]\d{0,9}$/.test(id) ? child.id + ":" + id : null;
  const load = useCallback((signal) => fetchRegularAllowance(child.id, signal), [child.id]);
  const resource = useResource(key, load);
  const plan = resource.data?.find((entry) => String(entry.id) === id);

  if (plan && plan.paymentsEnabled !== false) return <RegularAllowanceForm key={key} child={child} existing={plan} />;
  return (
    <main className="paper-workspace" lang="ko">
      <header className="paper-header"><h1>정기 용돈 변경</h1></header>
      <section className="paper-card">
        {resource.status === "loading" && <AccountSectionSkeleton label="정기 용돈을 확인 중이에요." />}
        {resource.status === "error" && <div className="paper-inline-state" role="alert">
          <p>정기 용돈을 불러오지 못했어요.</p>
          <button className="paper-small-button" type="button" onClick={resource.refresh}>다시 시도</button>
        </div>}
        {plan?.paymentsEnabled === false && <p>지급이 중지된 약정이에요. 용돈 관리에서 해지할 수 있어요.</p>}
        {!plan && (resource.status === "ready" || !key) && <p>변경할 정기 용돈을 먼저 선택해 주세요.</p>}
      </section>
      <Link className="isol-back-link" to="/allowance">용돈 관리로 돌아가기</Link>
    </main>
  );
}
