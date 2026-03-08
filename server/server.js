const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173", // Vite dev server
        methods: ["GET", "POST"],
    },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// MongoDB Connection
mongoose
    .connect(
        process.env.MONGODB_URI || "mongodb://localhost:27017/ott_platform",
    )
    .then(() => {
        console.log("✅ MongoDB connected successfully");
    })
    .catch((err) => {
        console.error("❌ MongoDB connection failed:", err.message);
        process.exit(1);
    });

// Routes
const authRoutes = require("./routes/authRoutes");
const videoRoutes = require("./routes/videoRoutes");
const adminRoutes = require("./routes/adminRoutes");
const watch2getherRoutes = require("./routes/watch2gether.routes");

app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/watch2gether", watch2getherRoutes);

// Debug endpoint - list available files
app.get("/api/debug/files", (req, res) => {
    const fs = require("fs");
    const path = require("path");

    const videosDir = path.join(__dirname, "uploads", "videos");
    const thumbnailsDir = path.join(__dirname, "uploads", "thumbnails");

    const videos = fs.existsSync(videosDir) ? fs.readdirSync(videosDir) : [];
    const thumbnails = fs.existsSync(thumbnailsDir)
        ? fs.readdirSync(thumbnailsDir)
        : [];

    res.json({
        videosPath: videosDir,
        videosExist: fs.existsSync(videosDir),
        videoFiles: videos,
        thumbnailsPath: thumbnailsDir,
        thumbnailsExist: fs.existsSync(thumbnailsDir),
        thumbnailFiles: thumbnails,
    });
});

// Health check endpoint
app.get("/", (req, res) => {
    res.json({ message: "OTT Backend Server is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Internal server error" });
});

// Socket.IO connection handling
io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Join room event
    socket.on("join_room", (data) => {
        const { roomId, userId, username } = data;
        socket.join(roomId);
        console.log(`User ${username} (${userId}) joined room ${roomId}`);

        // Broadcast updated user count
        const roomSize = io.sockets.adapter.rooms.get(roomId)?.size || 0;
        io.to(roomId).emit("user_count_update", { count: roomSize });
    });

    // Emoji reaction event
    socket.on("send_emoji", (data) => {
        const { roomId, emoji } = data;
        console.log(`Emoji ${emoji} sent in room ${roomId}`);

        // Broadcast emoji to all users in the room
        socket.to(roomId).emit("receive_emoji", {
            emoji,
            userId: socket.id,
            timestamp: Date.now(),
        });
    });

    // Handle disconnect
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        // Update user counts for all rooms the user was in
        // This is a simplified version - in production you'd track users per room
    });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});
