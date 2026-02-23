const fs = require("fs");
const path = require("path");
const Video = require("../models/Video");

/**
 * ==========================================
 * HTTP BYTE-RANGE STREAMING SERVICE
 * ==========================================
 *
 * This service implements RFC 7233 HTTP Range requests
 * for efficient streaming of large video files.
 *
 * Key Concepts:
 * - Streams: Load only chunks of file in memory (not entire file)
 * - Range Header: Client requests specific byte ranges (e.g., "bytes=0-1024")
 * - 206 Partial Content: Server response for partial/range requests
 * - Accept-Ranges: Tells client that range requests are supported
 * - Content-Range: Tells client which bytes are being sent
 *
 * Why HTTP Range Streaming?
 * 1. LARGE FILES: 600MB file loaded entirely into memory = memory spike
 * 2. SEEKING: User jumps to 1:30:00 in movie → only fetch from that position
 * 3. NETWORK: Connection drops → resume from last byte (no re-download)
 * 4. BROWSER: Video <video> tag automatically requests ranges
 *
 * How Browsers Use This:
 * - Initial request: GET /stream/video.mp4 (no range)
 *   → Server sends 200 OK with full file size in headers
 * - User seeks to 30 minutes
 *   → Browser sends: GET with "Range: bytes=1048576000-"
 *   → Server sends 206 (first chunk from that position)
 * - Subsequent requests use ranges for optimal bandwidth
 * ==========================================
 */

const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks (adjustable based on bandwidth)

/**
 * Build the correct file path from video URL stored in MongoDB
 * Handles both relative and absolute paths
 *
 * @param {String} videoUrl - URL from database (e.g., "videos/movie.mp4" or "/uploads/videos/movie.mp4")
 * @returns {String} - Full absolute path to video file
 */
const getVideoFilePath = (videoUrl) => {
    let videoPath;

    // If videoUrl already contains "uploads", use it as-is
    if (videoUrl.includes("uploads")) {
        videoPath = path.join(__dirname, "..", videoUrl);
    } else {
        // Otherwise, construct path with uploads/videos directory
        videoPath = path.join(__dirname, "..", "uploads", "videos", videoUrl);
    }

    return videoPath;
};

/**
 * Stream entire video file without range support
 * Used for initial requests without Range header
 *
 * @param {String} videoPath - Full path to video file
 * @param {fs.Stats} stats - File stats object
 * @returns {Object} - { stream, headers }
 */
const streamFullFile = (videoPath, stats) => {
    const stream = fs.createReadStream(videoPath);

    const headers = {
        "Content-Type": "video/mp4",
        "Content-Length": stats.size,
        "Accept-Ranges": "bytes", // Tell client ranges are supported
    };

    return { stream, headers, statusCode: 200 };
};

/**
 * Stream video file with HTTP 206 Partial Content (Range Support)
 *
 * RANGE HEADER FORMAT:
 * - "bytes=0-1023" → First 1024 bytes
 * - "bytes=1024-" → From byte 1024 to end
 * - "bytes=-512" → Last 512 bytes
 * - "bytes=0-1023,2048-4095" → Multiple ranges (not handling for demo)
 *
 * RESPONSE STATUS:
 * - 206 Partial Content: Successfully serving range request
 * - MUST include Content-Range header
 * - MUST include Content-Length for partial content
 *
 * @param {String} rangeHeader - Raw Range header value
 * @param {String} videoPath - Full path to video file
 * @param {fs.Stats} stats - File stats object
 * @returns {Object|Error} - { stream, headers, statusCode } or error object
 */
const streamWithRange = (rangeHeader, videoPath, stats) => {
    // Parse the Range header
    // Example: "bytes=0-1023" or "bytes=1024-"
    const parts = rangeHeader.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10); // First byte position
    const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1; // Last byte position

    // Validation: Ensure range is valid
    if (isNaN(start) || isNaN(end) || start > end || start < 0) {
        return {
            error: true,
            statusCode: 416, // Range Not Satisfiable
            headers: {
                "Content-Range": `bytes */${stats.size}`,
            },
        };
    }

    // Ensure end doesn't exceed file size
    const adjustedEnd = Math.min(end, stats.size - 1);
    const contentLength = adjustedEnd - start + 1; // Bytes being sent (inclusive)

    // Create read stream for ONLY the requested range
    // This is the key: only load chunk_size bytes at a time, not entire file
    const stream = fs.createReadStream(videoPath, {
        start, // Starting byte position
        end: adjustedEnd, // Ending byte position
    });

    // Headers for 206 response
    const headers = {
        "Content-Type": "video/mp4",
        "Content-Length": contentLength, // How many bytes we're sending
        "Content-Range": `bytes ${start}-${adjustedEnd}/${stats.size}`, // Which range of total file
        "Accept-Ranges": "bytes", // Tell client ranges are supported
        "Cache-Control": "no-cache", // Prevent stale cache on range requests
    };

    return { stream, headers, statusCode: 206 };
};

