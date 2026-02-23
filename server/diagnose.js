const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config();
const Video = require("./models/Video");

const checkSetup = async () => {
    try {
        console.log("\n🔍 OTT Platform Diagnostic Check\n");
        console.log("=".repeat(60));

        // 1. Check directories
        console.log("\n📁 Checking directories...");
        const uploadsDir = path.join(__dirname, "uploads");
        const videosDir = path.join(uploadsDir, "videos");
        const thumbnailsDir = path.join(uploadsDir, "thumbnails");

        console.log(
            `Uploads dir exists: ${fs.existsSync(uploadsDir) ? "✅" : "❌"}`,
        );
        console.log(
            `Videos dir exists: ${fs.existsSync(videosDir) ? "✅" : "❌"}`,
        );
        console.log(
            `Thumbnails dir exists: ${fs.existsSync(thumbnailsDir) ? "✅" : "❌"}`,
        );

        // 2. Count files
        if (fs.existsSync(videosDir)) {
            const videoFiles = fs.readdirSync(videosDir);
            console.log(`\n📹 Video files found: ${videoFiles.length}`);
            if (videoFiles.length > 0) {
                videoFiles.forEach((file) => {
                    const filePath = path.join(videosDir, file);
                    const stats = fs.statSync(filePath);
                    console.log(
                        `  ✅ ${file} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`,
                    );
                });
            }
        }

        if (fs.existsSync(thumbnailsDir)) {
            const thumbFiles = fs.readdirSync(thumbnailsDir);
            console.log(`\n🖼️  Thumbnail files found: ${thumbFiles.length}`);
        }

        // 3. Check database connection
        console.log("\n🗄️  Checking MongoDB...");
        await mongoose.connect(
            process.env.MONGODB_URI || "mongodb://localhost:27017/ott_platform",
        );
        console.log("✅ MongoDB connected");

        // 4. Check video records
        const videos = await Video.find({ isPublished: true });
        console.log(`\n📺 Published videos in database: ${videos.length}`);

        if (videos.length > 0) {
            console.log("\nVideo details:");
            videos.forEach((video, idx) => {
                console.log(`\n${idx + 1}. ${video.title}`);
                console.log(`   ID: ${video._id}`);
                console.log(`   Video URL: ${video.videoUrl}`);
                console.log(`   Thumbnail: ${video.thumbnail}`);

                // Check if files exist
                const videoPath = path.join(__dirname, video.videoUrl);
                const thumbPath = path.join(__dirname, video.thumbnail);
                console.log(
                    `   Video file exists: ${fs.existsSync(videoPath) ? "✅" : "❌"}`,
                );
                console.log(
                    `   Thumbnail file exists: ${fs.existsSync(thumbPath) ? "✅" : "❌"}`,
                );
            });
        }

        console.log("\n" + "=".repeat(60));
        console.log("\n✨ Diagnostic complete!\n");

        process.exit(0);
    } catch (err) {
        console.error("❌ Error during diagnostic:", err.message);
        process.exit(1);
    }
};

checkSetup();
