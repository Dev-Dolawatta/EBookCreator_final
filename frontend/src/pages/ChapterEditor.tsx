import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { createChapter, updateChapter, getBookChapters, getChapterById } from "../services/chapter";
import { getBookById } from "../services/book";
import { generateOutline, generateContent } from "../services/ai";

export default function ChapterEditor() {
    const { bookId, chapterId } = useParams();
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [order, setOrder] = useState(1);
    const [book, setBook] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiContentLoading, setAiContentLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // For AI Outline modal or direct action
    const [showOutline, setShowOutline] = useState(false);
    const [outline, setOutline] = useState<string[]>([]);
    const [showContentOptions, setShowContentOptions] = useState(false);

    useEffect(() => {
        if (bookId) {
            getBookById(bookId).then(res => setBook(res.data));
            
            if (chapterId) {
                // Loading existing chapter for editing
                getChapterById(chapterId)
                    .then(res => {
                        const chapter = res.data;
                        setTitle(chapter.title);
                        setContent(chapter.content);
                        setOrder(chapter.order);
                    })
                    .catch(err => {
                        console.error("Failed to load chapter", err);
                        alert("Failed to load chapter. Redirecting...");
                        navigate(`/book/${bookId}`);
                    });
            } else {
                // Fetch next order if creating new chapter
                getBookChapters(bookId).then(res => {
                    const chapters = res.data;
                    if (chapters.length > 0) {
                        setOrder(chapters[chapters.length - 1].order + 1);
                    } else {
                        setOrder(1);
                    }
                }).catch(err => {
                    console.error("Failed to fetch chapters", err);
                    setOrder(1);
                });
            }
        }
    }, [bookId, chapterId, navigate]);

    const handleSave = async () => {
        if (!title.trim()) {
            setError("Please enter a chapter title");
            setTimeout(() => setError(null), 3000);
            return;
        }
        
        setLoading(true);
        setError(null);
        
        try {
            const data = { bookId, title: title.trim(), content, order };
            if (chapterId) {
                await updateChapter(chapterId, data);
            } else {
                await createChapter(data);
            }
            navigate(`/book/${bookId}`);
        } catch (error: any) {
            console.error("Failed to save chapter", error);
            const errorMessage = error.response?.data?.message || "Failed to save chapter. Please try again.";
            setError(errorMessage);
            setTimeout(() => setError(null), 5000);
        } finally {
            setLoading(false);
        }
    };

    const handleAiOutline = async () => {
        if (!book) {
            setError("Book information not loaded. Please refresh the page.");
            setTimeout(() => setError(null), 3000);
            return;
        }
        
        setAiLoading(true);
        setError(null);
        
        try {
            const res = await generateOutline(book.title, book.description || "");
            if (res.data && Array.isArray(res.data) && res.data.length > 0) {
                setOutline(res.data);
                setShowOutline(true);
            } else {
                throw new Error("No outline generated. Please try again.");
            }
        } catch (error: any) {
            console.error("AI Outline Generation Error:", error);
            const errorMessage = error.response?.data?.message || error.message || "Failed to generate outline. Please check your API key and try again.";
            setError(errorMessage);
            setTimeout(() => setError(null), 5000);
        } finally {
            setAiLoading(false);
        }
    };

    const handleAiContent = async (mode: 'append' | 'replace' = 'append') => {
        if (!book || !title) {
            setError("Please enter a chapter title first");
            setTimeout(() => setError(null), 3000);
            return;
        }
        
        setAiContentLoading(true);
        setError(null);
        
        try {
            // Get context - if replacing, use empty context; if appending, use existing content
            const previousContext = mode === 'replace' ? '' : content.substring(0, 1000);
            
            const res = await generateContent(title, book.title, previousContext);
            
            if (!res.data || res.data.trim().length === 0) {
                throw new Error("No content generated. Please try again.");
            }
            
            if (mode === 'replace') {
                setContent(res.data);
            } else {
                // Append with proper spacing
                setContent(prev => {
                    if (prev.trim().length === 0) {
                        return res.data;
                    }
                    return prev + "\n\n" + res.data;
                });
            }
            
            // Show success feedback
            setShowContentOptions(false);
        } catch (error: any) {
            console.error("AI Content Generation Error:", error);
            const errorMessage = error.response?.data?.message || error.message || "Failed to generate content. Please check your API key and try again.";
            setError(errorMessage);
        } finally {
            setAiContentLoading(false);
        }
    };

    return (
        <div className="flex h-screen flex-col bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            {/* Toolbar */}
            <div className="flex items-center justify-between bg-white/90 dark:bg-gray-800/90 backdrop-blur-md p-4 shadow-lg border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate(-1)} 
                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
                    >
                        &larr; Back
                    </button>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                        {chapterId ? "Edit Chapter" : "New Chapter"}
                    </h1>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={handleAiOutline}
                        disabled={aiLoading || aiContentLoading}
                        className="flex items-center gap-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 px-4 py-2 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-sm"
                    >
                        {aiLoading ? (
                            <>
                                <div className="spinner border-2 border-purple-600 border-t-transparent rounded-full w-4 h-4"></div>
                                Thinking...
                            </>
                        ) : (
                            <>
                                ✨ Suggest Outline
                            </>
                        )}
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-2 font-bold text-white hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
                    >
                        {loading ? (
                            <>
                                <div className="spinner border-2 border-white border-t-transparent rounded-full w-4 h-4"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                💾 Save Chapter
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className="flex flex-1 overflow-hidden gap-4 p-4">
                {/* Input Column */}
                <div className="flex w-1/2 flex-col bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 p-6">
                    <div className="mb-4 flex gap-4">
                        <div className="w-24">
                            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Order</label>
                            <input
                                type="number"
                                value={order}
                                onChange={e => setOrder(Number(e.target.value))}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                min="1"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">Chapter Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-3 py-2 font-bold text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                placeholder="Enter chapter title..."
                            />
                        </div>
                    </div>

                    <div className="mb-2 flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                            <div className="relative">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (!title) {
                                            setError("Please enter a chapter title first");
                                            setTimeout(() => setError(null), 3000);
                                            return;
                                        }
                                        setShowContentOptions(!showContentOptions);
                                    }}
                                    disabled={aiContentLoading || !title}
                                    className="text-sm font-bold text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 disabled:opacity-50 flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-all shadow-sm"
                                >
                                    {aiContentLoading ? (
                                        <>
                                            <div className="spinner border-2 border-purple-600 border-t-transparent rounded-full w-4 h-4"></div>
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            ✨ Generate Content
                                            <span className={`text-xs transition-transform ${showContentOptions ? 'rotate-180' : ''}`}>▼</span>
                                        </>
                                    )}
                                </button>
                                
                                {showContentOptions && !aiContentLoading && (
                                    <div 
                                        className="absolute top-full right-0 mt-2 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-20 min-w-[220px] overflow-hidden animate-fade-in"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAiContent('replace');
                                            }}
                                            className="w-full text-left px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center gap-2"
                                        >
                                            <span>🔄</span> Replace All Content
                                        </button>
                                        <div className="border-t border-gray-200 dark:border-gray-700"></div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAiContent('append');
                                            }}
                                            className="w-full text-left px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors flex items-center gap-2"
                                        >
                                            <span>➕</span> Append to Content
                                        </button>
                                    </div>
                                )}
                            </div>
                            
                            {!title && (
                                <span className="text-xs text-gray-500 italic">Enter a chapter title first</span>
                            )}
                        </div>
                        
                        {error && (
                            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl border border-red-200 dark:border-red-800 animate-fade-in flex items-center gap-2 shadow-sm">
                                <span>⚠️</span>
                                <span className="flex-1">{error}</span>
                            </div>
                        )}
                    </div>

                    <textarea
                        className="flex-1 resize-none rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 p-4 font-mono text-sm leading-relaxed text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Write your chapter content here... Markdown is supported.&#10;&#10;Tips:&#10;- Use ## for headings&#10;- Use **bold** for emphasis&#10;- Use - for bullet lists&#10;- Use > for quotes"
                    />
                </div>

                {/* Preview Column */}
                <div className="w-1/2 overflow-y-auto bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm rounded-xl shadow-lg border border-gray-200/50 dark:border-gray-700/50 p-8">
                    <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-headings:text-gray-900 dark:prose-headings:text-white prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-a:text-blue-600 dark:prose-a:text-blue-400">
                        <h2 className="mb-6 text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                            {title || "Untitled Chapter"}
                        </h2>
                        <div className="mt-4 text-lg leading-relaxed">
                            {content ? (
                                <ReactMarkdown>{content}</ReactMarkdown>
                            ) : (
                                <p className="text-gray-400 dark:text-gray-500 italic">Start writing your chapter content... The preview will appear here.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Outline Modal (Simple Overlay) */}
            {showOutline && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4 animate-fade-in" onClick={() => setShowOutline(false)}>
                    <div className="w-full max-w-lg rounded-2xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-md p-6 shadow-2xl border border-gray-200 dark:border-gray-700 animate-slide-in" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                                ✨ Suggested Outline
                            </h2>
                            <button 
                                onClick={() => setShowOutline(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors text-2xl leading-none"
                            >
                                ×
                            </button>
                        </div>
                        {outline.length > 0 ? (
                            <>
                                <div className="mb-6 max-h-96 overflow-y-auto pr-2">
                                    <ol className="space-y-2 list-decimal list-inside">
                                        {outline.map((item, idx) => (
                                            <li key={idx} className="text-gray-700 dark:text-gray-300 py-2 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                {item}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                                <p className="mb-4 text-sm text-gray-600 dark:text-gray-400 italic">Use these suggested chapter titles to structure your book.</p>
                                <div className="flex justify-end gap-3">
                                    <button 
                                        onClick={() => setShowOutline(false)} 
                                        className="px-5 py-2 rounded-lg text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
                                    >
                                        Close
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setContent(prev => {
                                                const outlineText = "## Suggested Outline\n\n" + outline.map((item, idx) => `${idx + 1}. ${item}`).join("\n");
                                                return prev ? prev + "\n\n" + outlineText : outlineText;
                                            });
                                            setShowOutline(false);
                                        }} 
                                        className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all font-medium transform hover:scale-105"
                                    >
                                        Add to Content
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8">
                                <div className="text-4xl mb-3">😕</div>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">No outline generated. Please try again.</p>
                                <button 
                                    onClick={() => setShowOutline(false)} 
                                    className="px-5 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
                                >
                                    Close
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {/* Click outside to close content options dropdown */}
            {showContentOptions && (
                <div 
                    className="fixed inset-0 z-[15]" 
                    onClick={() => setShowContentOptions(false)}
                    onMouseDown={(e) => e.preventDefault()}
                />
            )}
        </div>
    );
}
