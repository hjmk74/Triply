const test = require("node:test");
const assert = require("node:assert/strict");
const validateRefreshQuery = require("../middleware/validateRefreshQuery");

function runMiddleware(value, include = true) {
  const req = { query: include ? { refresh: value } : {} };
  let statusCode = 200;
  let body;
  let nextCalled = false;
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

  validateRefreshQuery(req, res, () => {
    nextCalled = true;
  });

  return { req, statusCode, body, nextCalled };
}

test("allows an omitted refresh flag", () => {
  const result = runMiddleware(undefined, false);
  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, 200);
});

test("normalizes supported boolean refresh values", () => {
  for (const [value, expected] of [
    ["true", true],
    ["TRUE", true],
    ["1", true],
    ["false", false],
    ["FALSE", false],
    ["0", false],
  ]) {
    const result = runMiddleware(value);
    assert.equal(result.nextCalled, true);
    assert.equal(result.req.query.refresh, expected);
  }
});

test("rejects unsupported, repeated, and non-string refresh values", () => {
  for (const value of ["yes", "on", "", ["true", "false"], 1, null]) {
    const result = runMiddleware(value);
    assert.equal(result.nextCalled, false);
    assert.equal(result.statusCode, 400);
    assert.deepEqual(result.body, {
      success: false,
      message: "Invalid refresh value. Use true, false, 1, or 0.",
    });
  }
});
