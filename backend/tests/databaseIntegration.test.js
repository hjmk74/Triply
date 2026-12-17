const test = require("node:test");
const { after } = test;
const assert = require("node:assert/strict");
const createApp = require("../app");
const db = require("../db");

after(async () => {
  await new Promise((resolve, reject) => {
    db.end((error) => (error ? reject(error) : resolve()));
  });
});
const integrationEnabled = process.env.RUN_DB_INTEGRATION === "true";

async function withServer(run) {
  const app = createApp();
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

test("countries endpoint returns seeded MySQL records", { skip: !integrationEnabled, timeout: 20000 }, async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/countries`, { signal: AbortSignal.timeout(10000) });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 20);
    assert.equal(body.data[0].name, "France");
  });
});

test("destinations endpoint returns seeded MySQL records", { skip: !integrationEnabled, timeout: 20000 }, async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations`, { signal: AbortSignal.timeout(10000) });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.count, 60);
    assert.ok(body.data.some((destination) => destination.name === "Northumberland"));
  });
});

test("destination detail endpoint returns its related country", { skip: !integrationEnabled }, async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations/1`, { signal: AbortSignal.timeout(10000) });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.name, "Northumberland");
    assert.equal(body.data.country, "United Kingdom");
  });
});

function queryDatabase(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (error, results) => {
      if (error) return reject(error);
      return resolve(results);
    });
  });
}

test("database constraints reject invalid ratings, coordinates, and negative prices", {
  skip: !integrationEnabled,
}, async () => {
  await assert.rejects(
    queryDatabase(
      "INSERT INTO destinations (country_id, name, rating) VALUES (?, ?, ?)",
      [1, "Invalid rating test", -0.1],
    ),
    /chk_destinations_rating|Check constraint/i,
  );

  await assert.rejects(
    queryDatabase(
      "INSERT INTO destinations (country_id, name, latitude) VALUES (?, ?, ?)",
      [1, "Invalid latitude test", 91],
    ),
    /chk_destinations_latitude|Check constraint/i,
  );

  await assert.rejects(
    queryDatabase(
      "INSERT INTO hotels (destination_id, name, price_per_night) VALUES (?, ?, ?)",
      [1, "Invalid hotel price test", -1],
    ),
    /chk_hotels_price_per_night|Check constraint/i,
  );

  await assert.rejects(
    queryDatabase(
      "INSERT INTO activities (destination_id, name, price) VALUES (?, ?, ?)",
      [1, "Invalid activity price test", -1],
    ),
    /chk_activities_price|Check constraint/i,
  );
});
