import React, { useState, useEffect } from 'react';
import { FileText, Target, Zap, BarChart3, Sparkles, ChevronRight, Upload, CheckCircle } from 'lucide-react';
import Chatbot from '../components/Chatbot';

const Home = ({ onNavigate, onStartMatching }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const features = [
        { 
            icon: <Target size={40} />, 
            title: 'Smart AI Matching', 
            description: 'Advanced algorithm analyzes your resume against job requirements for precise matching' 
        },
        { 
            icon: <BarChart3 size={40} />, 
            title: 'Detailed Analytics', 
            description: 'Get comprehensive insights with keyword analysis and improvement suggestions' 
        },
        { 
            icon: <Zap size={40} />, 
            title: 'Instant Results', 
            description: 'Receive your match score and detailed report in seconds' 
        }
    ];

    const benefits = [
        { icon: '🎯', title: 'Keyword Optimization', description: 'Identify missing keywords to improve your resume' },
        { icon: '📊', title: 'Match Score', description: 'Get a percentage score showing how well you match' },
        { icon: '✅', title: 'Matched Skills', description: 'See which of your skills align with the job' },
        { icon: '⚠️', title: 'Gap Analysis', description: 'Discover what skills you need to develop' },
        { icon: '💡', title: 'Recommendations', description: 'Receive personalized improvement suggestions' },
        { icon: '🚀', title: 'Career Growth', description: 'Track your progress and skill development' }
    ];

    const howItWorks = [
        { step: '1', title: 'Upload Resume', description: 'Paste your resume content or upload your document', icon: <Upload size={32} /> },
        { step: '2', title: 'Add Job Description', description: 'Copy and paste the job posting you\'re interested in', icon: <FileText size={32} /> },
        { step: '3', title: 'Get Match Score', description: 'Receive instant analysis with detailed insights', icon: <BarChart3 size={32} /> }
    ];

    return (
        <div className="home-container">
            {/* Hero Section */}
            <section className="hero">
                <div className={`hero-content ${isVisible ? 'visible' : ''}`}>
                    <div className="badge">
                        <Sparkles size={16} />
                        <span>AI-Powered Resume Analysis</span>
                    </div>
                    <h1>Match Your Resume with <span className="highlight">Any Job</span></h1>
                    <p>Instantly discover how well your resume matches job descriptions with our advanced AI-powered analyzer</p>

                    <div className="hero-buttons">
                        <button onClick={() => onStartMatching?.()} className="btn-primary">
                            Start Matching Now
                            <ChevronRight size={18} />
                        </button>
                        <button className="btn-outline">See How It Works</button>
                    </div>

                    <div className="hero-features">
                        <div className="hero-feature">
                            <CheckCircle size={20} />
                            <span>Free to Use</span>
                        </div>
                        <div className="hero-feature">
                            <CheckCircle size={20} />
                            <span>Instant Results</span>
                        </div>
                        <div className="hero-feature">
                            <CheckCircle size={20} />
                            <span>No Registration</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="how-it-works">
                <h2>How It Works</h2>
                <p className="subtitle">Get your match score in three simple steps</p>
                <div className="steps-grid">
                    {howItWorks.map((item, i) => (
                        <div key={i} className="step-card">
                            <div className="step-number">{item.step}</div>
                            <div className="step-icon">{item.icon}</div>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section className="features">
                <h2>Why Use Our Resume Matcher?</h2>
                <p className="subtitle">Powerful features to help you land your dream job</p>
                <div className="features-grid">
                    {features.map((feature, i) => (
                        <div key={i} className="feature-card">
                            <div className="feature-icon">{feature.icon}</div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Benefits Section */}
            <section className="benefits">
                <h2>What You'll Get</h2>
                <p className="subtitle">Comprehensive insights to optimize your resume</p>
                <div className="benefits-grid">
                    {benefits.map((benefit, i) => (
                        <div key={i} className="benefit-card">
                            <div className="benefit-icon">{benefit.icon}</div>
                            <h4>{benefit.title}</h4>
                            <p>{benefit.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <Sparkles size={40} className="cta-icon" />
                <h2>Ready to Optimize Your Resume?</h2>
                <p>Join thousands of job seekers who improved their chances with our AI-powered matching tool</p>
                <div className="cta-buttons">
                    <button onClick={() => onStartMatching?.()} className="btn-secondary">
                        Start Free Analysis
                    </button>
                </div>
            </section>

            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }
                
                .home-container {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    background: linear-gradient(135deg, #f5f7fa 0%, #e8f0fe 50%, #f3e7fa 100%);
                    min-height: 100vh;
                }

                .hero {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 120px 20px 80px;
                    text-align: center;
                    position: relative;
                    overflow: hidden;
                }

                .hero::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%),
                                radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 0%, transparent 50%);
                    pointer-events: none;
                }
                
                .hero-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    opacity: 0;
                    transform: translateY(20px);
                    transition: all 0.8s ease;
                    position: relative;
                    z-index: 1;
                }
                
                .hero-content.visible {
                    opacity: 1;
                    transform: translateY(0);
                }
                
                .badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    background: rgba(255,255,255,0.2);
                    backdrop-filter: blur(10px);
                    padding: 8px 20px;
                    border-radius: 25px;
                    font-size: 14px;
                    margin-bottom: 24px;
                    font-weight: 500;
                }
                
                .hero h1 {
                    font-size: 56px;
                    font-weight: 800;
                    margin-bottom: 20px;
                    line-height: 1.2;
                }
                
                .highlight {
                    display: inline-block;
                    background: linear-gradient(to right, #fef08a, #fda4af);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
                
                .hero p {
                    font-size: 20px;
                    margin-bottom: 40px;
                    color: rgba(255,255,255,0.9);
                    max-width: 700px;
                    margin-left: auto;
                    margin-right: auto;
                }
                
                .hero-buttons {
                    display: flex;
                    gap: 16px;
                    justify-content: center;
                    flex-wrap: wrap;
                    margin-bottom: 40px;
                }
                
                .btn-primary {
                    background: white;
                    color: #667eea;
                    border: none;
                    padding: 18px 36px;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 16px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.3s;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                }
                
                .btn-primary:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 40px rgba(0,0,0,0.3);
                }
                
                .btn-outline {
                    background: transparent;
                    color: white;
                    border: 2px solid white;
                    padding: 18px 36px;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 16px;
                    cursor: pointer;
                    transition: all 0.3s;
                }
                
                .btn-outline:hover {
                    background: white;
                    color: #667eea;
                }

                .hero-features {
                    display: flex;
                    gap: 30px;
                    justify-content: center;
                    flex-wrap: wrap;
                }

                .hero-feature {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: rgba(255,255,255,0.95);
                    font-size: 15px;
                    font-weight: 500;
                }

                .how-it-works {
                    padding: 80px 20px;
                    text-align: center;
                    background: white;
                }

                .how-it-works h2 {
                    font-size: 42px;
                    font-weight: 800;
                    color: #1f2937;
                    margin-bottom: 16px;
                }

                .subtitle {
                    font-size: 18px;
                    color: #6b7280;
                    margin-bottom: 60px;
                }

                .steps-grid {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 40px;
                }

                .step-card {
                    padding: 40px 30px;
                    border-radius: 16px;
                    text-align: center;
                    transition: transform 0.3s ease;
                    position: relative;
                }

                .step-card:hover {
                    transform: translateY(-5px);
                }

                .step-number {
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    width: 50px;
                    height: 50px;
                    background: linear-gradient(135deg, #667eea, #764ba2);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 24px;
                    font-weight: 800;
                }

                .step-icon {
                    color: #667eea;
                    margin-bottom: 20px;
                }

                .step-card h3 {
                    font-size: 24px;
                    font-weight: 700;
                    color: #1f2937;
                    margin-bottom: 16px;
                }

                .step-card p {
                    color: #6b7280;
                    font-size: 16px;
                    line-height: 1.6;
                }

                .features {
                    padding: 80px 20px;
                    text-align: center;
                    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                }

                .features h2 {
                    font-size: 42px;
                    font-weight: 800;
                    color: #1f2937;
                    margin-bottom: 16px;
                }

                .features-grid {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 40px;
                }

                .feature-card {
                    background: white;
                    padding: 40px 30px;
                    border-radius: 16px;
                    text-align: center;
                    transition: all 0.3s ease;
                    box-shadow: 0 5px 20px rgba(0,0,0,0.08);
                }

                .feature-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 40px rgba(0,0,0,0.15);
                }

                .feature-icon {
                    color: #667eea;
                    margin-bottom: 20px;
                }

                .feature-card h3 {
                    font-size: 24px;
                    font-weight: 700;
                    color: #1f2937;
                    margin-bottom: 16px;
                }

                .feature-card p {
                    color: #6b7280;
                    font-size: 16px;
                    line-height: 1.6;
                }

                .benefits {
                    padding: 80px 20px;
                    background: white;
                    text-align: center;
                }

                .benefits h2 {
                    font-size: 42px;
                    font-weight: 800;
                    color: #1f2937;
                    margin-bottom: 16px;
                }

                .benefits-grid {
                    max-width: 1200px;
                    margin: 60px auto 0;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 30px;
                }

                .benefit-card {
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                    padding: 30px 20px;
                    border-radius: 16px;
                    text-align: center;
                    transition: all 0.3s ease;
                    border: 2px solid transparent;
                }

                .benefit-card:hover {
                    transform: translateY(-5px);
                    border-color: #667eea;
                }

                .benefit-icon {
                    font-size: 48px;
                    margin-bottom: 16px;
                }

                .benefit-card h4 {
                    font-size: 18px;
                    font-weight: 700;
                    color: #1f2937;
                    margin-bottom: 8px;
                }

                .benefit-card p {
                    color: #6b7280;
                    font-size: 14px;
                    line-height: 1.5;
                }

                .cta {
                    background: linear-gradient(135deg, #1e293b, #334155);
                    color: white;
                    padding: 100px 20px;
                    text-align: center;
                }

                .cta-icon {
                    color: #fbbf24;
                    margin-bottom: 30px;
                }

                .cta h2 {
                    font-size: 42px;
                    font-weight: 800;
                    margin-bottom: 20px;
                }

                .cta p {
                    font-size: 20px;
                    color: #cbd5e1;
                    margin-bottom: 40px;
                    max-width: 600px;
                    margin-left: auto;
                    margin-right: auto;
                }

                .cta-buttons {
                    display: flex;
                    gap: 20px;
                    justify-content: center;
                    flex-wrap: wrap;
                }

                .btn-secondary {
                    background: white;
                    color: #667eea;
                    border: none;
                    padding: 18px 36px;
                    border-radius: 12px;
                    font-weight: 600;
                    font-size: 16px;
                    cursor: pointer;
                    transition: all 0.3s;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                }
                
                .btn-secondary:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 40px rgba(0,0,0,0.3);
                }

                @media (max-width: 768px) {
                    .hero h1 { font-size: 36px; }
                    .features-grid { grid-template-columns: 1fr; }
                    .benefits-grid { grid-template-columns: repeat(2, 1fr); }
                    .steps-grid { grid-template-columns: 1fr; }
                    .hero-features { flex-direction: column; align-items: center; }
                }

                @media (max-width: 480px) {
                    .benefits-grid { grid-template-columns: 1fr; }
                    .hero-buttons { flex-direction: column; align-items: center; }
                    .hero h1 { font-size: 28px; }
                    .features h2, .benefits h2, .cta h2, .how-it-works h2 { font-size: 32px; }
                }
            `}</style>
            <Chatbot />
        </div>
    );
};

export default Home;