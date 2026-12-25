import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { mediaUrl } from "../../api/config";
import type { AssessmentDetail } from "../../types/assessment";
import { assessmentRepository } from "../../repositories/assessment";
import {
  getMaxScore,
  getScorePercent,
  getSeverity,
  getSeverityColor,
  getSeverityIcon,
} from "../../utils/assessment";

export default function AssessmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<AssessmentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      assessmentRepository
        .getById(Number(id))
        .then((res) => {
          setAssessment(res.data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="assessment-loading">
        <div className="loading-spinner"></div>
        <p>Loading your assessment report...</p>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="assessment-error">
        <div className="error-card">
          <i className="fas fa-file-alt"></i>
          <h3>Assessment Not Found</h3>
          <p>The assessment you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => navigate("/patient/dashboard")}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const severity = getSeverity(assessment.result_level);
  const scoreColor = getSeverityColor(assessment.result_level);

  return (
    <div className="assessment-detail-page">
      <div className="assessment-container">
        <div className="assessment-header">
          <button className="back-btn" onClick={() => navigate("/patient/dashboard")}>
            <i className="fas fa-arrow-left"></i> Back to Dashboard
          </button>
          <div className="header-icon">
            <i className="fas fa-clipboard-list"></i>
          </div>
          <h1>Assessment Report</h1>
          <p>Detailed analysis of your mental health assessment</p>
        </div>

        <div className="assessment-content">
          <div className="info-card test-card">
            <div className="card-icon">
              <i className="fas fa-stethoscope"></i>
            </div>
            <div className="card-content">
              <span className="card-label">Assessment Type</span>
              <h2>{assessment.test}</h2>
            </div>
          </div>

          <div className="info-card score-card">
            <div className="score-header">
              <div className="card-icon">
                <i className="fas fa-chart-simple"></i>
              </div>
              <div className="card-content">
                <span className="card-label">Your Score</span>
                <div className="score-value">
                  <span className="number" style={{ color: scoreColor }}>
                    {assessment.test_score}
                  </span>
                  <span className="percent">/{getMaxScore(assessment.test)}</span>
                </div>
              </div>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${getScorePercent(assessment.test, assessment.test_score)}%`,
                  backgroundColor: scoreColor,
                }}
              >
                <div className="progress-glow"></div>
              </div>
            </div>
            <div className="score-labels">
              <span>Low</span>
              <span>Moderate</span>
              <span>High</span>
            </div>
          </div>

          <div className={`info-card result-card result-${severity}`}>
            <div className="card-icon">
              <i className={getSeverityIcon(assessment.result_level)}></i>
            </div>
            <div className="card-content">
              <span className="card-label">Result Level</span>
              <h3>{assessment.result_level || "Not specified"}</h3>
            </div>
          </div>

          <div className="info-card ai-summary-card">
            <div className="card-header-icon">
              <i className="fas fa-robot"></i>
              <span>AI Analysis</span>
            </div>
            <div className="ai-content">
              <i className="fas fa-quote-left quote-icon"></i>
              <p>{assessment.ai_summary || "No AI summary available."}</p>
            </div>
          </div>

          <div className="info-card doctor-notes-card">
            <div className="card-header-icon">
              <i className="fas fa-user-md"></i>
              <span>Doctor's Notes</span>
            </div>
            <div className="notes-content">
              {assessment.report_pdf ? (
                <p>Your doctor has reviewed this assessment and written a clinical summary.</p>
              ) : (
                <div className="empty-notes">
                  <i className="fas fa-clock"></i>
                  <p>Waiting for doctor's review</p>
                </div>
              )}
            </div>
          </div>

          <div className="info-card recommendations-card">
            <div className="card-header-icon">
              <i className="fas fa-lightbulb"></i>
              <span>Recommendations</span>
            </div>
            <div className="recommendations-content">
              {assessment.report_pdf ? (
                <p>
                  The recommendations are in your{" "}
                  <a href={mediaUrl(assessment.report_pdf)} target="_blank" rel="noreferrer">
                    verified report (PDF)
                  </a>
                  .
                </p>
              ) : (
                <div className="empty-recommendations">
                  <i className="fas fa-spinner"></i>
                  <p>Recommendations will appear soon</p>
                </div>
              )}
            </div>
          </div>

          <div className="metadata-grid">
            <div className="metadata-card">
              <i className="fas fa-flag-checkered"></i>
              <div>
                <span className="meta-label">Status</span>
                <span
                  className={`meta-value status-${assessment.status?.toLowerCase() || "pending"}`}
                >
                  {assessment.status || "Completed"}
                </span>
              </div>
            </div>
            <div className="metadata-card">
              <i className="fas fa-calendar-alt"></i>
              <div>
                <span className="meta-label">Date Taken</span>
                <span className="meta-value">
                  {new Date(assessment.taken_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
            </div>
            <div className="metadata-card">
              <i className="fas fa-clock"></i>
              <div>
                <span className="meta-label">Time</span>
                <span className="meta-value">
                  {new Date(assessment.taken_at).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="action-buttons">
            <button className="btn-download" onClick={() => window.print()}>
              <i className="fas fa-download"></i> Download Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
