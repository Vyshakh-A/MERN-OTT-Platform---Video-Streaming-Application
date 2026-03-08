const Room = require("../models/Room");
const Video = require("../models/Video");
const User = require("../models/User");

class Watch2GetherService {
    async createRoom(videoId, hostId, roomTitle) {
        // Verify video exists
        const video = await Video.findById(videoId);
        if (!video) {
            throw new Error("Video not found");
        }

        // Verify host exists
        const host = await User.findById(hostId);
        if (!host) {
            throw new Error("Host not found");
        }

        const room = new Room({
            roomTitle,
            videoId,
            hostId,
            roomStartTime: new Date(),
        });

        await room.save();
        return room;
    }

    async getAllRooms() {
        return await Room.find({ status: "active" })
            .populate("videoId", "title")
            .populate("hostId", "name")
            .sort({ createdAt: -1 });
    }

    async getRoomById(roomId) {
        return await Room.findById(roomId)
            .populate("videoId")
            .populate("hostId", "name");
    }

    async getRoomUserCount(roomId) {
        // This will be handled by socket.io room tracking
        // For now, return a placeholder
        return 0;
    }

    async deactivateRoom(roomId) {
        const room = await Room.findByIdAndUpdate(
            roomId,
            { status: "inactive" },
            { new: true },
        );
        return room;
    }
}

module.exports = new Watch2GetherService();
