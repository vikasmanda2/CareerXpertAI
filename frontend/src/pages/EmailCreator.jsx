import React, { useState, useEffect } from "react";
import "./EmailCreator.css";
import API_BASE_URL from "../api";

const EmailCreator = () => {
    const [form, setForm] = useState({
        name: "",
        company: "",
        role: "",
        purpose: "",
        tone: "professional",
    });

    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);
    const [backendStatus, setBackendStatus] = useState("checking");
    const [showResult, setShowResult] = useState(false);

    useEffect(() => {
        checkBackend();
    }, []);

    const checkBackend = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            if (response.ok) {
                const data = await response.json();
                if (data.status === "healthy") {
                    setBackendStatus("connected");
                } else {
                    setBackendStatus("error");
                }
            } else {
                setBackendStatus("error");
            }
        } catch (error) {
            setBackendStatus("offline");
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const generateMail = async () => {
        if (!form.name || !form.company || !form.purpose) {
            alert("Please fill in Name, Company, and Purpose fields");
            return;
        }

        setLoading(true);
        setResult("");
        setShowResult(false);

        try {
            const response = await fetch(`${API_BASE_URL}/generate-email`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(form),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.error) {
                setResult(`⚠️ Error: ${data.error}`);
            } else {
                setResult(data.email);
            }
            setShowResult(true);
        } catch (error) {
            setResult(
                "⚠️ Error generating email. Make sure:\n" +
                `1. Backend is running on ${API_BASE_URL}\n` +
                "2. Run: uvicorn debug_main:app --host 127.0.0.1 --port 8000 --reload\n" +
                "3. Check your GROQ_API_KEY in .env file\n\n" +
                `Error details: ${error.message}`
            );
            setShowResult(true);
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(result);
        const btn = document.querySelector('.copy-btn');
        btn.textContent = "✓ Copied!";
        setTimeout(() => {
            btn.textContent = "📋 Copy to Clipboard";
        }, 2000);
    };

    const clearForm = () => {
        setForm({
            name: "",
            company: "",
            role: "",
            purpose: "",
            tone: "professional",
        });
        setResult("");
        setShowResult(false);
    };

    return (
        <div className="email-creator-container">
            <div className="animated-background">
                <div className="gradient-orb orb-1"></div>
                <div className="gradient-orb orb-2"></div>
                <div className="gradient-orb orb-3"></div>
            </div>

            <div className="content-wrapper">
                {/* Status Banner - Only show when NOT connected */}
                {backendStatus !== "connected" && (
                    <div className={`status-banner status-${backendStatus}`}>
                        <div className="status-content">
                            <span className="status-icon">
                                {backendStatus === "offline" ? "❌" : "⏳"}
                            </span>
                            <span className="status-text">
                                {backendStatus === "offline" && "Backend Offline - Start the server!"}
                                {backendStatus === "checking" && "Checking backend connection..."}
                                {backendStatus === "error" && "Backend Error"}
                            </span>
                            <button onClick={checkBackend} className="retry-btn">
                                Retry Connection
                            </button>
                        </div>
                    </div>
                )}

                {/* Header */}
                <div className="header-section">
                    <h1 className="main-title">
                        <span className="title-text">Cold Email Generator</span>
                        <span className="title-emoji">✉️</span>
                    </h1>
                    <p className="subtitle">
                        Generate professional cold emails with AI in seconds
                    </p>
                </div>

                {/* Main Form Card */}
                <div className="form-card">
                    <div className="form-grid">
                        <div className="input-group">
                            <label className="input-label">
                                <span className="label-icon">👤</span>
                                Recipient Name *
                            </label>
                            <input
                                type="text"
                                name="name"
                                placeholder="e.g., John Smith"
                                value={form.name}
                                onChange={handleChange}
                                className="input-field"
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label">
                                <span className="label-icon">🏢</span>
                                Company Name *
                            </label>
                            <input
                                type="text"
                                name="company"
                                placeholder="e.g., Google, Microsoft, etc."
                                value={form.company}
                                onChange={handleChange}
                                className="input-field"
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label">
                                <span className="label-icon">💼</span>
                                Job Role / Product
                            </label>
                            <input
                                type="text"
                                name="role"
                                placeholder="e.g., Software Developer, Marketing Manager"
                                value={form.role}
                                onChange={handleChange}
                                className="input-field"
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label">
                                <span className="label-icon">🎯</span>
                                Purpose of Email *
                            </label>
                            <textarea
                                name="purpose"
                                placeholder="e.g., Inquiring about job opportunities, pitching a product, requesting a meeting..."
                                rows="4"
                                value={form.purpose}
                                onChange={handleChange}
                                className="input-field textarea-field"
                            ></textarea>
                        </div>

                        <div className="input-group">
                            <label className="input-label">
                                <span className="label-icon">🎭</span>
                                Tone
                            </label>
                            <select
                                name="tone"
                                value={form.tone}
                                onChange={handleChange}
                                className="input-field select-field"
                            >
                                <option value="professional">Professional</option>
                                <option value="friendly">Friendly</option>
                                <option value="persuasive">Persuasive</option>
                            </select>
                        </div>

                        <div className="button-group">
                            <button
                                onClick={generateMail}
                                disabled={loading || backendStatus !== "connected"}
                                className={`primary-btn ${loading ? 'loading' : ''}`}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner"></span>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <span className="btn-icon">✨</span>
                                        Generate Email
                                    </>
                                )}
                            </button>

                            <button
                                onClick={clearForm}
                                disabled={loading}
                                className="clear-btn"
                            >
                                <span className="btn-icon">🗑️</span>
                                Clear
                            </button>
                        </div>
                    </div>

                    {/* Result Section */}
                    {showResult && result && (
                        <div className="result-section">
                            <div className="result-header">
                                <h3 className="result-title">
                                    <span className="result-icon">📧</span>
                                    Generated Email
                                </h3>
                                {!result.startsWith("⚠️") && (
                                    <button onClick={copyToClipboard} className="copy-btn">
                                        📋 Copy to Clipboard
                                    </button>
                                )}
                            </div>
                            <pre className={`result-content ${result.startsWith("⚠️") ? 'error' : ''}`}>
                                {result}
                            </pre>
                        </div>
                    )}
                </div>

                {/* Setup Instructions */}
                {backendStatus === "offline" && (
                    <div className="instructions-card">
                        <h3 className="instructions-title">
                            🚨 Backend Setup Required
                        </h3>
                        <ol className="instructions-list">
                            <li>Make sure you have the backend code saved as <code>debug_main.py</code></li>
                            <li>Create a <code>.env</code> file with your Groq API key:
                                <pre className="code-block">GROQ_API_KEY=your_api_key_here</pre>
                            </li>
                            <li>Install dependencies:
                                <pre className="code-block">pip install fastapi uvicorn groq python-dotenv</pre>
                            </li>
                            <li>Start the backend:
                                <pre className="code-block">uvicorn debug_main:app --host 127.0.0.1 --port 8000 --reload</pre>
                            </li>
                            <li>Click the <strong>"Retry Connection"</strong> button above once the backend is running</li>
                        </ol>
                    </div>
                )}

                {/* Footer */}
                <div className="footer">
                    <p>Powered by Groq AI • llama-3.1-8b-instant</p>
                </div>
            </div>
        </div>
    );
};

export default EmailCreator;
