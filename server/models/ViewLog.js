const mongoose = require("mongoose");

const viewLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        videoId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video",
            required: true,
        },
        watchDuration: {
            type: Number,
            default: 0, // in seconds
        },
        videoDuration: {
            type: Number,
            required: true, // Total video duration
        },
    },
    { timestamps: true },
);

module.exports = mongoose.model("ViewLog", viewLogSchema);
