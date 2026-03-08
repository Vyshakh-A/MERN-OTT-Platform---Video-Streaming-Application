import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = "http://localhost:5000/api";

function VideoPlayerPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, token } = useAuth();
    const [video, setVideo] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [videoStatus, setVideoStatus] = useState("loading");
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [roomTitle, setRoomTitle] = useState("");
    const [creatingRoom, setCreatingRoom] = useState(false);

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
                    { method: "HEAD" },
                );
                console.log(
                    `📡 Stream endpoint response:`,
                    streamTestRes.status,
                );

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

    const handleCreateRoom = () => {
        if (!isAuthenticated) {
            alert("Please log in to create a Watch2Gether room");
            navigate("/login");
            return;
        }
        setShowRoomModal(true);
        setRoomTitle(`${video.title} Watch Party`);
    };

    const handleSubmitRoom = async () => {
        if (!roomTitle.trim()) return;

        setCreatingRoom(true);
        try {
            const response = await fetch(`${API_BASE_URL}/watch2gether/rooms`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    videoId: id,
                    roomTitle: roomTitle.trim(),
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to create room");
            }

            const data = await response.json();
            setShowRoomModal(false);
            setRoomTitle("");
            // Navigate to the room
            navigate(`/watch2gether/room/${data.room._id}`);
        } catch (err) {
            console.error("Error creating room:", err);
            alert(err.message || "Failed to create room. Please try again.");
        } finally {
            setCreatingRoom(false);
        }
    };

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
        console.log("🔍 Debugging info:");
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
                    <h1 className="text-xl font-bold truncate flex-1 text-center">
                        {video.title}
                    </h1>
                    <div className="w-24"></div>
                </div>
            </div>

            {/* Video Player */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
                <div className="relative aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                    {videoStatus === "error" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-black/80 to-black">
                            <div className="text-center">
                                <svg
                                    className="w-16 h-16 mx-auto text-red-500 mb-4 opacity-50"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={1.5}
                                        d="M12 8v4m0 4v.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                <p className="text-red-400 font-bold mb-2 text-lg">
                                    Video Failed to Load
                                </p>
                                <p className="text-gray-400 text-sm mb-4 max-w-md">
                                    An error occurred while loading the video.
                                    Please check your connection and try again.
                                </p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition"
                                >
                                    Retry
                                </button>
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

                {/* Video Info Section */}
                <div className="mt-12">
                    {/* Title & Meta */}
                    <div className="mb-8">
                        <h1 className="text-4xl md:text-5xl font-black mb-4">
                            {video.title}
                        </h1>
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="px-4 py-2 bg-red-600/90 rounded-full text-sm font-bold uppercase tracking-wide">
                                {video.genre}
                            </span>
                            <div className="flex items-center gap-2">
                                <span className="text-yellow-400 text-xl">
                                    ★★★★★
                                </span>
                                <span className="text-gray-300 font-bold">
                                    {video.rating}
                                </span>
                            </div>
                            <span className="text-gray-400">•</span>
                            <span className="text-gray-400">2024</span>
                        </div>
                    </div>

                    {/* Description Card */}
                    <div className="glass rounded-xl p-6 md:p-8 mb-8">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <span className="line-accent"></span>
                            About This Video
                        </h3>
                        <p className="text-gray-300 text-lg leading-relaxed">
                            {video.longDescription}
                        </p>
                    </div>

                    {/* Actions Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {/* Share Card */}
                        <div className="glass rounded-xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <svg
                                    className="w-5 h-5"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Share
                            </h3>
                            <div className="flex gap-3">
                                <button className="flex-1 py-3 bg-white/10 hover:bg-red-600 rounded-lg font-bold transition-colors">
                                    Facebook
                                </button>
                                <button className="flex-1 py-3 bg-white/10 hover:bg-red-600 rounded-lg font-bold transition-colors">
                                    Twitter
                                </button>
                                <button className="flex-1 py-3 bg-white/10 hover:bg-red-600 rounded-lg font-bold transition-colors">
                                    Copy Link
                                </button>
                            </div>
                        </div>

                        {/* Watch2Gether Card */}
                        <div className="glass rounded-xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <svg
                                    className="w-5 h-5"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                </svg>
                                Watch2Gether
                            </h3>
                            <p className="text-gray-300 text-sm mb-4">
                                Create a room to watch this video together with
                                friends in real-time.
                            </p>
                            <button
                                onClick={() => handleCreateRoom()}
                                className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold transition-colors"
                            >
                                Create Room
                            </button>
                        </div>

                        {/* Info Card */}
                        <div className="glass rounded-xl p-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <svg
                                    className="w-5 h-5"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.31-8.86c-1.48-.84-2.319-1.01-2.48-1.45-.11-.23-.05-.63.649-1.51.75-.84.749-2.08.036-2.33-.39-.14-.78-.05-1.06.15-.24.16-.57.49-.57 1.18 0 .36-.29.65-.65.65h-.18C7.4 9 7 8.55 7 8.03c0-1.25.756-2.44 2.064-2.94.613-.24 1.684-.23 2.83.164 1.26.42 2.151 1.34 2.342 2.53.04.25.06.52.06.78 0 1.58-.671 2.33-1.596 2.896-.322.197-.594.415-.594.966 0 .36.29.65.65.65.36 0 .65-.29.65-.65 0-.41.24-.78.605-.99.281-.17.558-.405.558-.73 0-.257-.038-.48-.107-.66zM11.5 17c0 .828-.672 1.5-1.5 1.5s-1.5-.672-1.5-1.5.672-1.5 1.5-1.5 1.5.672 1.5 1.5z" />
                                </svg>
                                Details
                            </h3>
                            <div className="space-y-3 text-sm text-gray-300">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Genre:
                                    </span>
                                    <span className="font-semibold">
                                        {video.genre}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Rating:
                                    </span>
                                    <span className="font-semibold">
                                        {video.rating}/10
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Year:</span>
                                    <span className="font-semibold">2024</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">
                                        Duration:
                                    </span>
                                    <span className="font-semibold">
                                        1h 48m
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Room Creation Modal */}
            {showRoomModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
                        <h3 className="text-xl font-bold mb-4">
                            Create Watch2Gether Room
                        </h3>
                        <div className="mb-4">
                            <label className="block text-sm font-medium mb-2">
                                Room Title
                            </label>
                            <input
                                type="text"
                                value={roomTitle}
                                onChange={(e) => setRoomTitle(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-blue-500"
                                placeholder="Enter room title"
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowRoomModal(false)}
                                className="flex-1 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg transition-colors"
                                disabled={creatingRoom}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmitRoom}
                                className="flex-1 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                                disabled={creatingRoom || !roomTitle.trim()}
                            >
                                {creatingRoom ? "Creating..." : "Create Room"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VideoPlayerPage;
