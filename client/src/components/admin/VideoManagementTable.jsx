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
        <div>
            {error && (
                <div className="bg-red-900 bg-opacity-50 border border-red-500 rounded-lg p-4 text-red-200 mb-6">
                    {error}
                </div>
            )}

            {/* Create Video Section */}
            <div className="mb-8">
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold transition"
                >
                    {showForm ? "Cancel" : "Add New Video"}
                </button>

                {showForm && (
                    <form
                        onSubmit={handleCreateVideo}
                        className="mt-6 bg-gray-800 border border-gray-700 rounded-lg p-6"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400"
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
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white placeholder-gray-400 md:col-span-2"
                            />
                            <select
                                value={formData.rating}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        rating: e.target.value,
                                    })
                                }
                                className="bg-gray-700 border border-gray-600 rounded px-4 py-2 text-white"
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
                            className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
                        >
                            {submitting ? "Creating..." : "Create Video"}
                        </button>
                    </form>
                )}
            </div>

            {/* Videos Table */}
            <div className="overflow-x-auto bg-gray-800 border border-gray-700 rounded-lg">
                <table className="w-full">
                    <thead className="bg-gray-700">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold">
                                Title
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold">
                                Genre
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold">
                                Views
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold">
                                Status
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {videos.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="px-6 py-8 text-center text-gray-400"
                                >
                                    No videos yet
                                </td>
                            </tr>
                        ) : (
                            videos.map((video) => (
                                <tr
                                    key={video._id}
                                    className="border-t border-gray-700 hover:bg-gray-700 transition"
                                >
                                    <td className="px-6 py-4">{video.title}</td>
                                    <td className="px-6 py-4">{video.genre}</td>
                                    <td className="px-6 py-4">
                                        {video.viewCount}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-3 py-1 rounded text-sm font-semibold ${
                                                video.isPublished
                                                    ? "bg-green-900 bg-opacity-50 text-green-300"
                                                    : "bg-yellow-900 bg-opacity-50 text-yellow-300"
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
                                                className={`px-3 py-1 rounded text-sm font-semibold transition ${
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
                                                className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm font-semibold transition"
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
