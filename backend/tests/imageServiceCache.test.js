const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getCachedDestinationImage,
  createRateLimiter,
} = require("../services/imageService");

test("destination image lookup caches successful results", async () => {
  let calls = 0;
  const searchImage = async () => {
    calls += 1;
    return "https://images.example.test/kyoto.jpg";
  };

  const first = await getCachedDestinationImage("Cache Test Kyoto", "Japan", 10, searchImage);
  const second = await getCachedDestinationImage("Cache Test Kyoto", "Japan", 10, searchImage);

  assert.equal(first, "https://images.example.test/kyoto.jpg");
  assert.equal(second, first);
  assert.equal(calls, 1);
});

test("concurrent destination image lookups share one pending request", async () => {
  let calls = 0;
  let resolveSearch;
  const searchImage = () => {
    calls += 1;
    return new Promise((resolve) => {
      resolveSearch = resolve;
    });
  };

  const firstRequest = getCachedDestinationImage("Concurrent Test Osaka", "Japan", 10, searchImage);
  const secondRequest = getCachedDestinationImage("Concurrent Test Osaka", "Japan", 10, searchImage);

  await Promise.resolve();
  assert.equal(calls, 1);

  resolveSearch("https://images.example.test/osaka.jpg");
  const [first, second] = await Promise.all([firstRequest, secondRequest]);

  assert.equal(first, "https://images.example.test/osaka.jpg");
  assert.equal(second, first);
  assert.equal(calls, 1);
});

test("empty destination image results are cached to avoid repeated external lookups", async () => {
  let calls = 0;
  const searchImage = async () => {
    calls += 1;
    return null;
  };

  const first = await getCachedDestinationImage("Cache Test Empty", "Nowhere", 10, searchImage);
  const second = await getCachedDestinationImage("Cache Test Empty", "Nowhere", 10, searchImage);

  assert.equal(first, null);
  assert.equal(second, null);
  assert.equal(calls, 1);
});

test("failed destination image lookups are not cached", async () => {
  let calls = 0;
  const searchImage = async () => {
    calls += 1;
    if (calls === 1) throw new Error("Temporary upstream failure");
    return "https://images.example.test/recovered.jpg";
  };

  await assert.rejects(
    getCachedDestinationImage("Cache Test Recovery", "Testland", 10, searchImage),
    /Temporary upstream failure/,
  );

  const recovered = await getCachedDestinationImage("Cache Test Recovery", "Testland", 10, searchImage);

  assert.equal(recovered, "https://images.example.test/recovered.jpg");
  assert.equal(calls, 2);
});

test("destination image cache stays bounded and evicts the least recently used entry", async () => {
  let calls = 0;
  const searchImage = async (destination) => {
    calls += 1;
    return `https://images.example.test/${encodeURIComponent(destination)}.jpg`;
  };

  await getCachedDestinationImage("LRU Destination 0", "Cache Test", 10, searchImage);

  for (let index = 1; index <= 500; index += 1) {
    await getCachedDestinationImage(`LRU Destination ${index}`, "Cache Test", 10, searchImage);
  }

  // The first entry is the least recently used and should have been evicted.
  await getCachedDestinationImage("LRU Destination 0", "Cache Test", 10, searchImage);

  assert.equal(calls, 502);
});


test("Wikimedia rate limiter serializes concurrent requests", async () => {
  let currentTime = 10000;
  const delays = [];
  const waitForRateLimit = createRateLimiter({
    minimumDelay: 4000,
    now: () => currentTime,
    delay: async (milliseconds) => {
      delays.push(milliseconds);
      currentTime += milliseconds;
    },
  });

  await Promise.all([
    waitForRateLimit(),
    waitForRateLimit(),
    waitForRateLimit(),
  ]);

  assert.deepEqual(delays, [4000, 4000]);
  assert.equal(currentTime, 18000);
});
