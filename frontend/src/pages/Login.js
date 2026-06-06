import React, { useState } from "react";
import API_BASE_URL from "../api";

const BACKEND_URL = API_BASE_URL;

function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter email and password");
      return;
    }
    if (isSignup && !name.trim()) {
      setError("Please enter your name");
      return;
    }
    setLoading(true);
    try {
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";
      const body = isSignup ? { email, password, name: name.trim() } : { email, password };
      const res = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || "Authentication failed");
      }
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user || {}));
      localStorage.setItem("isLoggedIn", "true");
      onLogin();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background:
          "linear-gradient(135deg, #5f7cff 0%, #7b4dff 50%, #a855f7 100%)",
        fontFamily: "sans-serif",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          width: "380px",
          padding: "2.5rem",
          borderRadius: "18px",
          background: "rgba(255,255,255,0.12)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          border: "1px solid rgba(255,255,255,0.2)",
          boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
          color: "white",
          textAlign: "center",
        }}
      >
        <h1 style={{ marginBottom: "5px", fontWeight: "700" }}>
          Career <span style={{ color: "#ffd166" }}>Xpert</span>
        </h1>
        <p style={{ opacity: 0.85, marginBottom: "25px" }}>
          {isSignup ? "Create your account" : "Login to continue your career journey"}
        </p>

        {isSignup && (
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={inputStyle}
          />
        )}
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        {error && (
          <div
            style={{
              padding: "10px",
              marginBottom: "15px",
              backgroundColor: "rgba(239,68,68,0.3)",
              borderRadius: "8px",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
        </button>

        <p
          style={{
            marginTop: "15px",
            fontSize: "14px",
            opacity: 0.8,
            cursor: "pointer",
            textDecoration: "underline",
          }}
          onClick={() => {
            setIsSignup(!isSignup);
            setError("");
          }}
        >
          {isSignup ? "Already have an account? Log in" : "Don't have an account? Sign up"}
        </p>
        <p style={{ marginTop: "8px", fontSize: "13px", opacity: 0.7 }}>
          AI Powered Resume Matching
        </p>
      </form>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "15px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  fontSize: "15px",
  boxSizing: "border-box",
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  borderRadius: "10px",
  border: "none",
  background: "linear-gradient(90deg,#ffd166,#ff7a18)",
  color: "#222",
  fontWeight: "600",
  fontSize: "16px",
  cursor: "pointer",
  transition: "0.3s",
};

export default Login;
