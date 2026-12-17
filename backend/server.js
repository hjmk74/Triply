const http = require("node:http");
const createApp = require("./app");
const db = require("./db");

const PORT = Number(process.env.PORT) || 5000;

function createServer({ app = createApp() } = {}) {
  return http.createServer(app);
}

function closeDatabase(database) {
  return new Promise((resolve, reject) => {
    database.end((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

function closeHttpServer(server) {
  return new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

async function shutdown(server, database = db) {
  let closeError;

  try {
    await closeHttpServer(server);
  } catch (error) {
    closeError = error;
  }

  try {
    await closeDatabase(database);
  } catch (error) {
    if (!closeError) closeError = error;
  }

  if (closeError) throw closeError;
}

function startServer({ port = PORT, database = db } = {}) {
  const server = createServer();

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });

  let isShuttingDown = false;

  const handleShutdown = (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`${signal} received. Closing server gracefully...`);

    shutdown(server, database)
      .then(() => {
        console.log("Server and database pool closed.");
        process.exitCode = 0;
      })
      .catch((error) => {
        console.error("Error during graceful shutdown:", error);
        process.exitCode = 1;
      });
  };

  process.once("SIGINT", handleShutdown);
  process.once("SIGTERM", handleShutdown);

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { createServer, closeDatabase, closeHttpServer, shutdown, startServer };
