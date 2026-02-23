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
            <div className="flex items-center justify-center py-12">
                <div className="text-gray-400">Loading analytics...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-900 bg-opacity-50 border border-red-500 rounded-lg p-4 text-red-200">
                Error loading analytics: {error}
            </div>
        );
    }

    const maxViews = Math.max(...analytics.map((a) => a.viewCount || 0), 1);
    const maxCompletionRate = 100;

    return (
        <div className="space-y-8">
            {/* Views Per Video */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-6">Views Per Video</h3>

                {analytics.length === 0 ? (
                    <p className="text-gray-400">No analytics data available</p>
                ) : (
                    <div className="space-y-4">
                        {analytics.map((video) => (
                            <div key={video._id || video.title}>
                                <div className="flex justify-between mb-2">
                                    <span className="font-semibold">
                                        {video.title}
                                    </span>
                                    <span className="text-blue-400">
                                        {video.viewCount} views
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-8 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-600 to-blue-400 h-full flex items-center justify-end pr-3 text-white text-sm font-semibold"
                                        style={{
                                            width: `${
                                                (video.viewCount / maxViews) *
                                                100
                                            }%`,
                                        }}
                                    >
                                        {(
                                            (video.viewCount / maxViews) *
                                            100
                                        ).toFixed(0)}
                                        %
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Completion Rates */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-6">Completion Rates</h3>

                {analytics.length === 0 ? (
                    <p className="text-gray-400">No analytics data available</p>
                ) : (
                    <div className="space-y-4">
                        {analytics.map((video) => (
                            <div key={video._id || video.title}>
                                <div className="flex justify-between mb-2">
                                    <span className="font-semibold">
                                        {video.title}
                                    </span>
                                    <span className="text-purple-400">
                                        {video.completionRate?.toFixed(1) || 0}%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-6 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-purple-600 to-pink-500 h-full"
                                        style={{
                                            width: `${
                                                video.completionRate || 0
                                            }%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Average Watch Time */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-6">
                    Average Watch Time Per Video
                </h3>

                {analytics.length === 0 ? (
                    <p className="text-gray-400">No analytics data available</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {analytics.map((video) => {
                            const minutes = Math.floor(
                                (video.avgWatchTime || 0) / 60,
                            );
                            const seconds = (video.avgWatchTime || 0) % 60;

                            return (
                                <div
                                    key={video._id || video.title}
                                    className="bg-gray-700 rounded-lg p-4 border border-gray-600"
                                >
                                    <h4 className="font-semibold mb-3">
                                        {video.title}
                                    </h4>
                                    <div className="text-3xl font-bold text-green-400 mb-2">
                                        {minutes}m {seconds}s
                                    </div>
                                    <p className="text-gray-400 text-sm">
                                        Average watch time
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Summary Stats */}
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-6">Summary Statistics</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                        <p className="text-gray-400 text-sm mb-2">
                            Total Videos Tracked
                        </p>
                        <p className="text-3xl font-bold text-blue-400">
                            {analytics.length}
                        </p>
                    </div>
                    <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                        <p className="text-gray-400 text-sm mb-2">
                            Combined Total Views
                        </p>
                        <p className="text-3xl font-bold text-purple-400">
                            {analytics
                                .reduce((sum, a) => sum + (a.viewCount || 0), 0)
                                .toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                        <p className="text-gray-400 text-sm mb-2">
                            Average Completion Rate
                        </p>
                        <p className="text-3xl font-bold text-green-400">
                            {analytics.length > 0
                                ? (
                                      analytics.reduce(
                                          (sum, a) =>
                                              sum + (a.completionRate || 0),
                                          0,
                                      ) / analytics.length
                                  ).toFixed(1)
                                : 0}
                            %
                        </p>
                    </div>
                    <div className="bg-gray-700 rounded-lg p-4 border border-gray-600">
                        <p className="text-gray-400 text-sm mb-2">
                            Average Watch Time
                        </p>
                        <p className="text-3xl font-bold text-yellow-400">
                            {analytics.length > 0
                                ? Math.floor(
                                      analytics.reduce(
                                          (sum, a) =>
                                              sum + (a.avgWatchTime || 0),
                                          0,
                                      ) / analytics.length,
                                  )
                                : 0}
                            s
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AnalyticsCharts;
