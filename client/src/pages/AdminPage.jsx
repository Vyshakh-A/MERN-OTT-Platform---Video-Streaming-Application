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
        <div className="min-h-screen bg-gray-900 text-white p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold">Admin Dashboard</h1>
                    <p className="text-gray-400 mt-2">
                        Manage content, track analytics, and monitor platform
                        performance
                    </p>
                </div>

                {/* Navigation Tabs */}
                <div className="flex gap-4 mb-8 border-b border-gray-700">
                    <button
                        onClick={() => setActiveTab("dashboard")}
                        className={`pb-3 px-4 font-semibold transition ${
                            activeTab === "dashboard"
                                ? "border-b-2 border-blue-500 text-blue-400"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        Dashboard
                    </button>
                    <button
                        onClick={() => setActiveTab("videos")}
                        className={`pb-3 px-4 font-semibold transition ${
                            activeTab === "videos"
                                ? "border-b-2 border-blue-500 text-blue-400"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        Video Management
                    </button>
                    <button
                        onClick={() => setActiveTab("analytics")}
                        className={`pb-3 px-4 font-semibold transition ${
                            activeTab === "analytics"
                                ? "border-b-2 border-blue-500 text-blue-400"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        Analytics
                    </button>
                </div>

                {/* Content Sections */}
                <div>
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
