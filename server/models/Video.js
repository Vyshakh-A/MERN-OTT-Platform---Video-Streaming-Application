const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        shortDescription: {
            type: String,
            required: true,
        },
        longDescription: {
            type: String,
        },
        rating: {
            type: String,
            enum: ["G", "PG", "PG-13", "R", "NC-17"],
            default: "PG",
        },
        genre: {
            type: String,
            required: true,
        },
        thumbnail: {
            type: String,
            required: true,
        },
        videoUrl: {
            type: String,
            required: true,
        },
        isPublished: {
            type: Boolean,
            default: false,
        },
        viewCount: {
            type: Number,
            default: 0,
        },
        totalWatchTime: {
            type: Number,
            default: 0,
        },
        avgWatchTime: {
            type: Number,
            default: 0,
        },
        completionRate: {
            type: Number,
            default: 0,
        },
        duration: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Video", videoSchema);
