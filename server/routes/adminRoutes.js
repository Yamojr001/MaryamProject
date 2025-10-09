// server/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

// All routes in this file are protected and require admin role
router.use(verifyToken, isAdmin);

// GET /api/admin/claims - Fetch all claims for the dashboard
router.get('/claims', adminController.getAllClaims);

// PUT /api/admin/claims/:claimId - Approve or reject a claim
router.put('/claims/:claimId', adminController.updateClaimStatus);

module.exports = router;