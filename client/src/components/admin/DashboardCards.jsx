import { useEffect, useState } from "react";

/**
 * DashboardCards Component
 * Displays summary statistics in card format
 *
 * Shows:
 * - Total Users
 * - Total Videos
 * - Total Views
 * - Most Watched Video
 *
 * API: GET /api/admin/dashboard
 */
function DashboardCards({ token }) {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/dashboard",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (!response.ok) {
                throw new Error("Failed to fetch dashboard data");
            }

            const data = await response.json();
            setDashboard(data.data);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Dashboard error:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-gray-400">Loading dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-900 bg-opacity-50 border border-red-500 rounded-lg p-4 text-red-200">
                Error loading dashboard: {error}
            </div>
        );
    }

    const cards = [
        {
            title: "Total Users",
            value: dashboard?.totalUsers || 0,
            bgColor: "bg-blue-900 bg-opacity-50",
            borderColor: "border-blue-500",
        },
        {
            title: "Total Videos",
            value: dashboard?.totalVideos || 0,
            bgColor: "bg-green-900 bg-opacity-50",
            borderColor: "border-green-500",
        },
        {
            title: "Total Views",
            value: dashboard?.totalViews || 0,
            bgColor: "bg-purple-900 bg-opacity-50",
            borderColor: "border-purple-500",
        },
    ];

    return (
        <div>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {cards.map((card, idx) => (
                    <div
                        key={idx}
                        className={`${card.bgColor} border ${card.borderColor} rounded-lg p-6`}
                    >
                        <h3 className="text-gray-300 text-sm font-semibold mb-2">
                            {card.title}
                        </h3>
                        <p className="text-4xl font-bold text-white">
                            {card.value.toLocaleString()}
                        </p>
                    </div>
                ))}
            </div>

            {/* Most Watched Video */}
            {dashboard?.mostWatchedVideo && (
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                    <h3 className="text-xl font-bold mb-4">
                        Most Watched Video
                    </h3>
                    <div className="flex gap-6">
                        {dashboard.mostWatchedVideo.thumbnail && (
                            <img
                                src={dashboard.mostWatchedVideo.thumbnail}
                                alt="most watched"
                                className="w-40 h-24 object-cover rounded"
                            />
                        )}
                        <div>
                            <h4 className="text-lg font-semibold mb-2">
                                {dashboard.mostWatchedVideo.title}
                            </h4>
                            <p className="text-gray-400 mb-2">
                                Genre: {dashboard.mostWatchedVideo.genre}
                            </p>
                            <p className="text-blue-400 font-semibold">
                                {dashboard.mostWatchedVideo.viewCount} views
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DashboardCards;
