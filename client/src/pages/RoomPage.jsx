import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import EmojiBar from "../components/EmojiBar";
import FloatingEmojiLayer from "../components/FloatingEmojiLayer";
import LiveIndicator from "../components/LiveIndicator";

const API_BASE_URL = "http://localhost:5000/api";

const RoomPage = () => {
    const { roomId } = useParams();
    const { user } = useAuth();
    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [socket, setSocket] = useState(null);
    const [userCount, setUserCount] = useState(0);
    const [emojis, setEmojis] = useState([]);
    const [currentTime, setCurrentTime] = useState(0);
    const [videoStatus, setVideoStatus] = useState("loading");
    const videoRef = useRef(null);

    useEffect(() => {
        fetchRoom();
    }, [roomId]);

    const fetchRoom = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/watch2gether/rooms/${roomId}`,
            );
            if (!response.ok) {
                throw new Error("Failed to fetch room");
            }
            const data = await response.json();
            setRoom(data.room);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const newSocket = io("http://localhost:5000");
        setSocket(newSocket);

        // Join room with actual user data
        newSocket.emit("join_room", {
            roomId,
            userId: user?.id,
            username: user?.name || "Anonymous",
        });

        // Listen for user count updates
        newSocket.on("user_count_update", (data) => {
            console.log("📊 User count updated:", data.count);
            setUserCount(data.count);
        });

        // Listen for emoji reactions from other users
        newSocket.on("receive_emoji", (data) => {
            console.log("😊 Received emoji:", data);
            setEmojis((prev) => [...prev, data]);

            // Remove emoji after animation completes
            setTimeout(() => {
                setEmojis((prev) =>
                    prev.filter((emoji) => emoji.timestamp !== data.timestamp),
                );
            }, 3000);
        });

        // Cleanup: disconnect socket when component unmounts or roomId changes
        return () => {
            console.log("🔌 Disconnecting socket");
            newSocket.disconnect();
        };
    }, [roomId, user?.id, user?.name]);

    const handleEmojiClick = (emoji) => {
        if (!socket) {
            console.log("⚠️ Socket not connected yet");
            return;
        }

        console.log("😊 Emitting emoji:", emoji);

        // Immediately add emoji to local state (optimistic update)
        const localEmoji = {
            emoji,
            userId: user?.id,
            timestamp: Date.now(),
        };
        setEmojis((prev) => [...prev, localEmoji]);
        console.log("📝 Added local emoji to state:", localEmoji);

        // Also send to other users via socket
        socket.emit("send_emoji", { roomId, emoji });
        console.log("📤 Sent emoji to server for broadcasting");

        // Remove emoji after animation
        setTimeout(() => {
            setEmojis((prev) => {
                const filtered = prev.filter(
                    (e) => e.timestamp !== localEmoji.timestamp,
                );
                console.log("🗑️ Removed emoji from state");
                return filtered;
            });
        }, 3000);
    };

    const handleVideoError = (e) => {
        const errorCode = e.target.error?.code;
        const errorMessages = {
            1: "ABORTED - Video loading was aborted",
            2: "NETWORK - Network error occurred (check server is running)",
            3: "DECODE - Video decoding failed (file may be corrupted or wrong format)",
            4: "UNSUPPORTED - Video format not supported or file not found",
        };

        const msg = errorMessages[errorCode] || "Unknown error";
        console.error(`❌ Video Error [Code: ${errorCode}]:`, msg);
        console.error(
            "📍 Stream URL:",
            `${API_BASE_URL}/videos/stream/${room?.videoId?._id}`,
        );
        console.error("📊 Full error:", e.target.error);

        setVideoStatus("error");
    };

    const calculateLiveTime = () => {
        if (!room) return 0;
        const now = new Date();
        const startTime = new Date(room.roomStartTime);
        const elapsedTime = Math.floor((now - startTime) / 1000); // seconds

        // Cap live time at video duration
        if (videoRef.current && videoRef.current.duration) {
            console.log(
                `⏱️ Live time: ${elapsedTime}s, Video duration: ${videoRef.current.duration}s`,
            );
            return Math.min(elapsedTime, videoRef.current.duration);
        }
        return elapsedTime;
    };

    const jumpToLive = () => {
        const liveTime = calculateLiveTime();
        setCurrentTime(liveTime);
        if (videoRef.current) {
            videoRef.current.currentTime = liveTime;
        }
    };

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(calculateLiveTime());
        }, 1000);
        return () => clearInterval(interval);
    }, [room]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="text-xl">Loading room...</div>
            </div>
        );
    }

    if (error || !room) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="text-xl text-red-500">
                    Error: {error || "Room not found"}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white relative">
            <div className="flex flex-col lg:flex-row">
                {/* Main video section */}
                <div className="flex-1 relative">
                    {videoStatus === "error" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-black/80 to-black z-10">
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
                                <p className="text-gray-400 text-sm">
                                    Check console for details
                                </p>
                            </div>
                        </div>
                    )}
                    <video
                        ref={videoRef}
                        src={`${API_BASE_URL}/videos/stream/${room?.videoId?._id}`}
                        controls
                        className="w-full h-auto max-h-screen"
                        onLoadStart={() => {
                            console.log("▶️ Video loading started...");
                            setVideoStatus("loading");
                        }}
                        onCanPlay={() => {
                            console.log("✅ Video can play");
                            setVideoStatus("playing");
                        }}
                        onTimeUpdate={(e) =>
                            setCurrentTime(e.target.currentTime)
                        }
                        onError={handleVideoError}
                        onLoadedMetadata={() => {
                            console.log("📹 Video metadata loaded");
                        }}
                    >
                        Your browser does not support the video tag.
                    </video>
                    <FloatingEmojiLayer emojis={emojis} />
                </div>

                {/* Right sidebar */}
                <div className="lg:w-80 bg-gray-800 p-4 flex flex-col">
                    <div className="mb-4">
                        <h2 className="text-xl font-bold mb-2">
                            {room.roomTitle}
                        </h2>
                        <p className="text-gray-400">
                            Host: {room.hostId.name}
                        </p>
                        <p className="text-gray-400">Users: {userCount}</p>
                    </div>

                    <LiveIndicator
                        currentTime={currentTime}
                        onJumpToLive={jumpToLive}
                    />

                    <div className="mt-auto">
                        <EmojiBar onEmojiClick={handleEmojiClick} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoomPage;
