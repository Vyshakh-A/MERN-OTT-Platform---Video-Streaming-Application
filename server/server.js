const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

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

app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/admin", adminRoutes);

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

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});
