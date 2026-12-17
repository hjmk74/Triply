const test = require("node:test");
const assert = require("node:assert/strict");
const createApp = require("../app");
const db = require("../db");

test.after(async () => {
  await new Promise((resolve, reject) => {
    db.end((error) => (error ? reject(error) : resolve()));
  });
});

async function withServer(database, run) {
  const app = createApp({ database });
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once("listening", resolve));
    const address = server.address();
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test("health endpoint returns 200 when database ping succeeds", { timeout: 10000 }, async () => {
  const database = {
    ping(callback) {
      callback(null);
    },
  };

  await withServer(database, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.services.database, "ok");
  });
});

test("health endpoint returns 503 when database ping fails", { timeout: 10000 }, async () => {
  const database = {
    ping(callback) {
      callback(new Error("Database unavailable"));
    },
  };

  await withServer(database, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.services.api, "ok");
    assert.equal(body.services.database, "unavailable");
  });
});

test("destination routes reject malformed IDs before reaching controllers", { timeout: 10000 }, async () => {
  const database = {
    ping(callback) {
      callback(null);
    },
  };

  await withServer(database, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations/not-a-number`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  });
});

test("unknown API routes return a consistent JSON 404 response", { timeout: 10000 }, async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.deepEqual(body, {
      success: false,
      message: "Route not found",
    });
  });
});

test("CORS allows each exact origin in a comma-separated allowlist", { timeout: 10000 }, async () => {
  const previous = process.env.CORS_ORIGIN;
  process.env.CORS_ORIGIN = "https://triply.example, https://preview.triply.example";

  try {
    await withServer({}, async (baseUrl) => {
      for (const origin of ["https://triply.example", "https://preview.triply.example"]) {
        const response = await fetch(`${baseUrl}/api/health`, { headers: { Origin: origin } });
        assert.equal(response.headers.get("access-control-allow-origin"), origin);
      }
    });
  } finally {
    if (previous === undefined) delete process.env.CORS_ORIGIN;
    else process.env.CORS_ORIGIN = previous;
  }
});

test("CORS does not allow origins outside the configured allowlist", { timeout: 10000 }, async () => {
  const previous = process.env.CORS_ORIGIN;
  process.env.CORS_ORIGIN = "https://triply.example";

  try {
    await withServer({}, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "https://untrusted.example" },
      });
      assert.equal(response.headers.get("access-control-allow-origin"), null);
    });
  } finally {
    if (previous === undefined) delete process.env.CORS_ORIGIN;
    else process.env.CORS_ORIGIN = previous;
  }
});

test("CORS supports requests without an Origin header", { timeout: 10000 }, async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(response.status, 404);
  });
});

test("all image-maintenance endpoints require an admin key", { timeout: 10000 }, async () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "route-test-admin-secret";

  try {
    await withServer({}, async (baseUrl) => {
      const endpoints = [
        "/api/destinations/fetch-images",
        "/api/hotels/fetch-images",
        "/api/activities/fetch-images",
      ];

      for (const endpoint of endpoints) {
        const missingKey = await fetch(`${baseUrl}${endpoint}`, { method: "POST" });
        assert.equal(missingKey.status, 401, `${endpoint} should reject missing keys`);
        assert.deepEqual(await missingKey.json(), {
          success: false,
          message: "Unauthorized",
        });

        const invalidKey = await fetch(`${baseUrl}${endpoint}`, {
          method: "POST",
          headers: { "x-admin-key": "wrong-key" },
        });
        assert.equal(invalidKey.status, 401, `${endpoint} should reject invalid keys`);
      }
    });
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("all image-maintenance endpoints stay hidden when admin access is disabled", { timeout: 10000 }, async () => {
  const previous = process.env.ADMIN_API_KEY;
  delete process.env.ADMIN_API_KEY;

  try {
    await withServer({}, async (baseUrl) => {
      for (const endpoint of [
        "/api/destinations/fetch-images",
        "/api/hotels/fetch-images",
        "/api/activities/fetch-images",
      ]) {
        const response = await fetch(`${baseUrl}${endpoint}`, { method: "POST" });
        assert.equal(response.status, 404);
        assert.deepEqual(await response.json(), {
          success: false,
          message: "Route not found",
        });
      }
    });
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("CORS preflight accepts the admin header for an allowed frontend origin", { timeout: 10000 }, async () => {
  const previous = process.env.CORS_ORIGIN;
  process.env.CORS_ORIGIN = "https://triply.example";

  try {
    await withServer({}, async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/hotels/fetch-images`, {
        method: "OPTIONS",
        headers: {
          Origin: "https://triply.example",
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "x-admin-key,content-type",
        },
      });

      assert.equal(response.status, 204);
      assert.equal(response.headers.get("access-control-allow-origin"), "https://triply.example");
      assert.match(response.headers.get("access-control-allow-headers") || "", /x-admin-key/i);
    });
  } finally {
    if (previous === undefined) delete process.env.CORS_ORIGIN;
    else process.env.CORS_ORIGIN = previous;
  }
});

test("API responses include baseline security headers and hide Express", { timeout: 10000 }, async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(response.headers.get("x-powered-by"), null);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.equal(
      response.headers.get("permissions-policy"),
      "camera=(), microphone=(), geolocation=()",
    );
  });
});

test("oversized JSON bodies return a safe JSON 413 response", { timeout: 10000 }, async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ payload: "x".repeat(1024 * 1024 + 1) }),
    });
    assert.equal(response.status, 413);
    assert.deepEqual(await response.json(), {
      success: false,
      message: "Request body is too large",
    });
  });
});

test("malformed JSON returns a safe JSON 400 response", { timeout: 10000 }, async () => {
  await withServer({}, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{invalid-json",
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.deepEqual(body, {
      success: false,
      message: "Invalid request body",
    });
  });
});
