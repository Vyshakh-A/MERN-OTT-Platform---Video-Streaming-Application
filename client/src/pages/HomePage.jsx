import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_BASE_URL = "http://localhost:5000/api";

const getThumbnailUrl = (thumbnail) => {
    // Extract just the filename if it's a full path
    const filename = thumbnail.includes("/")
        ? thumbnail.split("/").pop()
        : thumbnail;
    return `http://localhost:5000/uploads/thumbnails/${filename}`;
};

function HomePage() {
    const [videos, setVideos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [failedThumbnails, setFailedThumbnails] = useState(new Set());
    const [featuredVideo, setFeaturedVideo] = useState(null);

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                setIsLoading(true);
                const response = await fetch(`${API_BASE_URL}/videos`);
                if (!response.ok) {
                    throw new Error("Failed to fetch videos");
                }
                const data = await response.json();
                const videoList = data.data || [];
                setVideos(videoList);
                // Set first video as featured
                if (videoList.length > 0) {
                    setFeaturedVideo(videoList[0]);
                }
                setError(null);
            } catch (err) {
                setError(err.message);
                setVideos([]);
            } finally {
                setIsLoading(false);
            }
        };
        fetchVideos();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-black via-black to-zinc-900 text-white">
            {/* Hero Banner */}
            {featuredVideo && (
                <div className="relative w-full h-dvh max-h-screen overflow-hidden mt-16">
                    {/* Background Image with Gradient Overlay */}
                    <div className="absolute inset-0">
                        <img
                            src={getThumbnailUrl(featuredVideo.thumbnail)}
                            alt={featuredVideo.title}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
                    </div>

                    {/* Hero Content */}
                    <div className="relative h-full flex items-center">
                        <div className="max-w-4xl mx-auto px-6 md:px-12 w-full">
                            {/* Logo/Badge */}
                            <div className="mb-6 inline-block">
                                <div className="inline-flex items-center gap-2 bg-red-600 px-4 py-2 rounded-full">
                                    <svg
                                        className="w-5 h-5"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                    <span className="text-sm font-bold uppercase">
                                        Featured
                                    </span>
                                </div>
                            </div>

                            {/* Title */}
                            <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight tracking-tighter drop-shadow-2xl max-w-3xl">
                                {featuredVideo.title}
                            </h1>

                            {/* Metadata Row */}
                            <div className="flex flex-wrap items-center gap-4 mb-8 text-sm md:text-base">
                                <div className="flex items-center gap-2">
                                    <span className="text-yellow-400">
                                        ★★★★★
                                    </span>
                                    <span className="text-gray-300">
                                        {featuredVideo.rating}
                                    </span>
                                </div>
                                <span className="text-gray-400">•</span>
                                <span className="px-3 py-1 bg-red-600/80 rounded-full font-semibold">
                                    {featuredVideo.genre}
                                </span>
                                <span className="text-gray-400">•</span>
                                <span className="text-gray-300">2024</span>
                            </div>

                            {/* Description */}
                            <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl leading-relaxed">
                                {featuredVideo.longDescription ||
                                    featuredVideo.shortDescription}
                            </p>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-4">
                                <Link
                                    to={`/watch/${featuredVideo._id || featuredVideo.id}`}
                                    className="inline-flex items-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-700 rounded-lg font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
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
                                <Link
                                    to={`/video/${featuredVideo._id || featuredVideo.id}`}
                                    className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white hover:bg-white/10 rounded-lg font-bold text-lg transition-all duration-300"
                                >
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
                                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                    More Info
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Content Section */}
            <div className="relative -mt-32 pb-12 px-6 md:px-12">
                {/* Trending Row */}
                {!isLoading && videos.length > 0 && (
                    <div className="mb-16">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl md:text-4xl font-black">
                                Trending Now
                            </h2>
                            <Link
                                to="/"
                                className="text-red-500 hover:text-red-400 font-bold transition"
                            >
                                Explore All →
                            </Link>
                        </div>
                        <VideoRow videos={videos.slice(0, 6)} />
                    </div>
                )}

                {/* Recommended Row */}
                {!isLoading && videos.length > 6 && (
                    <div className="mb-16">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl md:text-4xl font-black">
                                Recommended For You
                            </h2>
                            <Link
                                to="/"
                                className="text-red-500 hover:text-red-400 font-bold transition"
                            >
                                Explore All →
                            </Link>
                        </div>
                        <VideoRow videos={videos.slice(6)} />
                    </div>
                )}

                {/* Loading State */}
                {isLoading && (
                    <div className="flex justify-center items-center py-24">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-600 border-t-transparent"></div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-900/20 border border-red-500 rounded-xl p-6 text-red-400 mb-6">
                        <h3 className="font-bold mb-2">Error Loading Videos</h3>
                        <p>{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && videos.length === 0 && !error && (
                    <div className="text-center py-24">
                        <svg
                            className="w-20 h-20 mx-auto text-gray-700 mb-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                            />
                        </svg>
                        <p className="text-gray-400 text-xl">
                            No videos available
                        </p>
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="border-t border-white/10 py-12 px-6 md:px-12 mt-20">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                    <div>
                        <h4 className="font-bold text-white mb-4">Company</h4>
                        <ul className="space-y-2 text-gray-400 text-sm">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    About Us
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Careers
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Press
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-white mb-4">Support</h4>
                        <ul className="space-y-2 text-gray-400 text-sm">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Help Center
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Contact Us
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Status
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-white mb-4">Legal</h4>
                        <ul className="space-y-2 text-gray-400 text-sm">
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Privacy
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Terms
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#"
                                    className="hover:text-white transition"
                                >
                                    Cookies
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-white mb-4">Follow</h4>
                        <div className="flex gap-4">
                            <a
                                href="#"
                                className="w-10 h-10 bg-white/10 rounded-full hover:bg-red-600 transition flex items-center justify-center"
                            >
                                <span className="text-sm font-bold">f</span>
                            </a>
                            <a
                                href="#"
                                className="w-10 h-10 bg-white/10 rounded-full hover:bg-red-600 transition flex items-center justify-center"
                            >
                                <span className="text-sm font-bold">𝕏</span>
                            </a>
                            <a
                                href="#"
                                className="w-10 h-10 bg-white/10 rounded-full hover:bg-red-600 transition flex items-center justify-center"
                            >
                                <span className="text-sm font-bold">▶</span>
                            </a>
                        </div>
                    </div>
                </div>
                <div className="border-t border-white/10 pt-8 text-center text-gray-500 text-sm">
                    <p>&copy; 2024 StreamTube. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}

// Video Row Component
function VideoRow({ videos }) {
    const [failedThumbnails, setFailedThumbnails] = useState(new Set());

    return (
        <div className="relative">
            <div className="flex gap-4 overflow-x-auto pb-4 scroll-smooth [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-white/5 [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full">
                {videos.map((video) => (
                    <Link
                        to={`/video/${video._id || video.id}`}
                        key={video._id || video.id}
                        className="flex-none w-56 group"
                    >
                        <div className="relative aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden shadow-lg transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-red-500/20">
                            <img
                                src={getThumbnailUrl(video.thumbnail)}
                                alt={video.title}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                onError={(e) => {
                                    e.target.style.display = "none";
                                    setFailedThumbnails((prev) =>
                                        new Set(prev).add(
                                            video._id || video.id,
                                        ),
                                    );
                                }}
                            />
                            {(failedThumbnails.has(video._id || video.id) ||
                                !video.thumbnail) && (
                                <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                                    <svg
                                        className="w-12 h-12 text-gray-500"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54h2.75v2.71h4v-2.71h2.75L13.96 12.29z" />
                                    </svg>
                                </div>
                            )}
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-white text-sm line-clamp-2 mb-1">
                                            {video.title}
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-yellow-400 text-xs">
                                                ★ {video.rating}
                                            </span>
                                            <span className="text-gray-300 text-xs">
                                                {video.genre}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <button className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2">
                                    <svg
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M8 5v14l11-7z" />
                                    </svg>
                                    Play
                                </button>
                            </div>
                        </div>
                        {/* Card Footer Info */}
                        <div className="mt-3">
                            <p className="text-gray-300 font-semibold text-sm line-clamp-1">
                                {video.title}
                            </p>
                            <p className="text-gray-500 text-xs mt-1 line-clamp-1">
                                {video.shortDescription}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default HomePage;
