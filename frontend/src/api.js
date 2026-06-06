const rawBaseUrl = process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:8000";

// Avoid accidental double slashes when composing endpoint URLs.
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

export default API_BASE_URL;
