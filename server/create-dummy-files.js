const fs = require("fs");
const path = require("path");

// Minimal valid MP4 file (can be played in browser)
// This is a base64-encoded tiny MP4 file - 1 second black video
const minimalMP4Base64 =
    "AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAAIZnJlZQAACKm1ZGF0AAACWQY" +
    "EEUgCQwABAAEAAEAh5ZXBkAD/////7/////7/////7/////7/////7/////7/////7/////7/////7" +
    "////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////" +
    "7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7//" +
    "///7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7/////7//" +
    "///7/////7////AAAADAAAAAAAAAAAAAAAAAAA=";

// Videos to create
const videoFileNames = [
    "the-silent-algorithm.mp4",
    "midnight-debugger.mp4",
    "quantum-drift.mp4",
    "code-of-shadows.mp4",
    "binary-love.mp4",
    "neural-nexus.mp4",
    "404-humanity-not-found.mp4",
    "stack-overflowed.mp4",
    "cloud-dominion.mp4",
    "the-last-commit.mp4",
    "digital-mirage.mp4",
    "firewall-protocol.mp4",
    "infinite-loop.mp4",
    "encrypted-heart.mp4",
    "the-sandbox.mp4",
    "zero-day.mp4",
    "ai-ascension.mp4",
    "ghost-in-the-repository.mp4",
    "latency.mp4",
    "dark-mode.mp4",
];

// Thumbnail files
const thumbnailFileNames = [
    "the-silent-algorithm.jpg",
    "midnight-debugger.jpg",
    "quantum-drift.jpg",
    "code-of-shadows.jpg",
    "binary-love.jpg",
    "neural-nexus.jpg",
    "404-humanity-not-found.jpg",
    "stack-overflowed.jpg",
    "cloud-dominion.jpg",
    "the-last-commit.jpg",
    "digital-mirage.jpg",
    "firewall-protocol.jpg",
    "infinite-loop.jpg",
    "encrypted-heart.jpg",
    "the-sandbox.jpg",
    "zero-day.jpg",
    "ai-ascension.jpg",
    "ghost-in-the-repository.jpg",
    "latency.jpg",
    "dark-mode.jpg",
];

// Create directories if they don't exist
const videosDir = path.join(__dirname, "uploads", "videos");
const thumbnailsDir = path.join(__dirname, "uploads", "thumbnails");

if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
}
if (!fs.existsSync(thumbnailsDir)) {
    fs.mkdirSync(thumbnailsDir, { recursive: true });
}

// Create dummy video files
console.log("📹 Creating dummy video files...");
const videoBuffer = Buffer.from(minimalMP4Base64, "base64");

videoFileNames.forEach((fileName) => {
    const filePath = path.join(videosDir, fileName);
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, videoBuffer);
        console.log(`✅ Created: ${fileName}`);
    } else {
        console.log(`⏭️  Skipped: ${fileName} (already exists)`);
    }
});

// Create dummy thumbnail files (1x1 pixel placeholder PNG)
console.log("\n🖼️  Creating dummy thumbnail files...");
// Minimal 1x1 PNG
const pngBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const pngBuffer = Buffer.from(pngBase64, "base64");

thumbnailFileNames.forEach((fileName) => {
    const filePath = path.join(thumbnailsDir, fileName);
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, pngBuffer);
        console.log(`✅ Created: ${fileName}`);
    } else {
        console.log(`⏭️  Skipped: ${fileName} (already exists)`);
    }
});

console.log(
    "\n✨ Setup complete! Dummy video and thumbnail files created for testing.",
);
console.log(
    "\n📝 Note: These are placeholder files. Replace them with real video/thumbnail files for production.",
);
