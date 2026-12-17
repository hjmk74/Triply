const DEFAULT_TTL_MS = 60_000;
const responseCache = new Map();
const pendingRequests = new Map();

export async function fetchCachedJson(
  url,
  { ttlMs = DEFAULT_TTL_MS, fetchImpl = fetch, now = Date.now } = {},
) {
  const cached = responseCache.get(url);
  if (cached && cached.expiresAt > now()) {
    return cached.data;
  }
  if (cached) responseCache.delete(url);

  const pending = pendingRequests.get(url);
  if (pending) return pending;

  const request = Promise.resolve()
    .then(() => fetchImpl(url))
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      responseCache.set(url, {
        data,
        expiresAt: now() + ttlMs,
      });
      return data;
    })
    .finally(() => {
      pendingRequests.delete(url);
    });

  pendingRequests.set(url, request);
  return request;
}

export function clearApiResponseCache(url) {
  if (url) {
    responseCache.delete(url);
    return;
  }
  responseCache.clear();
}
