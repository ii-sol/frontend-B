import { baseInstance } from "./api";

function result({ data }) {
  if (data?.success === true) return data.response;
  throw new Error(data?.error?.message || "응답을 확인할 수 없습니다.");
}

async function read(path, params, signal, timeout) {
  return result(await baseInstance.get(path, { params, signal, timeout }));
}

export async function readSimulationAccount(childId, signal) {
  const account = await read("/v2/simulation/account", { childId }, signal);
  if (!account || String(account.childId) !== childId
      || ![account.balances, account.positions, account.orders, account.exchanges].every(Array.isArray)) {
    throw new Error("선택한 자녀의 계좌 정보를 확인할 수 없습니다.");
  }
  return account;
}

export async function readInstruments(params, signal) {
  const instruments = await read("/v2/market/instruments", params, signal);
  if (!Array.isArray(instruments) || instruments.some((item) => !item?.id)) {
    throw new Error("종목 검색 결과를 확인할 수 없습니다.");
  }
  return instruments;
}

export async function readInstrument(id, signal) {
  const instrument = await read("/v2/market/instruments/" + encodeURIComponent(id), undefined, signal);
  if (!instrument || instrument.id !== id) throw new Error("선택한 종목을 찾을 수 없습니다.");
  return instrument;
}

export async function readMarketData(id, kind, params, signal) {
  const data = await read("/v2/market/instruments/" + encodeURIComponent(id) + "/" + kind, params, signal, 10_000);
  if (!data || (data.instrumentId != null && data.instrumentId !== id)) {
    throw new Error("선택한 종목의 시세를 확인할 수 없습니다.");
  }
  return data;
}

export async function decideSimulationOrder(orderId, decision, key) {
  return result(await baseInstance.post(
    "/v2/simulation/orders/" + encodeURIComponent(orderId) + "/decisions",
    { decision },
    { headers: { "Idempotency-Key": key } },
  ));
}

export async function readLegacyProposal(proposalId, childId, signal) {
  const detail = await read("/proposal/invest/" + encodeURIComponent(proposalId) + "/1", { csn: childId }, signal);
  if (String(detail?.requestProposal?.id) !== proposalId || String(detail?.requestProposal?.childSn) !== childId) {
    throw new Error("선택한 자녀의 투자 제안을 확인할 수 없습니다.");
  }
  return detail;
}

export function simulationError(error, fallback) {
  if (!error?.response) {
    if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") {
      return "응답이 지연되고 있어요. 잠시 뒤 다시 조회해 주세요.";
    }
    return error?.code === "ERR_NETWORK" ? "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요." : fallback;
  }
  const { status, data } = error.response;
  if (status === 401 || status === 403) return "이 정보를 확인할 권한이 없습니다.";
  if (status >= 500) return fallback;
  const message = data?.error?.message || data?.detail;
  return typeof message === "string" && message.length <= 180 ? message : fallback;
}
