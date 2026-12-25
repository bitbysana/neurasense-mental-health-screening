import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import defaultAvatar from "/images/profile.jpg";

import type { User } from "../../repositories/auth";
import { authRepository } from "../../repositories/auth";
import { patientRepository } from "../../repositories/patient";
import type { PatientDashboardResponse } from "../../types/patient";
import ChangePassword from "../../components/patient/change-password";
import PersonalInfoCard from "../../components/patient/patient-details";
import PreviousAssessments from "../../components/patient/previous-assessments";
import PatientFamilyHistoryCard from "../../components/patient/patient-family-history";

export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState<"assessments" | "family" | "settings">("assessments");
  const [data, setData] = useState<PatientDashboardResponse | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    patientRepository
      .getDashboard()
      .then((res) => setData(res.data))
      .catch((error) => {
        if (axios.isAxiosError(error) && error.response?.status === 403) {
          navigate("/patient/complete-profile");
        }
      });
  }, [navigate]);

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

  if (!data)
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );

  const profile = data.profile;

  const getAvatar = () => {
    if (!user) return defaultAvatar;
    if (user.profile_picture) return user.profile_picture;
    return defaultAvatar;
  };

  const completedTests = data.assessments.filter(
    (a) => a.test !== "CRISIS" && a.test !== "NEUTRAL",
  ).length;
  const totalReports = data.assessments.filter((a) => a.report_pdf).length;

  return (
    <div className="patient-dashboard">
      <div className="dashboard-container">
        <div className="profile-hero">
          <div className="profile-hero-content">
            <div className="profile-avatar">
              <img src={getAvatar()} alt="Profile" />
              <div className="avatar-status"></div>
            </div>
            <div className="profile-info">
              <h1>
                {profile.first_name} {profile.last_name}
              </h1>
              <p className="profile-role">Patient Dashboard</p>
              <div className="profile-badges">
                <span className="badge">
                  <i className="fas fa-calendar-check"></i> Active Member
                </span>
                <span className="badge">
                  <i className="fas fa-heartbeat"></i> Mental Wellness Journey
                </span>
              </div>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-clipboard-list"></i>
              </div>
              <div className="stat-info">
                <h3>{data.assessments.length}</h3>
                <p>Assessments</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-clipboard-check"></i>
              </div>
              <div className="stat-info">
                <h3>{completedTests}</h3>
                <p>Questionnaires</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-file-alt"></i>
              </div>
              <div className="stat-info">
                <h3>{totalReports}</h3>
                <p>Reports</p>
              </div>
            </div>
          </div>

          <button className="checkup-btn" onClick={() => navigate("/chatbot")}>
            <i className="fas fa-comment-medical"></i>
            <span>New Mental Health Checkup</span>
            <i className="fas fa-arrow-right"></i>
          </button>
        </div>

        <div className="dashboard-main">
          <div className="dashboard-sidebar">
            <PersonalInfoCard profile={profile} />
          </div>

          <div className="dashboard-content">
            <div className="tabs-container">
              <button
                className={`tab-btn ${activeTab === "assessments" ? "active" : ""}`}
                onClick={() => setActiveTab("assessments")}
              >
                <i className="fas fa-chart-line"></i>
                <span>Assessments</span>
              </button>
              <button
                className={`tab-btn ${activeTab === "family" ? "active" : ""}`}
                onClick={() => setActiveTab("family")}
              >
                <i className="fas fa-users"></i>
                <span>Family History</span>
              </button>
              <button
                className={`tab-btn ${activeTab === "settings" ? "active" : ""}`}
                onClick={() => setActiveTab("settings")}
              >
                <i className="fas fa-cog"></i>
                <span>Settings</span>
              </button>
            </div>

            <div className="tab-content">
              <div className={`tab-pane ${activeTab === "assessments" ? "active" : ""}`}>
                <div
                  style={{
                    display: activeTab === "assessments" ? "block" : "none",
                  }}
                >
                  <div className="summary-card">
                    <div className="summary-icon">
                      <i className="fas fa-brain"></i>
                    </div>
                    <div className="summary-text">
                      <h4>Assessment Summary</h4>
                      <p>You've completed {data.assessments.length} assessments.</p>
                    </div>
                  </div>

                  <PreviousAssessments assessments={data.assessments} />
                </div>
              </div>

              <div style={{ display: activeTab === "family" ? "block" : "none" }}>
                <PatientFamilyHistoryCard />
              </div>

              <div style={{ display: activeTab === "settings" ? "block" : "none" }}>
                <ChangePassword />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
