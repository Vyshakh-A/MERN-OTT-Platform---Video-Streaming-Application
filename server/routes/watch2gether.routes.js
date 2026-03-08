const express = require("express");
const router = express.Router();
const watch2getherController = require("../controllers/watch2gether.controller");
const { verifyToken } = require("../middleware/authMiddleware");

/**
 * ==========================================
 * WATCH2GETHER ROUTES
 * ==========================================
 */

// Get all active rooms
router.get("/rooms", watch2getherController.getAllRooms);

// Get room by ID
router.get("/rooms/:roomId", watch2getherController.getRoomById);

// Create new room (requires authentication)
router.post("/rooms", verifyToken, watch2getherController.createRoom);

module.exports = router;
