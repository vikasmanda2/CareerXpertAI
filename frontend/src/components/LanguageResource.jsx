import React, { useState, useEffect, useMemo } from "react";
import { Search, BookOpen, Globe, ExternalLink, Code, Sparkles, Loader, AlertCircle, CheckCircle, TrendingUp, Zap } from 'lucide-react';
import API_BASE_URL from "../api";

const LanguageResources = () => {
    const [language, setLanguage] = useState("");
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [recentSearches, setRecentSearches] = useState([]);
    const [suggestions, setSuggestions] = useState([]);

    const popularLanguages = useMemo(() => [
        { name: "Python", icon: "🐍", color: "#3776ab" },
        { name: "JavaScript", icon: "⚡", color: "#f7df1e" },
        { name: "Java", icon: "☕", color: "#007396" },
        { name: "C++", icon: "⚙️", color: "#00599c" },
        { name: "TypeScript", icon: "📘", color: "#3178c6" },
        { name: "Go", icon: "🔷", color: "#00add8" },
        { name: "Rust", icon: "🦀", color: "#ce422b" },
        { name: "Ruby", icon: "💎", color: "#cc342d" }
    ], []);

    useEffect(() => {
        setIsVisible(true);
        // Load recent searches from storage
        const stored = JSON.parse(localStorage.getItem('recentSearches') || '[]');
        setRecentSearches(stored.slice(0, 5));
    }, []);

    useEffect(() => {
        if (language.trim().length > 0) {
            const filtered = popularLanguages.filter(lang => 
                lang.name.toLowerCase().includes(language.toLowerCase())
            );
            setSuggestions(filtered);
        } else {
            setSuggestions([]);
        }
    }, [language, popularLanguages]);

    const saveRecentSearch = (searchTerm) => {
        const updated = [searchTerm, ...recentSearches.filter(s => s !== searchTerm)].slice(0, 5);
        setRecentSearches(updated);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
    };

    const handleSearch = async () => {
        if (!language.trim()) {
            setError("Please enter a programming language");
            setTimeout(() => setError(null), 3000);
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);
        setSuggestions([]);

        try {
            const response = await fetch(`${API_BASE_URL}/get-language-info`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ language }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.error) {
                setError(data.error);
            } else {
                setResult(data);
                saveRecentSearch(language);
            }
        } catch (err) {
            setError("Error fetching data. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleQuickSelect = (langName) => {
        setLanguage(langName);
        setSuggestions([]);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const clearSearch = () => {
        setLanguage("");
        setResult(null);
        setError(null);
        setSuggestions([]);
    };

    return (
        <div className="container">
            <div className={`header ${isVisible ? 'visible' : ''}`}>
                <div className="header-icon">
                    <Code size={48} />
                </div>
                <h1>Programming Language Guide</h1>
                <p className="header-subtitle">
                    Discover comprehensive resources and documentation for any programming language
                </p>
            </div>

            <div className="search-section">
                <div className="search-wrapper">
                    <div className="search-input-container">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Enter programming language (e.g., Python, JavaScript)"
                            className="search-input"
                        />
                        {language && (
                            <button className="clear-btn" onClick={clearSearch}>
                                ✕
                            </button>
                        )}
                    </div>
                    <button 
                        onClick={handleSearch} 
                        className="search-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader className="spin" size={20} />
                                Searching...
                            </>
                        ) : (
                            <>
                                <Sparkles size={20} />
                                Search
                            </>
                        )}
                    </button>
                </div>

                {suggestions.length > 0 && (
                    <div className="suggestions">
                        {suggestions.map((lang, idx) => (
                            <div 
                                key={idx} 
                                className="suggestion-item"
                                onClick={() => handleQuickSelect(lang.name)}
                            >
                                <span className="suggestion-icon">{lang.icon}</span>
                                <span>{lang.name}</span>
                            </div>
                        ))}
                    </div>
                )}

                {recentSearches.length > 0 && !language && !result && (
                    <div className="recent-searches">
                        <div className="recent-header">
                            <TrendingUp size={16} />
                            <span>Recent Searches</span>
                        </div>
                        <div className="recent-items">
                            {recentSearches.map((search, idx) => (
                                <button 
                                    key={idx} 
                                    className="recent-item"
                                    onClick={() => handleQuickSelect(search)}
                                >
                                    {search}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="popular-languages">
                <h3>
                    <Zap size={20} />
                    Popular Languages
                </h3>
                <div className="language-grid">
                    {popularLanguages.map((lang, idx) => (
                        <button
                            key={idx}
                            className="language-card"
                            onClick={() => handleQuickSelect(lang.name)}
                            style={{ borderLeftColor: lang.color }}
                        >
                            <span className="lang-icon">{lang.icon}</span>
                            <span className="lang-name">{lang.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div className="alert error">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            )}

            {loading && (
                <div className="loading-state">
                    <div className="loading-spinner">
                        <Loader className="spin-large" size={48} />
                    </div>
                    <p>Generating comprehensive resources for {language}...</p>
                    <div className="loading-dots">
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </div>
            )}

            {result && !result.error && (
                <div className="result-container">
                    <div className="success-badge">
                        <CheckCircle size={20} />
                        <span>Resources Found!</span>
                    </div>

                    <div className="documentation-section">
                        <div className="section-header">
                            <BookOpen size={24} />
                            <h3>Basic Documentation</h3>
                        </div>
                        <div className="documentation-content">
                            <p>{result.documentation}</p>
                        </div>
                    </div>

                    <div className="sources-section">
                        <div className="section-header">
                            <Globe size={24} />
                            <h3>Best Learning Resources</h3>
                        </div>
                        <div className="sources-list">
                            {result.sources && result.sources.map((src, index) => (
                                <div key={index} className="source-card">
                                    <div className="source-number">{index + 1}</div>
                                    <div className="source-content">
                                        <a
                                            href={src.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="source-link"
                                        >
                                            <span className="source-name">{src.name}</span>
                                            <ExternalLink size={16} />
                                        </a>
                                        <p className="source-description">{src.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {!result && !loading && !error && (
                <div className="empty-state">
                    <Code size={64} className="empty-icon" />
                    <h3>Ready to Explore</h3>
                    <p>Enter a programming language to discover learning resources and documentation</p>
                </div>
            )}

            <style>{`
                * {
                    box-sizing: border-box;
                    margin: 0;
                    padding: 0;
                }

                .container {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    min-height: 100vh;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    padding: 40px 20px;
                }

                .header {
                    text-align: center;
                    margin-bottom: 40px;
                    opacity: 0;
                    transform: translateY(-20px);
                    transition: all 0.8s ease;
                }

                .header.visible {
                    opacity: 1;
                    transform: translateY(0);
                }

                .header-icon {
                    color: white;
                    margin-bottom: 20px;
                    display: inline-block;
                    animation: float 3s ease-in-out infinite;
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }

                .header h1 {
                    color: white;
                    font-size: 48px;
                    font-weight: 800;
                    margin-bottom: 12px;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
                }

                .header-subtitle {
                    color: rgba(255,255,255,0.9);
                    font-size: 18px;
                    max-width: 600px;
                    margin: 0 auto;
                }

                .search-section {
                    max-width: 800px;
                    margin: 0 auto 40px;
                }

                .search-wrapper {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 16px;
                }

                .search-input-container {
                    flex: 1;
                    position: relative;
                    display: flex;
                    align-items: center;
                    background: white;
                    border-radius: 12px;
                    padding: 0 16px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    transition: all 0.3s;
                }

                .search-input-container:focus-within {
                    box-shadow: 0 15px 50px rgba(0,0,0,0.3);
                    transform: translateY(-2px);
                }

                .search-icon {
                    color: #667eea;
                    margin-right: 12px;
                }

                .search-input {
                    flex: 1;
                    border: none;
                    outline: none;
                    padding: 18px 0;
                    font-size: 16px;
                    color: #1f2937;
                }

                .clear-btn {
                    background: none;
                    border: none;
                    color: #6b7280;
                    cursor: pointer;
                    font-size: 20px;
                    padding: 0 8px;
                    transition: all 0.2s;
                }

                .clear-btn:hover {
                    color: #ef4444;
                    transform: scale(1.2);
                }

                .search-btn {
                    background: white;
                    color: #667eea;
                    border: none;
                    padding: 18px 32px;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 16px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    transition: all 0.3s;
                    white-space: nowrap;
                }

                .search-btn:hover:not(:disabled) {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 50px rgba(0,0,0,0.3);
                }

                .search-btn:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .spin {
                    animation: spin 1s linear infinite;
                }

                .spin-large {
                    animation: spin 1.5s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .suggestions {
                    background: white;
                    border-radius: 12px;
                    padding: 8px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                    animation: slideDown 0.3s ease;
                }

                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .suggestion-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px 16px;
                    cursor: pointer;
                    border-radius: 8px;
                    transition: all 0.2s;
                }

                .suggestion-item:hover {
                    background: #f3f4f6;
                    transform: translateX(5px);
                }

                .suggestion-icon {
                    font-size: 24px;
                }

                .recent-searches {
                    background: rgba(255,255,255,0.15);
                    backdrop-filter: blur(10px);
                    border-radius: 12px;
                    padding: 16px;
                    margin-top: 16px;
                    border: 2px solid rgba(255,255,255,0.2);
                    animation: fadeIn 0.5s ease;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .recent-header {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: white;
                    font-weight: 600;
                    margin-bottom: 12px;
                    font-size: 14px;
                }

                .recent-items {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                }

                .recent-item {
                    background: rgba(255,255,255,0.2);
                    color: white;
                    border: 1px solid rgba(255,255,255,0.3);
                    padding: 6px 16px;
                    border-radius: 20px;
                    font-size: 14px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .recent-item:hover {
                    background: rgba(255,255,255,0.3);
                    transform: translateY(-2px);
                }

                .popular-languages {
                    max-width: 1200px;
                    margin: 0 auto 40px;
                    background: rgba(255,255,255,0.1);
                    backdrop-filter: blur(10px);
                    border-radius: 16px;
                    padding: 30px;
                    border: 2px solid rgba(255,255,255,0.2);
                }

                .popular-languages h3 {
                    color: white;
                    font-size: 22px;
                    font-weight: 700;
                    margin-bottom: 20px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                .language-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                    gap: 16px;
                }

                .language-card {
                    background: white;
                    border: none;
                    border-left: 4px solid;
                    padding: 16px 20px;
                    border-radius: 12px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    transition: all 0.3s;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }

                .language-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
                }

                .lang-icon {
                    font-size: 28px;
                }

                .lang-name {
                    font-weight: 600;
                    color: #1f2937;
                    font-size: 15px;
                }

                .alert {
                    max-width: 800px;
                    margin: 0 auto 30px;
                    padding: 16px 20px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    animation: slideIn 0.4s ease;
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                .alert.error {
                    background: #fee2e2;
                    color: #991b1b;
                    border: 2px solid #fca5a5;
                }

                .loading-state {
                    max-width: 600px;
                    margin: 60px auto;
                    text-align: center;
                    color: white;
                }

                .loading-spinner {
                    margin-bottom: 24px;
                }

                .loading-state p {
                    font-size: 18px;
                    margin-bottom: 20px;
                }

                .loading-dots {
                    display: flex;
                    justify-content: center;
                    gap: 8px;
                }

                .loading-dots span {
                    width: 12px;
                    height: 12px;
                    background: white;
                    border-radius: 50%;
                    animation: bounce 1.4s infinite ease-in-out;
                }

                .loading-dots span:nth-child(1) { animation-delay: -0.32s; }
                .loading-dots span:nth-child(2) { animation-delay: -0.16s; }

                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
                    40% { transform: scale(1); opacity: 1; }
                }

                .result-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    animation: fadeInUp 0.6s ease;
                }

                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .success-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: #d1fae5;
                    color: #065f46;
                    padding: 10px 20px;
                    border-radius: 25px;
                    font-weight: 600;
                    margin-bottom: 30px;
                    border: 2px solid #6ee7b7;
                }

                .documentation-section,
                .sources-section {
                    background: white;
                    border-radius: 16px;
                    padding: 30px;
                    margin-bottom: 30px;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.2);
                }

                .section-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: #667eea;
                    font-size: 24px;
                    font-weight: 700;
                    margin-bottom: 20px;
                    padding-bottom: 16px;
                    border-bottom: 3px solid #e5e7eb;
                }

                .documentation-content {
                    background: #f9fafb;
                    padding: 24px;
                    border-radius: 12px;
                    border-left: 4px solid #667eea;
                }

                .documentation-content p {
                    color: #1f2937;
                    font-size: 16px;
                    line-height: 1.8;
                    white-space: pre-wrap;
                }

                .sources-list {
                    display: flex;
                    flex-direction: column;
                    gap: 20px;
                }

                .source-card {
                    display: flex;
                    gap: 20px;
                    padding: 20px;
                    background: #f9fafb;
                    border-radius: 12px;
                    transition: all 0.3s;
                    border: 2px solid transparent;
                }

                .source-card:hover {
                    border-color: #667eea;
                    transform: translateX(5px);
                    box-shadow: 0 4px 12px rgba(102,126,234,0.2);
                }

                .source-number {
                    width: 40px;
                    height: 40px;
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    font-size: 18px;
                    flex-shrink: 0;
                }

                .source-content {
                    flex: 1;
                }

                .source-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    color: #667eea;
                    text-decoration: none;
                    font-weight: 600;
                    font-size: 18px;
                    margin-bottom: 8px;
                    transition: all 0.2s;
                }

                .source-link:hover {
                    color: #764ba2;
                    gap: 12px;
                }

                .source-name {
                    border-bottom: 2px solid transparent;
                    transition: border-color 0.2s;
                }

                .source-link:hover .source-name {
                    border-bottom-color: #764ba2;
                }

                .source-description {
                    color: #6b7280;
                    font-size: 15px;
                    line-height: 1.6;
                }

                .empty-state {
                    max-width: 600px;
                    margin: 80px auto;
                    text-align: center;
                    color: white;
                }

                .empty-icon {
                    opacity: 0.6;
                    margin-bottom: 24px;
                    animation: pulse 2s ease-in-out infinite;
                }

                @keyframes pulse {
                    0%, 100% { opacity: 0.6; transform: scale(1); }
                    50% { opacity: 0.8; transform: scale(1.05); }
                }

                .empty-state h3 {
                    font-size: 28px;
                    font-weight: 700;
                    margin-bottom: 12px;
                }

                .empty-state p {
                    font-size: 16px;
                    opacity: 0.9;
                }

                @media (max-width: 768px) {
                    .header h1 {
                        font-size: 32px;
                    }

                    .search-wrapper {
                        flex-direction: column;
                    }

                    .language-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }

                    .source-card {
                        flex-direction: column;
                    }
                }

                @media (max-width: 480px) {
                    .container {
                        padding: 20px 16px;
                    }

                    .header h1 {
                        font-size: 24px;
                    }

                    .language-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};

export default LanguageResources;
