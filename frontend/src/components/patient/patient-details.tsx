import React, { useState, useEffect } from "react";

import { getErrorMessage } from "../../utils/errors";
import type { PatientProfileForm } from "../../types/profile";
import { patientRepository } from "../../repositories/patient";
import type { PatientDashboardResponse } from "../../types/patient";

type Props = {
  profile: PatientDashboardResponse["profile"];
};

const PersonalInfoCard: React.FC<Props> = ({ profile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [confirmAgree, setConfirmAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<PatientProfileForm>({
    first_name: profile.first_name || "",
    last_name: profile.last_name || "",
    gender: profile.gender || "",
    date_of_birth: profile.date_of_birth || "",
    phone: profile.phone || "",
    email: profile.email || "",
    address: profile.address || "",
    city: profile.city || "",
    country: profile.country || "Pakistan",
    blood_group: profile.blood_group || "",
    profile_picture: undefined,
  });

  useEffect(() => {
    if (!isEditing) {
      const timer = setTimeout(() => setActiveStep(0), 0);
      return () => clearTimeout(timer);
    }
  }, [isEditing]);

  const validateAge = (dateOfBirth: string): string => {
    if (!dateOfBirth) return "Date of birth is required";

    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    if (age < 7) return "Patient must be at least 7 years old";
    if (age > 120) return "Please enter a valid date of birth";
    return "";
  };

  const formatPhoneNumber = (value: string): string => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 0) return "";
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 11)}`;
  };

  const validateField = (name: string, value: unknown): string => {
    const text = String(value ?? "");

    switch (name) {
      case "first_name":
        if (!text.trim()) return "First name is required";
        if (text.trim().length < 2) return "First name must be at least 2 characters";
        if (text.trim().length > 50) return "First name must be less than 50 characters";
        if (!/^[a-zA-Z\s\-']+$/.test(text.trim()))
          return "First name can only contain letters, spaces, hyphens, and apostrophes";
        return "";

      case "last_name":
        if (!text.trim()) return "Last name is required";
        if (text.trim().length < 2) return "Last name must be at least 2 characters";
        if (text.trim().length > 50) return "Last name must be less than 50 characters";
        if (!/^[a-zA-Z\s\-']+$/.test(text.trim()))
          return "Last name can only contain letters, spaces, hyphens, and apostrophes";
        return "";

      case "phone": {
        const digits = text.replace(/\D/g, "");
        if (!digits) return "Phone number is required";
        if (digits.length !== 11) return "Phone number must be 11 digits (e.g., 03001234567)";
        return "";
      }

      case "email": {
        if (!text.trim()) return "Email is required";
        const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
        if (!emailRegex.test(text.trim())) return "Please enter a valid email address";
        if (text.trim().length > 100) return "Email must be less than 100 characters";
        return "";
      }

      case "date_of_birth":
        return validateAge(text);

      case "gender":
        if (!text) return "Gender is required";
        return "";

      case "address":
        if (!text.trim()) return "Address is required";
        return "";

      case "city":
        if (!text.trim()) return "City is required";
        return "";

      default:
        return "";
    }
  };

  const handleFieldChange = (name: string, value: string | number | boolean) => {
    let formattedValue = value;

    if (name === "phone") {
      formattedValue = formatPhoneNumber(String(value));
    }

    setForm((prev) => ({ ...prev, [name]: formattedValue }));

    if (touched[name]) {
      const error = validateField(name, formattedValue);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, form[name as keyof PatientProfileForm]);
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }

      const validTypes = ["image/jpeg", "image/png", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        alert("Please upload JPEG or PNG files only");
        return;
      }

      setForm({ ...form, profile_picture: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const isStepValid = (step: number): boolean => {
    const fieldsToValidate: Record<number, string[]> = {
      0: [
        "first_name",
        "last_name",
        "phone",
        "email",
        "date_of_birth",
        "gender",
        "address",
        "city",
      ],
    };

    const fields = fieldsToValidate[step] || [];
    for (const field of fields) {
      const error = validateField(field, form[field as keyof PatientProfileForm]);
      if (error) return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (isStepValid(0)) {
      setActiveStep(1);
    } else {
      const fieldsToTouch = [
        "first_name",
        "last_name",
        "phone",
        "email",
        "date_of_birth",
        "gender",
        "address",
        "city",
      ];
      const newTouched = { ...touched };
      fieldsToTouch.forEach((field) => {
        newTouched[field] = true;
      });
      setTouched(newTouched);

      const newErrors = { ...errors };
      fieldsToTouch.forEach((field) => {
        const error = validateField(field, form[field as keyof PatientProfileForm]);
        if (error) newErrors[field] = error;
      });
      setErrors(newErrors);

      alert("Please fill all required fields correctly before proceeding.");
    }
  };

  const submit = async () => {
    if (!confirmAgree) {
      alert("You must agree with the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          fd.append(key, value instanceof File ? value : String(value));
        }
      });

      await patientRepository.patientUpdate(fd);
      alert("Profile updated successfully!");
      setIsEditing(false);
      setPreviewImage(null);
    } catch (error) {
      alert(getErrorMessage(error, "Profile submission failed"));
    } finally {
      setLoading(false);
    }
  };

  if (!isEditing) {
    const infoItems = [
      {
        icon: "fas fa-calendar-alt",
        label: "Birth Date",
        value: form.date_of_birth || "Not set",
      },
      { icon: "fas fa-phone", label: "Phone", value: form.phone || "Not set" },
      {
        icon: "fas fa-envelope",
        label: "Email",
        value: form.email || "Not set",
      },
      { icon: "fas fa-city", label: "City", value: form.city || "Not set" },
      {
        icon: "fas fa-tint",
        label: "Blood Group",
        value: form.blood_group || "Not set",
      },
      {
        icon: "fas fa-venus-mars",
        label: "Gender",
        value:
          form.gender === "M"
            ? "Male"
            : form.gender === "F"
              ? "Female"
              : form.gender === "O"
                ? "Other"
                : "Not set",
      },
    ];

    return (
      <div className="personal-info-card">
        <div className="card-header">
          <h4>
            <i className="fas fa-user-circle"></i> Personal Information
          </h4>
          <button className="edit-btn" onClick={() => setIsEditing(true)}>
            <i className="fas fa-edit"></i> Edit
          </button>
        </div>
        <div className="card-body">
          <div className="info-list">
            {infoItems.map((item, idx) => (
              <div key={idx} className="info-item">
                <i className={item.icon}></i>
                <div className="info-content">
                  <span className="info-label">{item.label}</span>
                  <span className="info-value">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="personal-info-edit-modal">
      <div className="edit-card">
        <div className="card-header">
          <h4>
            <i className="fas fa-edit"></i> Edit Personal Information
          </h4>
          <button className="close-btn" onClick={() => setIsEditing(false)}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="card-body">
          <form>
            <div className="edit-steps">
              <div
                className={`step ${activeStep === 0 ? "active" : ""}`}
                onClick={() => setActiveStep(0)}
              >
                <div className="step-number">1</div>
                <span>Personal Info</span>
              </div>
              <div
                className={`step ${activeStep === 1 ? "active" : ""}`}
                onClick={() => setActiveStep(1)}
              >
                <div className="step-number">2</div>
                <span>Confirm</span>
              </div>
            </div>

            {activeStep === 0 && (
              <div className="step-content">
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name *</label>
                    <input
                      type="text"
                      placeholder="Enter first name"
                      value={form.first_name}
                      onChange={(e) => handleFieldChange("first_name", e.target.value)}
                      onBlur={() => handleBlur("first_name")}
                      className={touched.first_name && errors.first_name ? "error" : ""}
                      required
                    />
                    {touched.first_name && errors.first_name && (
                      <div className="error-message">{errors.first_name}</div>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Last Name *</label>
                    <input
                      type="text"
                      placeholder="Enter last name"
                      value={form.last_name}
                      onChange={(e) => handleFieldChange("last_name", e.target.value)}
                      onBlur={() => handleBlur("last_name")}
                      className={touched.last_name && errors.last_name ? "error" : ""}
                      required
                    />
                    {touched.last_name && errors.last_name && (
                      <div className="error-message">{errors.last_name}</div>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Gender *</label>
                    <select
                      value={form.gender}
                      onChange={(e) => handleFieldChange("gender", e.target.value)}
                      onBlur={() => handleBlur("gender")}
                      className={touched.gender && errors.gender ? "error" : ""}
                    >
                      <option value="">Select Gender</option>
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                      <option value="O">Other</option>
                    </select>
                    {touched.gender && errors.gender && (
                      <div className="error-message">{errors.gender}</div>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Date of Birth *</label>
                    <input
                      type="date"
                      value={form.date_of_birth}
                      onChange={(e) => handleFieldChange("date_of_birth", e.target.value)}
                      onBlur={() => handleBlur("date_of_birth")}
                      className={touched.date_of_birth && errors.date_of_birth ? "error" : ""}
                    />
                    {touched.date_of_birth && errors.date_of_birth && (
                      <div className="error-message">{errors.date_of_birth}</div>
                    )}
                    <small>Must be at least 7 years old</small>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      placeholder="0300-1234567"
                      value={form.phone}
                      onChange={(e) => handleFieldChange("phone", e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      className={touched.phone && errors.phone ? "error" : ""}
                    />
                    {touched.phone && errors.phone && (
                      <div className="error-message">{errors.phone}</div>
                    )}
                    <small>Format: 0300-1234567 (11 digits)</small>
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      onBlur={() => handleBlur("email")}
                      className={touched.email && errors.email ? "error" : ""}
                    />
                    {touched.email && errors.email && (
                      <div className="error-message">{errors.email}</div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label>Address *</label>
                  <input
                    type="text"
                    placeholder="Your complete address"
                    value={form.address}
                    onChange={(e) => handleFieldChange("address", e.target.value)}
                    onBlur={() => handleBlur("address")}
                    className={touched.address && errors.address ? "error" : ""}
                  />
                  {touched.address && errors.address && (
                    <div className="error-message">{errors.address}</div>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>City *</label>
                    <input
                      type="text"
                      placeholder="City"
                      value={form.city}
                      onChange={(e) => handleFieldChange("city", e.target.value)}
                      onBlur={() => handleBlur("city")}
                      className={touched.city && errors.city ? "error" : ""}
                    />
                    {touched.city && errors.city && (
                      <div className="error-message">{errors.city}</div>
                    )}
                  </div>
                  <div className="form-group">
                    <label>Country</label>
                    <input
                      type="text"
                      placeholder="Country"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Blood Group (Optional)</label>
                    <select
                      value={form.blood_group}
                      onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Profile Picture</label>
                    <div className="file-upload">
                      {previewImage ? (
                        <div className="image-preview">
                          <img src={previewImage} alt="Preview" />
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewImage(null);
                              setForm({ ...form, profile_picture: undefined });
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <label className="upload-label">
                          <i className="fas fa-cloud-upload-alt"></i>
                          <span>Click to upload</span>
                          <input type="file" accept="image/*" onChange={handleFileChange} hidden />
                        </label>
                      )}
                    </div>
                    <small>Max file size: 5MB (JPEG/PNG only)</small>
                  </div>
                </div>

                <div className="form-navigation">
                  <button type="button" className="btn-next" onClick={handleNextStep}>
                    Next <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="step-content confirm-step">
                <div className="confirm-icon">
                  <i className="fas fa-clipboard-check"></i>
                </div>
                <h3>Review Your Information</h3>
                <p>Please verify your details before submitting</p>

                <div className="review-summary">
                  <div className="review-item">
                    <strong>Full Name:</strong> {form.first_name} {form.last_name}
                  </div>
                  <div className="review-item">
                    <strong>Gender:</strong>{" "}
                    {form.gender === "M" ? "Male" : form.gender === "F" ? "Female" : "Other"}
                  </div>
                  <div className="review-item">
                    <strong>Date of Birth:</strong> {form.date_of_birth || "Not set"}
                  </div>
                  <div className="review-item">
                    <strong>Phone:</strong> {form.phone || "Not set"}
                  </div>
                  <div className="review-item">
                    <strong>Email:</strong> {form.email || "Not set"}
                  </div>
                  <div className="review-item">
                    <strong>Address:</strong> {form.address || "Not set"}
                  </div>
                  <div className="review-item">
                    <strong>City/Country:</strong> {form.city}, {form.country}
                  </div>
                  <div className="review-item">
                    <strong>Blood Group:</strong> {form.blood_group || "Not set"}
                  </div>
                </div>

                <div className="terms-agreement">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={confirmAgree}
                      onChange={() => setConfirmAgree(!confirmAgree)}
                    />
                    <span>
                      I confirm that all information provided is accurate and I agree to the Terms
                      and Conditions
                    </span>
                  </label>
                </div>

                <div className="form-navigation double">
                  <button type="button" className="btn-prev" onClick={() => setActiveStep(0)}>
                    <i className="fas fa-arrow-left"></i> Previous
                  </button>
                  <button type="button" className="btn-submit" onClick={submit} disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner"></span> Saving...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default PersonalInfoCard;
