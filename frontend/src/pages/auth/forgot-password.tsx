import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getErrorMessage } from "../../utils/errors";
import { authRepository } from "../../repositories/auth";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [emailError, setEmailError] = useState("");

  const validateEmail = (email: string): string => {
    if (!email.trim()) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address";
    }
    if (email.trim().length > 100) {
      return "Email must be less than 100 characters";
    }
    return "";
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (touched) {
      setEmailError(validateEmail(value));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setEmailError(validateEmail(email));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const error = validateEmail(email);
    setTouched(true);
    setEmailError(error);

    if (error) {
      return;
    }

    setLoading(true);

    try {
      const res = await authRepository.forgotPassword(email);
      alert(res.data.message || "Password reset link sent to your email!");
      setEmail("");
      navigate("/login");
    } catch (error) {
      alert(getErrorMessage(error, "Failed to send reset link. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split">
      <div className="login-form-side">
        <div className="form-container">
          <div className="brand-header">
            <img src="/images/r-logo.png" height={50} alt="logo" className="auth-logo" />
            <span className="ai-badge-tag">
              <i className="fas fa-brain"></i> AI Psychology Checkup
            </span>
          </div>

          <div className="welcome-section">
            <h1>Forgot Password?</h1>
            <p className="subtitle">
              No worries! Enter your email and we'll send you a reset link.
            </p>
          </div>

          <form onSubmit={submit} className="login-form" noValidate>
            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-envelope"></i> Email Address
              </label>
              <input
                type="email"
                className={`form-control ${touched && emailError ? "error" : ""}`}
                placeholder="you@example.com"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur}
              />
              {touched && emailError && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{emailError}</span>
                </div>
              )}
            </div>

            <button className="btn-login" type="submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span> Sending...
                </>
              ) : (
                <>
                  Send Reset Link <i className="fas fa-paper-plane"></i>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="login-image-side">
        <video className="bg-video" autoPlay loop muted playsInline>
          <source src="/video10.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
