const User = require("../models/User");
const Video = require("../models/Video");
const ViewLog = require("../models/ViewLog");

/**
 * DASHBOARD SERVICE
 * Returns aggregated statistics for the admin dashboard
 *
 * Backend Flow:
 * 1. Query MongoDB aggregation pipeline
 * 2. Count total users and videos
 * 3. Sum view counts
 * 4. Find most watched video
 *
 * Production Scale:
 * - Cache results in Redis (5 min TTL)
 * - Use separate analytics DB (Elasticsearch, BigQuery)
 * - Implement scheduled batch jobs for heavy aggregations
 */
const getDashboardSummary = async () => {
    try {
        const totalUsers = await User.countDocuments();
        const totalVideos = await Video.countDocuments();

        // Aggregate view counts
        const viewStats = await Video.aggregate([
            {
                $group: {
                    _id: null,
                    totalViews: { $sum: "$viewCount" },
                },
            },
        ]);

        const totalViews = viewStats[0]?.totalViews || 0;

        // Find most watched video
        const mostWatchedVideo = await Video.findOne(
            { isPublished: true },
            "title viewCount genre thumbnail",
        )
            .sort({ viewCount: -1 })
            .lean();

        return {
            totalUsers,
            totalVideos,
            totalViews,
            mostWatchedVideo: mostWatchedVideo || null,
        };
    } catch (error) {
        throw new Error(`Dashboard summary error: ${error.message}`);
    }
};

/**
 * VIDEO MANAGEMENT SERVICE
 * Handles CRUD operations for videos with publish status control
 *
 * Backend Flow:
 * 1. Validate video metadata
 * 2. Save to database
 * 3. Track publish status
 *
 * Production Scale:
 * - Use CDN for video storage (AWS S3, Azure Blob)
 * - Implement video transcoding (FFmpeg, AWS MediaConvert)
 * - Version control for metadata
 */
const createVideo = async (videoData) => {
    try {
        const video = new Video({
            ...videoData,
            isPublished: false,
        });

        await video.save();
        return video;
    } catch (error) {
        throw new Error(`Create video error: ${error.message}`);
    }
};

const getAllAdminVideos = async () => {
    try {
        const videos = await Video.find({}, "-videoUrl").sort({
            createdAt: -1,
        });
        return videos;
    } catch (error) {
        throw new Error(`Get videos error: ${error.message}`);
    }
};

const deleteVideoById = async (videoId) => {
    try {
        const video = await Video.findByIdAndDelete(videoId);
        if (!video) {
            throw new Error("Video not found");
        }
        // In production, also delete from CDN/storage
        // await deleteFromS3(video.videoUrl);
        return video;
    } catch (error) {
        throw new Error(`Delete video error: ${error.message}`);
    }
};

const togglePublishVideo = async (videoId, isPublished) => {
    try {
        const video = await Video.findByIdAndUpdate(
            videoId,
            { isPublished },
            { new: true },
        );
        if (!video) {
            throw new Error("Video not found");
        }
        return video;
    } catch (error) {
        throw new Error(`Toggle publish error: ${error.message}`);
    }
};

/**
 * ANALYTICS SERVICE
 * Provides detailed analytics for videos
 *
 * Backend Flow:
 * 1. Aggregate ViewLog data
 * 2. Calculate completion rates
 * 3. Group by video
 *
 * Production Scale:
 * - Real-time analytics with Kafka/Redis Streams
 * - Data warehouse (Snowflake, BigQuery, Redshift)
 * - ML models for predictions and recommendations
 */
const getVideoAnalytics = async () => {
    try {
        // Get analytics by aggregating view logs and videos
        const analytics = await Video.aggregate([
            {
                $lookup: {
                    from: "viewlogs",
                    localField: "_id",
                    foreignField: "videoId",
                    as: "views",
                },
            },
            {
                $project: {
                    title: 1,
                    genre: 1,
                    viewCount: 1,
                    duration: 1,
                    avgWatchTime: {
                        $cond: {
                            if: { $gt: [{ $size: "$views" }, 0] },
                            then: {
                                $avg: "$views.watchDuration",
                            },
                            else: 0,
                        },
                    },
                    completionRate: {
                        $cond: {
                            if: { $gt: [{ $size: "$views" }, 0] },
                            then: {
                                $multiply: [
                                    {
                                        $divide: [
                                            {
                                                $avg: {
                                                    $divide: [
                                                        "$views.watchDuration",
                                                        "$views.videoDuration",
                                                    ],
                                                },
                                            },
                                            1,
                                        ],
                                    },
                                    100,
                                ],
                            },
                            else: 0,
                        },
                    },
                },
            },
            { $sort: { viewCount: -1 } },
        ]);

        return analytics;
    } catch (error) {
        throw new Error(`Analytics error: ${error.message}`);
    }
};

const logVideoView = async (userId, videoId, videoDuration) => {
    try {
        const viewLog = new ViewLog({
            userId,
            videoId,
            videoDuration,
            watchDuration: 0,
        });

        await viewLog.save();

        // Increment video view count
        await Video.findByIdAndUpdate(videoId, {
            $inc: { viewCount: 1 },
        });

        return viewLog;
    } catch (error) {
        throw new Error(`Log view error: ${error.message}`);
    }
};

const updateWatchTime = async (viewLogId, watchDuration) => {
    try {
        const viewLog = await ViewLog.findByIdAndUpdate(
            viewLogId,
            { watchDuration },
            { new: true },
        );

        if (viewLog) {
            // Update video's average watch time
            const allViews = await ViewLog.find({ videoId: viewLog.videoId });
            const avgTime =
                allViews.reduce((sum, v) => sum + v.watchDuration, 0) /
                allViews.length;

            await Video.findByIdAndUpdate(viewLog.videoId, {
                avgWatchTime: avgTime,
            });
        }

        return viewLog;
    } catch (error) {
        throw new Error(`Update watch time error: ${error.message}`);
    }
};

module.exports = {
    getDashboardSummary,
    createVideo,
    getAllAdminVideos,
    deleteVideoById,
    togglePublishVideo,
    getVideoAnalytics,
    logVideoView,
    updateWatchTime,
};
