import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * RegisterPage Component
 * Allows new users to create an account
 *
 * Design:
 * - Username (display name)
 * - Email (login identifier)
 * - Password (hashed on backend)
 * - No role selection (all new users are "user" by default)
 *
 * To create admin:
 * Manually set role in MongoDB:
 * db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
 */
function RegisterPage() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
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

    const validateForm = () => {
        if (!formData.name.trim()) {
            setError("Username is required");
            return false;
        }

        if (formData.name.length < 2) {
            setError("Username must be at least 2 characters");
            return false;
        }

        if (!formData.email) {
            setError("Email is required");
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError("Please enter a valid email address");
            return false;
        }

        if (!formData.password) {
            setError("Password is required");
            return false;
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters");
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        name: formData.name,
                        email: formData.email,
                        password: formData.password,
                    }),
                },
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Registration failed");
                return;
            }

            // Auto-login after registration
            // Create a login request
            const loginResponse = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: formData.email,
                        password: formData.password,
                    }),
                },
            );

            const loginData = await loginResponse.json();

            if (!loginResponse.ok) {
                // Redirect to login page if auto-login fails
                navigate("/login", {
                    state: {
                        message: "Registration successful! Please login.",
                    },
                });
                return;
            }

            // Auto-login successful
            login(loginData.user, loginData.token);
            navigate("/");
        } catch (err) {
            setError("An error occurred. Please try again.");
            console.error("Register error:", err);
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
                            Create your account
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

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username Field */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2 uppercase tracking-wide">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition duration-300"
                                required
                            />
                        </div>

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
                            <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                                <span>✓</span> At least 6 characters
                            </p>
                        </div>

                        {/* Confirm Password Field */}
                        <div>
                            <label className="block text-sm font-bold text-white mb-2 uppercase tracking-wide">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-red-600 focus:bg-white/10 transition duration-300"
                                required
                            />
                        </div>

                        {/* Agreement Checkbox */}
                        <label className="flex items-start gap-3 py-2">
                            <input
                                type="checkbox"
                                className="w-4 h-4 mt-1 rounded border-white/20 bg-white/5"
                                required
                            />
                            <span className="text-xs text-gray-400">
                                I agree to the{" "}
                                <span className="text-red-500 hover:text-red-400 cursor-pointer">
                                    Terms of Service
                                </span>{" "}
                                and{" "}
                                <span className="text-red-500 hover:text-red-400 cursor-pointer">
                                    Privacy Policy
                                </span>
                            </span>
                        </label>

                        {/* Register Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 disabled:opacity-50 text-white font-bold py-3 rounded-lg transition duration-300 mt-6 uppercase tracking-wider text-sm"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center gap-4">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                    </div>

                    {/* Login Link */}
                    <p className="text-center text-gray-400 text-sm">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-red-500 hover:text-red-400 font-bold transition"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>

                {/* Bottom Link */}
                <div className="text-center mt-6">
                    <button
                        onClick={() => window.history.back()}
                        className="text-gray-400 hover:text-white transition font-medium"
                    >
                        ← Back
                    </button>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;
