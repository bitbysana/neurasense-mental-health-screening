import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getErrorMessage } from "../../utils/errors";
import { patientRepository } from "../../repositories/patient";
import TermsAndPageBlocker from "../../components/terms/pageblocker";

export default function PatientSignup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const navigate = useNavigate();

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

  const validatePassword = (
    password: string,
  ): { isValid: boolean; message: string; strength: number } => {
    if (!password) {
      return { isValid: false, message: "Password is required", strength: 0 };
    }
    if (password.length < 6) {
      return {
        isValid: false,
        message: "Password must be at least 6 characters",
        strength: 1,
      };
    }
    if (password.length > 128) {
      return {
        isValid: false,
        message: "Password must be less than 128 characters",
        strength: 0,
      };
    }

    let strength = 1;
    let message = "Weak password";

    if (password.length >= 8) strength = 2;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) strength = 3;
    if (
      password.length >= 10 &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*]/.test(password)
    )
      strength = 4;

    const strengthMessages = [
      "",
      "Weak password",
      "Medium password",
      "Strong password",
      "Very strong password",
    ];
    message = strengthMessages[strength];

    return { isValid: true, message, strength };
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
      const validation = validatePassword(value);
      setErrors((prev) => ({
        ...prev,
        password: validation.isValid ? "" : validation.message,
      }));
    }
  };

  const handleBlur = (field: "email" | "password") => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "email") {
      setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
    } else {
      const validation = validatePassword(password);
      setErrors((prev) => ({
        ...prev,
        password: validation.isValid ? "" : validation.message,
      }));
    }
  };

  const isFormValid = () => {
    const emailValid = !validateEmail(email);
    const passwordValid = validatePassword(password).isValid;
    return emailValid && passwordValid && agree && email.trim() && password;
  };

  const getPasswordStrength = () => {
    return validatePassword(password).strength;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailError = validateEmail(email);
    const passwordValidation = validatePassword(password);

    setTouched({ email: true, password: true });

    setErrors({
      email: emailError,
      password: passwordValidation.isValid ? "" : passwordValidation.message,
    });

    if (emailError || !passwordValidation.isValid) {
      return;
    }

    if (!agree) {
      alert("You must agree to the Terms of Use");
      return;
    }

    setLoading(true);

    try {
      const res = await patientRepository.patientSignup(email, password);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      localStorage.setItem("accessToken", res.data.access);

      localStorage.setItem("refreshToken", res.data.refresh);

      alert("Signup successful!");

      navigate("/patient/complete-profile");
    } catch (error) {
      alert(getErrorMessage(error, "Signup failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength();
  const passwordValidation = validatePassword(password);
  const strengthColors = ["", "#ff6b6b", "#ffa502", "#4facfe", "#2ed573"];

  return (
    <TermsAndPageBlocker
      pageTitle="Complete Your Registration"
      pageDescription="To create your account and access mental health services, please review and accept our terms and conditions."
      variant="patient"
      storageKey="patientTermsAccepted"
      onDecline={() => navigate("/")}
    >
      <div className="patient-signup-page">
        <div className="signup-container">
          <div className="signup-form-side">
            <div className="form-wrapper">
              <div className="brand-header">
                <img src="/images/r-logo.png" height={50} alt="logo" className="auth-logo" />
                <span className="ai-badge-tag">
                  <i className="fas fa-brain"></i> AI Psychology Checkup
                </span>
              </div>

              <div className="welcome-section">
                <h1>Start Your Wellness Journey</h1>
                <p className="subtitle">
                  Join NeuraSense as a patient and get personalized AI-powered mental health support
                </p>
              </div>

              <form onSubmit={submit} className="signup-form" noValidate>
                <div className="form-group">
                  <label className="form-label">
                    <i className="fas fa-envelope"></i> Email Address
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
                  <div className="input-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      className={`form-control ${touched.password && errors.password ? "error" : ""}`}
                      placeholder="Create a strong password"
                      value={password}
                      onChange={handlePasswordChange}
                      onBlur={() => handleBlur("password")}
                    />
                    <button
                      type="button"
                      className="eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                    </button>
                  </div>

                  {password && (
                    <div className="password-strength">
                      <div className="strength-bar">
                        <div
                          className="strength-fill"
                          style={{
                            width: `${(passwordStrength / 4) * 100}%`,
                            backgroundColor: strengthColors[passwordStrength],
                          }}
                        ></div>
                      </div>
                      <span
                        className="strength-text"
                        style={{ color: strengthColors[passwordStrength] }}
                      >
                        {passwordValidation.message}
                      </span>
                    </div>
                  )}

                  {touched.password && errors.password && (
                    <div className="error-message">
                      <i className="fas fa-exclamation-circle"></i>
                      <span>{errors.password}</span>
                    </div>
                  )}

                  <div className="password-hint">
                    <i className="fas fa-info-circle"></i>
                    <span>
                      Use 8+ characters with letters, numbers & symbols for strong password
                    </span>
                  </div>
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input type="checkbox" checked={agree} onChange={() => setAgree(!agree)} />
                    <span>
                      By registering you agree to our{" "}
                      <a href="#" className="link-text">
                        Terms of Use
                      </a>{" "}
                      and{" "}
                      <a href="#" className="link-text">
                        Privacy Policy
                      </a>
                    </span>
                  </label>
                </div>

                <button type="submit" className="btn-signup" disabled={loading || !isFormValid()}>
                  {loading ? (
                    <>
                      <span className="spinner"></span> Creating Account...
                    </>
                  ) : (
                    <>
                      Get Started <i className="fas fa-arrow-right"></i>
                    </>
                  )}
                </button>

                <div className="login-prompt">
                  <p>
                    Already have an account?{" "}
                    <a href="/login" className="login-link">
                      Sign in
                    </a>
                  </p>
                </div>
              </form>
            </div>
          </div>

          <div className="signup-illustration-side">
            <video className="bg-video" autoPlay loop muted playsInline>
              <source src="/video9.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </div>
    </TermsAndPageBlocker>
  );
}
