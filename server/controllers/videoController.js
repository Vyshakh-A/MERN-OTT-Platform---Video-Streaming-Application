const path = require("path");
const Video = require("../models/Video");
const { streamVideo: serviceStreamVideo } = require("../services/videoService");

// Get all published videos (without videoUrl)
exports.getAllVideos = async (req, res) => {
    try {
        const videos = await Video.find({ isPublished: true }).select(
            "id title shortDescription thumbnail rating genre",
        );

        res.status(200).json({
            message: "Videos retrieved successfully",
            data: videos,
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Get single video with full metadata (only if published)
exports.getVideoById = async (req, res) => {
    try {
        const { id } = req.params;

        const video = await Video.findOne({ _id: id, isPublished: true });

        if (!video) {
            return res.status(404).json({ message: "Video not found" });
        }

        res.status(200).json({
            message: "Video retrieved successfully",
            data: {
                id: video._id,
                title: video.title,
                shortDescription: video.shortDescription,
                longDescription: video.longDescription,
                rating: video.rating,
                genre: video.genre,
                thumbnail: video.thumbnail,
                videoUrl: video.videoUrl,
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

/**
 * Stream video file with HTTP Range support (RFC 7233)
 *
 * This controller handles both:
 * 1. Full file requests: GET /stream/:id
 *    → Sends entire file with 200 OK
 * 2. Range requests: GET /stream/:id with "Range: bytes=0-1024"
 *    → Sends only requested bytes with 206 Partial Content
 *
 * Browser behavior:
 * - Automatically sends Range headers for seeking
 * - Automatically resumes interrupted downloads
 *
 * Security: Verifies JWT token and isPublished flag before streaming
 *
 * @route GET /api/videos/stream/:id
 * @access Private (Requires valid JWT token)
 * @param {String} id - MongoDB video document ID
 * @returns {Stream} - Video file stream with appropriate headers
 */
exports.streamVideo = async (req, res) => {
    const { id } = req.params;
    const rangeHeader = req.headers.range;

    // Delegate to service with Range header
    // Service handles:
    // - MongoDB lookup
    // - isPublished validation
    // - File existence check
    // - Range parsing and validation
    // - Stream creation
    // - Error handling
    await serviceStreamVideo(id, res, rangeHeader);
};

// Admin: Create video metadata
exports.createVideo = async (req, res) => {
    try {
        const {
            title,
            shortDescription,
            longDescription,
            rating,
            genre,
            thumbnail,
            videoUrl,
        } = req.body;

        // Validation
        if (!title || !shortDescription || !genre || !thumbnail || !videoUrl) {
            return res.status(400).json({
                message:
                    "Title, shortDescription, genre, thumbnail, and videoUrl are required",
            });
        }

        const video = new Video({
            title,
            shortDescription,
            longDescription,
            rating: rating || "PG",
            genre,
            thumbnail,
            videoUrl,
            isPublished: false,
        });

        await video.save();

        res.status(201).json({
            message: "Video created successfully",
            data: video,
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Admin: Delete video
exports.deleteVideo = async (req, res) => {
    try {
        const { id } = req.params;

        const video = await Video.findByIdAndDelete(id);

        if (!video) {
            return res.status(404).json({ message: "Video not found" });
        }

        res.status(200).json({
            message: "Video deleted successfully",
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Admin: Toggle isPublished
exports.togglePublish = async (req, res) => {
    try {
        const { id } = req.params;

        const video = await Video.findById(id);

        if (!video) {
            return res.status(404).json({ message: "Video not found" });
        }

        video.isPublished = !video.isPublished;
        await video.save();

        res.status(200).json({
            message: `Video ${video.isPublished ? "published" : "unpublished"} successfully`,
            data: {
                id: video._id,
                isPublished: video.isPublished,
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