/**
 * Get video by ID and validate it's published
 *
 * @param {String} videoId - MongoDB video document ID
 * @returns {Promise<Object|null>} - Video document or null if not found/not published
 */
const getPublishedVideo = async (videoId) => {
    try {
        const video = await Video.findOne({ _id: videoId, isPublished: true });
        return video;
    } catch (err) {
        console.error("Error fetching video:", err);
        return null;
    }
};

/**
 * Main streaming handler with full Range support
 *
 * EXECUTION FLOW:
 * 1. Fetch video metadata from MongoDB
 * 2. Verify it's published (security check)
 * 3. Get file stats to know total size
 * 4. Check if Range header exists
 *    - If yes → Parse and validate range
 *    - If no → Stream entire file with 200 OK
 * 5. Create read stream for requested bytes
 * 6. Pipe stream to response
 *
 * WHY NOT res.sendFile()?
 * - res.sendFile() loads entire file into memory before sending
 * - For 600MB video: 600MB spike in memory per request
 * - With streams: Only 5MB chunk in memory at a time
 * - Multiple concurrent requests = manageable memory usage
 *
 * @param {String} videoId - MongoDB video document ID
 * @param {Object} res - Express response object
 * @param {String} rangeHeader - Range header from request
 * @returns {Promise<void>}
 */
const streamVideo = async (videoId, res, rangeHeader) => {
    try {
        // Step 1: Fetch video metadata
        const video = await getPublishedVideo(videoId);

        if (!video) {
            return res.status(404).json({
                message: "Video not found or not published",
                error: "NOT_FOUND",
            });
        }

        // Step 2: Construct file path
        const videoPath = getVideoFilePath(video.videoUrl);

        // Step 3: Check if file exists
        if (!fs.existsSync(videoPath)) {
            console.error(`Video file not found at: ${videoPath}`);
            return res.status(404).json({
                message: "Video file not found on server",
                error: "FILE_NOT_FOUND",
                debugPath: videoPath,
            });
        }

        // Step 4: Get file size (needed for all responses)
        const stats = fs.statSync(videoPath);
        const fileSize = stats.size;

        console.log(`[STREAM] Video: ${video.title}`);
        console.log(
            `[STREAM] File size: ${(fileSize / 1024 / 1024).toFixed(2)}MB`,
        );

        let streamResult;

        // Step 5: Check if this is a Range request
        if (rangeHeader) {
            console.log(`[STREAM] Range request: ${rangeHeader}`);
            streamResult = streamWithRange(rangeHeader, videoPath, stats);

            // Check if range parsing failed
            if (streamResult.error) {
                res.setHeader(
                    "Content-Range",
                    streamResult.headers["Content-Range"],
                );
                return res.status(streamResult.statusCode).end();
            }
        } else {
            // No range header → stream full file
            console.log(`[STREAM] Full file request`);
            streamResult = streamFullFile(videoPath, stats);
        }

        // Step 6: Set response headers and status code
        Object.entries(streamResult.headers).forEach(([key, value]) => {
            res.setHeader(key, value);
        });
        res.status(streamResult.statusCode);

        // Step 7: Pipe stream to response
        // This automatically handles backpressure and memory management
        streamResult.stream.pipe(res);

        // Error handling on stream
        streamResult.stream.on("error", (err) => {
            console.error("Stream error:", err);
            if (!res.headersSent) {
                res.status(500).json({
                    message: "Stream error",
                    error: err.message,
                });
            }
        });
    } catch (err) {
        console.error("Streaming service error:", err);
        if (!res.headersSent) {
            res.status(500).json({
                message: "Server error while streaming video",
                error: err.message,
            });
        }
    }
};

module.exports = {
    streamVideo,
    getVideoFilePath,
};
