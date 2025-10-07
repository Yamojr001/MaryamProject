// server/routes/searchRoutes.js
const express = require("express");
const router = express.Router();
const searchController = require("../controllers/searchController");

// A public route for advanced item filtering
// e.g., GET /api/search/filter?type=phone&location=library
router.get("/filter", searchController.filterItems);

module.exports = router;