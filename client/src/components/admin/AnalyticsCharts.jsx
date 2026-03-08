import { useEffect, useState } from "react";

/**
 * AnalyticsCharts Component
 * Displays video analytics in visual format
 *
 * Shows:
 * - View count per video (bar-like visualization)
 * - Average watch time
 * - Completion rates
 *
 * API: GET /api/admin/analytics
 *
 * Note: Using custom bar visualization instead of external libraries
 * Production: Use Chart.js, Recharts, or similar
 */
function AnalyticsCharts({ token }) {
    const [analytics, setAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/analytics",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (!response.ok) {
                throw new Error("Failed to fetch analytics");
            }

            const data = await response.json();
            setAnalytics(data.data || []);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error("Analytics error:", err);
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
                    <p className="font-bold">Error loading analytics</p>
                    <p className="text-sm opacity-90">{error}</p>
                </div>
            </div>
        );
    }

    const maxViews = Math.max(...analytics.map((a) => a.viewCount || 0), 1);
    const maxCompletionRate = 100;

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 border border-white/10">
                    <p className="text-white/60 text-sm uppercase tracking-wider mb-2">
                        Videos Tracked
                    </p>
                    <p className="text-4xl font-black text-white">
                        {analytics.length}
                    </p>
                    <p className="text-blue-200 text-xs mt-3">Active content</p>
                </div>
                <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-6 border border-white/10">
                    <p className="text-white/60 text-sm uppercase tracking-wider mb-2">
                        Total Views
                    </p>
                    <p className="text-4xl font-black text-white">
                        {analytics
                            .reduce((sum, a) => sum + (a.viewCount || 0), 0)
                            .toLocaleString()}
                    </p>
                    <p className="text-red-200 text-xs mt-3">
                        All videos combined
                    </p>
                </div>
                <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 border border-white/10">
                    <p className="text-white/60 text-sm uppercase tracking-wider mb-2">
                        Avg Completion
                    </p>
                    <p className="text-4xl font-black text-white">
                        {analytics.length > 0
                            ? (
                                  analytics.reduce(
                                      (sum, a) => sum + (a.completionRate || 0),
                                      0,
                                  ) / analytics.length
                              ).toFixed(1)
                            : 0}
                        %
                    </p>
                    <p className="text-green-200 text-xs mt-3">
                        Audience retention
                    </p>
                </div>
                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 border border-white/10">
                    <p className="text-white/60 text-sm uppercase tracking-wider mb-2">
                        Avg Watch Time
                    </p>
                    <p className="text-4xl font-black text-white">
                        {analytics.length > 0
                            ? Math.floor(
                                  analytics.reduce(
                                      (sum, a) => sum + (a.avgWatchTime || 0),
                                      0,
                                  ) / analytics.length,
                              )
                            : 0}
                        s
                    </p>
                    <p className="text-purple-200 text-xs mt-3">
                        Average per video
                    </p>
                </div>
            </div>

            {/* Views Per Video */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8">
                <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <span className="w-1 h-8 bg-red-600 rounded-full"></span>
                    Views Per Video
                </h3>

                {analytics.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">
                        No analytics data available
                    </p>
                ) : (
                    <div className="space-y-6">
                        {analytics.map((video) => (
                            <div key={video._id || video.title}>
                                <div className="flex justify-between mb-3">
                                    <span className="font-bold text-white">
                                        {video.title}
                                    </span>
                                    <span className="text-red-500 font-black text-lg">
                                        {video.viewCount.toLocaleString()} views
                                    </span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-red-600 to-red-400 h-full transition-all duration-500"
                                        style={{
                                            width: `${
                                                (video.viewCount / maxViews) *
                                                100
                                            }%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Completion Rates */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8">
                <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <span className="w-1 h-8 bg-green-600 rounded-full"></span>
                    Completion Rates
                </h3>

                {analytics.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">
                        No analytics data available
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {analytics.map((video) => (
                            <div
                                key={video._id || video.title}
                                className="bg-white/5 border border-white/10 rounded-lg p-4"
                            >
                                <div className="flex justify-between mb-3">
                                    <span className="font-semibold text-white">
                                        {video.title}
                                    </span>
                                    <span className="text-green-400 font-bold">
                                        {video.completionRate?.toFixed(1) || 0}%
                                    </span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-green-600 to-green-400 h-full transition-all duration-500"
                                        style={{
                                            width: `${video.completionRate || 0}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Average Watch Time */}
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-8">
                <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <span className="w-1 h-8 bg-purple-600 rounded-full"></span>
                    Average Watch Time
                </h3>

                {analytics.length === 0 ? (
                    <p className="text-gray-400 text-center py-8">
                        No analytics data available
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {analytics.map((video) => {
                            const minutes = Math.floor(
                                (video.avgWatchTime || 0) / 60,
                            );
                            const seconds = (video.avgWatchTime || 0) % 60;

                            return (
                                <div
                                    key={video._id || video.title}
                                    className="bg-gradient-to-br from-purple-600/30 to-pink-600/30 border border-purple-500/50 rounded-xl p-6"
                                >
                                    <h4 className="font-bold text-white mb-4 line-clamp-2">
                                        {video.title}
                                    </h4>
                                    <div className="text-4xl font-black text-purple-300 mb-2">
                                        {minutes}m {seconds}s
                                    </div>
                                    <p className="text-purple-200 text-xs uppercase tracking-wide">
                                        Average watch time
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AnalyticsCharts;
