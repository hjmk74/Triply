const express = require("express");
const cors = require("cors");

const countryRoutes = require("./routes/countries");
const destinationRoutes = require("./routes/destinations");
const hotelRoutes = require("./routes/hotels");
const activityRoutes = require("./routes/activities");
const checkDatabaseConnection = require("./utils/checkDatabaseConnection");

function createApp(options = {}, response) {
  // Vercel's Express runtime currently selects app.js as the function entrypoint.
  // Support both the existing factory usage (createApp({ database })) and
  // direct HTTP invocation (createApp(req, res)) so requests are handled.
  if (options && typeof options.method === "string" && response) {
    return createApp()(options, response);
  }

  const { database } = options;
  const app = express();
  const db = database || require("./db");
  const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.disable("x-powered-by");

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });

  app.use(
    cors({
      origin(origin, callback) {
        // Requests without an Origin header (for example, health checks and server-to-server calls)
        // are not browser cross-origin requests and remain supported.
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        // Do not emit CORS headers for origins outside the explicit allowlist.
        return callback(null, false);
      },
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.set("json spaces", 2);

  // Lightweight diagnostic endpoint that does not touch the database.
  app.get("/api/ping", (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Triply API is responding",
    });
  });

  app.get("/api/health", async (req, res) => {
    try {
      await checkDatabaseConnection(db);

      return res.status(200).json({
        success: true,
        message: "Triply API and database are healthy",
        services: {
          api: "ok",
          database: "ok",
        },
      });
    } catch (error) {
      console.error("Health check failed:", error.message);

      return res.status(503).json({
        success: false,
        message: "Triply API is running but the database is unavailable",
        services: {
          api: "ok",
          database: "unavailable",
        },
      });
    }
  });

  app.use("/api/countries", countryRoutes);
  app.use("/api/destinations", destinationRoutes);
  app.use("/api/hotels", hotelRoutes);
  app.use("/api/activities", activityRoutes);

  app.use((req, res) => {
    return res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }

    const statusCode =
      Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500;

    if (statusCode >= 500) {
      console.error("Unhandled API error:", error.message);
    }

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 400
          ? "Invalid request body"
          : statusCode === 413
            ? "Request body is too large"
            : "An unexpected error occurred",
    });
  });

  return app;
}

module.exports = createApp;
