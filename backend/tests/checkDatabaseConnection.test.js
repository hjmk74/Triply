const test = require("node:test");
const assert = require("node:assert/strict");
const checkDatabaseConnection = require("../utils/checkDatabaseConnection");

test("resolves when MySQL ping succeeds", async () => {
  const fakeDb = {
    ping(callback) {
      callback(null);
    },
  };

  assert.equal(await checkDatabaseConnection(fakeDb), true);
});

test("rejects when MySQL ping fails", async () => {
  const expectedError = new Error("Connection lost");
  const fakeDb = {
    ping(callback) {
      callback(expectedError);
    },
  };

  await assert.rejects(
    checkDatabaseConnection(fakeDb),
    (error) => error === expectedError,
  );
});

test("checks out, pings, and releases a pooled connection", async () => {
  let released = false;
  const fakeDb = {
    getConnection(callback) {
      callback(null, {
        ping(pingCallback) {
          pingCallback(null);
        },
        release() {
          released = true;
        },
      });
    },
  };

  assert.equal(await checkDatabaseConnection(fakeDb), true);
  assert.equal(released, true);
});

test("releases a pooled connection when ping fails", async () => {
  const expectedError = new Error("Connection lost");
  let released = false;
  const fakeDb = {
    getConnection(callback) {
      callback(null, {
        ping(pingCallback) {
          pingCallback(expectedError);
        },
        release() {
          released = true;
        },
      });
    },
  };

  await assert.rejects(
    checkDatabaseConnection(fakeDb),
    (error) => error === expectedError,
  );
  assert.equal(released, true);
});

test("rejects when pool cannot provide a connection", async () => {
  const expectedError = new Error("Pool unavailable");
  const fakeDb = {
    getConnection(callback) {
      callback(expectedError);
    },
  };

  await assert.rejects(
    checkDatabaseConnection(fakeDb),
    (error) => error === expectedError,
  );
});

test("rejects when no database connection is supplied", async () => {
  await assert.rejects(
    checkDatabaseConnection(null),
    /Database connection is unavailable/,
  );
});

test("releases a pooled connection if ping throws synchronously", async () => {
  const expectedError = new Error("Ping threw");
  let released = false;
  const fakeDb = {
    getConnection(callback) {
      callback(null, {
        ping() {
          throw expectedError;
        },
        release() {
          released = true;
        },
      });
    },
  };

  await assert.rejects(
    checkDatabaseConnection(fakeDb),
    (error) => error === expectedError,
  );
  assert.equal(released, true);
});

test("releases a pool connection that does not expose ping", async () => {
  let released = false;
  const fakeDb = {
    getConnection(callback) {
      callback(null, {
        release() {
          released = true;
        },
      });
    },
  };

  await assert.rejects(
    checkDatabaseConnection(fakeDb),
    /invalid connection/,
  );
  assert.equal(released, true);
});

test("rejects when direct connection ping throws synchronously", async () => {
  const expectedError = new Error("Ping threw");
  const fakeDb = {
    ping() {
      throw expectedError;
    },
  };

  await assert.rejects(
    checkDatabaseConnection(fakeDb),
    (error) => error === expectedError,
  );
});
