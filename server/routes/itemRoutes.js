// server/routes/itemRoutes.js
const express = require("express");
const router = express.Router();
const itemController = require("../controllers/itemController");
const upload = require("../middleware/upload");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

// This route is public, anyone can see all items. This is correct.
router.get("/", itemController.getAllItems);

// This is also public. Anyone can search. Correct.
router.get("/search", itemController.searchItems);

// Any logged-in user (student or admin) can create a new item report. This is correct.
router.post("/", verifyToken, upload.single("image"), itemController.createItem);

// ✅ SECURITY CHECK: This route requires a valid token AND the 'isAdmin' middleware.
// If a student tries to call this endpoint, the 'isAdmin' check will fail and block them.
router.put("/:id", verifyToken, isAdmin, upload.single("image"), itemController.updateItem);

// ✅ SECURITY CHECK: Same as above. Only an admin can delete an item.
router.delete("/:id", verifyToken, isAdmin, itemController.deleteItem);

// This allows any authenticated user to resolve an item they've claimed. Correct.
router.put("/:id/resolve", verifyToken, itemController.resolveItem);

module.exports = router;