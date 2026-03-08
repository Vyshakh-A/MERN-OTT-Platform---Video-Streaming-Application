import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * LoginPage Component
 * Allows users and admins to login with email and password
 *
 * Admin note: Admin accounts must be created manually in MongoDB:
 * db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
 */
function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(formData),
                },
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Login failed");
                return;
            }

            // Store token and user data
            login(data.user, data.token);

            // Redirect based on role
            if (data.user.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
            console.error("Login error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-black via-black to-zinc-900 text-white flex items-center justify-center p-4 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-600/5 rounded-full blur-3xl -z-10"></div>

            <div className="w-full max-w-md">
                {/* Card Container */}
                <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-2xl p-8 shadow-2xl">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-block mb-4">
                            <h1 className="text-4xl font-black text-transparent bg-gradient-to-r from-red-600 to-red-400 bg-clip-text">
                                StreamTube
                            </h1>
                        </div>
                        <p className="text-gray-400 font-medium">
                            Sign in to your account
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-600/20 border border-red-500 rounded-lg p-4 mb-6 text-red-200 text-sm font-medium flex items-start gap-3">
                            <svg
                                className="w-5 h-5 flex-shrink-0 mt-0.5"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email Field */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2 uppercase tracking-wide">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition duration-300"
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2 uppercase tracking-wide">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition duration-300"
                                required
                            />
                        </div>

                        {/* Remember & Forgot */}
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-white/20 bg-white/5"
                                />
                                <span className="text-gray-400">
                                    Remember me
                                </span>
                            </label>
                            <a
                                href="#"
                                className="text-red-500 hover:text-red-400 font-semibold transition"
                            >
                                Forgot?
                            </a>
                        </div>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition duration-300 mt-6 uppercase tracking-wider text-sm"
                        >
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center gap-4">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                    </div>

                    {/* Register Link */}
                    <p className="text-center text-gray-400 text-sm">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-red-500 hover:text-red-400 font-bold transition"
                        >
                            Create one
                        </Link>
                    </p>

                    {/* Demo Info */}
                    <div className="mt-8 bg-blue-600/20 border border-blue-500/30 rounded-lg p-4 text-blue-200 text-xs">
                        <p className="font-bold mb-3 flex items-center gap-2">
                            <span className="text-base">ℹ️</span>
                            Demo Credentials
                        </p>
                        <div className="space-y-1 font-mono text-blue-100/80">
                            <p>
                                Email:{" "}
                                <span className="text-blue-300">
                                    user@example.com
                                </span>
                            </p>
                            <p>
                                Password:{" "}
                                <span className="text-blue-300">
                                    password123
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Bottom Link */}
                <div className="text-center mt-6">
                    <button
                        onClick={() => navigate("/")}
                        className="text-gray-400 hover:text-white transition font-medium"
                    >
                        ← Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
