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
        <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-red-600 mb-2">
                            StreamTube
                        </h1>
                        <p className="text-gray-400">Create your account</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-900 bg-opacity-50 border border-red-500 rounded-lg p-4 mb-6 text-red-200 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Username Field */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Username
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>

                        {/* Email Field */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                At least 6 characters
                            </p>
                        </div>

                        {/* Confirm Password Field */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
                                required
                            />
                        </div>

                        {/* Register Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition duration-200 mt-6"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center">
                        <div className="flex-1 border-t border-gray-700"></div>
                        <span className="px-3 text-gray-400 text-sm">OR</span>
                        <div className="flex-1 border-t border-gray-700"></div>
                    </div>

                    {/* Login Link */}
                    <p className="text-center text-gray-400 text-sm">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-blue-400 hover:text-blue-300 font-semibold transition"
                        >
                            Sign in
                        </Link>
                    </p>

                    {/* Terms Info */}
                    <div className="mt-8 text-center text-xs text-gray-500">
                        <p>
                            By creating an account, you agree to our{" "}
                            <span className="text-gray-400">
                                Terms of Service
                            </span>{" "}
                            and{" "}
                            <span className="text-gray-400">
                                Privacy Policy
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;
