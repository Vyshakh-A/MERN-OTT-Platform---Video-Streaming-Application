import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";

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
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav
            className={`fixed top-0 w-full z-50 transition-all duration-300 ${
                isScrolled
                    ? "bg-black/80 backdrop-blur-md border-b border-white/10"
                    : "bg-gradient-to-b from-black/60 to-transparent"
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link
                    to="/"
                    className="text-2xl font-black text-red-600 tracking-wider hover:text-red-500 transition"
                >
                    StreamTube
                </Link>

                {/* Center Navigation Links */}
                <div className="hidden md:flex items-center gap-8">
                    <Link
                        to="/"
                        className="text-gray-200 hover:text-white transition duration-300 font-medium text-sm uppercase tracking-wide"
                    >
                        Home
                    </Link>
                    <Link
                        to="/watch2gether"
                        className="text-gray-200 hover:text-white transition duration-300 font-medium text-sm uppercase tracking-wide"
                    >
                        Watch2Gether
                    </Link>
                    <a
                        href="#trending"
                        className="text-gray-200 hover:text-white transition duration-300 font-medium text-sm uppercase tracking-wide"
                    >
                        Trending
                    </a>
                    <a
                        href="#recommended"
                        className="text-gray-200 hover:text-white transition duration-300 font-medium text-sm uppercase tracking-wide"
                    >
                        Browse
                    </a>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-4">
                    {/* Search Icon */}
                    <button className="p-2 hover:bg-white/10 rounded-lg transition duration-300">
                        <svg
                            className="w-5 h-5 text-gray-200"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </button>

                    {/* Admin Panel - Only for Admins */}
                    {isAdmin && (
                        <Link
                            to="/admin"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition text-white text-sm"
                        >
                            Admin
                        </Link>
                    )}

                    {/* Auth Section */}
                    {isAuthenticated ? (
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:block text-right">
                                <p className="font-semibold text-white text-sm">
                                    {user?.name}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {user?.role === "admin" ? "Admin" : "User"}
                                </p>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg font-semibold transition text-white text-sm"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                            <Link
                                to="/login"
                                className="px-4 py-2 text-gray-200 hover:text-white transition font-medium text-sm"
                            >
                                Sign In
                            </Link>
                            <Link
                                to="/register"
                                className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg font-semibold transition text-white text-sm"
                            >
                                Join
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
