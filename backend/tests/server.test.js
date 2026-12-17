const test = require("node:test");
const assert = require("node:assert/strict");

const { shutdown } = require("../server");

test("shutdown closes the HTTP server before the database pool", async () => {
  const calls = [];
  const server = {
    close(callback) {
      calls.push("server");
      callback(null);
    },
  };
  const database = {
    end(callback) {
      calls.push("database");
      callback(null);
    },
  };

  await shutdown(server, database);

  assert.deepEqual(calls, ["server", "database"]);
});

test("shutdown still closes the database pool when HTTP server close fails", async () => {
  const calls = [];
  const closeError = new Error("HTTP close failed");
  const server = {
    close(callback) {
      calls.push("server");
      callback(closeError);
    },
  };
  const database = {
    end(callback) {
      calls.push("database");
      callback(null);
    },
  };

  await assert.rejects(shutdown(server, database), closeError);
  assert.deepEqual(calls, ["server", "database"]);
});

test("shutdown reports database pool close errors", async () => {
  const databaseError = new Error("Database close failed");
  const server = {
    close(callback) {
      callback(null);
    },
  };
  const database = {
    end(callback) {
      callback(databaseError);
    },
  };

  await assert.rejects(shutdown(server, database), databaseError);
});
