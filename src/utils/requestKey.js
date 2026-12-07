export function requestKey() {
  return [...globalThis.crypto.getRandomValues(new Uint8Array(16))]
    .map((number) => number.toString(16).padStart(2, "0"))
    .join("");
}
