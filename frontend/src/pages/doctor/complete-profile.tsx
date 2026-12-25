import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { mediaUrl } from "../../api/config";
import { getErrorMessage } from "../../utils/errors";
import { doctorRepository } from "../../repositories/doctor";
import type { DoctorProfileForm } from "../../types/profile";

export default function DoctorProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState<DoctorProfileForm>({
    first_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    phone: "",
    email: "",
    city: "",
    country: "Pakistan",
    specialization: "",
    qualification: "",
    years_of_experience: 0,
    license_number: "",
    consultation_fee: 0,
    available_online: false,
    available_in_person: false,
    clinic_address: "",
    bio: "",
    profile_picture: undefined,
    cnic_number: "",
    cnic_front_image: undefined,
    cnic_back_image: undefined,
    medical_license_doc: undefined,
    degree_certificate: undefined,
    verification_reference_number: "",
  });

  const [activeStep, setActiveStep] = useState(0);
  const [confirmAgree, setConfirmAgree] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [cnicFrontPreview, setCnicFrontPreview] = useState<string | null>(null);
  const [cnicBackPreview, setCnicBackPreview] = useState<string | null>(null);
  const [licensePreview, setLicensePreview] = useState<string | null>(null);
  const [degreePreview, setDegreePreview] = useState<string | null>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const steps = [
    { icon: "fas fa-user", label: "Personal Info" },
    { icon: "fas fa-briefcase", label: "Professional" },
    { icon: "fas fa-calendar-check", label: "Availability" },
    { icon: "fas fa-gavel", label: "Legal Documents" },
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
        if (Number(value) > 50000) return "Consultation fee cannot exceed PKR 50,000";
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

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: keyof DoctorProfileForm,
    setPreview: React.Dispatch<React.SetStateAction<string | null>>,
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        e.target.value = "";
        return;
      }

      const validImageTypes = ["image/jpeg", "image/png", "image/jpg"];
      const isValidImage = validImageTypes.includes(file.type);

      if (!isValidImage) {
        alert("Please upload JPEG or PNG images only");
        e.target.value = "";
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

  const handleRemoveFile = (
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

  const handleNextStep = () => {
    if (isStepValid(activeStep)) {
      setActiveStep(activeStep + 1);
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

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await doctorRepository.getProfile();
        if (res.data?.id) {
          setForm({
            first_name: res.data.first_name || "",
            last_name: res.data.last_name || "",
            gender: res.data.gender || "",
            date_of_birth: res.data.date_of_birth || "",
            phone: res.data.phone || "",
            email: res.data.email || "",
            city: res.data.city || "",
            country: res.data.country || "Pakistan",
            specialization: res.data.specialization || "",
            qualification: res.data.qualification || "",
            years_of_experience: res.data.years_of_experience || 0,
            license_number: res.data.license_number || "",
            consultation_fee: res.data.consultation_fee || 0,
            available_online: res.data.available_online || false,
            available_in_person: res.data.available_in_person || false,
            clinic_address: res.data.clinic_address || "",
            bio: res.data.bio || "",
            profile_picture: undefined,
            cnic_number: res.data.cnic_number || "",
            cnic_front_image: undefined,
            cnic_back_image: undefined,
            medical_license_doc: undefined,
            degree_certificate: undefined,
            verification_reference_number: res.data.verification_reference_number || "",
          });

          if (res.data.cnic_front_image) setCnicFrontPreview(mediaUrl(res.data.cnic_front_image));
          if (res.data.cnic_back_image) setCnicBackPreview(mediaUrl(res.data.cnic_back_image));
          if (res.data.medical_license_doc)
            setLicensePreview(mediaUrl(res.data.medical_license_doc));
          if (res.data.degree_certificate) setDegreePreview(mediaUrl(res.data.degree_certificate));
          if (res.data.profile_picture) setProfilePreview(mediaUrl(res.data.profile_picture));

          setIsEdit(true);
        }
      } catch {
        console.log("No doctor profile yet");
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
        await doctorRepository.doctorUpdate(fd);
        alert("Doctor profile updated successfully!");
      } else {
        await doctorRepository.doctorCreate(fd);
        alert("Doctor profile completed successfully!");
      }

      window.location.href = "/doctor/dashboard";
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
              <i className="fas fa-id-card"></i>
              <h3>Personal Information</h3>
              <p>Tell us about yourself</p>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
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
                <label>Last Name</label>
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
                <label>Phone Number</label>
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
                <label>Gender</label>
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
                <label>Date of Birth</label>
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
                <label>Email</label>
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
              <label>City</label>
              <input
                type="text"
                placeholder="Your practice city"
                value={form.city}
                onChange={(e) => handleFieldChange("city", e.target.value)}
                onBlur={() => handleBlur("city")}
                className={touched.city && errors.city ? "error" : ""}
              />
              {touched.city && errors.city && <div className="error-message">{errors.city}</div>}
            </div>
          </div>
        );

      case 1:
        return (
          <div className="step-content">
            <div className="step-header">
              <i className="fas fa-stethoscope"></i>
              <h3>Professional Information</h3>
              <p>Your medical credentials and expertise</p>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Specialization</label>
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
                <label>Qualification</label>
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
                <label>Years of Experience</label>
                <input
                  type="number"
                  step="1"
                  placeholder="Years practicing"
                  value={form.years_of_experience === 0 ? "" : form.years_of_experience}
                  onChange={(e) => {
                    const value = e.target.value === "" ? 0 : Number(e.target.value);
                    handleFieldChange("years_of_experience", value);
                  }}
                  onBlur={() => handleBlur("years_of_experience")}
                  className={
                    touched.years_of_experience && errors.years_of_experience ? "error" : ""
                  }
                  min="0"
                  max="50"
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
                {touched.years_of_experience && errors.years_of_experience && (
                  <div className="error-message">{errors.years_of_experience}</div>
                )}
              </div>
              <div className="form-group">
                <label>License Number</label>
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
                <label>Consultation Fee (PKR)</label>
                <input
                  type="number"
                  step="1"
                  minLength={1000}
                  placeholder="Fee per session"
                  value={form.consultation_fee === 0 ? "" : form.consultation_fee}
                  onChange={(e) => {
                    const value = e.target.value === "" ? 0 : Number(e.target.value);
                    handleFieldChange("consultation_fee", value);
                  }}
                  onBlur={() => handleBlur("consultation_fee")}
                  className={touched.consultation_fee && errors.consultation_fee ? "error" : ""}
                  min="0"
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
                {touched.consultation_fee && errors.consultation_fee && (
                  <div className="error-message">{errors.consultation_fee}</div>
                )}
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  placeholder="Your practice city"
                  value={form.city}
                  onChange={(e) => handleFieldChange("city", e.target.value)}
                  onBlur={() => handleBlur("city")}
                  className={touched.city && errors.city ? "error" : ""}
                />
                {touched.city && errors.city && <div className="error-message">{errors.city}</div>}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="step-content">
            <div className="step-header">
              <i className="fas fa-clock"></i>
              <h3>Availability & Practice Details</h3>
              <p>How patients can reach you</p>
            </div>

            <div className="checkbox-group-large">
              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={form.available_online}
                  onChange={(e) => setForm({ ...form, available_online: e.target.checked })}
                />
                <div className="card-content">
                  <i className="fas fa-video"></i>
                  <span>Available for Online Consultations</span>
                  <small>Conduct sessions via video call</small>
                </div>
              </label>

              <label className="checkbox-card">
                <input
                  type="checkbox"
                  checked={form.available_in_person}
                  onChange={(e) => setForm({ ...form, available_in_person: e.target.checked })}
                />
                <div className="card-content">
                  <i className="fas fa-building"></i>
                  <span>Available for In-Person Sessions</span>
                  <small>Meet patients at your clinic</small>
                </div>
              </label>
            </div>

            <div className="form-group">
              <label>Clinic Address</label>
              <textarea
                rows={3}
                placeholder="Full clinic address for in-person sessions"
                value={form.clinic_address}
                onChange={(e) => handleFieldChange("clinic_address", e.target.value)}
                onBlur={() => handleBlur("clinic_address")}
                className={touched.clinic_address && errors.clinic_address ? "error" : ""}
              />
              {touched.clinic_address && errors.clinic_address && (
                <div className="error-message">{errors.clinic_address}</div>
              )}
            </div>

            <div className="form-group">
              <label>Professional Bio</label>
              <textarea
                rows={4}
                placeholder="Tell patients about your approach, experience, and specialties"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
              <small>This will be visible to patients on your profile</small>
            </div>

            <div className="form-group">
              <label>Profile Picture</label>
              <div className="file-upload">
                <input
                  type="file"
                  id="profile_picture_input"
                  name="profile_picture"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={(e) => handleFileChange(e, "profile_picture", setProfilePreview)}
                  className="file-input"
                />
                <label htmlFor="profile_picture_input" className="upload-label">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload profile picture</span>
                </label>
                {profilePreview ? (
                  <div className="image-preview">
                    <img src={profilePreview} alt="Profile Preview" />
                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => handleRemoveFile("profile_picture", setProfilePreview)}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="step-content">
            <div className="step-header">
              <i className="fas fa-gavel"></i>
              <h3>Legal Documents</h3>
              <p>Please provide your legal verification documents</p>
            </div>

            <div className="form-group">
              <label>CNIC Number</label>
              <input
                type="text"
                placeholder="12345-6789012-3"
                value={form.cnic_number}
                onChange={(e) => handleFieldChange("cnic_number", e.target.value)}
                onBlur={() => handleBlur("cnic_number")}
                className={touched.cnic_number && errors.cnic_number ? "error" : ""}
              />
              {touched.cnic_number && errors.cnic_number && (
                <div className="error-message">{errors.cnic_number}</div>
              )}
              <small>Format: 12345-6789012-3 (13 digits)</small>
            </div>

            <div className="form-group">
              <label>CNIC Front Image</label>
              <div className="file-upload">
                <input
                  type="file"
                  id="cnic_front_input"
                  name="cnic_front_image"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={(e) => handleFileChange(e, "cnic_front_image", setCnicFrontPreview)}
                  className="file-input"
                />
                <label htmlFor="cnic_front_input" className="upload-label">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload CNIC Front Side</span>
                </label>
                {cnicFrontPreview ? (
                  <div className="image-preview">
                    <img src={cnicFrontPreview} alt="CNIC Front" />
                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => handleRemoveFile("cnic_front_image", setCnicFrontPreview)}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="form-group">
              <label>CNIC Back Image</label>
              <div className="file-upload">
                <input
                  type="file"
                  id="cnic_back_input"
                  name="cnic_back_image"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={(e) => handleFileChange(e, "cnic_back_image", setCnicBackPreview)}
                  className="file-input"
                />
                <label htmlFor="cnic_back_input" className="upload-label">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload CNIC Back Side</span>
                </label>
                {cnicBackPreview ? (
                  <div className="image-preview">
                    <img src={cnicBackPreview} alt="CNIC Back" />
                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => handleRemoveFile("cnic_back_image", setCnicBackPreview)}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="form-group">
              <label>Medical License Document</label>
              <div className="file-upload">
                <input
                  type="file"
                  id="medical_license_input"
                  name="medical_license_doc"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={(e) => handleFileChange(e, "medical_license_doc", setLicensePreview)}
                  className="file-input"
                />
                <label htmlFor="medical_license_input" className="upload-label">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload Medical License</span>
                </label>
                {licensePreview ? (
                  <div className="image-preview">
                    {licensePreview.endsWith(".pdf") ? (
                      <i className="fas fa-file-pdf pdf-icon"></i>
                    ) : (
                      <img src={licensePreview} alt="License" />
                    )}
                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => handleRemoveFile("medical_license_doc", setLicensePreview)}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="form-group">
              <label>Degree Certificate</label>
              <div className="file-upload">
                <input
                  type="file"
                  id="degree_certificate_input"
                  name="degree_certificate"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={(e) => handleFileChange(e, "degree_certificate", setDegreePreview)}
                  className="file-input"
                />
                <label htmlFor="degree_certificate_input" className="upload-label">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload Degree Certificate</span>
                </label>
                {degreePreview ? (
                  <div className="image-preview">
                    {degreePreview.endsWith(".pdf") ? (
                      <i className="fas fa-file-pdf pdf-icon"></i>
                    ) : (
                      <img src={degreePreview} alt="Degree" />
                    )}
                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => handleRemoveFile("degree_certificate", setDegreePreview)}
                    >
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="form-group">
              <label>Verification Reference Number</label>
              <input
                type="text"
                placeholder="Government / Council verification number"
                value={form.verification_reference_number}
                onChange={(e) =>
                  setForm({ ...form, verification_reference_number: e.target.value })
                }
              />
              <small>Optional: Add your council verification number</small>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="step-content confirm-step">
            <div className="step-header">
              <i className="fas fa-clipboard-check"></i>
              <h3>Review & Submit</h3>
              <p>Please review your information before submitting</p>
            </div>

            <div className="review-card">
              <div className="review-section">
                <h4>
                  <i className="fas fa-user"></i> Personal Details
                </h4>
                <p>
                  <strong>Name:</strong> {form.first_name} {form.last_name}
                </p>
                <p>
                  <strong>Email:</strong> {form.email}
                </p>
                <p>
                  <strong>Phone:</strong> {form.phone}
                </p>
                <p>
                  <strong>Gender:</strong>{" "}
                  {form.gender === "M" ? "Male" : form.gender === "F" ? "Female" : "Other"}
                </p>
                <p>
                  <strong>Date of Birth:</strong> {form.date_of_birth}
                </p>
                <p>
                  <strong>City:</strong> {form.city}
                </p>
              </div>

              <div className="review-section">
                <h4>
                  <i className="fas fa-briefcase"></i> Professional Details
                </h4>
                <p>
                  <strong>Specialization:</strong> {form.specialization || "Not specified"}
                </p>
                <p>
                  <strong>Qualification:</strong> {form.qualification || "Not specified"}
                </p>
                <p>
                  <strong>Experience:</strong> {form.years_of_experience} years
                </p>
                <p>
                  <strong>License #:</strong> {form.license_number || "Not specified"}
                </p>
                <p>
                  <strong>Consultation Fee:</strong> PKR {form.consultation_fee}
                </p>
              </div>

              <div className="review-section">
                <h4>
                  <i className="fas fa-calendar-alt"></i> Availability
                </h4>
                <p>
                  <strong>Online:</strong> {form.available_online ? "Yes" : "No"}
                </p>
                <p>
                  <strong>In-Person:</strong> {form.available_in_person ? "Yes" : "No"}
                </p>
                {form.clinic_address && (
                  <p>
                    <strong>Address:</strong> {form.clinic_address}
                  </p>
                )}
              </div>

              <div className="review-section">
                <h4>
                  <i className="fas fa-gavel"></i> Legal Documents
                </h4>
                <p>
                  <strong>CNIC Number:</strong> {form.cnic_number || "Not provided"}
                </p>
                <p>
                  <strong>CNIC Front:</strong> {cnicFrontPreview ? "Uploaded" : "Not uploaded"}
                </p>
                <p>
                  <strong>CNIC Back:</strong> {cnicBackPreview ? "Uploaded" : "Not uploaded"}
                </p>
                <p>
                  <strong>Medical License:</strong> {licensePreview ? "Uploaded" : "Not uploaded"}
                </p>
                <p>
                  <strong>Degree Certificate:</strong> {degreePreview ? "Uploaded" : "Not uploaded"}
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
    <div className="doctor-profile-page">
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
            <div className="completion-status">
              <div className="status-circle">
                <i className="fas fa-chart-line"></i>
              </div>
              <h3>Profile Completion</h3>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
                ></div>
              </div>
              <p className="completion-text">
                {Math.round(((activeStep + 1) / steps.length) * 100)}% Complete
              </p>
            </div>

            <div className="tips-card">
              <div className="tips-header">
                <i className="fas fa-lightbulb"></i>
                <h4>Pro Tips</h4>
              </div>
              <ul>
                <li>
                  <i className="fas fa-check-circle"></i> Complete all sections for better
                  visibility
                </li>
                <li>
                  <i className="fas fa-check-circle"></i> Add a professional photo to build trust
                </li>
                <li>
                  <i className="fas fa-check-circle"></i> Upload clear legal documents for
                  verification
                </li>
                <li>
                  <i className="fas fa-check-circle"></i> Provide valid CNIC and license information
                </li>
              </ul>
            </div>

            <div className="support-card">
              <i className="fas fa-headset"></i>
              <h4>Need Help?</h4>
              <p>Contact our support team for assistance with your profile setup</p>
              <button type="button" className="support-btn" onClick={() => navigate("/#contact")}>
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
