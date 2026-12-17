const fs = require("node:fs/promises");
const path = require("node:path");
const mysql = require("mysql2/promise");

const database = mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "triply",
  multipleStatements: true,
});

const dumps = [
  "triply_countries.sql",
  "triply_destinations.sql",
  "triply_hotels.sql",
  "triply_activities.sql",
];

async function setupTestDatabase() {
  const connection = await database;

  try {
    for (const dump of dumps) {
      const filePath = path.join(__dirname, "../../database", dump);
      const sql = await fs.readFile(filePath, "utf8");
      await connection.query(sql);
      process.stdout.write(`Loaded ${dump}\n`);
    }
  } finally {
    await connection.end();
  }
}

setupTestDatabase().catch((error) => {
  console.error("Failed to set up test database:", error.message);
  process.exitCode = 1;
});
