import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getErrorMessage } from "../../utils/errors";
import { authRepository } from "../../repositories/auth";

export default function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({
    password: "",
    confirmPassword: "",
  });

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
    if (password.length >= 8) strength = 2;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) strength = 3;
    if (
      password.length >= 10 &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*]/.test(password)
    )
      strength = 4;

    const strengthMessages = ["", "Weak", "Medium", "Strong", "Very strong"];
    return { isValid: true, message: strengthMessages[strength], strength };
  };

  const validateConfirmPassword = (confirm: string): string => {
    if (!confirm) return "Please confirm your password";
    if (confirm !== password) return "Passwords do not match";
    return "";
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
    if (touched.confirmPassword && confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(confirmPassword),
      }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    if (touched.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(value),
      }));
    }
  };

  const handleBlur = (field: "password" | "confirmPassword") => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "password") {
      const validation = validatePassword(password);
      setErrors((prev) => ({
        ...prev,
        password: validation.isValid ? "" : validation.message,
      }));
    } else {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(confirmPassword),
      }));
    }
  };

  const isFormValid = () => {
    const passwordValid = validatePassword(password).isValid;
    const confirmValid = validateConfirmPassword(confirmPassword) === "";
    return passwordValid && confirmValid;
  };

  const passwordValidation = validatePassword(password);
  const passwordStrength = passwordValidation.strength;
  const strengthColors = ["", "#ff6b6b", "#ffa502", "#4facfe", "#2ed573"];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const passwordValidationResult = validatePassword(password);
    const confirmError = validateConfirmPassword(confirmPassword);

    setTouched({ password: true, confirmPassword: true });
    setErrors({
      password: passwordValidationResult.isValid ? "" : passwordValidationResult.message,
      confirmPassword: confirmError,
    });

    if (!passwordValidationResult.isValid || confirmError) {
      return;
    }

    if (!uid || !token) {
      alert("Invalid reset link. Please request a new one.");
      navigate("/forgot-password");
      return;
    }

    setLoading(true);

    try {
      const res = await authRepository.resetPassword(uid, token, {
        password,
        confirm_password: confirmPassword,
      });

      alert(res.data.message || "Password reset successfully!");
      navigate("/login");
    } catch (error) {
      alert(getErrorMessage(error, "Failed to reset password. Please try again."));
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
            <h1>Create New Password</h1>
            <p className="subtitle">
              Your new password must be different from previously used passwords.
            </p>
          </div>

          <form onSubmit={submit} className="login-form" noValidate>
            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-lock"></i> New Password
              </label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className={`form-control ${touched.password && errors.password ? "error" : ""}`}
                  placeholder="Create a new password"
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

              {touched.password && errors.password && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{errors.password}</span>
                </div>
              )}
            </div>

            {touched.password && password && (
              <div className="password-strength margin-bottom">
                <div className="strength-bar">
                  <div
                    className="strength-fill"
                    style={{
                      width: `${(passwordStrength / 4) * 100}%`,
                      backgroundColor: strengthColors[passwordStrength],
                    }}
                  ></div>
                </div>
                <span className="strength-text" style={{ color: strengthColors[passwordStrength] }}>
                  {passwordValidation.message} Password
                </span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-check-circle"></i> Confirm New Password
              </label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Confirm your new password"
                  className={`form-control ${touched.confirmPassword && errors.confirmPassword ? "error" : ""}`}
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange}
                  onBlur={() => handleBlur("confirmPassword")}
                />

                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <i className={showConfirmPassword ? "fas fa-eye-slash" : "fas fa-eye"}></i>
                </button>
              </div>

              {touched.confirmPassword && errors.confirmPassword && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{errors.confirmPassword}</span>
                </div>
              )}
            </div>

            <button className="btn-login" type="submit" disabled={loading || !isFormValid()}>
              {loading ? (
                <>
                  <span className="spinner"></span> Resetting Password ...
                </>
              ) : (
                <>
                  Reset Password <i className="fas fa-save"></i>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="login-image-side">
        <video className="bg-video" autoPlay loop muted playsInline>
          <source src="/video11.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
