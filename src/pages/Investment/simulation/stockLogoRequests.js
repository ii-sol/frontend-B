import { baseInstance } from "../../../services/api";

const requests = new Map();
const waiting = [];
const cacheLifetime = 5 * 60 * 1000;
let inFlight = 0;

function startWaitingRequests() {
  while (inFlight < 4 && waiting.length > 0) {
    const { id, finish } = waiting.shift();
    inFlight += 1;
    baseInstance.get(`/v2/market/instruments/${encodeURIComponent(id)}/logo`, {
      responseType: "blob",
      headers: { Accept: "image/png" },
      validateStatus: (status) => status === 200 || status === 404,
    }).then(({ data }) => {
      const image = data instanceof Blob && data.type === "image/png" && data.size > 0 ? data : null;
      finish(image, cacheLifetime);
    }, () => finish(null, 15_000)).finally(() => {
      inFlight -= 1;
      startWaitingRequests();
    });
  }
}

export function requestStockLogo(id) {
  const previous = requests.get(id);
  if (previous && previous.expiresAt > Date.now()) return previous.promise;
  if (waiting.length >= 48) return Promise.resolve(null);

  const entry = { expiresAt: Infinity, promise: null };
  entry.promise = new Promise((resolve) => {
    waiting.push({ id, finish: (image, ttl) => {
      entry.expiresAt = Date.now() + ttl;
      resolve(image);
    } });
  });
  requests.delete(id);
  requests.set(id, entry);
  if (requests.size > 128) requests.delete(requests.keys().next().value);
  startWaitingRequests();
  return entry.promise;
}
