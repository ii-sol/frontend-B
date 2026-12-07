import { Cookies } from "react-cookie";

const cookies = new Cookies();
const sessionName = (name) => "isol-parent-" + name;

export function setCookie(name, value, options) {
  return cookies.set(sessionName(name), value.replace(/^Bearer\s+/i, ""), {
    path: "/",
    sameSite: "lax",
    secure: window.location.protocol === "https:",
    ...options,
  });
}

export function getCookie(name) {
  return cookies.get(sessionName(name));
}

export function removeCookie(name) {
  return cookies.remove(sessionName(name), { path: "/" });
}
