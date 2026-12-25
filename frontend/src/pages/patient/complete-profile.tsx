import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { mediaUrl } from "../../api/config";
import { getErrorMessage } from "../../utils/errors";
import type { PatientProfileForm } from "../../types/profile";
import { patientRepository } from "../../repositories/patient";

export default function PatientProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState<PatientProfileForm>({
    first_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "Pakistan",
    blood_group: "",
    profile_picture: undefined,
  });

  const [activeStep, setActiveStep] = useState(0);
  const [confirmAgree, setConfirmAgree] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

  const steps = [
    { icon: "fas fa-user-circle", label: "Personal Info" },
    { icon: "fas fa-check-circle", label: "Confirm" },
  ];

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
        setProfilePreview(reader.result as string);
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

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await patientRepository.getProfile();

        if (res.data?.id) {
          setForm({
            first_name: res.data.first_name || "",
            last_name: res.data.last_name || "",
            gender: res.data.gender || "",
            date_of_birth: res.data.date_of_birth || "",
            phone: res.data.phone || "",
            email: res.data.email || "",
            address: res.data.address || "",
            city: res.data.city || "",
            country: res.data.country || "Pakistan",
            blood_group: res.data.blood_group || "",
            profile_picture: undefined,
          });

          if (res.data.profile_picture) {
            setProfilePreview(mediaUrl(res.data.profile_picture));
          }

          setIsEdit(true);
        }
      } catch {
        console.log("No profile found");
      }
    };

    loadProfile();
  }, []);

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

      if (isEdit) {
        await patientRepository.patientUpdate(fd);
        alert("Profile updated successfully!");
      } else {
        await patientRepository.patientCreate(fd);
        alert("Profile created successfully!");
      }

      window.location.href = "/patient/dashboard";
    } catch (error) {
      alert(getErrorMessage(error, "Profile submission failed"));
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <div className="step-content">
            <div className="step-header">
              <i className="fas fa-smile"></i>
              <h3>Tell us about yourself</h3>
              <p>This information helps us personalize your mental wellness journey</p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  placeholder="Enter your first name"
                  value={form.first_name}
                  onChange={(e) => handleFieldChange("first_name", e.target.value)}
                  onBlur={() => handleBlur("first_name")}
                  className={touched.first_name && errors.first_name ? "error" : ""}
                />
                {touched.first_name && errors.first_name && (
                  <div className="error-message">{errors.first_name}</div>
                )}
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  placeholder="Enter your last name"
                  value={form.last_name}
                  onChange={(e) => handleFieldChange("last_name", e.target.value)}
                  onBlur={() => handleBlur("last_name")}
                  className={touched.last_name && errors.last_name ? "error" : ""}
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
                  <option value="P">Prefer not to say</option>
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
              <label>Street Address *</label>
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
                {touched.city && errors.city && <div className="error-message">{errors.city}</div>}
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
                  <input
                    type="file"
                    accept="image/*"
                    id="profilePicture"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="profilePicture" className="upload-label">
                    <i className="fas fa-cloud-upload-alt"></i>
                    <span>Upload Photo</span>
                  </label>
                  {profilePreview && (
                    <div className="image-preview">
                      <img src={profilePreview} alt="Profile Preview" />
                      <button
                        type="button"
                        className="remove-image"
                        onClick={() => {
                          setProfilePreview(null);
                          setForm({ ...form, profile_picture: undefined });
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="step-content confirm-step">
            <div className="step-header">
              <i className="fas fa-clipboard-list"></i>
              <h3>Review Your Information</h3>
              <p>Please verify your details before submitting</p>
            </div>

            <div className="review-card">
              <div className="review-section">
                <h4>
                  <i className="fas fa-user"></i> Personal Details
                </h4>
                <div className="review-grid">
                  <div className="review-item">
                    <strong>Full Name:</strong>
                    <span>
                      {form.first_name} {form.last_name}
                    </span>
                  </div>
                  <div className="review-item">
                    <strong>Gender:</strong>
                    <span>
                      {form.gender === "M"
                        ? "Male"
                        : form.gender === "F"
                          ? "Female"
                          : form.gender === "O"
                            ? "Other"
                            : "Prefer not to say"}
                    </span>
                  </div>
                  <div className="review-item">
                    <strong>Date of Birth:</strong>
                    <span>{form.date_of_birth || "Not provided"}</span>
                  </div>
                  <div className="review-item">
                    <strong>Phone:</strong>
                    <span>{form.phone || "Not provided"}</span>
                  </div>
                  <div className="review-item">
                    <strong>Email:</strong>
                    <span>{form.email || "Not provided"}</span>
                  </div>
                </div>
              </div>

              <div className="review-section">
                <h4>
                  <i className="fas fa-map-marker-alt"></i> Address Information
                </h4>
                <div className="review-grid">
                  <div className="review-item">
                    <strong>Address:</strong>
                    <span>{form.address || "Not provided"}</span>
                  </div>
                  <div className="review-item">
                    <strong>City:</strong>
                    <span>{form.city || "Not provided"}</span>
                  </div>
                  <div className="review-item">
                    <strong>Country:</strong>
                    <span>{form.country || "Pakistan"}</span>
                  </div>
                  <div className="review-item">
                    <strong>Blood Group:</strong>
                    <span>{form.blood_group || "Not provided"}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="wellness-note">
              <i className="fas fa-heart"></i>
              <div>
                <strong>Your privacy matters</strong>
                <p>
                  Your information is only used for your mental health journey. Only you and your
                  assigned doctor can see it.
                </p>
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
                  I confirm that all information provided is accurate and I agree to the{" "}
                  <a href="#">Terms and Conditions</a>
                </span>
              </label>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="patient-profile-page">
      <div className="profile-container">
        <div className="profile-form-side">
          <div className="form-wrapper">
            <div className="steps-indicator">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className={`step ${activeStep === index ? "active" : ""} ${activeStep > index ? "completed" : ""}`}
                  onClick={() => setActiveStep(index)}
                >
                  <div className="step-icon">
                    {activeStep > index ? (
                      <i className="fas fa-check"></i>
                    ) : (
                      <i className={step.icon}></i>
                    )}
                  </div>
                  <span className="step-label">{step.label}</span>
                  {index < steps.length - 1 && <div className="step-line"></div>}
                </div>
              ))}
            </div>

            <form onSubmit={(e) => e.preventDefault()} className="profile-form">
              {renderStepContent()}

              <div className="form-navigation">
                {activeStep > 0 && (
                  <button
                    type="button"
                    className="btn-prev"
                    onClick={() => setActiveStep(activeStep - 1)}
                  >
                    <i className="fas fa-arrow-left"></i> Previous
                  </button>
                )}

                {activeStep < steps.length - 1 && (
                  <button type="button" className="btn-next" onClick={handleNextStep}>
                    Next <i className="fas fa-arrow-right"></i>
                  </button>
                )}

                {activeStep === steps.length - 1 && (
                  <button type="button" className="btn-submit" onClick={submit} disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner"></span> Submitting...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-check-circle"></i>{" "}
                        {isEdit ? "Update Profile" : "Complete Registration"}
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="profile-illustration-side">
          <div className="illustration-content">
            <div className="welcome-card">
              <div className="welcome-icon">
                <i className="fas fa-hand-sparkles"></i>
              </div>
              <h3>Welcome to NeuraSense</h3>
              <p>Your journey to better mental health starts here</p>
            </div>

            <div className="tips-card">
              <div className="tips-header">
                <i className="fas fa-lightbulb"></i>
                <h4>Why complete your profile?</h4>
              </div>
              <ul>
                <li>
                  <i className="fas fa-check-circle"></i>
                  Get personalized AI recommendations
                </li>
                <li>
                  <i className="fas fa-check-circle"></i>
                  Better match with suitable therapists
                </li>
                <li>
                  <i className="fas fa-check-circle"></i>
                  Track your progress effectively
                </li>
                <li>
                  <i className="fas fa-check-circle"></i>
                  Receive relevant wellness content
                </li>
              </ul>
            </div>

            <div className="support-card">
              <i className="fas fa-headset"></i>
              <h4>Need assistance?</h4>
              <p>Send us a message and we will get back to you</p>
              <button type="button" className="support-btn" onClick={() => navigate("/#contact")}>
                Contact Support
              </button>
            </div>

            <div className="privacy-badge">
              <i className="fas fa-shield-alt"></i>
              <div>
                <strong>Private by design</strong>
                <span>Only you and your doctor see your data</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
