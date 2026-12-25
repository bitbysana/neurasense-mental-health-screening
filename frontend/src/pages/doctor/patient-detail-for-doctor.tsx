import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { mediaUrl } from "../../api/config";
import { getSeverity } from "../../utils/assessment";
import { doctorRepository } from "../../repositories/doctor";
import type { Patient, Assessment } from "../../types/doctor";
import AnalyticsCard from "../../components/doctor/patient-analytics";
import PatientFamilyHistoryView from "../../components/doctor/patient-family-history";

const DoctorPatientDetail: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFamilyHistory, setShowFamilyHistory] = useState(false);

  useEffect(() => {
    if (!patientId) return;

    const fetchPatient = async () => {
      setLoading(true);
      try {
        const res = await doctorRepository.getPatientDetail(parseInt(patientId));
        setPatient(res);
        setAssessments(res.assessments || []);
      } catch (err) {
        console.error("Failed to fetch patient:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [patientId]);

  if (loading) {
    return (
      <div className="patient-detail-loading">
        <div className="loading-spinner"></div>
        <p>Loading patient information...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="patient-detail-error">
        <div className="error-card">
          <i className="fas fa-user-slash"></i>
          <h3>Patient Not Found</h3>
          <p>The patient you're looking for doesn't exist.</p>
          <button onClick={() => window.history.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  const reviewedCount = assessments.filter((a) => a.report_pdf).length;
  const pendingCount = assessments.length - reviewedCount;
  const sessionCount = new Set(assessments.map((a) => a.latest_live_session?.id).filter(Boolean))
    .size;

  const email = patient.family_history?.email || patient.user_email;
  const phone = patient.family_history?.phone || patient.contact_number;
  const birthDate = patient.family_history?.date_of_birth;

  return (
    <div className="doctor-patient-detail">
      <div className="detail-container">
        <div className="detail-header">
          <button className="back-btn" onClick={() => window.history.back()}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
          <div className="header-icon">
            <i className="fas fa-user-circle"></i>
          </div>
          <h1>Patient Profile</h1>
          <p>Comprehensive view of patient information and assessment history</p>
        </div>

        <div className="profile-section">
          <div className="patient-profile-card">
            <div className="profile-avatar">
              <img
                src={
                  patient?.profile_picture
                    ? mediaUrl(patient.profile_picture)
                    : "/images/profile.jpg"
                }
                alt="Patient"
              />
              <div className="avatar-ring"></div>
            </div>
            <div className="profile-info">
              <h2>
                {patient.first_name} {patient.last_name}
              </h2>
              <p className="patient-role">Patient</p>
              <div className="contact-info">
                <div className="contact-item">
                  <i className="fas fa-envelope"></i>
                  <a href={`mailto:${email}`}>{email || "Not provided"}</a>
                </div>
                <div className="contact-item">
                  <i className="fas fa-phone-alt"></i>
                  <span>{phone || "Not provided"}</span>
                </div>
                {birthDate && (
                  <div className="contact-item">
                    <i className="fas fa-birthday-cake"></i>
                    <span>{new Date(birthDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
            <button
              className={`family-history-toggle ${showFamilyHistory ? "active" : ""}`}
              onClick={() => setShowFamilyHistory(!showFamilyHistory)}
            >
              <i className={`fas fa-${showFamilyHistory ? "eye-slash" : "eye"}`}></i>
              {showFamilyHistory ? "Hide Family History" : "View Family History"}
            </button>
          </div>
        </div>

        {showFamilyHistory && patient.family_history && (
          <div className="family-history-section">
            <PatientFamilyHistoryView data={patient.family_history} />
          </div>
        )}

        <div className="analytics-section">
          <div className="section-header">
            <i className="fas fa-chart-line"></i>
            <h3>Assessment Analytics</h3>
            <span className="total-badge">{assessments.length} Total</span>
          </div>
          <div className="analytics-grid">
            <AnalyticsCard
              icon="fas fa-clipboard-list"
              iconColor="#4a90e2"
              title="Total Assessments"
              value={assessments.length}
              subtitle="All Time"
              bgColor="#4a90e210"
            />
            <AnalyticsCard
              icon="fas fa-check-circle"
              iconColor="#2ed573"
              title="Reviewed"
              value={reviewedCount}
              subtitle="Reports"
              bgColor="#2ed57310"
            />
            <AnalyticsCard
              icon="fas fa-clock"
              iconColor="#ffa502"
              title="Pending"
              value={pendingCount}
              subtitle="Assessments"
              bgColor="#ffa50210"
            />
            <AnalyticsCard
              icon="fas fa-video"
              iconColor="#ff6b6b"
              title="Live Sessions"
              value={sessionCount}
              subtitle="Active Request"
              bgColor="#ff6b6b10"
            />
          </div>
        </div>

        <div className="assessments-section">
          <div className="section-header">
            <i className="fas fa-table-list"></i>
            <h3>Assessment History</h3>
            <span className="total-badge">{assessments.length} Records</span>
          </div>

          {assessments.length > 0 ? (
            <div className="table-wrapper">
              <table className="assessments-table">
                <thead>
                  <tr>
                    <th>Test Name</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>AI Summary</th>
                    <th>Report</th>
                    <th>Live Session</th>
                    <th>Chat</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assessments.map((assessment) => (
                    <tr key={assessment.id}>
                      <td className="test-name">{assessment.test}</td>
                      <td className="score">{assessment.test_score}</td>
                      <td>
                        <span className={`result-badge ${getSeverity(assessment.result_level)}`}>
                          {assessment.result_level || "Pending"}
                        </span>
                      </td>
                      <td className="ai-summary">{assessment.ai_summary}</td>
                      <td>
                        {assessment.report_pdf ? (
                          <a
                            href={mediaUrl(assessment.report_pdf)}
                            target="_blank"
                            className="action-link pdf"
                          >
                            <i className="fas fa-file-pdf"></i> PDF
                          </a>
                        ) : (
                          <span className="na">N/A</span>
                        )}
                      </td>
                      <td>
                        {assessment.latest_live_session ? (
                          <a
                            href={`/live-session/doctor/${assessment.latest_live_session.id}`}
                            className="action-link session"
                          >
                            <i className="fas fa-video"></i> Respond
                          </a>
                        ) : (
                          <span className="na">N/A</span>
                        )}
                      </td>
                      <td>
                        {assessment.chat_id ? (
                          <a
                            href={`/doctor/chat/${assessment.chat_id}`}
                            className="action-link chat"
                          >
                            <i className="fas fa-comment"></i> Chat
                          </a>
                        ) : (
                          <span className="na">N/A</span>
                        )}
                      </td>
                      <td>
                        <Link
                          to={`/doctor/assessment/${assessment.id}`}
                          className="action-link review"
                        >
                          <i className="fas fa-edit"></i> Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <i className="fas fa-clipboard-list"></i>
              <h4>No Assessments Yet</h4>
              <p>This patient hasn't completed any assessments yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorPatientDetail;
