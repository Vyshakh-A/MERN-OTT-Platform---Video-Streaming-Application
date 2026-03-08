import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardCards from "../components/admin/DashboardCards";
import VideoManagementTable from "../components/admin/VideoManagementTable";
import AnalyticsCharts from "../components/admin/AnalyticsCharts";

/**
 * AdminPage
 * Main admin dashboard showing:
 * 1. Dashboard summary cards
 * 2. Video management table
 * 3. Analytics charts
 *
 * Backend Integration:
 * - GET /api/admin/dashboard → DashboardCards
 * - GET /api/admin/videos → VideoManagementTable
 * - GET /api/admin/analytics → AnalyticsCharts
 */
function AdminPage() {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState("dashboard");

    return (
        <div className="min-h-screen bg-gradient-to-br from-black via-black to-zinc-900 text-white pt-24">
            <div className="max-w-7xl mx-auto px-6 md:px-12 pb-12">
                {/* Header */}
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-black mb-3">
                        Admin Dashboard
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Manage content, track analytics, and monitor platform
                        performance
                    </p>
                </div>

                {/* Navigation Tabs */}
                <div className="flex gap-4 mb-12 border-b border-white/10 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab("dashboard")}
                        className={`pb-4 px-6 font-bold text-sm uppercase tracking-wider transition-all whitespace-nowrap ${
                            activeTab === "dashboard"
                                ? "border-b-2 border-red-600 text-red-500"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        <svg
                            className="inline w-5 h-5 mr-2"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M3 13h2v8H3zm4-8h2v16H7zm4-2h2v18h-2zm4-2h2v20h-2zm4 4h2v16h-2z" />
                        </svg>
                        Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab("videos")}
                        className={`pb-4 px-6 font-bold text-sm uppercase tracking-wider transition-all whitespace-nowrap ${
                            activeTab === "videos"
                                ? "border-b-2 border-red-600 text-red-500"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        <svg
                            className="inline w-5 h-5 mr-2"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5.04-6.71l-2.75 3.54h2.75v2.71h4v-2.71h2.75L13.96 12.29z" />
                        </svg>
                        Videos
                    </button>
                    <button
                        onClick={() => setActiveTab("analytics")}
                        className={`pb-4 px-6 font-bold text-sm uppercase tracking-wider transition-all whitespace-nowrap ${
                            activeTab === "analytics"
                                ? "border-b-2 border-red-600 text-red-500"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        <svg
                            className="inline w-5 h-5 mr-2"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z" />
                        </svg>
                        Analytics
                    </button>
                </div>

                {/* Content Sections */}
                <div className="animate-fadeIn">
                    {activeTab === "dashboard" && (
                        <DashboardCards token={token} />
                    )}
                    {activeTab === "videos" && (
                        <VideoManagementTable token={token} />
                    )}
                    {activeTab === "analytics" && (
                        <AnalyticsCharts token={token} />
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdminPage;
