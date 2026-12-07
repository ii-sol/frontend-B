import { baseInstance } from "./api";

export async function fetchNoti(signal) {
  const { data } = await baseInstance.get("/notifications", { signal });
  if (data?.success !== true || !Array.isArray(data.response)
      || data.response.some((notice) => typeof notice?.notificationSerialNumber !== "string"
        || !notice.notificationSerialNumber || typeof notice.messageCode !== "string")) {
    throw new Error("Invalid notification list");
  }
  return data.response;
}

export async function deleteNoti(id) {
  if (id !== null && (typeof id !== "string" || !id)) throw new Error("Invalid notification ID");
  const path = id === null ? "/notifications" : "/notifications/" + encodeURIComponent(id);
  const { data } = await baseInstance.delete(path);
  if (data?.success !== true) throw new Error("Notification deletion was not confirmed");
}

export async function markNotiRead(id) {
  const { data } = await baseInstance.patch("/notifications/" + encodeURIComponent(id) + "/read");
  if (data?.success !== true) throw new Error("Notification read was not confirmed");
  return data.response?.readAt ?? new Date().toISOString();
}
