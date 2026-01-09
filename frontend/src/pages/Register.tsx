import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register } from "../services/auth";
import { Role } from "../types/auth";

export default function Register() {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        role: Role.READER,
    });
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        try {
            await register(formData);
            navigate("/login");
        } catch (err: any) {
            setError(err.response?.data?.message || "Registration failed");
        }
    };

    return (
        <div className="flex min-h-[calc(100vh-200px)] items-center justify-center animate-fade-in">
            <div className="w-full max-w-md rounded-2xl bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm p-8 shadow-2xl border border-gray-200/50 dark:border-gray-700/50">
                <div className="text-center mb-8">
                    <div className="text-5xl mb-4">🚀</div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                        Create Your Account
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">Start creating amazing eBooks today</p>
                </div>
                
                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-center text-red-600 dark:text-red-400 flex items-center gap-2 justify-center">
                        <span>⚠️</span>
                        <span>{error}</span>
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex gap-4">
                        <div className="w-1/2">
                            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300" htmlFor="firstName">
                                First Name
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                value={formData.firstName}
                                onChange={handleChange}
                                placeholder="John"
                                required
                            />
                        </div>
                        <div className="w-1/2">
                            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300" htmlFor="lastName">
                                Last Name
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                value={formData.lastName}
                                onChange={handleChange}
                                placeholder="Doe"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300" htmlFor="email">
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300" htmlFor="role">
                            I am a...
                        </label>
                        <select
                            name="role"
                            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            value={formData.role}
                            onChange={handleChange}
                        >
                            <option value={Role.READER}>📖 Reader - I want to read books</option>
                            <option value={Role.AUTHOR}>✍️ Author - I want to create books</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300" htmlFor="password">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create a strong password"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-bold text-white hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-lg hover:shadow-xl transition-all transform hover:scale-[1.02]"
                    >
                        Create Account
                    </button>
                </form>
                
                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
