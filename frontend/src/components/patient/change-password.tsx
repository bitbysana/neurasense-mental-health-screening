import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { authRepository } from "../../repositories/auth";

interface Props {
  onBack?: () => void;
}

export default function ChangePassword({ onBack }: Props) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();

  const getPasswordStrength = (
    password: string,
  ): { strength: number; message: string; color: string } => {
    if (!password) return { strength: 0, message: "", color: "#eef2f4" };

    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

    const strengthMap = {
      1: { message: "Very Weak", color: "#ff6b6b" },
      2: { message: "Weak", color: "#ffa502" },
      3: { message: "Medium", color: "#ffa502" },
      4: { message: "Strong", color: "#4facfe" },
      5: { message: "Very Strong", color: "#2ed573" },
    };

    const level = Math.min(Math.max(strength, 1), 5);
    return {
      strength: level,
      message: strengthMap[level as keyof typeof strengthMap].message,
      color: strengthMap[level as keyof typeof strengthMap].color,
    };
  };

  const validateOldPassword = (password: string): string => {
    if (!password) return "Current password is required";
    return "";
  };

  const validateNewPassword = (password: string): string => {
    if (!password) return "New password is required";
    if (password.length < 6) return "Password must be at least 6 characters";
    if (password.length > 128) return "Password must be less than 128 characters";
    return "";
  };

  const validateConfirmPassword = (confirm: string): string => {
    if (!confirm) return "Please confirm your new password";
    if (confirm !== newPassword) return "Passwords do not match";
    return "";
  };

  const handleOldPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setOldPassword(value);
    if (touched.oldPassword) {
      setErrors((prev) => ({ ...prev, oldPassword: validateOldPassword(value) }));
    }
  };

  const handleNewPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewPassword(value);
    if (touched.newPassword) {
      setErrors((prev) => ({ ...prev, newPassword: validateNewPassword(value) }));
    }

    if (touched.confirmPassword && confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(confirmPassword) }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    if (touched.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(value) }));
    }
  };

  const handleBlur = (field: "oldPassword" | "newPassword" | "confirmPassword") => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (field === "oldPassword") {
      setErrors((prev) => ({ ...prev, oldPassword: validateOldPassword(oldPassword) }));
    } else if (field === "newPassword") {
      setErrors((prev) => ({ ...prev, newPassword: validateNewPassword(newPassword) }));
    } else if (field === "confirmPassword") {
      setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(confirmPassword) }));
    }
  };

  const isFormValid = () => {
    const oldValid = validateOldPassword(oldPassword) === "";
    const newValid = validateNewPassword(newPassword) === "";
    const confirmValid = validateConfirmPassword(confirmPassword) === "";
    return oldValid && newValid && confirmValid;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    const oldError = validateOldPassword(oldPassword);
    const newError = validateNewPassword(newPassword);
    const confirmError = validateConfirmPassword(confirmPassword);

    setTouched({ oldPassword: true, newPassword: true, confirmPassword: true });
    setErrors({
      oldPassword: oldError,
      newPassword: newError,
      confirmPassword: confirmError,
    });

    if (oldError || newError || confirmError) {
      return;
    }

    setLoading(true);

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

      if (onBack) {
        onBack();
      } else {
        navigate("/patient/dashboard");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.data?.old_password) {
          alert(error.response.data.old_password);
        } else if (error.response?.data?.error) {
          alert(error.response.data.error);
        } else {
          alert("Password change failed. Please check your current password.");
        }
      } else {
        alert("Password change failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    if (onBack) {
      onBack();
    } else {
      navigate("/patient/dashboard");
    }
  };

  const passwordStrength = getPasswordStrength(newPassword);
  const strengthWidth = (passwordStrength.strength / 5) * 100;

  return (
    <div className="change-password-card">
      <div className="card-header">
        {onBack && (
          <button className="back-btn" onClick={onBack}>
            <i className="fas fa-arrow-left"></i> Back
          </button>
        )}
        <div className="header-icon">
          <i className="fas fa-lock"></i>
        </div>
        <h4>Change Password</h4>
        <p>Update your password to keep your account secure</p>
      </div>

      <div className="card-body">
        <form onSubmit={handleChangePassword} noValidate>
          <div className="form-group">
            <label>
              <i className="fas fa-key"></i> Current Password
            </label>
            <div className="input-wrapper">
              <input
                type={showOldPassword ? "text" : "password"}
                placeholder="Enter your current password"
                value={oldPassword}
                onChange={handleOldPasswordChange}
                onBlur={() => handleBlur("oldPassword")}
                className={touched.oldPassword && errors.oldPassword ? "error" : ""}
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
            {touched.oldPassword && errors.oldPassword && (
              <div className="error-message">
                <i className="fas fa-exclamation-circle"></i>
                <span>{errors.oldPassword}</span>
              </div>
            )}
            <a href="#" className="forgot-link">
              Forgot password?
            </a>
          </div>

          <div className="form-group">
            <label>
              <i className="fas fa-plus-circle"></i> New Password
            </label>
            <div className="input-wrapper">
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Create a new password"
                value={newPassword}
                onChange={handleNewPasswordChange}
                onBlur={() => handleBlur("newPassword")}
                className={touched.newPassword && errors.newPassword ? "error" : ""}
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

            {touched.newPassword && newPassword && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div
                    className="strength-fill"
                    style={{ width: `${strengthWidth}%`, backgroundColor: passwordStrength.color }}
                  ></div>
                </div>
                <span className="strength-text" style={{ color: passwordStrength.color }}>
                  {passwordStrength.message}
                </span>
              </div>
            )}

            {touched.newPassword && errors.newPassword && (
              <div className="error-message">
                <i className="fas fa-exclamation-circle"></i>
                <span>{errors.newPassword}</span>
              </div>
            )}
            <div className="password-hint">
              <i className="fas fa-info-circle"></i>
              <span>Use 6+ characters with letters, numbers & symbols for strong password</span>
            </div>
          </div>

          <div className="form-group">
            <label>
              <i className="fas fa-check-circle"></i> Confirm New Password
            </label>
            <div className="input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                onBlur={() => handleBlur("confirmPassword")}
                className={touched.confirmPassword && errors.confirmPassword ? "error" : ""}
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
            {touched.confirmPassword && errors.confirmPassword && (
              <div className="error-message">
                <i className="fas fa-exclamation-circle"></i>
                <span>{errors.confirmPassword}</span>
              </div>
            )}
          </div>

          <div className="security-tips">
            <i className="fas fa-shield-alt"></i>
            <div>
              <strong>Password requirements:</strong>
              <ul>
                <li>Minimum 6 characters</li>
                <li>Use a mix of letters and numbers</li>
                <li>Include uppercase letters for stronger password</li>
                <li>Add special characters for maximum security</li>
                <li>Avoid common words or personal information</li>
              </ul>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading || !isFormValid()}>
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
        </form>
      </div>
    </div>
  );
}
