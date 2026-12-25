import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import type { Assessment } from "../../types/patient";
import type { TestResult } from "../../types/symptoms";
import type { Severity } from "../../utils/assessment";
import { patientRepository } from "../../repositories/patient";
import {
  getMaxScore,
  getSeverity,
  getSeverityColor,
  getSeverityIcon,
} from "../../utils/assessment";

const SEVERITY_MESSAGES: Record<
  Severity,
  { short: string; summary: string; interpretation: string; steps: [string, string][] }
> = {
  severe: {
    short: "Significant symptoms reported. Professional attention recommended.",
    summary:
      "Your answers point to severe symptoms. Please talk to a mental health professional as soon as you can.",
    interpretation:
      "Your answers suggest significant symptoms that may be affecting your daily life and deserve a professional evaluation.",
    steps: [
      ["fa-calendar-check", "Schedule an appointment with a mental health professional"],
      ["fa-phone-alt", "Contact a crisis helpline immediately if you feel unsafe"],
      ["fa-chart-line", "Monitor your symptoms regularly"],
      ["fa-clock", "Follow up within 1-2 weeks"],
    ],
  },
  moderate: {
    short: "Noticeable symptoms reported. Consultation advised.",
    summary: "Your answers point to symptoms that a professional should look at with you.",
    interpretation:
      "Your answers suggest noticeable symptoms that could benefit from professional guidance and support.",
    steps: [
      ["fa-user-md", "Consult with a healthcare provider"],
      ["fa-spa", "Use self-care strategies that work for you"],
      ["fa-chart-simple", "Monitor symptoms weekly"],
      ["fa-calendar-week", "Follow up in 2-4 weeks"],
    ],
  },
  mild: {
    short: "Mild symptoms reported. Regular monitoring suggested.",
    summary: "Your answers point to mild symptoms. Self-care and monitoring are suggested.",
    interpretation:
      "Your answers suggest mild symptoms that may benefit from monitoring and self-care strategies.",
    steps: [
      ["fa-heartbeat", "Keep an eye on your wellbeing"],
      ["fa-apple-alt", "Practice healthy lifestyle habits"],
      ["fa-pen", "Note any changes in symptoms"],
      ["fa-redo-alt", "Consider a retest in 4-6 weeks"],
    ],
  },
  normal: {
    short: "Below the screening threshold.",
    summary:
      "Your answers are below the screening threshold. If you still feel unwell, please talk to a professional.",
    interpretation: "Your answers suggest few or no significant symptoms on this scale right now.",
    steps: [
      ["fa-heartbeat", "Continue looking after your wellbeing"],
      ["fa-apple-alt", "Practice healthy lifestyle habits"],
      ["fa-pen", "Note any changes in symptoms"],
      ["fa-redo-alt", "Consider a retest in 4-6 weeks"],
    ],
  },
};

