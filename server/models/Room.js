const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
    {
        roomTitle: {
            type: String,
            required: true,
        },
        videoId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Video",
            required: true,
        },
        hostId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        roomStartTime: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    { timestamps: true },
);

module.exports = mongoose.model("Room", roomSchema);
