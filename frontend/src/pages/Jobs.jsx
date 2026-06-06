import React, { useState, useEffect, useCallback } from 'react';
import { FileText, Target, Brain, CheckCircle, AlertCircle, TrendingUp, X, Upload, Award, Zap, BookOpen, Plus, Check, WifiOff, Moon, Sun, ChevronDown, Sparkles, History, Save } from 'lucide-react';
import API_BASE_URL from '../api';
import './ResumeMatcher.css'; // Import the CSS file

const Jobs = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedImprovements, setSelectedImprovements] = useState(new Set());
  const [updatedScore, setUpdatedScore] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showWorkflow, setShowWorkflow] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationMessage, setCelebrationMessage] = useState('');
  const [uploadedResume, setUploadedResume] = useState(null);
  const [uploadedJob, setUploadedJob] = useState(null);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isUploadingJob, setIsUploadingJob] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const BACKEND_URL = API_BASE_URL;
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const checkBackendHealth = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/health`);
      const data = await response.json();

      if (data.status === 'healthy' && data.vector_db === 'initialized') {
        setBackendStatus('connected');
        setError(null);
      } else {
        setBackendStatus('error');
        setError('Database not initialized. Please check backend logs.');
      }
    } catch (err) {
      setBackendStatus('disconnected');
      setError(`Cannot connect to backend. Please ensure the server is running on ${BACKEND_URL}`);
    }
  }, [BACKEND_URL]);

  const fetchHistory = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND_URL}/analysis`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setHistoryItems(data.items || []);
      }
    } catch (e) {
      console.warn('Failed to fetch history', e);
    }
  }, [BACKEND_URL, token]);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  useEffect(() => {
    if (token && backendStatus === 'connected') {
      fetchHistory();
    }
  }, [token, backendStatus, fetchHistory]);

  const uploadFile = async (file, type) => {
    if (!token || !file) return;
    const setUploading = type === 'resume' ? setIsUploadingResume : setIsUploadingJob;
    const setUploaded = type === 'resume' ? setUploadedResume : setUploadedJob;
    const setText = type === 'resume' ? setResume : setJobDescription;
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('type', type);
      const res = await fetch(`${BACKEND_URL}/files/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Upload failed');
      }
      const data = await res.json();
      setUploaded({ id: data.id, title: data.title, text: data.text || '' });
      setText(data.text || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const saveAnalysis = async () => {
    if (!token || !matchResult || !resume.trim() || !jobDescription.trim()) return;
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/analysis/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          resumeText: resume,
          jobDescriptionText: jobDescription,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || 'Save failed');
      }
      fetchHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const loadAnalysis = async (id) => {
    if (!token) return;
    setError(null);
    try {
      const res = await fetch(`${BACKEND_URL}/analysis/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load');
      const data = await res.json();
      setMatchResult(data);
      setSelectedImprovements(new Set());
      setUpdatedScore(null);
      setShowHistory(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const analyzeMatch = async () => {
    if (backendStatus !== 'connected') {
      setError('Backend is not connected. Please start the server first.');
      return;
    }
    const hasResumeText = resume.trim().length > 0;
    const hasJobText = jobDescription.trim().length > 0;
    if (!hasResumeText || !hasJobText) {
      setError('Please paste or upload both resume and job description.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      let result;
      if (token && uploadedResume?.id && uploadedJob?.id) {
        const res = await fetch(`${BACKEND_URL}/analysis/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            resumeId: uploadedResume.id,
            jobDescriptionId: uploadedJob.id,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || 'Failed to analyze');
        }
        result = await res.json();
        fetchHistory();
      } else {
        const res = await fetch(`${BACKEND_URL}/api/match-resume`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            job_description: jobDescription,
            resume,
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || 'Failed to analyze resume');
        }
        result = await res.json();
      }
      setMatchResult(result);
      setSelectedImprovements(new Set());
      setUpdatedScore(null);
    } catch (err) {
      setError(err.message);
      console.error('Error analyzing resume:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleImprovement = (improvementId, impact) => {
    const newSelected = new Set(selectedImprovements);

    if (newSelected.has(improvementId)) {
      newSelected.delete(improvementId);
    } else {
      newSelected.add(improvementId);
    }

    setSelectedImprovements(newSelected);

    const improvementsList = matchResult?.suggestions || matchResult?.improvements || [];

    const totalImpact = improvementsList
      .filter((imp) => newSelected.has(imp.id))
      .reduce((sum, imp) => sum + imp.impact, 0);

    const newScore = Math.min(100, matchResult.overallScore + totalImpact);
    
    if (newScore > (updatedScore || matchResult.overallScore)) {
      setCelebrationMessage(`🎉 Score improved by +${Math.round(newScore - matchResult.overallScore)}%!`);
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
    }
    
    setUpdatedScore(newScore);
  };
  // return a color for a given score; optionally adjust for dark mode so the
  // fill remains visible against the darker background.
  const getScoreColor = (score, dark = false) => {
    let color;
    if (score >= 75) {
      color = '#10b981';
    } else if (score >= 50) {
      color = '#f59e0b';
    } else {
      color = '#ef4444';
    }
    if (dark) {
      // lighten the color a little for better contrast in dark theme
      if (color === '#10b981') return '#4ade80'; // brighter green
      if (color === '#f59e0b') return '#fbbf24'; // brighter yellow
      if (color === '#ef4444') return '#f87171'; // brighter red
    }
    return color;
  };

  const getScoreLabel = (score) => {
    if (score >= 75) return 'Excellent Match';
    if (score >= 50) return 'Good Match';
    if (score >= 25) return 'Moderate Match';
    return 'Needs Improvement';
  };

  const loadSampleData = () => {
    setJobDescription(`Senior Full Stack Developer

We are seeking an experienced Full Stack Developer to join our growing team.

Key Responsibilities:
- Design and develop scalable web applications
- Work with React and TypeScript for frontend development
- Build RESTful APIs using Node.js and Express
- Deploy and maintain applications on AWS
- Collaborate with cross-functional teams

Required Skills:
- Expert knowledge of React, TypeScript, and JavaScript
- Strong backend experience with Node.js and Express
- Experience with PostgreSQL and MongoDB databases
- Proficiency in AWS services (EC2, S3, Lambda)
- Knowledge of Docker and Kubernetes
- Understanding of CI/CD pipelines

Preferred:
- Experience with GraphQL
- Knowledge of microservices architecture
- Bachelor's degree in Computer Science`);

    setResume(`Rajeev Guptha
Full Stack Developer

PROFESSIONAL SUMMARY
Experienced Full Stack Developer with expertise in building scalable web applications using modern technologies.

TECHNICAL SKILLS
Frontend: React, JavaScript, HTML, CSS
Backend: Node.js, Express, Python
Databases: PostgreSQL, MongoDB
Cloud: AWS (EC2, S3)
Other: RESTful APIs, Git

Projects
- E-commerce Platform: Developed a full-featured e-commerce platform using React and Node.js, integrating payment gateways and user authentication.
- Task Management App: Built a task management application with React and Express, featuring real-time collaboration and notifications.
- Portfolio Website: Created a personal portfolio website to showcase projects and skills using React and hosted on AWS S3.

EDUCATION
Bachelor of Science in Computer Science | Neil gogte insititute of technology | State Telangana | 2022-2026`);
  };

  const currentScore = updatedScore !== null ? updatedScore : matchResult?.overallScore;

  return (
    <div className={`matcher-container ${darkMode ? 'dark' : 'light'}`}>
      {showCelebration && (
        <div className="celebration-popup">
          <Sparkles size={24} />
          <span>{celebrationMessage}</span>
        </div>
      )}

      <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      {backendStatus !== 'connected' && (
        <div className={`status-banner ${backendStatus}`}>
          {backendStatus === 'checking' && (
            <>
              <div className="status-spinner" />
              <span>Connecting to server...</span>
            </>
          )}
          {backendStatus === 'disconnected' && (
            <>
              <WifiOff size={20} />
              <span>Server Disconnected</span>
              <button onClick={checkBackendHealth} className="retry-btn">Retry</button>
            </>
          )}
          {backendStatus === 'error' && (
            <>
              <AlertCircle size={20} />
              <span>Server Error</span>
              <button onClick={checkBackendHealth} className="retry-btn">Retry</button>
            </>
          )}
        </div>
      )}

      <div className="matcher-header">
        <div className="header-icon-wrapper">
          <Brain size={48} className="brain-icon" />
        </div>
        <h1>AI Resume Matcher</h1>
        <p className="header-subtitle">Match your resume with job descriptions using AI</p>
      </div>

      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="close-error">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="input-section">
        <div className="input-controls">
          <button className="sample-btn" onClick={loadSampleData}>
            <FileText size={18} />
            Load Sample
          </button>
          {token && (
            <button
              className="sample-btn"
              onClick={() => setShowHistory(!showHistory)}
              style={{ marginRight: 8 }}
            >
              <History size={18} />
              History ({historyItems.length})
            </button>
          )}
          {(jobDescription || resume || uploadedResume || uploadedJob) && (
            <button className="clear-btn" onClick={() => {
              setJobDescription('');
              setResume('');
              setUploadedResume(null);
              setUploadedJob(null);
              setMatchResult(null);
              setSelectedImprovements(new Set());
              setUpdatedScore(null);
              setError(null);
            }}>
              <X size={18} />
              Clear
            </button>
          )}
        </div>

        {showHistory && token && historyItems.length > 0 && (
          <div className="history-panel" style={{
            marginBottom: 16,
            padding: 16,
            background: 'var(--bg-secondary, #f8fafc)',
            borderRadius: 12,
            border: '1px solid var(--border, #e2e8f0)',
          }}>
            <h4 style={{ margin: '0 0 12px 0' }}>Past Analyses</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {historyItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => loadAnalysis(item.id)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: '#fff',
                    cursor: 'pointer',
                    fontSize: 14,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span>{item.overallScore}%</span>
                  <span style={{ color: '#64748b' }}>
                    {item.resumeTitle || 'Resume'} vs {item.jobTitle || 'Job'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="input-grid">
          <div className="input-box">
            <label className="input-label">
              <Target size={20} />
              Job Description
              {uploadedJob && (
                <span style={{ marginLeft: 8, fontSize: 12, color: '#10b981' }}>
                  ✓ {uploadedJob.title}
                </span>
              )}
            </label>
            <textarea
              className="input-textarea"
              placeholder="Paste the job description here or upload a file..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={12}
            />
            {token && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="file"
                  id="job-upload"
                  accept=".pdf,.docx,.doc,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFile(f, 'job_description');
                    e.target.value = '';
                  }}
                />
                <label
                  htmlFor="job-upload"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    color: '#6366f1',
                    cursor: 'pointer',
                  }}
                >
                  {isUploadingJob ? (
                    <span className="spinner" style={{ width: 16, height: 16 }} />
                  ) : (
                    <Upload size={16} />
                  )}
                  {isUploadingJob ? 'Uploading...' : 'Upload PDF/DOCX/TXT'}
                </label>
                {uploadedJob && (
                  <button
                    type="button"
                    onClick={() => { setUploadedJob(null); setJobDescription(''); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}
            <div className="char-count">{jobDescription.length} characters</div>
          </div>

          <div className="input-box">
            <label className="input-label">
              <Upload size={20} />
              Your Resume
              {uploadedResume && (
                <span style={{ marginLeft: 8, fontSize: 12, color: '#10b981' }}>
                  ✓ {uploadedResume.title}
                </span>
              )}
            </label>
            <textarea
              className="input-textarea"
              placeholder="Paste your resume content here or upload a file..."
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              rows={12}
            />
            {token && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="file"
                  id="resume-upload"
                  accept=".pdf,.docx,.doc,.txt"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFile(f, 'resume');
                    e.target.value = '';
                  }}
                />
                <label
                  htmlFor="resume-upload"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    color: '#6366f1',
                    cursor: 'pointer',
                  }}
                >
                  {isUploadingResume ? (
                    <span className="spinner" style={{ width: 16, height: 16 }} />
                  ) : (
                    <Upload size={16} />
                  )}
                  {isUploadingResume ? 'Uploading...' : 'Upload PDF/DOCX/TXT'}
                </label>
                {uploadedResume && (
                  <button
                    type="button"
                    onClick={() => { setUploadedResume(null); setResume(''); }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            )}
            <div className="char-count">{resume.length} characters</div>
          </div>
        </div>

        <div className="analyze-section">
          <button
            onClick={analyzeMatch}
            disabled={!jobDescription.trim() || !resume.trim() || isAnalyzing || backendStatus !== 'connected'}
            className={`analyze-btn ${(!jobDescription.trim() || !resume.trim() || backendStatus !== 'connected') ? 'disabled' : ''}`}
          >
            {isAnalyzing ? (
              <>
                <span className="spinner"></span>
                Analyzing...
              </>
            ) : (
              <>
                <Brain size={20} />
                Analyze Match
                <Zap size={18} className="zap-icon" />
              </>
            )}
          </button>
          {backendStatus !== 'connected' && (
            <p className="backend-warning">Server must be running to analyze</p>
          )}
        </div>
      </div>

      {matchResult && (
        <div className="results-section">
          <div className="score-card">            <div className="score-header">
              <div className="score-main">
                <div className="score-circle" style={{ borderColor: getScoreColor(currentScore) }}>
                  <div className="score-number" style={{ color: getScoreColor(currentScore) }}>
                    {currentScore}%
                  </div>
                  <div className="score-label">{getScoreLabel(currentScore)}</div>
                </div>
                {updatedScore !== null && (
                  <div className="score-improvement">
                    <TrendingUp size={24} color="#10b981" />
                    <span className="improvement-text">
                      +{updatedScore - matchResult.overallScore}% improvement
                    </span>
                  </div>
                )}
              </div>

              <div className="score-breakdown">
                <h3>Performance Metrics</h3>
                <div className="metrics-grid">
                  <div className="metric-item">
                    <div className="metric-header">
                      <span className="metric-name">Skills Match</span>
                      <span className="metric-value">{matchResult.skillsScore}%</span>
                    </div>
                    <div className="metric-bar">
                      <div
                      className="metric-fill"
                      style={{
                        width: `${matchResult.skillsScore}%`,
                        backgroundColor: getScoreColor(matchResult.skillsScore, darkMode),
                      }}
                    >
                        <span className="metric-glow"></span>
                      </div>
                    </div>
                  </div>
                  <div className="metric-item">
                    <div className="metric-header">
                      <span className="metric-name">Experience</span>
                      <span className="metric-value">{matchResult.experienceScore}%</span>
                    </div>
                    <div className="metric-bar">
                      <div
                          className="metric-fill"
                          style={{
                            width: `${matchResult.experienceScore}%`,
                            backgroundColor: getScoreColor(matchResult.experienceScore, darkMode),
                          }}
                        >
                        <span className="metric-glow"></span>
                      </div>
                    </div>
                  </div>
                  <div className="metric-item">
                    <div className="metric-header">
                      <span className="metric-name">Education</span>
                      <span className="metric-value">{matchResult.educationScore}%</span>
                    </div>
                    <div className="metric-bar">
                      <div
                          className="metric-fill"
                          style={{
                            width: `${matchResult.educationScore}%`,
                            backgroundColor: getScoreColor(matchResult.educationScore, darkMode),
                          }}
                        >
                        <span className="metric-glow"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="stats-grid">
              <div className="stat-card">
                <CheckCircle size={24} color="#10b981" />
                <div className="stat-info">
                  <div className="stat-value">{matchResult.matchedSkillsCount ?? matchResult.matchedSkills?.length ?? 0}</div>
                  <div className="stat-label">Matched Skills</div>
                </div>
              </div>
              <div className="stat-card">
                <AlertCircle size={24} color="#f59e0b" />
                <div className="stat-info">
                  <div className="stat-value">{matchResult.missingSkillsCount ?? matchResult.missingTechnicalSkills?.length ?? matchResult.missingSkills?.length ?? 0}</div>
                  <div className="stat-label">Missing Skills</div>
                </div>
              </div>
              <div className="stat-card">
                <Award size={24} color="#6366f1" />
                <div className="stat-info">
                  <div className="stat-value">{matchResult.maxPossibleScore}%</div>
                  <div className="stat-label">Max Possible</div>
                </div>
              </div>
            </div>
          </div>

          {matchResult.matchedSkills && matchResult.matchedSkills.length > 0 && (
            <div className="keyword-section">
              <h3 className="section-title">
                <CheckCircle size={20} color="#10b981" />
                Matched Skills
              </h3>
              <div className="keyword-grid">
                {matchResult.matchedSkills.map((skill, i) => (
                  <span key={i} className="keyword-badge matched">{skill}</span>
                ))}
              </div>
            </div>
          )}

          {(matchResult.missingTechnicalSkills || matchResult.missingSkills) && (matchResult.missingTechnicalSkills || matchResult.missingSkills).length > 0 && (
            <div className="keyword-section">
              <h3 className="section-title">
                <AlertCircle size={20} color="#f59e0b" />
                Skills to Add
              </h3>
              <div className="keyword-grid">
                {(matchResult.missingTechnicalSkills || matchResult.missingSkills).map((skill, i) => (
                  <span key={i} className="keyword-badge missing">{skill}</span>
                ))}
              </div>
            </div>
          )}

          {(matchResult.suggestions || matchResult.improvements) && (matchResult.suggestions || matchResult.improvements).length > 0 && (
            <div className="improvements-section">
              <h3 className="section-title">
                <Zap size={20} color="#6366f1" />
                Suggested Improvements
                <span className="subtitle">Click to see score impact</span>
              </h3>
              <div className="improvements-grid">
                {(matchResult.suggestions || matchResult.improvements).map((improvement) => (
                  <div
                    key={improvement.id}
                    className={`improvement-card ${selectedImprovements.has(improvement.id) ? 'selected' : ''}`}
                    onClick={() => toggleImprovement(improvement.id, improvement.impact)}
                  >
                    <div className="improvement-checkbox">
                      {selectedImprovements.has(improvement.id) ? (
                        <Check size={18} color="white" />
                      ) : (
                        <Plus size={18} />
                      )}
                    </div>
                    <div className="improvement-content">
                      <h4>{improvement.title}</h4>
                      {"description" in improvement && <p>{improvement.description}</p>}
                      <div className="improvement-impact">
                        <TrendingUp size={16} />
                        <span>+{improvement.impact}% boost</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchResult.courseRecommendations && matchResult.courseRecommendations.length > 0 && (
            <div className="keyword-section">
              <h3 className="section-title">
                <BookOpen size={20} color="#6366f1" />
                Course Recommendations
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {matchResult.courseRecommendations.map((rec, i) => (
                  <a
                    key={i}
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '12px 16px',
                      background: 'var(--bg-secondary, #f8fafc)',
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                      color: '#334155',
                      textDecoration: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>{rec.title}</span>
                    <span style={{ fontSize: 12, color: '#64748b' }}>{rec.provider}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="recommendation-card">
            <h3>
              <BookOpen size={20} />
              Assessment
            </h3>
            <p>
              {currentScore >= 75
                ? '🎉 Excellent! Your resume is a strong match for this position.'
                : currentScore >= 50
                  ? '👍 Good match! Select improvements above to boost your score.'
                  : '📝 Your resume needs optimization. Focus on adding missing skills to improve matching.'}
            </p>
            {selectedImprovements.size > 0 && (
              <div className="selected-improvements-summary">
                <strong>Selected {selectedImprovements.size} improvement(s)</strong>
                <span>Projected score: {updatedScore}%</span>
              </div>
            )}
            {token && (
              <button
                onClick={saveAnalysis}
                disabled={isSaving}
                style={{
                  marginTop: 12,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 16px',
                  background: 'linear-gradient(90deg, #10b981, #059669)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  fontWeight: 500,
                  fontSize: 14,
                }}
              >
                <Save size={18} />
                {isSaving ? 'Saving...' : 'Save to History'}
              </button>
            )}
          </div>
        </div>
      )}

      {!matchResult && !isAnalyzing && backendStatus === 'connected' && (
        <div className="empty-state">
          <Brain size={64} className="empty-icon" />
          <h3>Ready to Analyze Your Resume</h3>
          <p>Upload your job description and resume to get AI-powered matching insights</p>
          
          <button className="workflow-toggle" onClick={() => setShowWorkflow(!showWorkflow)}>
            <span>How it works</span>
            <ChevronDown size={18} className={showWorkflow ? 'rotated' : ''} />
          </button>
          
          {showWorkflow && (
            <div className="workflow-container">
              <div className="workflow-steps">
                <div className="workflow-step">
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <h4>Text Extraction</h4>
                    <p>Extract content from documents</p>
                  </div>
                </div>
                <div className="workflow-arrow">→</div>
                <div className="workflow-step">
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <h4>Embedding Generation</h4>
                    <p>Convert text to vectors</p>
                  </div>
                </div>
                <div className="workflow-arrow">→</div>
                <div className="workflow-step">
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <h4>Vector Database</h4>
                    <p>Store in FAISS database</p>
                  </div>
                </div>
                <div className="workflow-arrow">→</div>
                <div className="workflow-step">
                  <div className="step-number">4</div>
                  <div className="step-content">
                    <h4>Similarity Analysis</h4>
                    <p>Calculate match score</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {!matchResult && !isAnalyzing && backendStatus !== 'connected' && (
        <div className="empty-state error">
          <WifiOff size={64} className="empty-icon" />
          <h3>Server Not Connected</h3>
          <p>Please start the server to use the Resume Matcher</p>
          <code>python main.py</code>
          <button onClick={checkBackendHealth} className="retry-large-btn">
            Check Connection
          </button>
        </div>
      )}
    </div>
  );
};

export default Jobs;



