import { baseInstance } from "./api";
import { transferDestination } from "./familyTransfers";

function response({ data }) {
  if (data?.success !== true || !data.response) throw new Error("서버 응답을 확인할 수 없습니다.");
  return data.response;
}

export function isTransferId(id) {
  return typeof id === "string" && /^[A-Za-z0-9-]{1,64}$/.test(id);
}

export function isWon(amount) {
  return Number.isSafeInteger(amount) && amount > 0 && amount <= 2147483647;
}

function receipt(request) {
  if (!isTransferId(request.id) || request.status !== "SUCCEEDED" || !isWon(request.amountWon)
      || !Number.isSafeInteger(request.senderBalanceWon) || request.senderBalanceWon < 0) {
    throw new Error("송금 결과를 확인할 수 없습니다.");
  }
  return request;
}

export async function lookupTransferRecipient(receiverAccountNum, signal) {
  const recipient = response(await baseInstance.post(
    "/v2/transfer-recipient-lookups", { receiverAccountNum }, { signal },
  ));
  if (typeof recipient.receiverName !== "string" || typeof recipient.maskedAccountNum !== "string") {
    throw new Error("받는 분이 확인되지 않았습니다.");
  }
  return recipient;
}

export async function sendTransfer(draft) {
  const { amountWon, key } = draft;
  const destination = transferDestination(draft);
  if (!destination) throw new Error("송금할 사람을 다시 확인해 주세요.");
  const result = receipt(response(await baseInstance.post(
    "/v2/transfers", { ...destination, amountWon, sendStatus: 3 },
    { headers: { "Idempotency-Key": key } },
  )));
  if (result.amountWon !== amountWon) throw new Error("송금 결과가 입력한 금액과 다릅니다.");
  return result;
}

export async function readTransfer(id, signal) {
  const result = receipt(response(await baseInstance.get("/v2/transfers/" + encodeURIComponent(id), { signal })));
  if (result.id !== id) throw new Error("요청과 다른 송금 기록입니다.");
  return result;
}

export function transferError(error, fallback) {
  const status = error?.response?.status;
  const detail = error?.response?.data?.error?.message || error?.response?.data?.detail;
  return status >= 400 && status < 500 && typeof detail === "string" && detail.length <= 160 ? detail : fallback;
}
