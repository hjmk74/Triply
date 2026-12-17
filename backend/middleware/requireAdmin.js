const { timingSafeEqual } = require("node:crypto");

function safeEqual(providedKey, configuredKey) {
  const provided = Buffer.from(providedKey, "utf8");
  const configured = Buffer.from(configuredKey, "utf8");

  if (provided.length !== configured.length) {
    return false;
  }

  return timingSafeEqual(provided, configured);
}

function requireAdmin(req, res, next) {
  const configuredKey = process.env.ADMIN_API_KEY;
  const providedKey = req.get("x-admin-key");

  // Keep maintenance endpoints unavailable unless an admin key is configured.
  if (!configuredKey) {
    return res.status(404).json({
      success: false,
      message: "Route not found",
    });
  }

  // Bound header size before comparing secrets to avoid needless work on oversized input.
  if (
    typeof providedKey !== "string" ||
    Buffer.byteLength(providedKey, "utf8") > 256 ||
    !safeEqual(providedKey, configuredKey)
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  return next();
}

function validateRefreshQuery(req, res, next) {
  if (req.query.refresh === undefined) return next();

  const value = req.query.refresh;
  const normalized = typeof value === "string" ? value.toLowerCase() : "";

  if (!["true", "false", "1", "0"].includes(normalized)) {
    return res.status(400).json({
      success: false,
      message: "Invalid refresh value. Use true, false, 1, or 0.",
    });
  }

  return next();
}

requireAdmin.validateRefreshQuery = validateRefreshQuery;

module.exports = requireAdmin;
