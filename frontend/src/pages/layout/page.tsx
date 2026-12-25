import logo from "/images/r-logo.png";
import { Dropdown } from "react-bootstrap";
import { useEffect, useState } from "react";
import defaultAvatar from "/images/profile.jpg";
import { Outlet, useNavigate } from "react-router-dom";

import type { User } from "../../repositories/auth";
import { authRepository } from "../../repositories/auth";

export default function Layout() {
  const [user, setUser] = useState<User | null>(null);
  const [sidebarActive, setSidebarActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
      if (sidebarActive) setSidebarActive(false);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sidebarActive]);

  useEffect(() => {
    let isMounted = true;
    const fetchUser = async () => {
      try {
        const response = await authRepository.getCurrentUser();
        if (isMounted) setUser(response.data);
      } catch (error) {
        console.error("Failed to fetch user", error);
        if (isMounted) setUser(null);
        navigate("/login");
      }
    };
    fetchUser();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const getUserName = () => {
    if (!user) return "";

    return `${user.first_name || ""} ${user.last_name || ""}`.trim();
  };

  const getUserRole = () => {
    if (!user) return "Guest";

    if (user.is_patient) return "Patient";

    if (user.is_psychiatrist) return "Psychiatrist";

    return "Guest";
  };

  const getAvatar = () => {
    if (!user) return defaultAvatar;
    if (user.profile_picture) return user.profile_picture;
    return defaultAvatar;
  };

  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem("refreshToken");
      if (!refresh) return;
      await authRepository.logout(refresh);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const toggleSidebar = () => setSidebarActive((prev) => !prev);

  if (user === null) {
    return (
      <div className="layout-loading">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  const role = getUserRole();
  const isDoctor = role === "Psychiatrist";

  return (
    <div className="app-wrapper">
      <div className={`topbar ${scrolled ? "scrolled" : ""}`}>
        <div className="topbar-container">
          <div className="logo-section">
            <button className="mobile-menu-btn" onClick={toggleSidebar}>
              <i className="fas fa-bars"></i>
            </button>
            <div className="logo">
              <img src={logo} alt="NeuraSense" />
              <div className="logo-text">
                <span className="logo-title">NeuraSense</span>
                <span className="logo-subtitle">Mental Wellness</span>
              </div>
            </div>
          </div>

          <div className="right-section">
            <div className={`role-badge ${isDoctor ? "doctor" : "patient"}`}>
              <i className={isDoctor ? "fas fa-stethoscope" : "fas fa-user-circle"}></i>
              <span>{role}</span>
            </div>

            <Dropdown align="end">
              <Dropdown.Toggle variant="link" className="profile-toggle">
                <div className="profile-avatar">
                  <img src={getAvatar()} alt="Avatar" />
                  <div className="online-dot"></div>
                </div>
              </Dropdown.Toggle>
              <Dropdown.Menu className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="header-avatar">
                    <img src={getAvatar()} alt="Avatar" />
                  </div>
                  <div className="header-info">
                    <h6>{getUserName()}</h6>
                    <span className="role">{role}</span>
                  </div>
                </div>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="logout-item">
                  <i className="fas fa-sign-out-alt"></i> Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </div>

      <div
        className={`sidebar-overlay ${sidebarActive ? "active" : ""}`}
        onClick={toggleSidebar}
      ></div>
      <div className={`sidebar ${sidebarActive ? "active" : ""}`}>
        <div className="sidebar-header">
          <img src={logo} alt="Logo" />
          <span>NeuraSense</span>
          <button className="close-sidebar" onClick={toggleSidebar}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="sidebar-user">
          <img src={getAvatar()} alt="Avatar" />
          <h4>{getUserName()}</h4>
          <span className="user-role">{role}</span>
        </div>
        <div className="sidebar-menu">
          {isDoctor ? (
            <button className="menu-item" onClick={() => navigate("/doctor/dashboard")}>
              <i className="fas fa-tachometer-alt"></i> Dashboard
            </button>
          ) : (
            <>
              <button className="menu-item" onClick={() => navigate("/patient/dashboard")}>
                <i className="fas fa-tachometer-alt"></i> Dashboard
              </button>
              <button className="menu-item" onClick={() => navigate("/chatbot")}>
                <i className="fas fa-robot"></i> AI Chatbot
              </button>
            </>
          )}
          <button className="menu-item logout" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
      </div>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
