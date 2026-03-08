import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

const API_BASE_URL = "http://localhost:5000/api";

const getThumbnailUrl = (thumbnail) => {
    // Extract just the filename if it's a full path
    const filename = thumbnail.includes("/")
        ? thumbnail.split("/").pop()
        : thumbnail;
    return `http://localhost:5000/uploads/thumbnails/${filename}`;
};

function VideoDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [video, setVideo] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchVideo = async () => {
            try {
                setIsLoading(true);
                const response = await fetch(`${API_BASE_URL}/videos/${id}`);
                if (!response.ok) {
                    throw new Error("Video not found");
                }
                const data = await response.json();
                setVideo(data.data);
                setError(null);
            } catch (err) {
                setError(err.message);
                setVideo(null);
            } finally {
                setIsLoading(false);
            }
        };
        fetchVideo();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center pt-20">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-600 border-t-transparent"></div>
            </div>
        );
    }

    if (error || !video) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-black to-zinc-900 text-white flex items-center justify-center pt-20">
                <div className="text-center">
                    <h2 className="text-3xl font-black mb-4">
                        {error || "Video not found"}
                    </h2>
                    <button
                        onClick={() => navigate("/")}
                        className="text-red-500 hover:text-red-400 font-bold transition text-lg"
                    >
                        ← Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-black via-black to-zinc-900 text-white">
            {/* Back Button */}
            <div className="fixed top-20 left-6 z-40">
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-black/60 backdrop-blur-md border border-white/20 rounded-lg hover:bg-white/10 transition-all duration-300"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 19l-7-7 7-7"
                        />
                    </svg>
                    <span className="font-semibold">Back</span>
                </button>
            </div>

            {/* Hero Section */}
            <div className="relative w-full h-96 md:h-screen max-h-screen overflow-hidden bg-gradient-to-r from-black via-black/50 to-transparent mt-16">
                {/* Background Image */}
                <div className="absolute inset-0">
                    <img
                        src={getThumbnailUrl(video.thumbnail)}
                        alt={video.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                </div>

                {/* Content Overlay */}
                <div className="relative h-full flex items-end md:items-center">
                    <div className="max-w-4xl mx-auto px-6 md:px-12 pb-12 md:pb-0 w-full">
                        {/* Genre Badge */}
                        <div className="mb-6 inline-flex items-center gap-2 bg-red-600/90 px-4 py-2 rounded-full backdrop-blur-sm">
                            <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54h2.75v2.71h4v-2.71h2.75L13.96 12.29z" />
                            </svg>
                            <span className="text-sm font-bold uppercase tracking-wider">
                                {video.genre}
                            </span>
                        </div>

                        {/* Title */}
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black mb-4 leading-tight tracking-tighter drop-shadow-2xl max-w-3xl">
                            {video.title}
                        </h1>

                        {/* Metadata */}
                        <div className="flex flex-wrap items-center gap-4 mb-8 text-sm md:text-base">
                            <div className="flex items-center gap-1">
                                <span className="text-yellow-400">★★★★★</span>
                                <span className="text-gray-300 font-bold">
                                    {video.rating}
                                </span>
                            </div>
                            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                            <span className="text-gray-300">2024</span>
                            <span className="w-1 h-1 bg-gray-400 rounded-full hidden md:block"></span>
                            <span className="text-gray-300 hidden md:block">
                                1h 48m
                            </span>
                        </div>

                        {/* Description */}
                        <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl leading-relaxed">
                            {video.longDescription}
                        </p>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-3 md:gap-4">
                            <Link
                                to={`/watch/${video._id || video.id}`}
                                className="inline-flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
                            >
                                <svg
                                    className="w-6 h-6"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                Play Now
                            </Link>
                            <button className="inline-flex items-center gap-2 px-6 md:px-8 py-3 md:py-4 border-2 border-white hover:bg-white/10 rounded-lg font-bold text-lg transition-all duration-300">
                                <svg
                                    className="w-6 h-6"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                                Add to List
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Section */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-20">
                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                    {/* Left Column */}
                    <div>
                        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6 mb-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <span className="w-1 h-6 bg-red-600 rounded-full"></span>
                                Overview
                            </h3>
                            <p className="text-gray-300 text-base leading-relaxed mb-6">
                                {video.longDescription}
                            </p>

                            {/* Additional Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="border-t border-white/10 pt-4">
                                    <p className="text-gray-400 text-sm mb-1">
                                        Genre
                                    </p>
                                    <p className="text-white font-semibold">
                                        {video.genre}
                                    </p>
                                </div>
                                <div className="border-t border-white/10 pt-4">
                                    <p className="text-gray-400 text-sm mb-1">
                                        Rating
                                    </p>
                                    <p className="text-white font-semibold">
                                        {video.rating}/10
                                    </p>
                                </div>
                                <div className="border-t border-white/10 pt-4">
                                    <p className="text-gray-400 text-sm mb-1">
                                        Year
                                    </p>
                                    <p className="text-white font-semibold">
                                        2024
                                    </p>
                                </div>
                                <div className="border-t border-white/10 pt-4">
                                    <p className="text-gray-400 text-sm mb-1">
                                        Language
                                    </p>
                                    <p className="text-white font-semibold">
                                        English
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div>
                        <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <span className="w-1 h-6 bg-red-600 rounded-full"></span>
                                Share
                            </h3>
                            <p className="text-gray-300 mb-6">
                                Share this amazing content with friends and
                                family
                            </p>
                            <div className="flex gap-3">
                                <button className="w-12 h-12 bg-white/10 hover:bg-red-600 rounded-lg transition-colors flex items-center justify-center font-bold text-lg">
                                    f
                                </button>
                                <button className="w-12 h-12 bg-white/10 hover:bg-red-600 rounded-lg transition-colors flex items-center justify-center font-bold text-lg">
                                    𝕏
                                </button>
                                <button className="w-12 h-12 bg-white/10 hover:bg-red-600 rounded-lg transition-colors flex items-center justify-center">
                                    <svg
                                        className="w-5 h-5"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M19 19H5V5h7V3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cast & Crew Section */}
                <div className="border-t border-white/10 pt-12">
                    <h3 className="text-2xl font-black text-white mb-8 flex items-center gap-3">
                        <span className="w-1 h-8 bg-red-600 rounded-full"></span>
                        More Like This
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <div
                                key={i}
                                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-red-600 transition-colors group cursor-pointer"
                            >
                                <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 group-hover:bg-red-600/20 transition-colors"></div>
                                <div className="p-4">
                                    <p className="text-white font-semibold text-sm truncate">
                                        Similar Video
                                    </p>
                                    <p className="text-gray-400 text-xs mt-1">
                                        2024 • Drama
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoDetailPage;
