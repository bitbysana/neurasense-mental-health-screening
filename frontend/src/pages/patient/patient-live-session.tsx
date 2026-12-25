import { useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";

import { mediaUrl } from "../../api/config";
import type { LiveSession } from "../../types/livesession";
import { getPatientSession, requestSession, uploadPayment } from "../../repositories/live-session";

interface PatientSessionResponse {
  current_session: LiveSession | null;
  previous_sessions: LiveSession[];
}

export default function PatientLiveSession() {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const [data, setData] = useState<PatientSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestedTime, setRequestedTime] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dateError, setDateError] = useState("");

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const fetchData = useCallback(async () => {
    if (!assessmentId) return;
    setLoading(true);
    try {
      const res = await getPatientSession(Number(assessmentId));
      setData(res.data);
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
    } finally {
      setLoading(false);
    }
  }, [assessmentId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getMinDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const validateDateTime = (dateTime: string) => {
    if (!dateTime) {
      setDateError("Please select a date and time");
      return false;
    }

    const selectedDate = new Date(dateTime);
    const currentDate = new Date();

    if (selectedDate < currentDate) {
      setDateError("Please select a future date and time");
      return false;
    }

    setDateError("");
    return true;
  };

  const handleDateTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setRequestedTime(value);
    validateDateTime(value);
  };

  const handleRequest = async () => {
    if (!assessmentId) {
      alert("Invalid assessment ID");
      return;
    }

    if (!requestedTime) {
      alert("Please select a preferred date and time.");
      return;
    }

    if (!validateDateTime(requestedTime)) {
      alert("Please select a future date and time for your session.");
      return;
    }

    setSubmitting(true);
    try {
      await requestSession(Number(assessmentId), {
        patient_requested_time: new Date(requestedTime).toISOString(),
      });
      alert("Session request sent successfully!");
      fetchData();
      setRequestedTime("");
      setDateError("");
    } catch {
      alert("Failed to request session. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpload = async () => {
    if (!data?.current_session || !file) {
      alert("Please select a file to upload.");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("payment_proof", file);
      await uploadPayment(data.current_session.id, fd);
      alert("Payment proof uploaded successfully!");
      fetchData();
      setFile(null);
    } catch {
      alert("Failed to upload payment proof. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { icon: string; label: string; class: string }> = {
      rejected: {
        icon: "fas fa-times-circle",
        label: "Rejected",
        class: "rejected",
      },
      accepted: {
        icon: "fas fa-check-circle",
        label: "Accepted",
        class: "accepted",
      },
      awaiting_payment: {
        icon: "fas fa-clock",
        label: "Awaiting Payment",
        class: "awaiting",
      },
      payment_submitted: {
        icon: "fas fa-circle-check",
        label: "Payment Submitted",
        class: "submitted",
      },
      remarked: {
        icon: "fas fa-sticky-note",
        label: "Remarked",
        class: "remarked",
      },
      completed: {
        icon: "fas fa-check-double",
        label: "Completed",
        class: "completed",
      },
    };
    const defaultStatus = {
      icon: "fas fa-question-circle",
      label: status,
      class: "default",
    };
    return statusMap[status] || defaultStatus;
  };

  if (loading) {
    return (
      <div className="session-loading">
        <div className="loading-spinner"></div>
        <p>Loading session details...</p>
      </div>
    );
  }

  return (
    <div className="patient-session-page">
      <div className="session-container">
        <div className="session-header">
          <div className="header-icon">
            <i className="fas fa-video"></i>
          </div>
          <h1>Live Consultation</h1>
          <p>Request and manage your therapy sessions</p>
        </div>

        <div className="current-session-section">
          <div className="section-header">
            <i className="fas fa-calendar-alt"></i>
            <h3>Current Session</h3>
          </div>

          <div className="current-session-card">
            {!data?.current_session ? (
              <div className="request-form">
                <div className="form-icon">
                  <i className="fas fa-hand-peace"></i>
                </div>
                <h4>Request a New Session</h4>
                <p>Select your preferred date and time for the consultation</p>
                <div className="form-group">
                  <label>
                    <i className="fas fa-calendar-plus"></i> Preferred Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={requestedTime}
                    onChange={handleDateTimeChange}
                    min={getMinDateTime()}
                    className={`datetime-input ${dateError ? "error" : ""}`}
                  />
                  {dateError && <div className="error-message">{dateError}</div>}
                  <small>Please select a future date and time</small>
                </div>
                <button
                  className="btn-request"
                  onClick={handleRequest}
                  disabled={submitting || !requestedTime || !!dateError}
                >
                  {submitting ? (
                    <>
                      <span className="spinner"></span> Requesting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane"></i> Request Session
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="session-details">
                <div className="session-info-grid">
                  <div className="info-item">
                    <span className="info-label">Status</span>
                    <span
                      className={`status-badge ${getStatusBadge(data.current_session.status).class}`}
                    >
                      <i className={getStatusBadge(data.current_session.status).icon}></i>
                      {getStatusBadge(data.current_session.status).label}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Requested Time</span>
                    <span className="info-value">
                      {new Date(data.current_session.patient_requested_time).toLocaleString()}
                    </span>
                  </div>
                  {data.current_session.doctor_confirmed_time && (
                    <div className="info-item">
                      <span className="info-label">Confirmed Time</span>
                      <span className="info-value">
                        {new Date(data.current_session.doctor_confirmed_time).toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="info-item">
                    <span className="info-label">Consultation Fee</span>
                    <span className="info-value fee">
                      {data.current_session.consultation_fee ? (
                        <>PKR {data.current_session.consultation_fee}</>
                      ) : (
                        <span className="not-set">Not set</span>
                      )}
                    </span>
                  </div>
                </div>

                {data.current_session.status === "awaiting_payment" && (
                  <div className="payment-section">
                    <div className="payment-info">
                      <i className="fas fa-credit-card"></i>
                      <div>
                        <h4>Payment Required</h4>
                        <p>Please upload your payment proof to confirm the session</p>
                      </div>
                    </div>
                    <div className="upload-area">
                      <input
                        type="file"
                        id="paymentFile"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="file-input"
                      />
                      <label htmlFor="paymentFile" className="upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <span>{file ? file.name : "Choose Payment Proof"}</span>
                      </label>
                      <button
                        className="btn-upload"
                        onClick={handleUpload}
                        disabled={submitting || !file}
                      >
                        {submitting ? (
                          <span className="spinner"></span>
                        ) : (
                          <>
                            <i className="fas fa-upload"></i> Upload
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {data.current_session.meeting_link && (
                  <div className="meeting-section">
                    <i className="fas fa-link"></i>
                    <div>
                      <h4>Meeting Link Ready</h4>
                      <p>Click the button below to join your session</p>
                    </div>
                    <a
                      href={data.current_session.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-join"
                    >
                      <i className="fas fa-video"></i> Join Session
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="previous-sessions-section">
          <div className="section-header">
            <i className="fas fa-history"></i>
            <h3>Previous Sessions</h3>
            <span className="session-count">{data?.previous_sessions.length || 0} sessions</span>
          </div>

          {data?.previous_sessions.length ? (
            <div className="sessions-list">
              {data.previous_sessions.map((session, index) => {
                const status = getStatusBadge(session.status);
                return (
                  <div key={session.id} className="session-item">
                    <div className="session-header-item" onClick={() => toggleAccordion(index)}>
                      <div className="session-date">
                        <i className="fas fa-calendar-alt"></i>
                        <div>
                          <span className="date-label">Requested</span>
                          <span className="date-value">
                            {new Date(session.patient_requested_time).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="session-status">
                        <span className={`status-badge small ${status.class}`}>
                          <i className={status.icon}></i>
                          {status.label}
                        </span>
                      </div>
                      <div className="session-actions">
                        {session.meeting_link && (
                          <a
                            href={session.meeting_link}
                            target="_blank"
                            rel="noreferrer"
                            className="action-icon"
                          >
                            <i className="fas fa-video"></i>
                          </a>
                        )}
                        {session.payment_proof && (
                          <a
                            href={mediaUrl(session.payment_proof)}
                            target="_blank"
                            className="action-icon"
                          >
                            <i className="fas fa-receipt"></i>
                          </a>
                        )}
                        <i
                          className={`fas fa-chevron-${openIndex === index ? "up" : "down"} toggle-icon`}
                        ></i>
                      </div>
                    </div>

                    {openIndex === index && (
                      <div className="session-details-expanded">
                        <div className="details-grid">
                          <div className="detail">
                            <span className="detail-label">Session ID</span>
                            <span className="detail-value">#{session.id}</span>
                          </div>
                          <div className="detail">
                            <span className="detail-label">Requested Time</span>
                            <span className="detail-value">
                              {new Date(session.patient_requested_time).toLocaleString()}
                            </span>
                          </div>
                          {session.doctor_confirmed_time && (
                            <div className="detail">
                              <span className="detail-label">Confirmed Time</span>
                              <span className="detail-value">
                                {new Date(session.doctor_confirmed_time).toLocaleString()}
                              </span>
                            </div>
                          )}
                          <div className="detail">
                            <span className="detail-label">Status</span>
                            <span className="detail-value">{session.status}</span>
                          </div>
                          <div className="detail">
                            <span className="detail-label">Fee</span>
                            <span className="detail-value fee">
                              {session.consultation_fee ? (
                                <>PKR {session.consultation_fee}</>
                              ) : (
                                "Not set"
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <i className="fas fa-calendar-times"></i>
              <h4>No Previous Sessions</h4>
              <p>Your session history will appear here once you complete a consultation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
