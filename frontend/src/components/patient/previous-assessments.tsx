import { useNavigate } from "react-router-dom";

import { mediaUrl } from "../../api/config";
import type { Assessment } from "../../types/patient";
import { getMaxScore, getSeverity } from "../../utils/assessment";

type Props = {
  assessments: Assessment[];
};

export default function PreviousAssessments({ assessments }: Props) {
  const navigate = useNavigate();

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return (
          <span className="status-badge completed">
            <i className="fas fa-check-circle"></i> Completed
          </span>
        );
      case "pending":
        return (
          <span className="status-badge pending">
            <i className="fas fa-clock"></i> Pending
          </span>
        );
      case "in_progress":
        return (
          <span className="status-badge in-progress">
            <i className="fas fa-spinner"></i> In Progress
          </span>
        );
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  return (
    <div className="previous-assessments">
      <div className="assessments-header">
        <h4>
          <i className="fas fa-clipboard-list"></i> Your Assessment History
        </h4>
        <p>Track your mental wellness journey through completed assessments</p>
      </div>

      {assessments.length > 0 ? (
        <div className="assessments-timeline">
          {assessments.map((assessment) => (
            <div key={assessment.id} className="assessment-card">
              <div className="timeline-marker"></div>
              <div className="assessment-content">
                <div className="assessment-header">
                  <div className="assessment-info">
                    <h5>{assessment.test}</h5>
                    <div className="assessment-meta">
                      <span className="date">
                        <i className="fas fa-calendar-alt"></i>
                        {new Date(assessment.taken_at).toLocaleDateString()}
                      </span>
                      <span className="time">
                        <i className="fas fa-clock"></i>
                        {new Date(assessment.taken_at).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                  {getStatusBadge(assessment.status)}
                </div>

                <div className="assessment-stats">
                  <div className="stat-item">
                    <span className="stat-label">Score</span>
                    <span className="stat-value">
                      {assessment.test_score}/{getMaxScore(assessment.test)}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Result</span>
                    <span
                      className={`stat-value result result-${getSeverity(assessment.result_level)}`}
                    >
                      {assessment.result_level}
                    </span>
                  </div>
                </div>

                {assessment.ai_summary && (
                  <div className="assessment-summary">
                    <i className="fas fa-robot"></i>
                    <p>{assessment.ai_summary}</p>
                  </div>
                )}

                <div className="assessment-actions">
                  <a href={`/assessment/${assessment.id}`} className="action-btn view">
                    <i className="fas fa-eye"></i> View Details
                  </a>
                  {assessment.chat_id && (
                    <a href={`/patient/chat/${assessment.chat_id}`} className="action-btn chat">
                      <i className="fas fa-comment-dots"></i> Chat History
                    </a>
                  )}
                  <a href={`/live-session/patient/${assessment.id}`} className="action-btn session">
                    <i className="fas fa-video"></i>
                    Live Session
                  </a>
                  {assessment.report_pdf && (
                    <a
                      href={mediaUrl(assessment.report_pdf)}
                      target="_blank"
                      className="action-btn pdf"
                    >
                      <i className="fas fa-file-pdf"></i> Download Report
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <i className="fas fa-clipboard-list"></i>
          <h4>No Assessments Yet</h4>
          <p>Complete your first mental health checkup to see results here</p>
          <button className="start-assessment" onClick={() => navigate("/chatbot")}>
            Start Your First Assessment
          </button>
        </div>
      )}
    </div>
  );
}
