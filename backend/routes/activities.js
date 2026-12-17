const express = require("express");
const {
  fetchAndSaveActivityImages,
} = require("../controllers/activityController");

const router = express.Router();
const requireAdmin = require("../middleware/requireAdmin");
const validateRefreshQuery = requireAdmin.validateRefreshQuery;

router.post("/fetch-images", requireAdmin, validateRefreshQuery, fetchAndSaveActivityImages);

module.exports = router;
