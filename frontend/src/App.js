import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import Resume from "./pages/Resume";
import EmailCreator from "./pages/EmailCreator";
import LanguageResources from "./components/LanguageResource";
import Login from "./pages/Login";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState("home");
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    const loginStatus = localStorage.getItem("isLoggedIn");
    if (loginStatus === "true") {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    setIsLoggedIn(false);
  };

  useEffect(() => {
    const savedDocs = localStorage.getItem("documents");
    if (savedDocs) {
      setDocuments(JSON.parse(savedDocs));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("documents", JSON.stringify(documents));
  }, [documents]);

  const handleUploadDocument = (file) => {
    if (!file) return;

    const newDoc = {
      id: Date.now(),
      name: file.name,
      size: file.size,
      type: file.type,
      fileURL: URL.createObjectURL(file),
    };

    setDocuments((prev) => [...prev, newDoc]);
  };

  useEffect(() => {
    window.uploadDocumentToApp = handleUploadDocument;
    window.getStoredDocuments = () => documents;
  }, [documents]);

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (searchData) => {
    console.log("Search:", searchData);
    setCurrentPage("jobs");
  };

  const handleCategoryClick = () => {
    setCurrentPage("jobs");
  };

  const handleStartMatching = () => {
    setCurrentPage("jobs");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleApplyJob = (job) => {
    console.log("Applied for:", job);
  };

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return (
          <Home
            onSearch={handleSearch}
            onNavigate={handleNavigate}
            onCategoryClick={handleCategoryClick}
            onStartMatching={handleStartMatching}
          />
        );
      case "jobs":
        return <Jobs onApply={handleApplyJob} />;
      case "resume":
        return <Resume />;
      case "email":
        return <EmailCreator />;
      case "language":
        return <LanguageResources />;
      default:
        return <Home />;
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      />
      <div style={{ paddingTop: "5rem" }}>{renderPage()}</div>
    </div>
  );
}

export default App;
