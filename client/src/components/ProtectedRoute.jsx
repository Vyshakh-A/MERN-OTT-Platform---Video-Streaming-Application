import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * ProtectedRoute Component
 * Ensures only authenticated admin users can access admin pages
 *
 * Flow:
 * 1. Check if user is authenticated
 * 2. Check if user has admin role
 * 3. If both true, render component
 * 4. Otherwise, redirect to home
 *
 * Usage:
 * <ProtectedRoute>
 *   <AdminPage />
 * </ProtectedRoute>
 */
function ProtectedRoute({ children }) {
    const { isAuthenticated, isAdmin, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-900">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
