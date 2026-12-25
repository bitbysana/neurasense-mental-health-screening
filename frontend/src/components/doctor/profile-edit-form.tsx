import React, { useState } from "react";

import { getErrorMessage } from "../../utils/errors";
import type { DoctorProfileForm } from "../../types/profile";
import { doctorRepository } from "../../repositories/doctor";

interface Props {
  form: DoctorProfileForm;
  setForm: React.Dispatch<React.SetStateAction<DoctorProfileForm>>;
  onCancel: () => void;
}

const DoctorEditForm: React.FC<Props> = ({ form, setForm, onCancel }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [confirmAgree, setConfirmAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [cnicFrontPreview, setCnicFrontPreview] = useState<string | null>(
    typeof form.cnic_front_image === "string" ? form.cnic_front_image : null,
  );
  const [cnicBackPreview, setCnicBackPreview] = useState<string | null>(
    typeof form.cnic_back_image === "string" ? form.cnic_back_image : null,
  );
  const [licensePreview, setLicensePreview] = useState<string | null>(
    typeof form.medical_license_doc === "string" ? form.medical_license_doc : null,
  );
  const [degreePreview, setDegreePreview] = useState<string | null>(
    typeof form.degree_certificate === "string" ? form.degree_certificate : null,
  );

  const steps = [
    { icon: "fas fa-user", label: "Personal" },
    { icon: "fas fa-briefcase", label: "Professional" },
    { icon: "fas fa-calendar-check", label: "Availability" },
    { icon: "fas fa-gavel", label: "Legal" },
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

    if (age < 25) return "Doctor must be at least 25 years old";
    if (age > 70) return "Doctor must be under 70 years old";
    return "";
  };

  const formatPhoneNumber = (value: string): string => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 0) return "";
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7, 11)}`;
  };

  const formatCNIC = (value: string): string => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 0) return "";
    if (digits.length <= 5) return digits;
    if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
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

      case "city":
        if (!text.trim()) return "City is required";
        return "";

      case "specialization":
        if (!text) return "Specialization is required";
        return "";

      case "qualification":
        if (!text.trim()) return "Qualification is required";
        return "";

      case "years_of_experience":
        if (value === undefined || value === null || value === "")
          return "Years of experience is required";
        if (Number(value) < 0) return "Years of experience cannot be negative";
        if (Number(value) > 50) return "Years of experience cannot exceed 50";
        return "";

      case "license_number":
        if (!text.trim()) return "License number is required";
        return "";

      case "consultation_fee":
        if (value === undefined || value === null || value === "")
          return "Consultation fee is required";
        if (Number(value) < 0) return "Consultation fee cannot be negative";
        if (Number(value) > 50000) return "Consultation fee cannot exceed $50,000";
        return "";

      case "clinic_address":
        if (!text.trim()) return "Clinic address is required";
        return "";

      case "cnic_number": {
        const cnicDigits = text.replace(/\D/g, "");
        if (!cnicDigits) return "CNIC number is required";
        if (cnicDigits.length !== 13) return "CNIC must be 13 digits (e.g., 12345-6789012-3)";
        return "";
      }

      default:
        return "";
    }
  };

  const handleFieldChange = (name: string, value: string | number | boolean) => {
    let formattedValue = value;

    if (name === "phone") {
      formattedValue = formatPhoneNumber(String(value));
    } else if (name === "cnic_number") {
      formattedValue = formatCNIC(String(value));
    }

    setForm((prev) => ({ ...prev, [name]: formattedValue }));

    if (touched[name]) {
      const error = validateField(name, formattedValue);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, form[name as keyof DoctorProfileForm]);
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

  const handleLegalFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof DoctorProfileForm,
    setPreview: React.Dispatch<React.SetStateAction<string | null>>,
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }

      setForm({ ...form, [field]: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLegalFile = (
    field: keyof DoctorProfileForm,
    setPreview: React.Dispatch<React.SetStateAction<string | null>>,
  ) => {
    setForm({ ...form, [field]: undefined });
    setPreview(null);
  };

  const isStepValid = (step: number): boolean => {
    const fieldsToValidate: Record<number, string[]> = {
      0: ["first_name", "last_name", "phone", "email", "date_of_birth", "gender", "city"],
      1: [
        "specialization",
        "qualification",
        "years_of_experience",
        "license_number",
        "consultation_fee",
      ],
      2: ["clinic_address"],
      3: ["cnic_number"],
    };

    const fields = fieldsToValidate[step] || [];
    for (const field of fields) {
      const error = validateField(field, form[field as keyof DoctorProfileForm]);
      if (error) return false;
    }
    return true;
  };

  const handleNextStep = (nextStep: number) => {
    if (isStepValid(activeStep)) {
      setActiveStep(nextStep);
    } else {
      const fieldsToTouch: Record<number, string[]> = {
        0: ["first_name", "last_name", "phone", "email", "date_of_birth", "gender", "city"],
        1: [
          "specialization",
          "qualification",
          "years_of_experience",
          "license_number",
          "consultation_fee",
        ],
        2: ["clinic_address"],
        3: ["cnic_number"],
      };

      const fields = fieldsToTouch[activeStep] || [];
      const newTouched = { ...touched };
      fields.forEach((field) => {
        newTouched[field] = true;
      });
      setTouched(newTouched);

      const newErrors = { ...errors };
      fields.forEach((field) => {
        const error = validateField(field, form[field as keyof DoctorProfileForm]);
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

      await doctorRepository.doctorUpdate(fd);
      alert("Profile updated successfully!");
      onCancel();
    } catch (error) {
      alert(getErrorMessage(error, "Profile submission failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="doctor-edit-modal">
      <div className="edit-card">
        <div className="card-header">
          <div className="header-left">
            <i className="fas fa-user-edit"></i>
            <h3>Edit Profile</h3>
          </div>
          <button className="close-btn" onClick={onCancel}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="card-body">
          <div className="edit-steps">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`step ${activeStep === index ? "active" : ""} ${activeStep > index ? "completed" : ""}`}
                onClick={() => setActiveStep(index)}
              >
                <div className="step-circle">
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

          {activeStep === 0 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-user-circle"></i>
                <h4>Personal Information</h4>
                <p>Update your basic personal details</p>
              </div>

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
                  />
                  {touched.last_name && errors.last_name && (
                    <div className="error-message">{errors.last_name}</div>
                  )}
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
              </div>

              <div className="form-row">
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
                  <small>Must be at least 25 years old</small>
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="doctor@example.com"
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
                <label>City *</label>
                <input
                  type="text"
                  placeholder="Your city"
                  value={form.city}
                  onChange={(e) => handleFieldChange("city", e.target.value)}
                  onBlur={() => handleBlur("city")}
                  className={touched.city && errors.city ? "error" : ""}
                />
                {touched.city && errors.city && <div className="error-message">{errors.city}</div>}
              </div>

              <div className="form-navigation">
                <button className="btn-next" onClick={() => handleNextStep(1)}>
                  Continue <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 1 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-stethoscope"></i>
                <h4>Professional Information</h4>
                <p>Update your credentials and expertise</p>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Specialization *</label>
                  <select
                    value={form.specialization}
                    onChange={(e) => handleFieldChange("specialization", e.target.value)}
                    onBlur={() => handleBlur("specialization")}
                    className={touched.specialization && errors.specialization ? "error" : ""}
                  >
                    <option value="">Select Specialization</option>
                    <option value="psychiatrist">Psychiatrist</option>
                    <option value="psychologist">Psychologist</option>
                    <option value="therapist">Therapist</option>
                    <option value="counselor">Counselor</option>
                    <option value="clinical_psychologist">Clinical Psychologist</option>
                  </select>
                  {touched.specialization && errors.specialization && (
                    <div className="error-message">{errors.specialization}</div>
                  )}
                </div>
                <div className="form-group">
                  <label>Qualification *</label>
                  <input
                    type="text"
                    placeholder="e.g., PhD, MD, MS"
                    value={form.qualification}
                    onChange={(e) => handleFieldChange("qualification", e.target.value)}
                    onBlur={() => handleBlur("qualification")}
                    className={touched.qualification && errors.qualification ? "error" : ""}
                  />
                  {touched.qualification && errors.qualification && (
                    <div className="error-message">{errors.qualification}</div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Years of Experience *</label>
                  <input
                    type="number"
                    placeholder="Years"
                    value={form.years_of_experience}
                    onChange={(e) =>
                      handleFieldChange("years_of_experience", Number(e.target.value))
                    }
                    onBlur={() => handleBlur("years_of_experience")}
                    className={
                      touched.years_of_experience && errors.years_of_experience ? "error" : ""
                    }
                  />
                  {touched.years_of_experience && errors.years_of_experience && (
                    <div className="error-message">{errors.years_of_experience}</div>
                  )}
                </div>
                <div className="form-group">
                  <label>License Number *</label>
                  <input
                    type="text"
                    placeholder="Medical license number"
                    value={form.license_number}
                    onChange={(e) => handleFieldChange("license_number", e.target.value)}
                    onBlur={() => handleBlur("license_number")}
                    className={touched.license_number && errors.license_number ? "error" : ""}
                  />
                  {touched.license_number && errors.license_number && (
                    <div className="error-message">{errors.license_number}</div>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Consultation Fee ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Fee per session"
                    value={form.consultation_fee}
                    onChange={(e) => handleFieldChange("consultation_fee", Number(e.target.value))}
                    onBlur={() => handleBlur("consultation_fee")}
                    className={touched.consultation_fee && errors.consultation_fee ? "error" : ""}
                  />
                  {touched.consultation_fee && errors.consultation_fee && (
                    <div className="error-message">{errors.consultation_fee}</div>
                  )}
                </div>
                <div className="form-group">
                  <label>Clinic Address *</label>
                  <input
                    type="text"
                    placeholder="Clinic address"
                    value={form.clinic_address}
                    onChange={(e) => handleFieldChange("clinic_address", e.target.value)}
                    onBlur={() => handleBlur("clinic_address")}
                    className={touched.clinic_address && errors.clinic_address ? "error" : ""}
                  />
                  {touched.clinic_address && errors.clinic_address && (
                    <div className="error-message">{errors.clinic_address}</div>
                  )}
                </div>
              </div>

              <div className="form-navigation double">
                <button className="btn-prev" onClick={() => setActiveStep(0)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button className="btn-next" onClick={() => handleNextStep(2)}>
                  Continue <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-calendar-alt"></i>
                <h4>Availability & Bio</h4>
                <p>Update your availability and professional bio</p>
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.available_online}
                    onChange={(e) => setForm({ ...form, available_online: e.target.checked })}
                  />
                  <span>Available for Online Consultations</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.available_in_person}
                    onChange={(e) => setForm({ ...form, available_in_person: e.target.checked })}
                  />
                  <span>Available for In-Person Sessions</span>
                </label>
              </div>

              <div className="form-group">
                <label>Professional Bio</label>
                <textarea
                  rows={4}
                  placeholder="Tell patients about your approach, experience, and specialties"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Profile Picture</label>
                <div className="file-upload">
                  {previewImage ? (
                    <div className="image-preview">
                      <img src={previewImage} alt="Preview" />
                      <button
                        type="button"
                        className="remove-image"
                        onClick={() => {
                          setPreviewImage(null);
                          setForm({ ...form, profile_picture: undefined });
                        }}
                      >
                        <i className="fas fa-times-circle"></i> Remove
                      </button>
                    </div>
                  ) : (
                    <label className="upload-label">
                      <i className="fas fa-cloud-upload-alt"></i>
                      <span>Click to upload profile picture</span>
                      <input type="file" accept="image/*" onChange={handleFileChange} hidden />
                    </label>
                  )}
                </div>
              </div>

              <div className="form-navigation double">
                <button className="btn-prev" onClick={() => setActiveStep(1)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button className="btn-next" onClick={() => handleNextStep(3)}>
                  Continue <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-gavel"></i>
                <h4>Legal Documents</h4>
                <p>Please provide your legal verification documents</p>
              </div>

              <div className="form-card">
                <div className="card-title">
                  <i className="fas fa-id-card"></i>
                  <span>National ID (CNIC)</span>
                </div>
                <div className="form-group">
                  <label>CNIC Number *</label>
                  <input
                    type="text"
                    placeholder="12345-6789012-3"
                    value={form.cnic_number || ""}
                    onChange={(e) => handleFieldChange("cnic_number", e.target.value)}
                    onBlur={() => handleBlur("cnic_number")}
                    className={touched.cnic_number && errors.cnic_number ? "error" : ""}
                  />
                  {touched.cnic_number && errors.cnic_number && (
                    <div className="error-message">{errors.cnic_number}</div>
                  )}
                  <small>Format: 12345-6789012-3 (13 digits)</small>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>CNIC Front Image</label>
                    <div className="file-upload-area">
                      <input
                        type="file"
                        id="cnicFront"
                        accept="image/*"
                        onChange={(e) =>
                          handleLegalFileChange(e, "cnic_front_image", setCnicFrontPreview)
                        }
                        className="file-input"
                      />
                      <label htmlFor="cnicFront" className="upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <span>Click to upload front side</span>
                      </label>
                      {cnicFrontPreview && (
                        <div className="file-preview">
                          <img src={cnicFrontPreview} alt="CNIC Front" />
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeLegalFile("cnic_front_image", setCnicFrontPreview)}
                          >
                            <i className="fas fa-times-circle"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>CNIC Back Image</label>
                    <div className="file-upload-area">
                      <input
                        type="file"
                        id="cnicBack"
                        accept="image/*"
                        onChange={(e) =>
                          handleLegalFileChange(e, "cnic_back_image", setCnicBackPreview)
                        }
                        className="file-input"
                      />
                      <label htmlFor="cnicBack" className="upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <span>Click to upload back side</span>
                      </label>
                      {cnicBackPreview && (
                        <div className="file-preview">
                          <img src={cnicBackPreview} alt="CNIC Back" />
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeLegalFile("cnic_back_image", setCnicBackPreview)}
                          >
                            <i className="fas fa-times-circle"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-card">
                <div className="card-title">
                  <i className="fas fa-certificate"></i>
                  <span>Professional Documents</span>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Medical License Document</label>
                    <div className="file-upload-area">
                      <input
                        type="file"
                        id="medicalLicense"
                        accept="image/*"
                        onChange={(e) =>
                          handleLegalFileChange(e, "medical_license_doc", setLicensePreview)
                        }
                        className="file-input"
                      />
                      <label htmlFor="medicalLicense" className="upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <span>Upload Medical License</span>
                      </label>
                      {licensePreview && (
                        <div className="file-preview">
                          {licensePreview.endsWith(".pdf") ? (
                            <i className="fas fa-file-pdf pdf-icon"></i>
                          ) : (
                            <img src={licensePreview} alt="License" />
                          )}
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() =>
                              removeLegalFile("medical_license_doc", setLicensePreview)
                            }
                          >
                            <i className="fas fa-times-circle"></i>
                          </button>
                        </div>
                      )}
                    </div>
                    <small>Upload your valid medical license (image)</small>
                  </div>

                  <div className="form-group">
                    <label>Degree Certificate</label>
                    <div className="file-upload-area">
                      <input
                        type="file"
                        id="degreeCertificate"
                        accept="image/*"
                        onChange={(e) =>
                          handleLegalFileChange(e, "degree_certificate", setDegreePreview)
                        }
                        className="file-input"
                      />
                      <label htmlFor="degreeCertificate" className="upload-label">
                        <i className="fas fa-cloud-upload-alt"></i>
                        <span>Upload Degree Certificate</span>
                      </label>
                      {degreePreview && (
                        <div className="file-preview">
                          {degreePreview.endsWith(".pdf") ? (
                            <i className="fas fa-file-pdf pdf-icon"></i>
                          ) : (
                            <img src={degreePreview} alt="Degree" />
                          )}
                          <button
                            type="button"
                            className="remove-btn"
                            onClick={() => removeLegalFile("degree_certificate", setDegreePreview)}
                          >
                            <i className="fas fa-times-circle"></i>
                          </button>
                        </div>
                      )}
                    </div>
                    <small>Upload your degree certificate (image)</small>
                  </div>
                </div>
              </div>

              <div className="form-card">
                <div className="card-title">
                  <i className="fas fa-shield-alt"></i>
                  <span>Verification Reference</span>
                </div>
                <div className="form-group">
                  <label>Verification Reference Number (Optional)</label>
                  <input
                    type="text"
                    placeholder="Government / Council verification number"
                    value={form.verification_reference_number || ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        verification_reference_number: e.target.value,
                      })
                    }
                  />
                  <small>Optional: Add your council or government verification number</small>
                </div>
              </div>

              <div className="form-navigation double">
                <button className="btn-prev" onClick={() => setActiveStep(2)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button className="btn-next" onClick={() => handleNextStep(4)}>
                  Review <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 4 && (
            <div className="step-content confirm-step">
              <div className="confirm-icon">
                <i className="fas fa-clipboard-check"></i>
              </div>
              <h3>Review & Submit</h3>
              <p>Please verify your information before submitting</p>

              <div className="review-summary">
                <div className="review-section">
                  <h4>
                    <i className="fas fa-user"></i> Personal Details
                  </h4>
                  <div className="review-grid">
                    <div>
                      <strong>Name:</strong> {form.first_name} {form.last_name}
                    </div>
                    <div>
                      <strong>Email:</strong> {form.email}
                    </div>
                    <div>
                      <strong>Phone:</strong> {form.phone}
                    </div>
                    <div>
                      <strong>City:</strong> {form.city}
                    </div>
                  </div>
                </div>
                <div className="review-section">
                  <h4>
                    <i className="fas fa-briefcase"></i> Professional Details
                  </h4>
                  <div className="review-grid">
                    <div>
                      <strong>Specialization:</strong> {form.specialization || "Not specified"}
                    </div>
                    <div>
                      <strong>Qualification:</strong> {form.qualification || "Not specified"}
                    </div>
                    <div>
                      <strong>Experience:</strong> {form.years_of_experience} years
                    </div>
                    <div>
                      <strong>Fee:</strong> ${form.consultation_fee}
                    </div>
                  </div>
                </div>
                <div className="review-section">
                  <h4>
                    <i className="fas fa-gavel"></i> Legal Documents
                  </h4>
                  <div className="review-grid">
                    <div>
                      <strong>CNIC Number:</strong> {form.cnic_number || "Not provided"}
                    </div>
                    <div>
                      <strong>CNIC Front:</strong> {cnicFrontPreview ? "Uploaded" : "Not uploaded"}
                    </div>
                    <div>
                      <strong>CNIC Back:</strong> {cnicBackPreview ? "Uploaded" : "Not uploaded"}
                    </div>
                    <div>
                      <strong>Medical License:</strong>{" "}
                      {licensePreview ? "Uploaded" : "Not uploaded"}
                    </div>
                    <div>
                      <strong>Degree Certificate:</strong>{" "}
                      {degreePreview ? "Uploaded" : "Not uploaded"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="terms-agreement">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={confirmAgree}
                    onChange={() => setConfirmAgree(!confirmAgree)}
                  />
                  <span>I confirm that all information provided is accurate</span>
                </label>
              </div>

              <div className="form-navigation double">
                <button className="btn-prev" onClick={() => setActiveStep(3)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button className="btn-submit" onClick={submit} disabled={loading}>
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
        </div>
      </div>
    </div>
  );
};

export default DoctorEditForm;