export default function TestResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const result = state as TestResult | null;
  const [reportNo] = useState(() => `TEST-${Date.now().toString().slice(-6)}`);

  if (!result) return <Navigate to="/patient/dashboard" replace />;

  const severity = getSeverity(result.severity);
  const severityColor = getSeverityColor(result.severity);
  const severityIcon = getSeverityIcon(result.severity);
  const maxScore = getMaxScore(result.test_name);
  const messages = SEVERITY_MESSAGES[severity];

  const startConsultation = async () => {
    try {
      const { data } = await patientRepository.getDashboard();
      const chatId = data.assessments.find((item: Assessment) => item.chat_id)?.chat_id;
      if (chatId) navigate(`/patient/chat/${chatId}`);
      else alert("No doctor is linked to your account yet. Please try again later.");
    } catch {
      alert("Your consultation could not be opened. Please try again.");
    }
  };

  const printReport = () => window.print();
  const allOptions = (result.questions && result.questions[0]?.options) || [];

  return (
    <div className="test-result-page">
      <div className="result-container">
        <div className="result-header">
          <div className="header-logo">
            <img src="/images/r-logo.png" alt="NeuraSense" />
            <div className="logo-text">
              <span className="logo-title">NeuraSense</span>
              <span className="logo-subtitle">Assessment Report</span>
            </div>
          </div>
          <div className="header-details">
            <div className="detail-item">
              <i className="fas fa-hashtag"></i>
              <span>Report: {reportNo}</span>
            </div>
            <div className="detail-item">
              <i className="fas fa-calendar-alt"></i>
              <span>
                {new Date().toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="hero-section">
          <div className="patient-profile-card">
            <div className="patient-avatar-wrapper">
              <div className="patient-avatar">
                {result.patient_profile ? (
                  <img src={result.patient_profile} alt="Patient" />
                ) : (
                  <i className="fas fa-user-circle"></i>
                )}
              </div>
              <div className="avatar-ring"></div>
            </div>
            <div className="patient-info">
              <h1>{result.patient_name}</h1>
              <p className="test-title">{result.test_title}</p>
              <div className="test-meta">
                <span>
                  <i className="fas fa-clipboard-list"></i> {result.test_name}
                </span>
                <span>
                  <i className="fas fa-question-circle"></i> {result.questions?.length || 0}{" "}
                  Questions
                </span>
              </div>
            </div>
          </div>

          <div className="score-card">
            <div className="score-ring">
              <svg className="score-svg" viewBox="0 0 120 120">
                <circle className="score-bg" cx="60" cy="60" r="54" />
                <circle
                  className="score-fill"
                  cx="60"
                  cy="60"
                  r="54"
                  stroke={severityColor}
                  strokeDasharray="339.292"
                  strokeDashoffset={339.292 * (1 - Math.min(1, result.score / maxScore))}
                />
              </svg>
              <div className="score-inner">
                <span className="score-value">{result.score}</span>
                <span className="score-label">Score</span>
              </div>
            </div>
            <div className="severity-info">
              <div className={`severity-badge ${severity}`}>
                <i className={severityIcon}></i>
                <span>{result.severity}</span>
              </div>
              <p className="interpretation-text">{messages.short}</p>
            </div>
          </div>
        </div>

        <div className="score-summary-section">
          <div className="score-summary-container">
            <div className="score-summary-left">
              <div className="summary-label">Total Score</div>
              <div className="summary-value" style={{ color: getSeverityColor(result.severity) }}>
                {result.score}
              </div>
              <div className="summary-range">out of {maxScore}</div>
            </div>
            <div className="score-summary-divider"></div>
            <div className="score-summary-right">
              <div className="summary-label">Final Assessment</div>
              <div className={`summary-badge ${severity}`}>
                <i className={severityIcon}></i>
                <span>{result.severity}</span>
              </div>
              <div className="summary-description">{messages.summary}</div>
            </div>
          </div>
        </div>

        {result.questions && result.questions.length > 0 && (
          <div className="questions-section">
            <div className="section-header">
              <div className="header-left">
                <i className="fas fa-table-list"></i>
                <h3>Detailed Response Analysis</h3>
              </div>
              <div className="section-badge">
                <i className="fas fa-check-double"></i> Selected answers highlighted
              </div>
            </div>
            <div className="table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th className="col-q">#</th>
                    <th className="col-question">Question</th>
                    {allOptions.map((opt: string, idx: number) => (
                      <th key={idx} className="col-option">
                        <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                        <span className="option-text">{opt}</span>
                      </th>
                    ))}
                    <th className="col-selected">Your Answer</th>
                  </tr>
                </thead>
                <tbody>
                  {result.questions.map((item, index) => (
                    <tr key={index} className="question-row">
                      <td className="q-number">{index + 1}</td>
                      <td className="question-text">{item.question}</td>
                      {allOptions.map((opt: string, optIdx: number) => {
                        const isSelected = opt === item.selected;
                        return (
                          <td
                            key={optIdx}
                            className={`option-cell ${isSelected ? "selected" : ""}`}
                          >
                            {isSelected && <div className="selected-marker"></div>}
                            <span>{opt}</span>
                          </td>
                        );
                      })}
                      <td className="selected-answer">
                        <div className="answer-chip">
                          <span>{item.selected ?? "Not answered"}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot>
                  <tr className="summary-footer-row">
                    <td colSpan={allOptions.length + 2}>
                      <div className="footer-container">
                        <div className="footer-score-section">
                          <div className="footer-label">TOTAL SCORE</div>
                          <div
                            className="footer-score-value"
                            style={{ color: getSeverityColor(result.severity) }}
                          >
                            {result.score}
                          </div>
                          <div className="footer-score-range">out of {maxScore}</div>
                        </div>

                        <div className="footer-divider"></div>

                        <div className="footer-assessment-section">
                          <div className="footer-label">FINAL ASSESSMENT</div>
                          <div className={`footer-assessment-badge ${severity}`}>
                            <i className={severityIcon}></i>
                            <span>{result.severity}</span>
                          </div>
                          <div className="footer-assessment-text">{messages.summary}</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        <div className="insight-section">
          <div className="section-header">
            <i className="fas fa-chart-line"></i>
            <h3>Clinical Insights</h3>
          </div>
          <div className="insight-grid">
            <div className="insight-card interpretation">
              <div className="card-icon">
                <i className="fas fa-brain"></i>
              </div>
              <h4>Interpretation</h4>
              <p>
                Your score of <strong>{result.score}</strong> indicates{" "}
                <strong style={{ color: getSeverityColor(result.severity) }}>
                  {result.severity}
                </strong>
                . {messages.interpretation}
              </p>
            </div>
            <div className="insight-card recommendations">
              <div className="card-icon">
                <i className="fas fa-lightbulb"></i>
              </div>
              <h4>Recommendations</h4>
              <ul>
                {messages.steps.map(([icon, text]) => (
                  <li key={text}>
                    <i className={`fas ${icon}`}></i> {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="action-section">
          <button className="action-btn primary" onClick={startConsultation}>
            <i className="fas fa-comment-dots"></i> Start Consultation
          </button>
          <button className="action-btn secondary" onClick={printReport}>
            <i className="fas fa-print"></i> Print Report
          </button>
          <button className="action-btn tertiary" onClick={() => navigate("/patient/dashboard")}>
            <i className="fas fa-home"></i> Dashboard
          </button>
        </div>

        <div className="disclaimer-section">
          <i className="fas fa-shield-alt"></i>
          <div className="disclaimer-content">
            <strong>Disclaimer:</strong> This assessment is based on self-reported symptoms and is
            not a diagnostic tool. Results should be interpreted by qualified professionals. This
            report is confidential and protected under patient privacy regulations.
          </div>
        </div>

        <div className="result-footer">
          <p>Generated on {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
