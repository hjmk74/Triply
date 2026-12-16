function validateRefreshQuery(req, res, next) {
  if (req.query.refresh === undefined) {
    return next();
  }

  const value = req.query.refresh;
  const normalized = typeof value === "string" ? value.toLowerCase() : "";

  if (!["true", "false", "1", "0"].includes(normalized)) {
    return res.status(400).json({
      success: false,
      message: "Invalid refresh value. Use true, false, 1, or 0.",
    });
  }

  req.query.refresh = normalized === "true" || normalized === "1";
  return next();
}

module.exports = validateRefreshQuery;
