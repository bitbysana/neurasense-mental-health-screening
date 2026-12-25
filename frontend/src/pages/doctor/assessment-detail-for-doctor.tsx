import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { mediaUrl } from "../../api/config";
import { doctorRepository } from "../../repositories/doctor";
import { getMaxScore, getSeverity } from "../../utils/assessment";
import type { Assessment, AssessmentApiResponse } from "../../types/doctor";

const DoctorAssessmentDetail: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<AssessmentApiResponse | null>(null);
  const [finalSummary, setFinalSummary] = useState("");
  const [finalRecommendations, setFinalRecommendations] = useState("");
  const [summary, setSummary] = useState<Assessment | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!assessmentId) return;

    const fetchAssessment = async () => {
      setLoading(true);
      try {
        const res = await doctorRepository.getAssessmentDetail(parseInt(assessmentId));
        const patient = await doctorRepository.getPatientDetail(res.patient.id);
        setAssessment(res);
        setEmail(patient.user_email || "");
        setSummary(patient.assessments.find((item) => item.id === res.assessment_id) ?? null);
        setFinalSummary(res.report?.final_summary || "");
        setFinalRecommendations(res.report?.final_recommendations || "");
      } catch (err) {
        console.error("Failed to fetch assessment:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssessment();
  }, [assessmentId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assessment) return;

    setSubmitting(true);
    try {
      await doctorRepository.updateAssessmentReport(assessment.assessment_id, {
        final_summary: finalSummary,
        final_recommendations: finalRecommendations,
      });
      alert("Assessment report updated successfully!");
      if (assessment.patient) navigate(`/doctor/patient/${assessment.patient.id}`);
    } catch (err) {
      console.error("Failed to update report:", err);
      alert("Failed to update report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="assessment-loading">
        <div className="loading-spinner"></div>
        <p>Loading assessment details...</p>
      </div>
    );
  }

  if (!assessment || !assessment.patient) {
    return (
      <div className="assessment-error">
        <div className="error-card">
          <i className="fas fa-file-alt"></i>
          <h3>Assessment Not Found</h3>
          <p>The assessment you're looking for doesn't exist or has been removed.</p>
          <button onClick={() => navigate("/doctor/dashboard")}>Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const { patient, ai_summary } = assessment;

  return (
    <div className="doctor-assessment-page">
      <div className="assessment-container">
        <div className="assessment-header">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
          <div className="header-icon">
            <i className="fas fa-clipboard-list"></i>
          </div>
          <h1>Assessment Detail</h1>
          <p>Review patient assessment and provide professional feedback</p>
        </div>

        <div className="patient-section">
          <div className="patient-card">
            <div className="patient-avatar">
              {patient.profile_picture ? (
                <img src={mediaUrl(patient.profile_picture)} alt={patient.first_name} />
              ) : (
                <i className="fas fa-user-circle"></i>
              )}
            </div>
            <div className="patient-info">
              <h2>
                {patient.first_name} {patient.last_name}
              </h2>
              <p className="patient-role">Patient</p>
              <div className="patient-meta">
                <span>
                  <i className="fas fa-envelope"></i> {email}
                </span>
                {patient.contact_number && (
                  <span>
                    <i className="fas fa-phone"></i> {patient.contact_number}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="assessment-summary-grid">
            <div className="summary-card">
              <div className="card-icon">
                <i className="fas fa-file-alt"></i>
              </div>
              <div className="card-info">
                <span className="label">Test Name</span>
                <span className="value">{summary?.test}</span>
              </div>
            </div>
            <div className="summary-card">
              <div className="card-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <div className="card-info">
                <span className="label">Score</span>
                <span className="value">
                  {summary && `${summary.test_score} / ${getMaxScore(summary.test)}`}
                </span>
              </div>
            </div>
            <div className="summary-card">
              <div className="card-icon">
                <i className="fas fa-flag-checkered"></i>
              </div>
              <div className="card-info">
                <span className="label">Severity</span>
                <span className={`value severity ${getSeverity(summary?.result_level)}`}>
                  {summary?.result_level || "Not specified"}
                </span>
              </div>
            </div>
            <div className="summary-card">
              <div className="card-icon">
                <i className="fas fa-calendar-alt"></i>
              </div>
              <div className="card-info">
                <span className="label">Report</span>
                <span className="value">
                  {assessment.report?.report_pdf ? "Verified" : "Awaiting review"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="ai-summary-section">
          <div className="section-header">
            <i className="fas fa-robot"></i>
            <h3>AI Generated Summary</h3>
            <span className="ai-badge">Powered by NeuraSense AI</span>
          </div>
          <div className="ai-content">
            <i className="fas fa-quote-left quote-icon"></i>
            <p>{ai_summary || "No AI summary available for this assessment."}</p>
          </div>
        </div>

        <div className="doctor-review-section">
          <div className="section-header">
            <i className="fas fa-user-md"></i>
            <h3>Doctor's Review & Recommendations</h3>
            <p>Provide your professional assessment and recommendations for the patient</p>
          </div>

          <form onSubmit={handleSubmit} className="review-form">
            <div className="form-group">
              <label>
                <i className="fas fa-align-left"></i> Final Summary
              </label>
              <textarea
                rows={5}
                placeholder="Provide a comprehensive summary of the patient's condition based on the assessment results..."
                value={finalSummary}
                onChange={(e) => setFinalSummary(e.target.value)}
              />
              <small className="form-hint">
                Include key findings, observations, and clinical impressions
              </small>
            </div>

            <div className="form-group">
              <label>
                <i className="fas fa-lightbulb"></i> Final Recommendations
              </label>
              <textarea
                rows={5}
                placeholder="Provide actionable recommendations for the patient's treatment plan..."
                value={finalRecommendations}
                onChange={(e) => setFinalRecommendations(e.target.value)}
              />
              <small className="form-hint">
                Include suggested next steps, therapies, or referrals
              </small>
            </div>

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
                <i className="fas fa-times"></i> Cancel
              </button>
              <button type="submit" className="btn-submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner"></span> Submitting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check-circle"></i> Submit & Verify Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {assessment.report?.report_pdf && (
          <div className="pdf-section">
            <div className="pdf-card">
              <i className="fas fa-file-pdf"></i>
              <div>
                <h4>Verified Report Available</h4>
                <p>The final assessment report has been generated and is ready for download</p>
              </div>
              <a
                href={mediaUrl(assessment.report.report_pdf)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pdf"
              >
                <i className="fas fa-download"></i> Download PDF
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAssessmentDetail;
