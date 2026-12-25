import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getErrorMessage } from "../../utils/errors";
import { authRepository } from "../../repositories/auth";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  const validateEmail = (email: string): string => {
    if (!email.trim()) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return "Please enter a valid email address (e.g., name@example.com)";
    }
    if (email.trim().length > 100) {
      return "Email must be less than 100 characters";
    }
    return "";
  };

  const validatePassword = (password: string): string => {
    if (!password) {
      return "Password is required";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters";
    }
    if (password.length > 128) {
      return "Password must be less than 128 characters";
    }
    return "";
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (touched.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  };

  const handleBlur = (field: "email" | "password") => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "email") {
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    } else {
      setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  };

  const isFormValid = () => {
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    return !emailError && !passwordError && email.trim() && password;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    setTouched({ email: true, password: true });
    setErrors({
      email: emailError,
      password: passwordError,
    });

    if (emailError || passwordError) {
      return;
    }

    setLoading(true);

    try {
      const res = await authRepository.login(email, password);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      localStorage.setItem("accessToken", res.data.access);
      localStorage.setItem("refreshToken", res.data.refresh);

      if (res.data.is_patient) {
        navigate("/patient/dashboard");
      } else {
        navigate("/doctor/dashboard");
      }
    } catch (error) {
      alert(getErrorMessage(error, "Invalid email or password. Please try again."));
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
            <h1>Welcome back</h1>
            <p className="subtitle">
              Sign in to continue your wellness journey with personalized AI recommendations.
            </p>
          </div>

          <form onSubmit={submit} className="login-form" noValidate>
            <div className="form-group">
              <label className="form-label">
                <i className="far fa-envelope"></i> Email Address
              </label>
              <input
                type="email"
                className={`form-control ${touched.email && errors.email ? "error" : ""}`}
                placeholder="you@example.com"
                value={email}
                onChange={handleEmailChange}
                onBlur={() => handleBlur("email")}
              />
              {touched.email && errors.email && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{errors.email}</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-lock"></i> Password
              </label>
              <input
                type="password"
                className={`form-control ${touched.password && errors.password ? "error" : ""}`}
                placeholder="••••••••"
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur("password")}
              />
              {touched.password && errors.password && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{errors.password}</span>
                </div>
              )}
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input type="checkbox" /> Remember me
              </label>
              <a href="/forgot-password/" className="forgot-link">
                Forgot password?
              </a>
            </div>

            <button className="btn-login" type="submit" disabled={loading || !isFormValid()}>
              {loading ? (
                <>
                  <span className="spinner"></span> Logging in...
                </>
              ) : (
                <>
                  Log In <i className="fas fa-arrow-right"></i>
                </>
              )}
            </button>

            <div className="signup-prompt">
              <p>
                Don't have an account?{" "}
                <a href="/patient/signup" className="signup-link">
                  Start free checkup
                </a>
              </p>
            </div>

            <div className="privacy-note">
              <i className="fas fa-shield-alt"></i> Private · AI recommendations for mental
              wellbeing
            </div>
          </form>
        </div>
      </div>

      <div className="login-image-side">
        <video className="bg-video" autoPlay loop muted playsInline>
          <source src="/video7.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
