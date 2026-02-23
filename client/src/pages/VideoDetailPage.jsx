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
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
            </div>
        );
    }

    if (error || !video) {
        return (
            <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-4">
                        {error || "Video not found"}
                    </h2>
                    <button
                        onClick={() => navigate("/")}
                        className="text-red-500 hover:underline"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Back Button */}
            <div className="max-w-7xl mx-auto px-4 py-6">
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center text-gray-400 hover:text-white transition-colors"
                >
                    <svg
                        className="w-5 h-5 mr-2"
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
                    Back
                </button>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-gray-900 rounded-xl overflow-hidden">
                        <img
                            src={getThumbnailUrl(video.thumbnail)}
                            alt={video.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                console.error(
                                    `Failed to load thumbnail for ${video.title}:`,
                                    getThumbnailUrl(video.thumbnail),
                                );
                                e.target.style.display = "none";
                            }}
                        />
                        <svg
                            className="w-full h-full text-gray-600"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                        </svg>
                        <div className="absolute inset-0 bg-black/20"></div>
                    </div>

                    {/* Details */}
                    <div className="flex flex-col justify-center">
                        <h1 className="text-4xl font-bold mb-4">
                            {video.title}
                        </h1>

                        <div className="flex items-center gap-4 mb-6">
                            <span className="px-3 py-1 bg-red-600 rounded-full text-sm font-medium">
                                {video.genre}
                            </span>
                            <span className="text-yellow-500 text-lg">
                                ★ {video.rating}
                            </span>
                        </div>

                        <p className="text-gray-300 text-lg mb-6">
                            {video.longDescription}
                        </p>

                        <div className="flex gap-4">
                            <Link
                                to={`/watch/${video.id}`}
                                className="inline-flex items-center px-8 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
                            >
                                <svg
                                    className="w-6 h-6 mr-2"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                Play Now
                            </Link>
                            <button className="px-8 py-3 border border-gray-600 hover:border-white rounded-lg font-semibold transition-colors">
                                Add to List
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoDetailPage;
