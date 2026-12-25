import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { authRepository } from "../../repositories/auth";

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (newPassword !== confirmPassword) {
      alert("New password and confirm password do not match.");
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      alert("New password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    try {
      const res = await authRepository.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      alert(res.data.message || "Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      navigate(-1);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data?.error || "Password change failed");
      } else {
        alert("Password change failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="password-container">
        <div className="password-form-side">
          <div className="form-wrapper">
            <button className="back-btn" onClick={() => navigate(-1)}>
              <i className="fas fa-arrow-left"></i> Back
            </button>

            <div className="form-header">
              <div className="lock-icon">
                <i className="fas fa-lock"></i>
              </div>
              <h1>Change Password</h1>
              <p className="subtitle">Create a strong password to keep your account secure</p>
            </div>

            <form onSubmit={handleChangePassword} className="password-form">
              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-key"></i> Current Password
                </label>
                <div className="input-wrapper">
                  <input
                    type={showOldPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Enter your current password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                  >
                    <i className={showOldPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-plus-circle"></i> New Password
                </label>
                <div className="input-wrapper">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Create a new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                  >
                    <i className={showNewPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                  </button>
                </div>
                <div className="password-strength">
                  <div className="strength-text">Password strength:</div>
                  <div className="strength-bars">
                    <span
                      className={`bar ${newPassword.length > 0 && newPassword.length < 4 ? "weak" : ""}`}
                    ></span>
                    <span
                      className={`bar ${newPassword.length >= 4 && newPassword.length < 8 ? "medium" : ""}`}
                    ></span>
                    <span className={`bar ${newPassword.length >= 8 ? "strong" : ""}`}></span>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-check-circle"></i> Confirm New Password
                </label>
                <div className="input-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <i className={showConfirmPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i> Passwords do not match
                  </div>
                )}
              </div>

              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={() => navigate(-1)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner"></span> Updating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i> Update Password
                    </>
                  )}
                </button>
              </div>

              <div className="security-note">
                <i className="fas fa-shield-alt"></i>
                <div>
                  <strong>Password requirements:</strong>
                  <ul>
                    <li>Minimum 6 characters</li>
                    <li>Use a mix of letters, numbers, and symbols</li>
                    <li>Avoid common words or personal information</li>
                  </ul>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="password-illustration-side">
          <div className="illustration-content">
            <div className="illustration-wrapper">
              <img
                src="https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&auto=format"
                alt="Password security illustration"
                className="hero-image"
              />
            </div>
            <div className="tips-card">
              <div className="tips-header">
                <i className="fas fa-lightbulb"></i>
                <h3>Security Tips</h3>
              </div>
              <ul className="tips-list">
                <li>
                  <i className="fas fa-check-circle"></i>
                  <span>Use a unique password you haven't used before</span>
                </li>
                <li>
                  <i className="fas fa-check-circle"></i>
                  <span>Use a password manager to store it safely</span>
                </li>
                <li>
                  <i className="fas fa-check-circle"></i>
                  <span>Never share your password with anyone</span>
                </li>
                <li>
                  <i className="fas fa-check-circle"></i>
                  <span>Update your password every 3-6 months</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="floating-ai-badge">
            <i className="fas fa-robot"></i>
            <span>Keep Your Account Secure</span>
          </div>
        </div>
      </div>
    </div>
  );
}
