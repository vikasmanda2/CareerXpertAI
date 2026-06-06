import React, { useState, useEffect } from "react";
import {
  Briefcase,
  Home,
  Search,
  FileText,
  Mail,
  Menu,
  X,
  LogOut,
} from "lucide-react";

const Navbar = ({ currentPage, onNavigate, onLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "jobs", label: "Resume Matching", icon: Search },
    { id: "email", label: "Email Creator", icon: Mail },
    { id: "resume", label: "Resume Creator", icon: FileText },
    { id: "language", label: "Language Doc", icon: FileText },
  ];

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backdropFilter: "blur(10px)",
        background: isScrolled
          ? "rgba(255,255,255,0.4)"
          : "rgba(255,255,255,0.2)",
        borderBottom: "1px solid rgba(255,255,255,0.2)",
        transition: "all 0.3s ease",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "0.75rem 1.5rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* ---- LOGO ---- */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            cursor: "pointer",
          }}
          onClick={() => onNavigate("home")}
        >
          <div
            style={{
              background:
                "linear-gradient(135deg, #2563eb, #7c3aed, #9333ea, #6366f1)",
              borderRadius: "0.75rem",
              padding: "0.6rem",
              animation: "gradientMove 3s linear infinite",
            }}
          >
            <Briefcase color="white" size={26} />
          </div>

          <div>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                background: "linear-gradient(90deg, #2563eb, #9333ea)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                margin: 0,
              }}
            >
              Career Xpert
            </h1>
            <p
              style={{
                fontSize: "0.75rem",
                color: "#6b7280",
                margin: 0,
              }}
            >
              Find Your Dream Job
            </p>
          </div>
        </div>

        {/* ---- DESKTOP NAV ---- */}
        <div
          style={{
            display: "flex",
            gap: "1rem",
            alignItems: "center",
          }}
          className="desktop-nav"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  border: "none",
                  cursor: "pointer",
                  background: isActive
                    ? "linear-gradient(90deg, #2563eb, #9333ea)"
                    : "transparent",
                  color: isActive ? "white" : "#374151",
                  fontWeight: "500",
                  padding: "0.6rem 1rem",
                  borderRadius: "9999px",
                  transition: "all 0.3s ease",
                  boxShadow: isActive
                    ? "0 4px 10px rgba(147,51,234,0.3)"
                    : "none",
                }}
                onMouseEnter={(e) => {
                  if (!isActive)
                    e.currentTarget.style.background =
                      "rgba(99,102,241,0.1)";
                }}
                onMouseLeave={(e) => {
                  if (!isActive)
                    e.currentTarget.style.background = "transparent";
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}

          {/* ✅ LOGOUT BUTTON */}
          <button
            onClick={onLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              border: "none",
              cursor: "pointer",
              background: "linear-gradient(90deg,#ff4d4d,#ff7a18)",
              color: "white",
              fontWeight: "600",
              padding: "0.6rem 1rem",
              borderRadius: "9999px",
              boxShadow: "0 4px 12px rgba(255,77,77,0.35)",
              transition: "0.3s",
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* ---- MOBILE MENU BUTTON ---- */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          style={{
            display: "none",
            background: "linear-gradient(90deg, #2563eb, #9333ea)",
            color: "white",
            border: "none",
            borderRadius: "0.5rem",
            padding: "0.5rem",
          }}
          className="mobile-menu-button"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ---- MOBILE MENU ---- */}
      <div
        style={{
          display: isMobileMenuOpen ? "flex" : "none",
          flexDirection: "column",
          padding: "1rem",
          background: "white",
          borderTop: "1px solid #e5e7eb",
        }}
        className="mobile-nav"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsMobileMenuOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.75rem 1rem",
                background: isActive
                  ? "linear-gradient(90deg, #2563eb, #9333ea)"
                  : "#f9fafb",
                color: isActive ? "white" : "#374151",
                border: "none",
                borderRadius: "0.75rem",
                marginBottom: "0.5rem",
              }}
            >
              <Icon size={20} />
              {item.label}
            </button>
          );
        })}

        {/* ✅ MOBILE LOGOUT */}
        <button
          onClick={onLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            padding: "0.75rem 1rem",
            background: "linear-gradient(90deg,#ff4d4d,#ff7a18)",
            color: "white",
            border: "none",
            borderRadius: "0.75rem",
            marginTop: "0.5rem",
          }}
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>

      <style>{`
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-button { display: block !important; }
        }

        @media (min-width: 769px) {
          .mobile-nav { display: none !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
