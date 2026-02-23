import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Navbar Component
 * Global navigation with role-based rendering
 *
 * Logic:
 * - Show "Admin Panel" button only if user.role === "admin"
 * - Show login/register if not authenticated
 * - Show logout button if authenticated
 *
 * Production Scale:
 * - Mobile responsive with hamburger menu
 * - Notifications bell (new uploads, alerts)
 * - User profile dropdown menu
 */
function Navbar() {
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-2xl font-bold text-red-600">
                    StreamTube
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-6">
                    <Link
                        to="/"
                        className="text-gray-300 hover:text-white transition"
                    >
                        Home
                    </Link>

                    {/* Admin Panel - Only for Admins */}
                    {isAdmin && (
                        <Link
                            to="/admin"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition text-white"
                        >
                            Admin Panel
                        </Link>
                    )}

                    {/* Auth Section */}
                    {isAuthenticated ? (
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-gray-300">
                                <p className="font-semibold">{user?.name}</p>
                                <p className="text-xs text-gray-400">
                                    {user?.role === "admin"
                                        ? "Administrator"
                                        : "User"}
                                </p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition text-white"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex gap-3">
                            <Link
                                to="/login"
                                className="px-4 py-2 text-gray-300 hover:text-white transition"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition text-white"
                            >
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
