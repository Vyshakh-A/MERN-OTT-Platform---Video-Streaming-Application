const adminService = require("../services/adminService");

/**
 * ADMIN CONTROLLER
 * Handles HTTP requests and delegates to service layer
 * Follows: Route → Controller → Service → Model pattern
 */

// Dashboard endpoint
const getDashboard = async (req, res) => {
    try {
        const summary = await adminService.getDashboardSummary();
        res.status(200).json({
            success: true,
            data: summary,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all videos for management
const getAdminVideos = async (req, res) => {
    try {
        const videos = await adminService.getAllAdminVideos();
        res.status(200).json({
            success: true,
            data: videos,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Create new video metadata
const createAdminVideo = async (req, res) => {
    try {
        const videoData = req.body;

        // Validation
        if (!videoData.title || !videoData.genre) {
            return res.status(400).json({
                success: false,
                message: "Title and genre are required",
            });
        }

        const video = await adminService.createVideo(videoData);
        res.status(201).json({
            success: true,
            data: video,
            message: "Video created successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete video
const deleteAdminVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const video = await adminService.deleteVideoById(id);
        res.status(200).json({
            success: true,
            data: video,
            message: "Video deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Toggle publish status
const toggleAdminPublish = async (req, res) => {
    try {
        const { id } = req.params;
        const { isPublished } = req.body;

        if (typeof isPublished !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isPublished must be a boolean",
            });
        }

        const video = await adminService.togglePublishVideo(id, isPublished);
        res.status(200).json({
            success: true,
            data: video,
            message: `Video ${isPublished ? "published" : "unpublished"}`,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get analytics
const getAnalytics = async (req, res) => {
    try {
        const analytics = await adminService.getVideoAnalytics();
        res.status(200).json({
            success: true,
            data: analytics,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getDashboard,
    getAdminVideos,
    createAdminVideo,
    deleteAdminVideo,
    toggleAdminPublish,
    getAnalytics,
};
