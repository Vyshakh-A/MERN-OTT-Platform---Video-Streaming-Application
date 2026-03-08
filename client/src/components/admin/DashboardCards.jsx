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
            <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-600/20 border border-red-500 rounded-xl p-6 text-red-400 flex items-start gap-3">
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
                    <p className="font-bold">Error loading dashboard</p>
                    <p className="text-sm opacity-90">{error}</p>
                </div>
            </div>
        );
    }

    const cards = [
        {
            title: "Total Users",
            value: dashboard?.totalUsers || 0,
            icon: (
                <svg
                    className="w-8 h-8"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
            ),
            color: "from-blue-600 to-blue-700",
            accentColor: "bg-blue-600/20",
        },
        {
            title: "Total Videos",
            value: dashboard?.totalVideos || 0,
            icon: (
                <svg
                    className="w-8 h-8"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-6-4l4-4-4-4v8z" />
                </svg>
            ),
            color: "from-green-600 to-green-700",
            accentColor: "bg-green-600/20",
        },
        {
            title: "Total Views",
            value: dashboard?.totalViews || 0,
            icon: (
                <svg
                    className="w-8 h-8"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                </svg>
            ),
            color: "from-purple-600 to-purple-700",
            accentColor: "bg-purple-600/20",
        },
    ];

    return (
        <div className="animate-fadeIn">
            {/* Summary Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {cards.map((card, idx) => (
                    <div
                        key={idx}
                        className={`relative group bg-gradient-to-br ${card.color} rounded-xl p-6 border border-white/10 overflow-hidden transition-all duration-300 hover:border-white/20 hover:shadow-xl hover:shadow-${card.color.split("-")[1]}-500/20`}
                    >
                        {/* Background Gradient Accent */}
                        <div
                            className={`absolute -top-12 -right-12 w-32 h-32 rounded-full ${card.accentColor} blur-3xl opacity-30 group-hover:opacity-50 transition-opacity duration-300`}
                        ></div>

                        <div className="relative z-10">
                            {/* Icon */}
                            <div
                                className={`${card.accentColor} p-4 rounded-lg w-fit mb-4`}
                            >
                                {card.icon}
                            </div>

                            {/* Label */}
                            <p className="text-white/60 text-sm font-medium uppercase tracking-wider mb-1">
                                {card.title}
                            </p>

                            {/* Value */}
                            <p className="text-4xl md:text-5xl font-black text-white">
                                {card.value.toLocaleString()}
                            </p>

                            {/* Trend */}
                            <p className="text-white/40 text-xs mt-3 flex items-center gap-1">
                                <svg
                                    className="w-4 h-4 text-green-400"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414-1.414L13.586 7H12z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                                <span>+12% this month</span>
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Most Watched Video */}
            {dashboard?.mostWatchedVideo && (
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-red-600/50 transition-all duration-300">
                    <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
                        <span className="w-1 h-8 bg-red-600 rounded-full"></span>
                        Most Watched Video
                    </h3>

                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Thumbnail */}
                        {dashboard.mostWatchedVideo.thumbnail && (
                            <div className="md:w-56 flex-shrink-0">
                                <img
                                    src={dashboard.mostWatchedVideo.thumbnail}
                                    alt="most watched"
                                    className="w-full aspect-video object-cover rounded-xl shadow-xl ring-1 ring-white/10"
                                />
                            </div>
                        )}

                        {/* Content */}
                        <div className="flex-1">
                            <h4 className="text-2xl font-bold text-white mb-4">
                                {dashboard.mostWatchedVideo.title}
                            </h4>

                            <div className="grid grid-cols-2 gap-6 mb-6">
                                <div>
                                    <p className="text-gray-400 text-sm uppercase tracking-wide mb-1">
                                        Genre
                                    </p>
                                    <p className="text-xl font-semibold text-white">
                                        {dashboard.mostWatchedVideo.genre}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-sm uppercase tracking-wide mb-1">
                                        Views
                                    </p>
                                    <p className="text-3xl font-black text-red-500">
                                        {(
                                            dashboard.mostWatchedVideo
                                                .viewCount || 0
                                        ).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            {/* Stats Bar */}
                            <div className="bg-white/5 rounded-lg p-4">
                                <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">
                                    Engagement
                                </p>
                                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-red-600 to-red-500"
                                        style={{ width: "75%" }}
                                    ></div>
                                </div>
                                <p className="text-xs text-gray-400 mt-2">
                                    75% audience retention
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DashboardCards;
