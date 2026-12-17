const express = require("express");
const {
  getAllDestinations,
  getDestinationById,
  getDestinationImage,
  getDestinationHotels,
  getDestinationActivities,
  fetchAndSaveDestinationImages,
} = require("../controllers/destinationController");
const requireAdmin = require("../middleware/requireAdmin");
const validateIdParam = require("../middleware/validateIdParam");
const validateRefreshQuery = requireAdmin.validateRefreshQuery;

const router = express.Router();

router.param("id", validateIdParam);

// IMPORTANT:
// Specific routes must come before /:id
// so Express does not treat "fetch-images",
// "image", "hotels", or "activities" as an ID.

router.get("/", getAllDestinations);
router.post("/fetch-images", requireAdmin, validateRefreshQuery, fetchAndSaveDestinationImages);
router.get("/:id/image", getDestinationImage);
router.get("/:id/hotels", getDestinationHotels);
router.get("/:id/activities", getDestinationActivities);
router.get("/:id", getDestinationById);

module.exports = router;
