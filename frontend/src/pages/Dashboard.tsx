import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosConfig from "../services/axiosConfig";

export default function Dashboard() {
    const { user } = useAuth();
    const [books, setBooks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                setLoading(true);
                // Just fetch my books if Author/Admin, or all books if Reader?
                // For Dashboard, assume "My Books" if author.
                const res = await axiosConfig.get("/books/my-books");
                setBooks(res.data.data);
            } catch (error) {
                console.error("Failed to fetch books", error);
            } finally {
                setLoading(false);
            }
        };

        if (user?.roles.includes("AUTHOR") || user?.roles.includes("ADMIN")) {
            fetchBooks();
        } else {
            setLoading(false);
        }

    }, [user]);

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                        Welcome back, {user?.firstName}! 👋
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">Manage your eBooks and chapters</p>
                </div>
                {/* Only show Create button for Authors/Admins */}
                {(user?.roles.includes("AUTHOR") || user?.roles.includes("ADMIN")) && (
                    <Link 
                        to="/create-book" 
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                    >
                        <span className="text-xl">+</span> Create New Book
                    </Link>
                )}
            </div>

            <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-200/50 dark:border-gray-700/50">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">My Books</h2>
                    {books.length > 0 && (
                        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                            {books.length} {books.length === 1 ? 'book' : 'books'}
                        </span>
                    )}
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="flex flex-col items-center gap-4">
                            <div className="spinner border-4 border-blue-600 border-t-transparent rounded-full w-12 h-12"></div>
                            <p className="text-gray-600 dark:text-gray-400">Loading your books...</p>
                        </div>
                    </div>
                ) : books.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {books.map((book, index) => (
                            <Link
                                key={book._id}
                                to={`/book/${book._id}`}
                                className="group relative bg-white dark:bg-gray-700 rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-200 dark:border-gray-600 animate-slide-in"
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                                <div className="relative h-56 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-600 dark:to-gray-700 overflow-hidden">
                                    {book.coverImage ? (
                                        <img 
                                            src={book.coverImage} 
                                            alt={book.title} 
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
                                            <div className="text-center">
                                                <span className="text-5xl mb-2 block">📖</span>
                                                <span className="text-sm font-medium">No Cover</span>
                                            </div>
                                        </div>
                                    )}
                                    <div className="absolute top-3 right-3">
                                        <span className="px-2 py-1 bg-black/50 backdrop-blur-sm text-white text-xs rounded-full font-medium">
                                            {book.status || 'DRAFT'}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-5">
                                    <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                        {book.title}
                                    </h3>
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs font-medium">
                                            {book.genre || 'Uncategorized'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-600">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">View Details</span>
                                        <span className="text-blue-600 dark:text-blue-400 group-hover:translate-x-1 transition-transform inline-block">
                                            →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="text-6xl mb-4">📚</div>
                        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">No books yet</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">Start creating your first eBook to get started!</p>
                        {(user?.roles.includes("AUTHOR") || user?.roles.includes("ADMIN")) && (
                            <Link 
                                to="/create-book"
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                            >
                                <span className="text-xl">+</span> Create Your First Book
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
