import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { getBookById } from "../services/book";
import { getBookChapters } from "../services/chapter";

export default function ReadBook() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState<any>(null);
    const [chapters, setChapters] = useState<any[]>([]);
    const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchBookAndChapters();
        }
    }, [id]);

    const fetchBookAndChapters = async () => {
        try {
            setLoading(true);
            const [bookRes, chaptersRes] = await Promise.all([
                getBookById(id!),
                getBookChapters(id!)
            ]);
            setBook(bookRes.data);
            const sortedChapters = chaptersRes.data.sort((a: any, b: any) => a.order - b.order);
            setChapters(sortedChapters);
            if (sortedChapters.length === 0) {
                setSelectedChapterIndex(-1);
            }
        } catch (error) {
            console.error("Failed to load book", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePreviousChapter = () => {
        if (selectedChapterIndex > 0) {
            setSelectedChapterIndex(selectedChapterIndex - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleNextChapter = () => {
        if (selectedChapterIndex < chapters.length - 1) {
            setSelectedChapterIndex(selectedChapterIndex + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
                <div className="flex flex-col items-center gap-4">
                    <div className="spinner border-4 border-blue-600 border-t-transparent rounded-full w-12 h-12"></div>
                    <p className="text-gray-600 dark:text-gray-400">Loading book...</p>
                </div>
            </div>
        );
    }

    if (!book) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
                <div className="text-center">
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
            </div>
        );
    }

    const currentChapter = chapters[selectedChapterIndex];
    const hasPrevious = selectedChapterIndex > 0;
    const hasNext = selectedChapterIndex < chapters.length - 1;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            {/* Header */}
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-lg sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                            {book.title}
                        </h1>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-xs font-medium">
                                {book.genre || 'Uncategorized'}
                            </span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md text-xs font-medium">
                                {book.status || 'DRAFT'}
                            </span>
                        </div>
                    </div>
                    <Link 
                        to={`/book/${id}`} 
                        className="ml-4 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm"
                    >
                        ← Back
                    </Link>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-8">
                {chapters.length === 0 ? (
                    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center border border-gray-200/50 dark:border-gray-700/50">
                        <div className="text-6xl mb-4">📖</div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">No chapters available</h2>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">Add chapters to start reading your book.</p>
                        <Link 
                            to={`/book/${id}`}
                            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                        >
                            ← Back to Book Details
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* Chapter Navigation */}
                        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl shadow-lg p-4 mb-6 border border-gray-200/50 dark:border-gray-700/50">
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4 flex-1 w-full">
                                    <select
                                        value={selectedChapterIndex}
                                        onChange={(e) => {
                                            setSelectedChapterIndex(Number(e.target.value));
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        className="flex-1 px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white font-medium hover:border-blue-500 dark:hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                    >
                                        {chapters.map((chapter, index) => (
                                            <option key={chapter._id} value={index}>
                                                Chapter {chapter.order}: {chapter.title}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="px-3 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium whitespace-nowrap">
                                        {selectedChapterIndex + 1} / {chapters.length}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handlePreviousChapter}
                                        disabled={!hasPrevious}
                                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                                    >
                                        ← Previous
                                    </button>
                                    <button
                                        onClick={handleNextChapter}
                                        disabled={!hasNext}
                                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
                                    >
                                        Next →
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Chapter Content */}
                        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-2xl shadow-xl p-8 sm:p-12 border border-gray-200/50 dark:border-gray-700/50 mb-6">
                            <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-a:text-blue-600 dark:prose-a:text-blue-400">
                                <h1 className="text-4xl sm:text-5xl font-bold mb-6 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                                    Chapter {currentChapter.order}: {currentChapter.title}
                                </h1>
                                <div className="mt-8 text-lg leading-relaxed">
                                    <ReactMarkdown>{currentChapter.content || "*No content available*"}</ReactMarkdown>
                                </div>
                            </div>
                        </div>

                        {/* Bottom Navigation */}
                        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-gray-200/50 dark:border-gray-700/50">
                            <div className="flex items-center justify-between gap-4">
                                <button
                                    onClick={handlePreviousChapter}
                                    disabled={!hasPrevious}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:transform-none"
                                >
                                    ← Previous Chapter
                                </button>
                                <button
                                    onClick={handleNextChapter}
                                    disabled={!hasNext}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 disabled:transform-none"
                                >
                                    Next Chapter →
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
