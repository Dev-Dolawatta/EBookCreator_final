import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getBookById, deleteBook } from "../services/book";
import { getBookChapters, deleteChapter } from "../services/chapter";

export default function BookDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState<any>(null);
    const [chapters, setChapters] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingChapters, setLoadingChapters] = useState(true);

    useEffect(() => {
        if (id) {
            getBookById(id)
                .then(res => setBook(res.data))
                .catch(err => console.error(err))
                .finally(() => setLoading(false));

            fetchChapters();
        }
    }, [id]);

    const fetchChapters = () => {
        if (id) {
            getBookChapters(id)
                .then(res => setChapters(res.data))
                .catch(err => console.error(err))
                .finally(() => setLoadingChapters(false));
        }
    }

    const handleDeleteChapter = async (chapterId: string) => {
        if (window.confirm("Are you sure you want to delete this chapter?")) {
            try {
                await deleteChapter(chapterId);
                fetchChapters();
            } catch (error) {
                console.error("Failed to delete chapter", error);
                alert("Failed to delete chapter. Please try again.");
            }
        }
    }

    const handleDeleteBook = async () => {
        if (!id) return;
        if (window.confirm("Are you sure you want to delete this book? This action cannot be undone.")) {
            try {
                await deleteBook(id);
                navigate("/dashboard");
            } catch (error) {
                console.error("Failed to delete book", error);
                alert("Failed to delete book. Please try again.");
            }
        }
    }

    const handleReadMode = () => {
        if (!id) return;
        if (chapters.length === 0) {
            alert("Please add at least one chapter before reading the book.");
            return;
        }
        navigate(`/book/${id}/read`);
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                    <div className="spinner border-4 border-blue-600 border-t-transparent rounded-full w-12 h-12"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading book details...</p>
                </div>
            </div>
        );
    }
    
    if (!book) {
        return (
            <div className="text-center py-20">
                <div className="text-6xl mb-4">😕</div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Book not found</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">The book you're looking for doesn't exist.</p>
                <Link 
                    to="/dashboard"
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
                >
                    ← Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Book Header Section */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-6 sm:p-8 mb-8 border border-gray-200/50 dark:border-gray-700/50">
                <div className="flex flex-col md:flex-row gap-8">
                    <div className="w-full md:w-1/3 flex-shrink-0">
                        <div className="relative group">
                            {book.coverImage ? (
                                <img 
                                    src={book.coverImage} 
                                    alt={book.title} 
                                    className="w-full rounded-xl shadow-lg group-hover:shadow-2xl transition-all duration-300 transform group-hover:scale-[1.02]" 
                                />
                            ) : (
                                <div className="w-full aspect-[2/3] bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <div className="text-center">
                                        <span className="text-6xl block mb-2">📖</span>
                                        <span className="text-gray-500 dark:text-gray-400 font-medium">No Cover</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className="mb-4">
                            <div className="flex flex-wrap items-center gap-3 mb-3">
                                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                                    {book.genre || 'Uncategorized'}
                                </span>
                                <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-medium">
                                    {book.status || 'DRAFT'}
                                </span>
                            </div>
                            <h1 className="text-4xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                                {book.title}
                            </h1>
                            {book.description && (
                                <p className="text-lg leading-relaxed text-gray-700 dark:text-gray-300 mb-6">
                                    {book.description}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-3 mt-auto">
                            <Link 
                                to={`/book/${id}/chapter/new`} 
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                            >
                                <span>+</span> Add Chapter
                            </Link>
                            <button 
                                onClick={handleReadMode} 
                                disabled={chapters.length === 0}
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-700 to-gray-800 dark:from-gray-600 dark:to-gray-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-gray-800 hover:to-gray-900 dark:hover:from-gray-700 dark:hover:to-gray-800 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                <span>📖</span> Read Mode
                            </button>
                            <button 
                                onClick={handleDeleteBook} 
                                className="inline-flex items-center gap-2 border-2 border-red-500 text-red-600 dark:text-red-400 px-6 py-3 rounded-xl font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                            >
                                <span>🗑️</span> Delete Book
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Chapters Section */}
            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Chapters</h2>
                    {chapters.length > 0 && (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                            {chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'}
                        </span>
                    )}
                </div>
                
                {loadingChapters ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="flex flex-col items-center gap-3">
                            <div className="spinner border-4 border-blue-600 border-t-transparent rounded-full w-10 h-10"></div>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">Loading chapters...</p>
                        </div>
                    </div>
                ) : chapters.length > 0 ? (
                    <div className="space-y-3">
                        {chapters.map((chapter: any, index: number) => (
                            <div
                                key={chapter._id}
                                className="group bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md animate-slide-in"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                                            {chapter.order}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-lg text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                {chapter.title}
                                            </h3>
                                            {chapter.content && (
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
                                                    {chapter.content.substring(0, 100)}...
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 ml-4">
                                        <Link 
                                            to={`/book/${id}/chapter/${chapter._id}`}
                                            className="px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg font-medium hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors text-sm"
                                        >
                                            Edit
                                        </Link>
                                        <button 
                                            onClick={() => handleDeleteChapter(chapter._id)} 
                                            className="px-4 py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg font-medium hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors text-sm"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="text-5xl mb-4">📝</div>
                        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">No chapters yet</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">Start writing by adding your first chapter!</p>
                        <Link 
                            to={`/book/${id}/chapter/new`}
                            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                        >
                            <span>+</span> Add First Chapter
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
