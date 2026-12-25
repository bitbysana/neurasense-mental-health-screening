import { useParams } from "react-router-dom";
import { useEffect, useState, useCallback } from "react";

import { mediaUrl } from "../../api/config";
import type { LiveSession } from "../../types/livesession";
import { getDoctorSession, doctorAction } from "../../repositories/live-session";

interface DoctorSessionResponse {
  session: LiveSession;
  previous_sessions: LiveSession[];
}

export default function DoctorLiveSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [data, setData] = useState<DoctorSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPaymentProof, setSelectedPaymentProof] = useState<string | null>(null);
  const [dateError, setDateError] = useState("");

  const [confirmedTime, setConfirmedTime] = useState("");
  const [fee, setFee] = useState<number>(0);
  const [link, setLink] = useState("");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const openPaymentModal = (proofPath: string) => {
    setSelectedPaymentProof(mediaUrl(proofPath));
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedPaymentProof(null);
  };

  const fetchData = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await getDoctorSession(Number(sessionId));
      setData(res.data);
    } catch (error) {
      console.error("Failed to fetch session", error);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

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
      setDateError("Please select a confirmed time");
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
    setConfirmedTime(value);
    validateDateTime(value);
  };

  const handleRespond = async () => {
    if (!data) return;

    if (!confirmedTime) {
      alert("Please select a confirmed time.");
      return;
    }

    if (!validateDateTime(confirmedTime)) {
      alert("Please select a future date and time for the session.");
      return;
    }

    if (!fee || fee <= 0) {
      alert("Please enter a valid consultation fee.");
      return;
    }

    setSubmitting(true);
    try {
      await doctorAction(data.session.id, {
        action: "respond",
        doctor_confirmed_time: new Date(confirmedTime).toISOString(),
        consultation_fee: fee,
      });
      alert("Session response submitted successfully!");
      fetchData();
      setConfirmedTime("");
      setFee(0);
      setDateError("");
    } catch {
      alert("Failed to submit response. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAccept = async () => {
    if (!data) return;
    if (!link) {
      alert("Please enter a meeting link.");
      return;
    }
    setSubmitting(true);
    try {
      await doctorAction(data.session.id, {
        action: "accept",
        meeting_link: link,
      });
      alert("Session accepted successfully!");
      fetchData();
      setLink("");
    } catch {
      alert("Failed to accept session. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!data) return;
    if (!window.confirm("Are you sure you want to reject this session?")) return;
    setSubmitting(true);
    try {
      await doctorAction(data.session.id, { action: "reject" });
      alert("Session rejected.");
      fetchData();
    } catch {
      alert("Failed to reject session.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { icon: string; label: string; class: string }> = {
      requested: {
        icon: "fas fa-clock",
        label: "Requested",
        class: "requested",
      },
      responded: {
        icon: "fas fa-reply",
        label: "Responded",
        class: "responded",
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
      accepted: {
        icon: "fas fa-check-circle",
        label: "Accepted",
        class: "accepted",
      },
      rejected: {
        icon: "fas fa-times-circle",
        label: "Rejected",
        class: "rejected",
      },
      completed: {
        icon: "fas fa-check-double",
        label: "Completed",
        class: "completed",
      },
    };
    return (
      statusMap[status] || {
        icon: "fas fa-question-circle",
        label: status,
        class: "default",
      }
    );
  };

  if (loading) {
    return (
      <div className="doctor-session-loading">
        <div className="loading-spinner"></div>
        <p>Loading session details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="doctor-session-error">
        <div className="error-card">
          <i className="fas fa-calendar-times"></i>
          <h3>Session Not Found</h3>
          <p>The session you're looking for doesn't exist.</p>
          <button onClick={() => window.history.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  const session = data.session;
  const status = getStatusBadge(session.status);

  return (
    <div className="doctor-session-page">
      <div className="session-container">
        <div className="session-header">
          <div className="header-icon">
            <i className="fas fa-stethoscope"></i>
          </div>
          <h1>Live Session Management</h1>
          <p>Manage consultation requests and schedule sessions with patients</p>
        </div>

        <div className="current-session-section">
          <div className="section-header">
            <i className="fas fa-calendar-alt"></i>
            <h3>Current Session</h3>
            <span className="session-id">Session #{session.id}</span>
          </div>

          <div className="current-session-card">
            <div className="session-status-bar">
              <div className={`status-indicator ${status.class}`}></div>
              <span className={`status-badge ${status.class}`}>
                <i className={status.icon}></i>
                {status.label}
              </span>
            </div>

            <div className="session-info-grid">
              <div className="info-item">
                <span className="info-label">Patient ID</span>
                <span className="info-value">#{session.patient}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Requested Time</span>
                <span className="info-value">
                  {new Date(session.patient_requested_time).toLocaleString()}
                </span>
              </div>
              {session.doctor_confirmed_time && (
                <div className="info-item">
                  <span className="info-label">Confirmed Time</span>
                  <span className="info-value">
                    {new Date(session.doctor_confirmed_time).toLocaleString()}
                  </span>
                </div>
              )}
              <div className="info-item">
                <span className="info-label">Consultation Fee</span>
                <span className="info-value fee">
                  {session.consultation_fee ? (
                    <>PKR {session.consultation_fee}</>
                  ) : (
                    <span className="not-set">Not set</span>
                  )}
                </span>
              </div>
            </div>

            {session.payment_proof && (
              <div className="payment-proof-section">
                <i className="fas fa-receipt"></i>
                <div>
                  <h4>Payment Proof Submitted</h4>
                  <p>Please verify the payment proof before proceeding</p>
                </div>
                <button
                  className="btn-verify"
                  onClick={() => openPaymentModal(session.payment_proof!)}
                >
                  <i className="fas fa-eye"></i> View Payment Proof
                </button>
              </div>
            )}

            {session.status === "requested" && (
              <div className="action-form">
                <h4>Respond to Session Request</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      <i className="fas fa-calendar-check"></i> Confirmed Time
                    </label>
                    <input
                      type="datetime-local"
                      value={confirmedTime}
                      onChange={handleDateTimeChange}
                      min={getMinDateTime()}
                      className={`datetime-input ${dateError ? "error" : ""}`}
                    />
                    {dateError && <div className="error-message">{dateError}</div>}
                    <small>Please select a future date and time</small>
                  </div>
                  <div className="form-group">
                    <label>
                      <i className="fas fa-dollar-sign"></i> Consultation Fee
                    </label>
                    <input
                      type="number"
                      step="1"
                      placeholder="Enter fee amount"
                      value={fee === 0 ? "" : fee}
                      onChange={(e) => {
                        const value = e.target.value === "" ? 0 : Number(e.target.value);
                        setFee(value);
                      }}
                      className="fee-input"
                      min="1000"
                      onKeyDown={(e) => {
                        if (
                          e.key === "e" ||
                          e.key === "E" ||
                          e.key === "-" ||
                          e.key === "+" ||
                          e.key === "."
                        ) {
                          e.preventDefault();
                        }
                      }}
                    />
                    <small>Minimum fee: $1,000. Enter a valid positive amount</small>
                  </div>
                </div>
                <button
                  className="btn-submit-response"
                  onClick={handleRespond}
                  disabled={submitting || !confirmedTime || !!dateError || fee <= 0}
                >
                  {submitting ? (
                    <span className="spinner"></span>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane"></i> Submit Response
                    </>
                  )}
                </button>
              </div>
            )}

            {session.status === "payment_submitted" && (
              <div className="action-form">
                <h4>Finalize Session</h4>
                <div className="form-group">
                  <label>
                    <i className="fas fa-link"></i> Meeting Link
                  </label>
                  <input
                    type="url"
                    placeholder="https://meet.example.com/..."
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    className="link-input"
                  />
                </div>
                <div className="action-buttons">
                  <button
                    className="btn-accept"
                    onClick={handleAccept}
                    disabled={submitting || !link}
                  >
                    <i className="fas fa-check"></i> Accept & Send Link
                  </button>
                  <button className="btn-reject" onClick={handleReject} disabled={submitting}>
                    <i className="fas fa-times"></i> Reject
                  </button>
                </div>
              </div>
            )}

            {session.meeting_link && (
              <div className="meeting-section">
                <i className="fas fa-video"></i>
                <div>
                  <h4>Meeting Link</h4>
                  <p>The meeting link is ready for the patient</p>
                </div>
                <a
                  href={session.meeting_link}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-join"
                >
                  <i className="fas fa-external-link-alt"></i> Join Meeting
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="previous-sessions-section">
          <div className="section-header">
            <i className="fas fa-history"></i>
            <h3>Previous Sessions</h3>
            <span className="session-count">{data.previous_sessions.length} sessions</span>
          </div>

          {data.previous_sessions.length > 0 ? (
            <div className="sessions-list">
              {data.previous_sessions.map((session, index) => {
                const prevStatus = getStatusBadge(session.status);
                return (
                  <div key={session.id} className="session-item">
                    <div className="session-header-item" onClick={() => toggleAccordion(index)}>
                      <div className="session-info">
                        <div className="session-date">
                          <i className="fas fa-calendar-alt"></i>
                          <div>
                            <span className="date-label">Requested</span>
                            <span className="date-value">
                              {new Date(session.patient_requested_time).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="session-meta">
                          <span className={`status-badge small ${prevStatus.class}`}>
                            <i className={prevStatus.icon}></i>
                            {prevStatus.label}
                          </span>
                          {session.consultation_fee && (
                            <span className="fee-badge">PKR {session.consultation_fee}</span>
                          )}
                        </div>
                      </div>
                      <div className="session-toggle">
                        <i className={`fas fa-chevron-${openIndex === index ? "up" : "down"}`}></i>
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
                          {session.payment_proof && (
                            <div className="detail">
                              <span className="detail-label">Payment Proof</span>
                              <button
                                className="view-proof-btn"
                                onClick={() => openPaymentModal(session.payment_proof!)}
                              >
                                <i className="fas fa-image"></i> View Proof
                              </button>
                            </div>
                          )}
                          {session.meeting_link && (
                            <div className="detail">
                              <span className="detail-label">Meeting Link</span>
                              <a
                                href={session.meeting_link}
                                target="_blank"
                                className="meeting-link"
                              >
                                <i className="fas fa-video"></i> Join
                              </a>
                            </div>
                          )}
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
              <p>Previous session history will appear here</p>
            </div>
          )}
        </div>
      </div>

      {showPaymentModal && (
        <div className="modal-overlay" onClick={closePaymentModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                <i className="fas fa-receipt"></i> Payment Proof
              </h3>
              <button className="modal-close" onClick={closePaymentModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-body">
              {selectedPaymentProof && (
                <div className="payment-image-container">
                  <img
                    src={selectedPaymentProof}
                    alt="Payment Proof"
                    className="payment-image"
                    onError={(e) => {
                      e.currentTarget.hidden = true;
                    }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-close-modal" onClick={closePaymentModal}>
                Close
              </button>
              {selectedPaymentProof && (
                <a
                  href={selectedPaymentProof}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-download"
                >
                  <i className="fas fa-download"></i> Download
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
