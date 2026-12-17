const test = require("node:test");
const assert = require("node:assert/strict");
const validateIdParam = require("../middleware/validateIdParam");

function runMiddleware(rawId) {
  const req = { params: { id: rawId } };
  let statusCode = 200;
  let responseBody;
  let nextCalled = false;

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  validateIdParam(req, res, () => {
    nextCalled = true;
  });

  return { req, statusCode, responseBody, nextCalled };
}

test("accepts positive integer IDs", () => {
  const result = runMiddleware("42");

  assert.equal(result.nextCalled, true);
  assert.equal(result.req.params.id, "42");
  assert.equal(result.statusCode, 200);
});

test("rejects zero", () => {
  const result = runMiddleware("0");

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
  assert.equal(result.responseBody.success, false);
});

test("rejects non-numeric IDs", () => {
  for (const id of ["abc", "1.5", "-2", "", " 12"]) {
    const result = runMiddleware(id);
    assert.equal(result.nextCalled, false, `Expected ${id} to be rejected`);
    assert.equal(result.statusCode, 400);
  }
});

test("rejects integers outside the safe numeric range", () => {
  const result = runMiddleware("9007199254740992");

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
});
