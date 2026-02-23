const express = require("express");
const router = express.Router();
const {
    getAllVideos,
    getVideoById,
    streamVideo,
    createVideo,
    deleteVideo,
    togglePublish,
} = require("../controllers/videoController");
const {
    verifyToken,
    requireAdmin,
    requireUserOrAdmin,
} = require("../middleware/authMiddleware");

/**
 * ==========================================
 * VIDEO ROUTES - HTTP Range Streaming Edition
 * ==========================================
 */

// Public routes - No authentication required
router.get("/", getAllVideos);
router.get("/:id", getVideoById);

/**
 * Stream video file with Range support
 *
 * NOTE: For HTML5 <video> tag compatibility
 * The video tag cannot send custom Authorization headers,
 * so we provide a public endpoint that still validates isPublished
 *
 * Security: Validates isPublished flag + file existence
 * - Only published videos can be streamed
 * - Database query still performs validation
 * - File-level security (read-only)
 *
 * Supports:
 * - Full file download (no Range header)
 * - Partial content (Range header)
 * - Multiple seeks (browser handles automatically)
 *
 * @route GET /api/videos/stream/:id
 * @access Public (but checks isPublished in database)
 * @param {String} id - MongoDB video ID
 * @header {String} Range - Optional "bytes=0-1024"
 * @returns 200 - Full file (no range)
 * @returns 206 - Partial file (with range)
 * @returns 404 - Video not found or not published
 */
router.get("/stream/:id", streamVideo);

// Admin routes
router.post("/", verifyToken, requireAdmin, createVideo);
router.delete("/:id", verifyToken, requireAdmin, deleteVideo);
router.patch("/:id/publish", verifyToken, requireAdmin, togglePublish);

module.exports = router;
