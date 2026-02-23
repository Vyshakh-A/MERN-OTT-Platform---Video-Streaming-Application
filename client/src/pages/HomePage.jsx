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

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                setIsLoading(true);
                const response = await fetch(`${API_BASE_URL}/videos`);
                if (!response.ok) {
                    throw new Error("Failed to fetch videos");
                }
                const data = await response.json();
                setVideos(data.data || []);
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
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Hero Section */}
            <div className="relative h-96 bg-gradient-to-b from-red-900 to-gray-950">
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                        <h1 className="text-5xl font-bold mb-4">StreamTube</h1>
                        <p className="text-xl text-gray-300">
                            Unlimited movies, TV shows, and more
                        </p>
                    </div>
                </div>
            </div>

            {/* Video Grid */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                <h2 className="text-2xl font-semibold mb-6">Trending Now</h2>

                {/* Loading State */}
                {isLoading && (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="bg-red-900/20 border border-red-500 rounded-lg p-4 text-red-400 mb-6">
                        Error loading videos: {error}
                    </div>
                )}

                {/* Videos Grid */}
                {!isLoading && videos.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                        {videos.map((video) => (
                            <Link
                                to={`/video/${video._id || video.id}`}
                                key={video._id || video.id}
                                className="group bg-gray-900 rounded-lg overflow-hidden hover:scale-105 transition-transform duration-300"
                            >
                                <div className="relative aspect-video bg-gray-800">
                                    <img
                                        src={getThumbnailUrl(video.thumbnail)}
                                        alt={video.title}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            console.error(
                                                `Failed to load thumbnail for ${video.title}:`,
                                                getThumbnailUrl(
                                                    video.thumbnail,
                                                ),
                                            );
                                            e.target.style.display = "none";
                                            // Track failed thumbnails
                                            setFailedThumbnails((prev) =>
                                                new Set(prev).add(
                                                    video._id || video.id,
                                                ),
                                            );
                                        }}
                                    />
                                    {(failedThumbnails.has(
                                        video._id || video.id,
                                    ) ||
                                        !video.thumbnail) && (
                                        <svg
                                            className="absolute inset-0 w-full h-full text-gray-600"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                                        </svg>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <svg
                                            className="w-16 h-16 text-white"
                                            fill="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-semibold text-lg mb-1 truncate">
                                        {video.title}
                                    </h3>
                                    <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                                        {video.shortDescription}
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-yellow-500 text-sm">
                                            ★ {video.rating}
                                        </span>
                                        <span className="text-gray-500 text-xs">
                                            {video.genre}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && videos.length === 0 && !error && (
                    <div className="text-center py-12">
                        <p className="text-gray-400 text-lg">
                            No videos available
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default HomePage;
