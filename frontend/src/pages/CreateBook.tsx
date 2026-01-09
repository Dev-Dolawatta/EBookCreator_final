import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createBook } from "../services/book";

export default function CreateBook() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [genre, setGenre] = useState("");
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const formData = new FormData();
            formData.append("title", title);
            formData.append("description", description);
            formData.append("genre", genre);
            if (coverImage) {
                formData.append("coverImage", coverImage);
            }

            const res = await createBook(formData);
            navigate(`/book/${res.data._id}`);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to create book");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto animate-fade-in">
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-200/50 dark:border-gray-700/50">
                <div className="text-center mb-8">
                    <div className="text-5xl mb-4">📖</div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                        Create New eBook
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">Start your journey as an author</p>
                </div>

                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-center text-red-600 dark:text-red-400 flex items-center gap-2 justify-center animate-fade-in">
                        <span>⚠️</span>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Book Title *
                        </label>
                        <input
                            type="text"
                            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="Enter your book title..."
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Genre *
                        </label>
                        <input
                            type="text"
                            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            value={genre}
                            onChange={e => setGenre(e.target.value)}
                            placeholder="e.g., Fiction, Non-Fiction, Mystery..."
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Description *
                        </label>
                        <textarea
                            className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                            rows={5}
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Describe your book... What's it about? Who is it for?"
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Cover Image <span className="text-gray-500 text-xs">(Optional)</span>
                        </label>
                        <div className="mt-1">
                            <label htmlFor="coverImage" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 dark:border-gray-600 border-dashed rounded-xl cursor-pointer bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    {coverImage ? (
                                        <>
                                            <span className="text-3xl mb-2">✅</span>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{coverImage.name}</p>
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-4xl mb-2">📷</span>
                                            <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">
                                                <span className="font-semibold">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-500">PNG, JPG, GIF up to 10MB</p>
                                        </>
                                    )}
                                </div>
                                <input
                                    id="coverImage"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={e => setCoverImage(e.target.files ? e.target.files[0] : null)}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex-1 px-6 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:transform-none flex items-center justify-center gap-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner border-2 border-white border-t-transparent rounded-full w-5 h-5"></div>
                                    Creating...
                                </>
                            ) : (
                                <>
                                    ✨ Create Book
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
