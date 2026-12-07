import { baseInstance } from "./api";

async function read(path, signal) {
  const { data } = await baseInstance.get(path, { signal });
  if (data?.success !== true || data.response == null) throw new Error("대출 신청을 확인할 수 없습니다.");
  return data.response;
}

export async function readChildLoans(childId, signal) {
  const requests = await read("/loan/" + childId, signal);
  if (!Array.isArray(requests)) throw new Error("대출 신청 목록을 확인할 수 없습니다.");
  return requests.filter((request) => String(request.childId) === childId);
}

export async function readLoanRequest(id, childId, signal) {
  const result = await read("/loan/detail/" + id, signal);
  if (String(result.id) !== id || String(result.childId) !== childId) {
    throw new Error("선택한 자녀의 대출 신청을 확인할 수 없습니다.");
  }
  return result;
}

export async function decideLoanRequest(id, approve) {
  const { data } = await baseInstance.post("/loan/" + (approve ? "accept" : "refuse"), null, { params: { loanId: id } });
  if (data?.success !== true) throw new Error("대출 신청 처리 결과를 확인할 수 없습니다.");
}

export const readChildScore = (childId, signal) => read("/users/score/" + childId, signal);

const loanPath = "/v2/loans/";

function settlementView(value, id) {
  if (String(value?.id) !== id || typeof value.enabled !== "boolean"
      || !Array.isArray(value.installments) || !Array.isArray(value.repayments)) {
    throw new Error("요청한 대출의 지급 정보를 확인할 수 없습니다.");
  }
  return value;
}

export async function readLoanSettlement(id, signal) {
  return settlementView(await read(loanPath + id, signal), id);
}

export async function fundLoan(id) {
  // Funding is a single operation for a loan. Reuse its key across reloads and tabs.
  const { data } = await baseInstance.post(loanPath + id + "/fund", undefined, {
    headers: { "Idempotency-Key": "loan-fund:" + id },
  });
  if (data?.success !== true) throw new Error("대출 지급 결과를 확인할 수 없습니다.");
  return settlementView(data.response, id);
}
