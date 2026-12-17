const test = require("node:test");
const assert = require("node:assert/strict");
const requireAdmin = require("../middleware/requireAdmin");

function invokeMiddleware(providedKey) {
  let statusCode;
  let body;
  let nextCalled = false;

  const req = {
    get(name) {
      assert.equal(name, "x-admin-key");
      return providedKey;
    },
  };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(value) {
      body = value;
      return this;
    },
  };

  requireAdmin(req, res, () => {
    nextCalled = true;
  });

  return { statusCode, body, nextCalled };
}

test("admin maintenance routes stay hidden when ADMIN_API_KEY is not configured", () => {
  const previous = process.env.ADMIN_API_KEY;
  delete process.env.ADMIN_API_KEY;

  try {
    const result = invokeMiddleware("anything");
    assert.equal(result.statusCode, 404);
    assert.deepEqual(result.body, { success: false, message: "Route not found" });
    assert.equal(result.nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("admin middleware rejects a missing key", () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "a-long-test-secret";

  try {
    const result = invokeMiddleware(undefined);
    assert.equal(result.statusCode, 401);
    assert.deepEqual(result.body, { success: false, message: "Unauthorized" });
    assert.equal(result.nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("admin middleware rejects an incorrect key", () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "a-long-test-secret";

  try {
    const result = invokeMiddleware("incorrect-secret");
    assert.equal(result.statusCode, 401);
    assert.equal(result.nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("admin middleware safely rejects keys with different byte lengths", () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "configured-secret-with-length";

  try {
    const result = invokeMiddleware("short");
    assert.equal(result.statusCode, 401);
    assert.equal(result.nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("admin middleware allows the configured key", () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "a-long-test-secret";

  try {
    const result = invokeMiddleware("a-long-test-secret");
    assert.equal(result.statusCode, undefined);
    assert.equal(result.body, undefined);
    assert.equal(result.nextCalled, true);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("admin middleware rejects keys longer than the configured secret", () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "configured-secret";

  try {
    const result = invokeMiddleware("configured-secret-with-extra-data");
    assert.equal(result.statusCode, 401);
    assert.equal(result.nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});

test("admin middleware compares UTF-8 keys safely", () => {
  const previous = process.env.ADMIN_API_KEY;
  process.env.ADMIN_API_KEY = "🔐secret";

  try {
    const valid = invokeMiddleware("🔐secret");
    const invalid = invokeMiddleware("🔑secret");

    assert.equal(valid.nextCalled, true);
    assert.equal(invalid.statusCode, 401);
    assert.equal(invalid.nextCalled, false);
  } finally {
    if (previous === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = previous;
  }
});


test("refresh query validation accepts only explicit boolean values", () => {
  const validateRefreshQuery = requireAdmin.validateRefreshQuery;

  for (const value of ["true", "TRUE", "false", "FALSE", "1", "0"]) {
    let nextCalled = false;
    const req = { query: { refresh: value } };
    const res = {
      status() { throw new Error("Valid refresh value should not fail"); },
      json() { throw new Error("Valid refresh value should not fail"); },
    };

    validateRefreshQuery(req, res, () => { nextCalled = true; });
    assert.equal(nextCalled, true, value);
  }
});

test("refresh query validation rejects unsupported and repeated values", () => {
  const validateRefreshQuery = requireAdmin.validateRefreshQuery;

  for (const value of ["yes", "on", "", ["true", "false"], 1, null]) {
    let nextCalled = false;
    let statusCode;
    let body;
    const req = { query: { refresh: value } };
    const res = {
      status(code) { statusCode = code; return this; },
      json(value) { body = value; return this; },
    };

    validateRefreshQuery(req, res, () => { nextCalled = true; });
    assert.equal(nextCalled, false);
    assert.equal(statusCode, 400);
    assert.deepEqual(body, {
      success: false,
      message: "Invalid refresh value. Use true, false, 1, or 0.",
    });
  }
});
