function validateIdParam(req, res, next) {
  const rawId = req.params.id;

  if (!/^\d+$/.test(rawId || "")) {
    return res.status(400).json({
      success: false,
      message: "Invalid ID. A positive integer is required.",
    });
  }

  const id = Number(rawId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid ID. A positive integer is required.",
    });
  }

  req.params.id = String(id);
  return next();
}

module.exports = validateIdParam;
