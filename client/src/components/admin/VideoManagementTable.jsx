import { useEffect, useState } from "react";

/**
 * VideoManagementTable Component
 * Displays all videos with management options
 *
 * Features:
 * - List all videos (title, genre, published status)
 * - Toggle publish/unpublish
 * - Delete video
 * - Create new video
 *
 * APIs:
 * - GET /api/admin/videos
 * - POST /api/admin/videos
 * - DELETE /api/admin/videos/:id
 * - PATCH /api/admin/videos/:id/publish
 */
function VideoManagementTable({ token }) {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        shortDescription: "",
        longDescription: "",
        genre: "",
        rating: "PG",
        thumbnail: "",
        videoUrl: "",
        duration: 0,
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchVideos();
    }, []);

    const fetchVideos = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/videos",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (!response.ok) {
                throw new Error("Failed to fetch videos");
            }

            const data = await response.json();
            setVideos(data.data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Videos error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateVideo = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/videos",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(formData),
                },
            );

            if (!response.ok) {
                throw new Error("Failed to create video");
            }

            const data = await response.json();
            setVideos([data.data, ...videos]);
            setFormData({
                title: "",
                shortDescription: "",
                longDescription: "",
                genre: "",
                rating: "PG",
                thumbnail: "",
                videoUrl: "",
                duration: 0,
            });
            setShowForm(false);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Create error:", err);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteVideo = async (videoId) => {
        if (!confirm("Are you sure you want to delete this video?")) return;

        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/videos/${videoId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (!response.ok) {
                throw new Error("Failed to delete video");
            }

            setVideos(videos.filter((v) => v._id !== videoId));
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Delete error:", err);
        }
    };

    const handleTogglePublish = async (videoId, currentStatus) => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/admin/videos/${videoId}/publish`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ isPublished: !currentStatus }),
                },
            );

            if (!response.ok) {
                throw new Error("Failed to update publish status");
            }

            const data = await response.json();
            setVideos(videos.map((v) => (v._id === videoId ? data.data : v)));
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Toggle error:", err);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-gray-400">Loading videos...</div>
            </div>
        );
    }

    return (
        <div className="animate-fadeIn">
            {error && (
                <div className="bg-red-600/20 border border-red-500 rounded-xl p-6 text-red-400 mb-8 flex items-start gap-3">
                    <svg
                        className="w-6 h-6 flex-shrink-0 mt-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clipRule="evenodd"
                        />
                    </svg>
                    <div>
                        <p className="font-bold">{error}</p>
                    </div>
                </div>
            )}

            {/* Create Video Section */}
            <div className="mb-8">
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 px-6 py-3 rounded-lg font-bold uppercase tracking-wider transition-all duration-300 inline-flex items-center gap-2"
                >
                    <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                    </svg>
                    {showForm ? "Cancel" : "Add New Video"}
                </button>

                {showForm && (
                    <form
                        onSubmit={handleCreateVideo}
                        className="mt-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <input
                                type="text"
                                placeholder="Title"
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        title: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Genre"
                                value={formData.genre}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        genre: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                                required
                            />
                            <textarea
                                placeholder="Short Description"
                                value={formData.shortDescription}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        shortDescription: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Thumbnail URL"
                                value={formData.thumbnail}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        thumbnail: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Video URL"
                                value={formData.videoUrl}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        videoUrl: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Duration (seconds)"
                                value={formData.duration}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        duration: parseInt(e.target.value) || 0,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                            />
                            <textarea
                                placeholder="Long Description"
                                value={formData.longDescription}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        longDescription: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition md:col-span-2"
                            />
                            <select
                                value={formData.rating}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        rating: e.target.value,
                                    })
                                }
                                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-red-600 focus:bg-white/10 transition"
                            >
                                <option value="G">G</option>
                                <option value="PG">PG</option>
                                <option value="PG-13">PG-13</option>
                                <option value="R">R</option>
                                <option value="NC-17">NC-17</option>
                            </select>
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 px-6 py-3 rounded-lg font-bold disabled:cursor-not-allowed transition"
                        >
                            {submitting ? "Creating..." : "Create Video"}
                        </button>
                    </form>
                )}
            </div>

            {/* Videos Table */}
            <div className="overflow-x-auto bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
                <table className="w-full">
                    <thead className="bg-white/10 border-b border-white/10">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                                Title
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                                Genre
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                                Views
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-black uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {videos.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="px-6 py-12 text-center text-gray-400"
                                >
                                    <svg
                                        className="w-12 h-12 mx-auto mb-3 opacity-50"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"
                                        />
                                    </svg>
                                    No videos yet
                                </td>
                            </tr>
                        ) : (
                            videos.map((video) => (
                                <tr
                                    key={video._id}
                                    className="border-t border-white/5 hover:bg-white/5 transition"
                                >
                                    <td className="px-6 py-4 font-semibold">
                                        {video.title}
                                    </td>
                                    <td className="px-6 py-4 text-gray-300">
                                        {video.genre}
                                    </td>
                                    <td className="px-6 py-4 font-bold text-red-500">
                                        {video.viewCount}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide transition ${
                                                video.isPublished
                                                    ? "bg-green-600/30 text-green-300 border border-green-500/50"
                                                    : "bg-yellow-600/30 text-yellow-300 border border-yellow-500/50"
                                            }`}
                                        >
                                            {video.isPublished
                                                ? "Published"
                                                : "Draft"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() =>
                                                    handleTogglePublish(
                                                        video._id,
                                                        video.isPublished,
                                                    )
                                                }
                                                className={`px-3 py-2 rounded-lg text-xs font-bold transition ${
                                                    video.isPublished
                                                        ? "bg-yellow-600 hover:bg-yellow-700"
                                                        : "bg-green-600 hover:bg-green-700"
                                                }`}
                                            >
                                                {video.isPublished
                                                    ? "Unpublish"
                                                    : "Publish"}
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleDeleteVideo(video._id)
                                                }
                                                className="px-3 py-2 bg-red-600/80 hover:bg-red-700 rounded-lg text-xs font-bold transition"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default VideoManagementTable;
