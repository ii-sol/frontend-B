import { baseInstance } from "./api";

const recipientIdPattern = /^[1-9]\d{0,18}$/;
const maskedAccountPattern = /^(?:••••|\d{1,3}-(?:[•*]{1,8}-){1,3}\d{1,2})$/u;

export async function readFamilyTransferRecipients(sendStatus, signal) {
  const { data } = await baseInstance.get("/v2/family-transfer-recipients", { params: { sendStatus }, signal });
  if (data?.success !== true || !Array.isArray(data.response)) {
    throw new Error("가족 목록을 확인할 수 없어요.");
  }
  const recipients = new Map();
  for (const item of data.response) {
    if (typeof item?.recipientId !== "string" || !recipientIdPattern.test(item.recipientId)
        || typeof item.receiverName !== "string" || !item.receiverName.trim()
        || typeof item.maskedAccountNum !== "string" || !maskedAccountPattern.test(item.maskedAccountNum)) {
      throw new Error("가족 송금 정보를 확인할 수 없어요.");
    }
    const { recipientId, receiverName, maskedAccountNum, profileId } = item;
    recipients.set(recipientId, { recipientId, receiverName, maskedAccountNum, profileId: Number(profileId) });
  }
  return [...recipients.values()];
}

export function transferDestination(recipient) {
  if (!recipient) return null;
  const { familyRecipientId, receiverAccountNum } = recipient;
  if (familyRecipientId != null) {
    return typeof familyRecipientId === "string" && recipientIdPattern.test(familyRecipientId) && receiverAccountNum == null
      ? { familyRecipientId } : null;
  }
  return /^\d{13}$/.test(receiverAccountNum ?? "") ? { receiverAccountNum } : null;
}
