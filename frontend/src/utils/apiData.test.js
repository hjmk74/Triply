import test from "node:test";
import assert from "node:assert/strict";
import { clearApiResponseCache, fetchCachedJson } from "./apiData.js";

test("reuses a successful response until its TTL expires", async () => {
  clearApiResponseCache();
  let calls = 0;
  let currentTime = 1_000;
  const fetchImpl = async () => {
    calls += 1;
    return {
      ok: true,
      json: async () => ({ call: calls }),
      status: 200,
    };
  };
  const options = {
    fetchImpl,
    ttlMs: 500,
    now: () => currentTime,
  };

  const first = await fetchCachedJson("/destinations-cache-test", options);
  currentTime += 499;
  const second = await fetchCachedJson("/destinations-cache-test", options);

  assert.deepEqual(second, first);
  assert.equal(calls, 1);

  currentTime += 1;
  const third = await fetchCachedJson("/destinations-cache-test", options);

  assert.deepEqual(third, { call: 2 });
  assert.equal(calls, 2);
});

test("deduplicates concurrent requests for the same URL", async () => {
  clearApiResponseCache();
  let calls = 0;
  let resolveResponse;
  const fetchImpl = () => {
    calls += 1;
    return new Promise((resolve) => {
      resolveResponse = resolve;
    });
  };

  const firstRequest = fetchCachedJson("/destinations-concurrent-test", { fetchImpl });
  const secondRequest = fetchCachedJson("/destinations-concurrent-test", { fetchImpl });
  await Promise.resolve();

  assert.equal(calls, 1);
  resolveResponse({ ok: true, status: 200, json: async () => ({ data: [] }) });

  const [first, second] = await Promise.all([firstRequest, secondRequest]);
  assert.deepEqual(first, second);
});

test("does not cache failed responses and allows retry", async () => {
  clearApiResponseCache();
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    if (calls === 1) return { ok: false, status: 503 };
    return { ok: true, status: 200, json: async () => ({ data: ["recovered"] }) };
  };

  await assert.rejects(fetchCachedJson("/destinations-retry-test", { fetchImpl }), /503/);
  const recovered = await fetchCachedJson("/destinations-retry-test", { fetchImpl });

  assert.deepEqual(recovered, { data: ["recovered"] });
  assert.equal(calls, 2);
});

test("uses a separate cache entry for each URL", async () => {
  clearApiResponseCache();
  let calls = 0;
  const fetchImpl = async (url) => ({
    ok: true,
    status: 200,
    json: async () => {
      calls += 1;
      return { url };
    },
  });

  const first = await fetchCachedJson("/destinations-a", { fetchImpl });
  const second = await fetchCachedJson("/destinations-b", { fetchImpl });

  assert.notDeepEqual(first, second);
  assert.equal(calls, 2);
});
