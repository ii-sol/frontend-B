const PREFIX = "isol:transfer-draft:";

export function getTransferDraft(owner) {
  if (!owner) return null;
  try {
    return JSON.parse(sessionStorage.getItem(PREFIX + owner));
  } catch {
    return null;
  }
}

export function saveTransferDraft(owner, draft) {
  if (!owner) throw new Error("세션을 확인해 주세요.");
  sessionStorage.setItem(PREFIX + owner, JSON.stringify(draft));
}
