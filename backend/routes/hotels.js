const express = require("express");
const { fetchAndSaveHotelImages } = require("../controllers/hotelController");

const router = express.Router();
const requireAdmin = require("../middleware/requireAdmin");
const validateRefreshQuery = requireAdmin.validateRefreshQuery;

router.post("/fetch-images", requireAdmin, validateRefreshQuery, fetchAndSaveHotelImages);

module.exports = router;
