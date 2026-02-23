const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { verifyToken, requireAdmin } = require("../middleware/authMiddleware");

/**
 * ADMIN ROUTES
 * All routes protected by:
 * 1. verifyToken - JWT validation
 * 2. requireAdmin - Role check (role === "admin")
 *
 * Flow:
 * POST /api/admin/videos → createAdminVideo
 * GET /api/admin/videos → getAdminVideos
 * DELETE /api/admin/videos/:id → deleteAdminVideo
 * PATCH /api/admin/videos/:id/publish → toggleAdminPublish
 * GET /api/admin/dashboard → getDashboard
 * GET /api/admin/analytics → getAnalytics
 */

// Dashboard - Summary stats
router.get(
    "/dashboard",
    verifyToken,
    requireAdmin,
    adminController.getDashboard,
);

// Video Management APIs
router.get(
    "/videos",
    verifyToken,
    requireAdmin,
    adminController.getAdminVideos,
);
router.post(
    "/videos",
    verifyToken,
    requireAdmin,
    adminController.createAdminVideo,
);
router.delete(
    "/videos/:id",
    verifyToken,
    requireAdmin,
    adminController.deleteAdminVideo,
);
router.patch(
    "/videos/:id/publish",
    verifyToken,
    requireAdmin,
    adminController.toggleAdminPublish,
);

// Analytics API
router.get(
    "/analytics",
    verifyToken,
    requireAdmin,
    adminController.getAnalytics,
);

module.exports = router;
