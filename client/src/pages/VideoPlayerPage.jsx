import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:5000/api";

function VideoPlayerPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [video, setVideo] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [videoStatus, setVideoStatus] = useState("loading");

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
                
                // Test stream endpoint
                console.log("📺 Testing stream endpoint...");
                const streamTestRes = await fetch(
                    `${API_BASE_URL}/videos/stream/${id}`,
                    { method: "HEAD" }
                );
                console.log(`📡 Stream endpoint response:`, streamTestRes.status);
                
                setError(null);
            } catch (err) {
                console.error("❌ Error fetching video:", err);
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

    if (!video) {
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

    const handleVideoError = (e) => {
        const errorCode = e.target.error?.code;
        const errorMessages = {
            1: "ABORTED - Video loading was aborted",
            2: "NETWORK - Network error occurred (check server is running)",
            3: "DECODE - Video decoding failed (file may be corrupted or wrong format)",
            4: "UNSUPPORTED - Video format not supported or file not found (check videoUrl in database)",
        };
        
        const msg = errorMessages[errorCode] || "Unknown error";
        console.error(`❌ Video Error [Code: ${errorCode}]:`, msg);
        console.error("📍 Stream URL:", `${API_BASE_URL}/videos/stream/${id}`);
        console.error("📊 Full error:", e.target.error);
        
        // Additional debugging
        console.log("🔍 Debugging info:")
        console.log("  - Video ID:", id);
        console.log("  - API Base URL:", API_BASE_URL);
        console.log("  - Video Title:", video?.title);
        console.log("  - Video URL from DB:", video?.videoUrl);
        
        setVideoStatus("error");
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Header */}
            <div className="bg-gray-900 py-4">
                <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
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
                        Back to Details
                    </button>
                    <h1 className="text-xl font-semibold truncate">
                        {video.title}
                    </h1>
                    <div className="w-24"></div>
                </div>
            </div>

            {/* Video Player */}
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="relative aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
                    {videoStatus === "error" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                            <div className="text-center">
                                <p className="text-red-500 mb-2">❌ Video failed to load</p>
                                <p className="text-gray-400 text-sm mb-4">
                                    Check browser console for details
                                </p>
                                <p className="text-gray-500 text-xs">
                                    Make sure: <br />
                                    1. Server is running on port 5000 <br />
                                    2. Video file exists in database with correct path <br />
                                    3. isPublished is true
                                </p>
                            </div>
                        </div>
                    )}
                    <video
                        className="w-full h-full"
                        controls
                        autoPlay
                        src={`${API_BASE_URL}/videos/stream/${id}`}
                        onLoadStart={() => {
                            console.log("▶️ Video loading started...");
                            setVideoStatus("loading");
                        }}
                        onCanPlay={() => {
                            console.log("✅ Video can play");
                            setVideoStatus("playing");
                        }}
                        onError={handleVideoError}
                        onLoadedMetadata={() => {
                            console.log("📹 Video metadata loaded");
                        }}
                    >
                        Your browser does not support the video tag.
                    </video>
                </div>

                {/* Video Info */}
                <div className="mt-8">
                    <h1 className="text-3xl font-bold mb-2">{video.title}</h1>
                    <div className="flex items-center gap-4 mb-4">
                        <span className="px-3 py-1 bg-red-600 rounded-full text-sm font-medium">
                            {video.genre}
                        </span>
                        <span className="text-yellow-500 text-lg">
                            ★ {video.rating}
                        </span>
                    </div>
                    <p className="text-gray-300 text-lg">
                        {video.longDescription}
                    </p>
                    
                    {/* Debug Info */}
                    <div className="mt-6 p-4 bg-gray-900 rounded text-xs text-gray-400">
                        <p>📌 Debug Info:</p>
                        <p>Video ID: {id}</p>
                        <p>Video URL from DB: {video?.videoUrl}</p>
                        <p>Stream URL: {API_BASE_URL}/videos/stream/{id}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoPlayerPage;

