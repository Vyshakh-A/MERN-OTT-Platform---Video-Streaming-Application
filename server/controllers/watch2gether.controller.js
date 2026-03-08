const watch2getherService = require("../services/watch2gether.service");

class Watch2GetherController {
    async createRoom(req, res) {
        try {
            const { videoId, roomTitle } = req.body;
            const hostId = req.user.id; // Assuming auth middleware sets req.user

            if (!videoId || !roomTitle) {
                return res.status(400).json({
                    message: "Video ID and room title are required",
                });
            }

            const room = await watch2getherService.createRoom(
                videoId,
                hostId,
                roomTitle,
            );

            res.status(201).json({
                message: "Room created successfully",
                room,
            });
        } catch (error) {
            console.error("Error creating room:", error);
            res.status(500).json({
                message: "Failed to create room",
                error: error.message,
            });
        }
    }

    async getAllRooms(req, res) {
        try {
            const rooms = await watch2getherService.getAllRooms();
            res.json({ rooms });
        } catch (error) {
            console.error("Error fetching rooms:", error);
            res.status(500).json({
                message: "Failed to fetch rooms",
                error: error.message,
            });
        }
    }

    async getRoomById(req, res) {
        try {
            const { roomId } = req.params;
            const room = await watch2getherService.getRoomById(roomId);

            if (!room) {
                return res.status(404).json({ message: "Room not found" });
            }

            res.json({ room });
        } catch (error) {
            console.error("Error fetching room:", error);
            res.status(500).json({
                message: "Failed to fetch room",
                error: error.message,
            });
        }
    }
}

module.exports = new Watch2GetherController();
