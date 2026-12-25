import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { patientRepository } from "../../repositories/patient";
import { GENDER_OPTIONS, getGenderLabel } from "../../utils/gender";
import TermsAndPageBlocker from "../../components/terms/pageblocker";
import type { PatientFamilyHistoryForm, PatientFamilyMember } from "../../types/patient";

export default function PatientFamilyHistoryCard() {
  const navigate = useNavigate();

  const [form, setForm] = useState<PatientFamilyHistoryForm>({
    first_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    blood_group: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "Pakistan",

    marital_status: "",
    ethnicity: "",
    religion: "",
    chief_complaint: "",

    living_with: [],
    number_of_siblings: 0,
    parents_alive: "",
    parents_relationship: "",
    family_relationship_quality: null,
    family_conflict_level: "",
    significant_family_events: "",

    family_members: [],

    substance_types: [],
    substance_detail: "",
    suicide_history: "",
    selfharm_history: "",
    suicide_detail: "",

    medical_conditions: [],
    intellectual_disability_history: "",
    autism_traits_history: "",
    mental_health_stigma: "",
    help_seeking_attitude: "",
    adverse_childhood_events: [],
  });

  const [isEditing, setIsEditing] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [confirmAgree, setConfirmAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formId, setFormId] = useState<number | undefined>(undefined);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const steps = [
    { icon: "fas fa-user", label: "Patient Info" },
    { icon: "fas fa-home", label: "Family Structure" },
    { icon: "fas fa-brain", label: "Medical History" },
    { icon: "fas fa-cocktail", label: "Substance & Trauma" },
    { icon: "fas fa-check-circle", label: "Confirm" },
  ];

  const bloodGroupOptions = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
  const maritalOptions = ["Single", "Married", "Divorced", "Widowed", "Separated"];
  const parentsAliveOptions = ["Both alive", "Father deceased", "Mother deceased", "Both deceased"];
  const parentsRelationshipOptions = ["Married/Together", "Divorced/Separated", "Never married"];
  const conflictLevelOptions = ["None", "Mild", "Moderate", "Severe"];
  const stigmaOptions = ["None", "Some", "High", "Very high"];
  const helpSeekingOptions = ["Supportive", "Neutral", "Discouraging"];
  const yesNoUnknown = ["No", "Yes", "Unknown"];
  const suicideOptions = ["No", "Yes - attempt", "Yes - completed", "Unknown"];
  const selfharmOptions = ["No", "Yes", "Unknown"];

  const livingWithOptions = [
    "Alone",
    "Parents",
    "Spouse/Partner",
    "Children",
    "Siblings",
    "Extended family",
  ];
  const substanceOptions = [
    "Alcohol",
    "Cannabis",
    "Opioids",
    "Stimulants",
    "Tobacco",
    "Other drugs",
    "None known",
  ];
  const medicalConditionOptions = [
    "Epilepsy",
    "Alzheimer's/Dementia",
    "Thyroid disorder",
    "Diabetes",
    "Heart disease",
    "Autoimmune",
    "Cancer",
    "Stroke / TIA",
    "None known",
  ];
  const aceOptions = [
    "Physical abuse",
    "Emotional abuse",
    "Neglect",
    "Domestic violence",
    "Poverty",
    "Incarceration of parent",
    "None",
  ];

  const relativeOptions = [
    "Father",
    "Mother",
    "Paternal Grandfather",
    "Paternal Grandmother",
    "Maternal Grandfather",
    "Maternal Grandmother",
    "Brother (1)",
    "Brother (2)",
    "Sister (1)",
    "Sister (2)",
    "Paternal Uncle",
    "Paternal Aunt",
    "Maternal Uncle",
    "Maternal Aunt",
  ];

  const conditionOptions = [
    "Major Depressive Disorder",
    "Bipolar I",
    "Bipolar II",
    "Cyclothymia",
    "Generalized Anxiety (GAD)",
    "Panic Disorder",
    "Social Anxiety",
    "OCD",
    "PTSD / Trauma",
    "Schizophrenia",
    "Schizoaffective Disorder",
    "Borderline Personality (BPD)",
    "Narcissistic PD",
    "ADHD",
    "Autism Spectrum",
    "Eating Disorder",
    "Insomnia / Sleep Disorder",
    "Substance Use Disorder",
    "Psychosis",
  ];

  const treatmentOptions = ["Unknown", "No", "Medication", "Therapy", "Both", "Hospitalized"];
  const severityOptions = ["Mild", "Moderate", "Severe", "Unknown"];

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

      case "date_of_birth": {
        if (!text) return "Date of birth is required";
        const today = new Date();
        const birthDate = new Date(text);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
        if (age < 7) return "Patient must be at least 7 years old";
        if (age > 120) return "Please enter a valid date of birth";
        return "";
      }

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

  const handleFieldChange = (name: string, value: string | number) => {
    let formattedValue = value;

    if (name === "phone") {
      formattedValue = formatPhoneNumber(String(value));
    }

    updateForm(name as keyof PatientFamilyHistoryForm, formattedValue);

    if (touched[name]) {
      const error = validateField(name, formattedValue);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, form[name as keyof PatientFamilyHistoryForm]);
    setErrors((prev) => ({ ...prev, [name]: error }));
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
      const error = validateField(field, form[field as keyof PatientFamilyHistoryForm]);
      if (error) return false;
    }
    return true;
  };

  const handleNextStep = (nextStep: number) => {
    if (isStepValid(activeStep)) {
      setActiveStep(nextStep);
    } else {
      const fieldsToTouch: Record<number, string[]> = {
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

      const fields = fieldsToTouch[activeStep] || [];
      const newTouched = { ...touched };
      fields.forEach((field) => {
        newTouched[field] = true;
      });
      setTouched(newTouched);

      const newErrors = { ...errors };
      fields.forEach((field) => {
        const error = validateField(field, form[field as keyof PatientFamilyHistoryForm]);
        if (error) newErrors[field] = error;
      });
      setErrors(newErrors);

      alert("Please fill all required fields correctly before proceeding.");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await patientRepository.getFamilyHistory();
        if (res.data?.id) {
          setForm(res.data);
          setFormId(res.data.id);
        }
      } catch (err) {
        console.log("No family history data yet.", err);
      }
    };
    loadData();
  }, []);

  const submit = async () => {
    if (!confirmAgree) {
      alert("You must agree with the Terms and Conditions.");
      return;
    }

    setLoading(true);

    try {
      if (formId) {
        await patientRepository.updateFamilyHistory(form);
        alert("Family history updated successfully!");
      } else {
        await patientRepository.createFamilyHistory(form);
        alert("Family history saved successfully!");
      }
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      alert("Submission failed!");
    } finally {
      setLoading(false);
    }
  };

  const updateForm = <K extends keyof PatientFamilyHistoryForm>(
    field: K,
    value: PatientFamilyHistoryForm[K],
  ) => {
    setForm({ ...form, [field]: value });
  };

  const toggleArrayField = (field: keyof PatientFamilyHistoryForm, value: string) => {
    const current = form[field] as string[];
    if (current.includes(value)) {
      updateForm(
        field,
        current.filter((v) => v !== value) as PatientFamilyHistoryForm[typeof field],
      );
    } else {
      updateForm(field, [...current, value] as PatientFamilyHistoryForm[typeof field]);
    }
  };

  const updateFamilyMember = (
    index: number,
    field: keyof PatientFamilyMember,
    value: string | string[] | undefined,
  ) => {
    const updated = [...(form.family_members || [])];
    updated[index] = { ...updated[index], [field]: value };
    updateForm("family_members", updated);
  };

  const addFamilyMember = () => {
    const newMember: PatientFamilyMember = {
      relative_name: "Father",
      living_status: "Yes",
      conditions: [],
      treatment: "Unknown",
      severity: "Mild",
      notes: "",
    };
    updateForm("family_members", [...(form.family_members || []), newMember]);
  };

  const removeFamilyMember = (index: number) => {
    const updated = [...(form.family_members || [])];
    updated.splice(index, 1);
    updateForm("family_members", updated);
  };

  const toggleCondition = (memberIndex: number, condition: string) => {
    const member = form.family_members?.[memberIndex];
    if (!member) return;
    const conditions = member.conditions || [];
    if (conditions.includes(condition)) {
      updateFamilyMember(
        memberIndex,
        "conditions",
        conditions.filter((c) => c !== condition),
      );
    } else {
      updateFamilyMember(memberIndex, "conditions", [...conditions, condition]);
    }
  };

  const getDisplayValue = (value: string | string[] | number | null | undefined): string => {
    if (value === null || value === undefined) return "Not specified";
    if (typeof value === "number") return value.toString();
    if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : "None";
    if (value === "") return "Not specified";
    return value;
  };

  if (!isEditing) {
    return (
      <div className="family-history-container">
        <div className="family-history-header">
          <div className="header-content">
            <div className="header-icon">
              <i className="fas fa-history"></i>
            </div>
            <div className="header-text">
              <h2>Family & Mental Health History</h2>
              <p>Comprehensive health background for better care</p>
            </div>
            <button className="edit-button" onClick={() => setIsEditing(true)}>
              <i className="fas fa-edit"></i> Edit Information
            </button>
          </div>
        </div>

        <div className="family-history-content">
          <div className="info-section primary-section">
            <div className="section-header">
              <div className="section-icon">
                <i className="fas fa-user"></i>
              </div>
              <div className="section-title">
                <h3>Patient Information</h3>
                <p>Basic identification and contact details</p>
              </div>
            </div>
            <div className="section-content">
              <div className="info-grid two-columns">
                <div className="info-card">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">
                    {form.first_name} {form.last_name}
                  </span>
                </div>
                <div className="info-card">
                  <span className="info-label">Gender</span>
                  <span className="info-value">{getDisplayValue(getGenderLabel(form.gender))}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Date of Birth</span>
                  <span className="info-value">{getDisplayValue(form.date_of_birth)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Blood Group</span>
                  <span className="info-value">{getDisplayValue(form.blood_group)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Marital Status</span>
                  <span className="info-value">{getDisplayValue(form.marital_status)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Ethnicity</span>
                  <span className="info-value">{getDisplayValue(form.ethnicity)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Religion</span>
                  <span className="info-value">{getDisplayValue(form.religion)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Phone</span>
                  <span className="info-value">{getDisplayValue(form.phone)}</span>
                </div>
              </div>

              {form.chief_complaint && (
                <div className="info-detail">
                  <span className="info-label">Chief Complaint / Reason for Visit</span>
                  <p className="info-text">{form.chief_complaint}</p>
                </div>
              )}
            </div>
          </div>

          <div className="info-section">
            <div className="section-header">
              <div className="section-icon">
                <i className="fas fa-home"></i>
              </div>
              <div className="section-title">
                <h3>Family Structure</h3>
                <p>Living situation and family dynamics</p>
              </div>
            </div>
            <div className="section-content">
              <div className="info-grid two-columns">
                <div className="info-card">
                  <span className="info-label">Living With</span>
                  <span className="info-value">{getDisplayValue(form.living_with)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Number of Siblings</span>
                  <span className="info-value">{form.number_of_siblings || 0}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Parents Alive</span>
                  <span className="info-value">{getDisplayValue(form.parents_alive)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Parents Relationship</span>
                  <span className="info-value">{getDisplayValue(form.parents_relationship)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Relationship Quality</span>
                  <span className="info-value">
                    {form.family_relationship_quality
                      ? `${form.family_relationship_quality}/5`
                      : "Not specified"}
                  </span>
                </div>
                <div className="info-card">
                  <span className="info-label">Family Conflict Level</span>
                  <span className="info-value">{getDisplayValue(form.family_conflict_level)}</span>
                </div>
              </div>

              {form.significant_family_events && (
                <div className="info-detail">
                  <span className="info-label">Significant Family Events</span>
                  <p className="info-text">{form.significant_family_events}</p>
                </div>
              )}

              {form.family_members && form.family_members.length > 0 && (
                <div className="subsection">
                  <h4>Family Members' Mental Health</h4>
                  <div className="family-members-list">
                    {form.family_members.map((member, idx) => (
                      <div key={idx} className="member-card">
                        <div className="member-header">
                          <strong>{member.relative_name}</strong>
                          <span
                            className={`living-status ${member.living_status === "Yes" ? "alive" : "deceased"}`}
                          >
                            {member.living_status}
                          </span>
                        </div>
                        <div className="member-details">
                          <div className="member-conditions">
                            {member.conditions?.length
                              ? member.conditions.join(", ")
                              : "No conditions reported"}
                          </div>
                          {member.treatment && member.treatment !== "Unknown" && (
                            <span className="treatment-badge">{member.treatment}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="info-section">
            <div className="section-header">
              <div className="section-icon">
                <i className="fas fa-brain"></i>
              </div>
              <div className="section-title">
                <h3>Medical & Neurological History</h3>
                <p>Physical health conditions in family</p>
              </div>
            </div>
            <div className="section-content">
              <div className="info-grid two-columns">
                <div className="info-card">
                  <span className="info-label">Medical Conditions</span>
                  <span className="info-value">{getDisplayValue(form.medical_conditions)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Intellectual Disability</span>
                  <span className="info-value">
                    {getDisplayValue(form.intellectual_disability_history)}
                  </span>
                </div>
                <div className="info-card">
                  <span className="info-label">Autism Spectrum Traits</span>
                  <span className="info-value">{getDisplayValue(form.autism_traits_history)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Mental Health Stigma Level</span>
                  <span className="info-value">{getDisplayValue(form.mental_health_stigma)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Help Seeking Attitude</span>
                  <span className="info-value">{getDisplayValue(form.help_seeking_attitude)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Adverse Childhood Events (ACEs)</span>
                  <span className="info-value">
                    {getDisplayValue(form.adverse_childhood_events)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="info-section">
            <div className="section-header">
              <div className="section-icon">
                <i className="fas fa-cocktail"></i>
              </div>
              <div className="section-title">
                <h3>Substance Use & Suicide History</h3>
                <p>Substance use patterns and suicide/self-harm history</p>
              </div>
            </div>
            <div className="section-content">
              <div className="info-grid two-columns">
                <div className="info-card">
                  <span className="info-label">Substance Types</span>
                  <span className="info-value">{getDisplayValue(form.substance_types)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Suicide History</span>
                  <span className="info-value">{getDisplayValue(form.suicide_history)}</span>
                </div>
                <div className="info-card">
                  <span className="info-label">Self-Harm History</span>
                  <span className="info-value">{getDisplayValue(form.selfharm_history)}</span>
                </div>
              </div>

              {form.substance_detail && (
                <div className="info-detail">
                  <span className="info-label">Substance Use Details</span>
                  <p className="info-text">{form.substance_detail}</p>
                </div>
              )}

              {form.suicide_detail && (
                <div className="info-detail">
                  <span className="info-label">Additional Context</span>
                  <p className="info-text">{form.suicide_detail}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="family-history-modal-overlay">
      <div className="family-history-modal">
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-edit"></i>
            <h3>Edit Family History</h3>
          </div>
          <button className="modal-close" onClick={() => setIsEditing(false)}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="modal-body">
          <div className="progress-steps">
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
              </div>
            ))}
          </div>
          <TermsAndPageBlocker
            pageTitle="Family Medical History Submission"
            pageDescription="Before you continue, please review and accept the terms and conditions to submit your family health history."
            variant="patient"
            storageKey="patientTermsAccepted"
            onDecline={() => navigate("/patient/dashboard")}
          >
            <div className="family-history-form">
              {activeStep === 0 && (
                <div className="step-form">
                  <div className="form-header">
                    <h4>Patient Information</h4>
                    <p>Basic identification and contact details</p>
                  </div>

                  <div className="two-columns">
                    <div className="form-group">
                      <label>First Name *</label>
                      <input
                        type="text"
                        value={form.first_name}
                        onChange={(e) => handleFieldChange("first_name", e.target.value)}
                        onBlur={() => handleBlur("first_name")}
                        className={touched.first_name && errors.first_name ? "error" : ""}
                        placeholder="First name"
                      />
                      {touched.first_name && errors.first_name && (
                        <div className="error-message">{errors.first_name}</div>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        value={form.last_name}
                        onChange={(e) => handleFieldChange("last_name", e.target.value)}
                        onBlur={() => handleBlur("last_name")}
                        className={touched.last_name && errors.last_name ? "error" : ""}
                        placeholder="Last name"
                      />
                      {touched.last_name && errors.last_name && (
                        <div className="error-message">{errors.last_name}</div>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Gender *</label>
                      <select
                        value={form.gender}
                        onChange={(e) => updateForm("gender", e.target.value)}
                      >
                        <option value="">Select</option>
                        {GENDER_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {getGenderLabel(opt)}
                          </option>
                        ))}
                      </select>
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
                    <div className="form-group">
                      <label>Blood Group</label>
                      <select
                        value={form.blood_group}
                        onChange={(e) => updateForm("blood_group", e.target.value)}
                      >
                        <option value="">Select</option>
                        {bloodGroupOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Marital Status</label>
                      <select
                        value={form.marital_status}
                        onChange={(e) => updateForm("marital_status", e.target.value)}
                      >
                        <option value="">Select</option>
                        {maritalOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Ethnicity</label>
                      <input
                        type="text"
                        value={form.ethnicity}
                        onChange={(e) => updateForm("ethnicity", e.target.value)}
                        placeholder="e.g., South Asian, Arab"
                      />
                    </div>
                    <div className="form-group">
                      <label>Religion</label>
                      <input
                        type="text"
                        value={form.religion}
                        onChange={(e) => updateForm("religion", e.target.value)}
                        placeholder="e.g., Islam, Hindu, Christian"
                      />
                    </div>
                  </div>

                  <div className="subsection">
                    <h4>Contact Information</h4>
                    <div className="two-columns">
                      <div className="form-group">
                        <label>Phone *</label>
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleFieldChange("phone", e.target.value)}
                          onBlur={() => handleBlur("phone")}
                          className={touched.phone && errors.phone ? "error" : ""}
                          placeholder="0300-1234567"
                        />
                        {touched.phone && errors.phone && (
                          <div className="error-message">{errors.phone}</div>
                        )}
                        <small>Format: 0300-1234567 (11 digits)</small>
                      </div>
                      <div className="form-group">
                        <label>Email *</label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => handleFieldChange("email", e.target.value)}
                          onBlur={() => handleBlur("email")}
                          className={touched.email && errors.email ? "error" : ""}
                        />
                        {touched.email && errors.email && (
                          <div className="error-message">{errors.email}</div>
                        )}
                      </div>
                      <div className="form-group full-width">
                        <label>Address *</label>
                        <input
                          type="text"
                          value={form.address}
                          onChange={(e) => handleFieldChange("address", e.target.value)}
                          onBlur={() => handleBlur("address")}
                          className={touched.address && errors.address ? "error" : ""}
                        />
                        {touched.address && errors.address && (
                          <div className="error-message">{errors.address}</div>
                        )}
                      </div>
                      <div className="form-group">
                        <label>City *</label>
                        <input
                          type="text"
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
                          value={form.country}
                          onChange={(e) => updateForm("country", e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Chief Complaint / Reason for Visit</label>
                    <textarea
                      rows={3}
                      value={form.chief_complaint}
                      onChange={(e) => updateForm("chief_complaint", e.target.value)}
                      placeholder="Briefly describe what brought you here today..."
                    />
                  </div>

                  <div className="form-navigation">
                    <button type="button" className="btn-next" onClick={() => handleNextStep(1)}>
                      Continue <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div className="step-form">
                  <div className="form-header">
                    <h4>Family Structure</h4>
                    <p>Who lives with you and your family dynamics</p>
                  </div>

                  <div className="form-group">
                    <label>Who do you currently live with?</label>
                    <div className="checkbox-grid">
                      {livingWithOptions.map((opt) => (
                        <label key={opt} className="checkbox-card">
                          <input
                            type="checkbox"
                            checked={(form.living_with || []).includes(opt)}
                            onChange={() => toggleArrayField("living_with", opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="two-columns">
                    <div className="form-group">
                      <label>Number of siblings</label>
                      <input
                        type="number"
                        value={form.number_of_siblings}
                        onChange={(e) =>
                          updateForm("number_of_siblings", parseInt(e.target.value) || 0)
                        }
                        min="0"
                      />
                    </div>
                    <div className="form-group">
                      <label>Are your parents alive?</label>
                      <select
                        value={form.parents_alive}
                        onChange={(e) => updateForm("parents_alive", e.target.value)}
                      >
                        <option value="">Select</option>
                        {parentsAliveOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Parents' relationship status</label>
                      <select
                        value={form.parents_relationship}
                        onChange={(e) => updateForm("parents_relationship", e.target.value)}
                      >
                        <option value="">Select</option>
                        {parentsRelationshipOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Overall family relationship quality (1-5)</label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={form.family_relationship_quality || 3}
                      onChange={(e) =>
                        updateForm("family_relationship_quality", parseInt(e.target.value))
                      }
                    />
                    <div className="scale-labels">
                      <span>1 – Very poor</span>
                      <span>3 – Average</span>
                      <span>5 – Very close</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Presence of family conflict</label>
                    <select
                      value={form.family_conflict_level}
                      onChange={(e) => updateForm("family_conflict_level", e.target.value)}
                    >
                      <option value="">Select</option>
                      {conflictLevelOptions.map((opt) => (
                        <option key={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Significant family events</label>
                    <textarea
                      rows={2}
                      value={form.significant_family_events}
                      onChange={(e) => updateForm("significant_family_events", e.target.value)}
                      placeholder="Divorce, abuse, migration, trauma, major losses..."
                    />
                  </div>

                  <div className="subsection">
                    <h4>Family Members Mental Health</h4>
                    {(form.family_members || []).map((member, idx) => (
                      <div key={idx} className="family-member-card">
                        <div className="member-header">
                          <h5>Member {idx + 1}</h5>
                          <button
                            type="button"
                            className="btn-remove"
                            onClick={() => removeFamilyMember(idx)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                        <div className="two-columns">
                          <select
                            value={member.relative_name}
                            onChange={(e) =>
                              updateFamilyMember(idx, "relative_name", e.target.value)
                            }
                          >
                            {relativeOptions.map((opt) => (
                              <option key={opt}>{opt}</option>
                            ))}
                          </select>
                          <select
                            value={member.living_status}
                            onChange={(e) =>
                              updateFamilyMember(idx, "living_status", e.target.value)
                            }
                          >
                            <option>Yes</option>
                            <option>No</option>
                            <option>Unknown</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Mental Health Conditions</label>
                          <div className="checkbox-grid small">
                            {conditionOptions.slice(0, 10).map((cond) => (
                              <label key={cond} className="checkbox-card">
                                <input
                                  type="checkbox"
                                  checked={member.conditions?.includes(cond)}
                                  onChange={() => toggleCondition(idx, cond)}
                                />
                                <span>{cond}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                        <div className="two-columns">
                          <div className="form-group">
                            <label>Treatment</label>
                            <select
                              value={member.treatment}
                              onChange={(e) => updateFamilyMember(idx, "treatment", e.target.value)}
                            >
                              {treatmentOptions.map((opt) => (
                                <option key={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                          <div className="form-group">
                            <label>Severity</label>
                            <select
                              value={member.severity}
                              onChange={(e) => updateFamilyMember(idx, "severity", e.target.value)}
                            >
                              {severityOptions.map((opt) => (
                                <option key={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="form-group">
                          <label>Notes</label>
                          <textarea
                            rows={2}
                            value={member.notes || ""}
                            onChange={(e) => updateFamilyMember(idx, "notes", e.target.value)}
                            placeholder="Optional notes..."
                          />
                        </div>
                      </div>
                    ))}
                    <button type="button" className="btn-add" onClick={addFamilyMember}>
                      <i className="fas fa-plus"></i> Add Family Member
                    </button>
                  </div>

                  <div className="form-navigation double">
                    <button type="button" className="btn-prev" onClick={() => setActiveStep(0)}>
                      <i className="fas fa-arrow-left"></i> Back
                    </button>
                    <button type="button" className="btn-next" onClick={() => handleNextStep(2)}>
                      Continue <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="step-form">
                  <div className="form-header">
                    <h4>Medical & Neurological History</h4>
                    <p>Physical health conditions with known psychiatric links</p>
                  </div>

                  <div className="form-group">
                    <label>Medical conditions in family</label>
                    <div className="checkbox-grid two-col">
                      {medicalConditionOptions.map((opt) => (
                        <label key={opt} className="checkbox-card">
                          <input
                            type="checkbox"
                            checked={(form.medical_conditions || []).includes(opt)}
                            onChange={() => toggleArrayField("medical_conditions", opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="two-columns">
                    <div className="form-group">
                      <label>Intellectual disability in family</label>
                      <select
                        value={form.intellectual_disability_history}
                        onChange={(e) =>
                          updateForm("intellectual_disability_history", e.target.value)
                        }
                      >
                        <option value="">Select</option>
                        {yesNoUnknown.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Autism spectrum traits in family</label>
                      <select
                        value={form.autism_traits_history}
                        onChange={(e) => updateForm("autism_traits_history", e.target.value)}
                      >
                        <option value="">Select</option>
                        {yesNoUnknown.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Mental health stigma level</label>
                      <select
                        value={form.mental_health_stigma}
                        onChange={(e) => updateForm("mental_health_stigma", e.target.value)}
                      >
                        <option value="">Select</option>
                        {stigmaOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Family attitude toward seeking help</label>
                      <select
                        value={form.help_seeking_attitude}
                        onChange={(e) => updateForm("help_seeking_attitude", e.target.value)}
                      >
                        <option value="">Select</option>
                        {helpSeekingOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Adverse childhood events (ACEs) in family</label>
                    <div className="checkbox-grid">
                      {aceOptions.map((opt) => (
                        <label key={opt} className="checkbox-card">
                          <input
                            type="checkbox"
                            checked={(form.adverse_childhood_events || []).includes(opt)}
                            onChange={() => toggleArrayField("adverse_childhood_events", opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-navigation double">
                    <button type="button" className="btn-prev" onClick={() => setActiveStep(1)}>
                      <i className="fas fa-arrow-left"></i> Back
                    </button>
                    <button type="button" className="btn-next" onClick={() => handleNextStep(3)}>
                      Continue <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              )}

              {activeStep === 3 && (
                <div className="step-form">
                  <div className="form-header">
                    <h4>Substance Use & Suicide History</h4>
                    <p>Alcohol, drugs, and trauma history in family</p>
                  </div>

                  <div className="form-group">
                    <label>Substance use in family</label>
                    <div className="checkbox-grid two-col">
                      {substanceOptions.map((opt) => (
                        <label key={opt} className="checkbox-card">
                          <input
                            type="checkbox"
                            checked={(form.substance_types || []).includes(opt)}
                            onChange={() => toggleArrayField("substance_types", opt)}
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Substance use details</label>
                    <textarea
                      rows={2}
                      value={form.substance_detail}
                      onChange={(e) => updateForm("substance_detail", e.target.value)}
                      placeholder="Which family members and how did it affect the family?"
                    />
                  </div>

                  <div className="two-columns">
                    <div className="form-group">
                      <label>Suicide history in family</label>
                      <select
                        value={form.suicide_history}
                        onChange={(e) => updateForm("suicide_history", e.target.value)}
                      >
                        <option value="">Select</option>
                        {suicideOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Self-harm history in family</label>
                      <select
                        value={form.selfharm_history}
                        onChange={(e) => updateForm("selfharm_history", e.target.value)}
                      >
                        <option value="">Select</option>
                        {selfharmOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Additional context (optional)</label>
                    <textarea
                      rows={2}
                      value={form.suicide_detail}
                      onChange={(e) => updateForm("suicide_detail", e.target.value)}
                      placeholder="Any details that may help clinical understanding..."
                    />
                  </div>

                  <div className="form-navigation double">
                    <button type="button" className="btn-prev" onClick={() => setActiveStep(2)}>
                      <i className="fas fa-arrow-left"></i> Back
                    </button>
                    <button type="button" className="btn-next" onClick={() => handleNextStep(4)}>
                      Review & Submit <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              )}

              {activeStep === 4 && (
                <div className="step-form confirm-step">
                  <div className="confirm-icon">
                    <i className="fas fa-clipboard-check"></i>
                  </div>
                  <h3>Review Your Information</h3>
                  <p>Please verify that all information is accurate before submitting</p>

                  <div className="review-summary">
                    <div className="review-item">
                      <strong>Patient Name:</strong> {form.first_name} {form.last_name}
                    </div>
                    <div className="review-item">
                      <strong>Living With:</strong> {getDisplayValue(form.living_with)}
                    </div>
                    <div className="review-item">
                      <strong>Family Relationship Quality:</strong>{" "}
                      {form.family_relationship_quality
                        ? `${form.family_relationship_quality}/5`
                        : "Not specified"}
                    </div>
                    <div className="review-item">
                      <strong>Medical Conditions:</strong>{" "}
                      {getDisplayValue(form.medical_conditions)}
                    </div>
                    <div className="review-item">
                      <strong>Substance Types:</strong> {getDisplayValue(form.substance_types)}
                    </div>
                    <div className="review-item">
                      <strong>Suicide History:</strong> {getDisplayValue(form.suicide_history)}
                    </div>
                    <div className="review-item">
                      <strong>Family Members:</strong> {form.family_members?.length || 0} members
                      recorded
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
                        I confirm that all information provided is accurate to the best of my
                        knowledge
                      </span>
                    </label>
                  </div>

                  <div className="form-navigation double">
                    <button type="button" className="btn-prev" onClick={() => setActiveStep(3)}>
                      <i className="fas fa-arrow-left"></i> Back
                    </button>
                    <button
                      type="button"
                      className="btn-submit"
                      onClick={submit}
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner"></span> Saving...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-save"></i> Save Family History
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </TermsAndPageBlocker>
        </div>
      </div>
    </div>
  );
}
