import { useState, useEffect } from "react";

import { patientRepository } from "../../repositories/patient";
import { GENDER_OPTIONS, getGenderLabel } from "../../utils/gender";
import type { PatientFamilyHistoryForm, PatientFamilyMember } from "../../types/patient";

export default function PatientFamilyHistory() {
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

  const [activeStep, setActiveStep] = useState(0);
  const [confirmAgree, setConfirmAgree] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await patientRepository.getFamilyHistory();
        if (res.data?.id) {
          setForm(res.data as PatientFamilyHistoryForm);
          setIsEdit(true);
        }
      } catch (error) {
        console.log("No family history data yet.", error);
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
      if (isEdit) {
        await patientRepository.updateFamilyHistory(form);
        alert("Family history updated successfully!");
      } else {
        await patientRepository.createFamilyHistory(form);
        alert("Family history saved successfully!");
        setIsEdit(true);
      }
    } catch (error) {
      console.error(error);
      alert("Submission failed!");
    } finally {
      setLoading(false);
    }
  };

  const updateForm = (
    field: keyof PatientFamilyHistoryForm,
    value: PatientFamilyHistoryForm[keyof PatientFamilyHistoryForm],
  ) => {
    setForm({ ...form, [field]: value });
  };

  const toggleArrayField = (field: keyof PatientFamilyHistoryForm, value: string) => {
    const current = form[field] as string[];
    if (current.includes(value)) {
      updateForm(
        field,
        current.filter((v) => v !== value),
      );
    } else {
      updateForm(field, [...current, value]);
    }
  };

  const updateFamilyMember = (
    index: number,
    field: keyof PatientFamilyMember,
    value: string | string[],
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

  const renderInput = (
    field: keyof PatientFamilyHistoryForm,
    label: string,
    type: string = "text",
    placeholder?: string,
  ) => (
    <div className="form-group">
      <label>{label}</label>
      <input
        type={type}
        value={(form[field] as string) || ""}
        onChange={(e) => updateForm(field, e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );

  const renderSelect = (
    field: keyof PatientFamilyHistoryForm,
    label: string,
    options: string[],
  ) => (
    <div className="form-group">
      <label>{label}</label>
      <select
        value={(form[field] as string) || ""}
        onChange={(e) => updateForm(field, e.target.value)}
      >
        <option value="">Select</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {field === "gender" ? getGenderLabel(opt) : opt}
          </option>
        ))}
      </select>
    </div>
  );

  const renderCheckboxGroup = (
    field: keyof PatientFamilyHistoryForm,
    label: string,
    options: string[],
  ) => (
    <div className="form-group">
      <label>{label}</label>
      <div className="checkbox-group">
        {options.map((opt) => (
          <label key={opt} className="checkbox-card">
            <input
              type="checkbox"
              checked={((form[field] as string[]) || []).includes(opt)}
              onChange={() => toggleArrayField(field, opt)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const renderRadioGroup = (
    field: keyof PatientFamilyHistoryForm,
    label: string,
    options: string[],
  ) => (
    <div className="form-group">
      <label>{label}</label>
      <div className="radio-group">
        {options.map((opt) => (
          <label key={opt} className="radio-card">
            <input
              type="radio"
              name={field}
              value={opt}
              checked={form[field] === opt}
              onChange={() => updateForm(field, opt)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const renderTextArea = (
    field: keyof PatientFamilyHistoryForm,
    label: string,
    placeholder: string,
  ) => (
    <div className="form-group">
      <label>{label}</label>
      <textarea
        rows={3}
        placeholder={placeholder}
        value={(form[field] as string) || ""}
        onChange={(e) => updateForm(field, e.target.value)}
      />
    </div>
  );

  const renderSelectForMember = (
    index: number,
    field: "treatment" | "severity",
    options: string[],
  ) => (
    <div className="form-group">
      <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
      <select
        value={form.family_members?.[index]?.[field] ?? ""}
        onChange={(e) => updateFamilyMember(index, field, e.target.value)}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );

  const renderNotesForMember = (index: number, placeholder: string) => (
    <div className="form-group">
      <label>Notes</label>
      <textarea
        rows={2}
        placeholder={placeholder}
        value={form.family_members?.[index]?.notes ?? ""}
        onChange={(e) => updateFamilyMember(index, "notes", e.target.value)}
      />
    </div>
  );

  return (
    <div className="family-history-page">
      <div className="family-history-container">
        <div className="form-header bgg-dark">
          <div className="header-icon">
            <i className="fas fa-history"></i>
          </div>
          <div className="header-text">
            <h1>Family & Mental Health History</h1>
            <p>Help us understand your family background for better care</p>
          </div>
        </div>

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
              {index < steps.length - 1 && <div className="step-line"></div>}
            </div>
          ))}
        </div>

        <form className="family-history-form">
          {activeStep === 0 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-user"></i>
                <h3>Patient Information</h3>
                <p>Basic identification and contact details</p>
              </div>

              <div className="two-columns">
                {renderInput("first_name", "First Name *", "text", "First name")}
                {renderInput("last_name", "Last Name *", "text", "Last name")}
                {renderSelect("gender", "Gender *", GENDER_OPTIONS)}
                {renderInput("date_of_birth", "Date of Birth *", "date")}
                {renderSelect("blood_group", "Blood Group", bloodGroupOptions)}
                {renderSelect("marital_status", "Marital Status", maritalOptions)}
                {renderInput(
                  "ethnicity",
                  "Ethnicity / Cultural Background",
                  "text",
                  "e.g., South Asian, Arab",
                )}
                {renderInput(
                  "religion",
                  "Religion / Beliefs",
                  "text",
                  "e.g., Islam, Hindu, Christian",
                )}
              </div>

              <div className="subsection">
                <h4>Contact Information</h4>
                <div className="two-columns">
                  {renderInput("phone", "Phone *", "tel")}
                  {renderInput("email", "Email", "email")}
                  {renderInput("address", "Address", "text")}
                  {renderInput("city", "City", "text")}
                  {renderInput("country", "Country", "text")}
                </div>
              </div>

              {renderTextArea(
                "chief_complaint",
                "Chief Complaint / Reason for Visit",
                "Briefly describe what brought you here today...",
              )}

              <div className="form-navigation double">
                <div></div>
                <button type="button" className="btn-next" onClick={() => setActiveStep(1)}>
                  Continue <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 1 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-home"></i>
                <h3>Family Structure</h3>
                <p>Who lives with you and your family dynamics</p>
              </div>

              {renderCheckboxGroup(
                "living_with",
                "Who do you currently live with?",
                livingWithOptions,
              )}

              <div className="two-columns">
                {renderInput("number_of_siblings", "Number of siblings", "number", "0")}
                {renderRadioGroup("parents_alive", "Are your parents alive?", parentsAliveOptions)}
                {renderRadioGroup(
                  "parents_relationship",
                  "Parents' relationship status",
                  parentsRelationshipOptions,
                )}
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

              {renderRadioGroup(
                "family_conflict_level",
                "Presence of family conflict",
                conflictLevelOptions,
              )}
              {renderTextArea(
                "significant_family_events",
                "Significant family events",
                "Divorce, abuse, migration, trauma, major losses...",
              )}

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
                        onChange={(e) => updateFamilyMember(idx, "relative_name", e.target.value)}
                      >
                        {relativeOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                      <select
                        value={member.living_status}
                        onChange={(e) => updateFamilyMember(idx, "living_status", e.target.value)}
                      >
                        <option>Yes</option>
                        <option>No</option>
                        <option>Unknown</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Mental Health Conditions</label>
                      <div className="checkbox-group small">
                        {conditionOptions.slice(0, 8).map((cond) => (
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
                      {renderSelectForMember(idx, "treatment", treatmentOptions)}
                      {renderSelectForMember(idx, "severity", severityOptions)}
                    </div>
                    {renderNotesForMember(idx, "Optional notes...")}
                  </div>
                ))}
                <button type="button" className="btn-add" onClick={addFamilyMember}>
                  <i className="fas fa-plus"></i> Add Family Member
                </button>
              </div>

              <div className="form-navigation double">
                <button type="button" className="btn-prev" onClick={() => setActiveStep(0)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button type="button" className="btn-next" onClick={() => setActiveStep(2)}>
                  Continue <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 2 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-brain"></i>
                <h3>Medical & Neurological History</h3>
                <p>Physical health conditions with known psychiatric links</p>
              </div>

              {renderCheckboxGroup(
                "medical_conditions",
                "Medical conditions in family",
                medicalConditionOptions,
              )}

              <div className="two-columns">
                {renderRadioGroup(
                  "intellectual_disability_history",
                  "Intellectual disability in family",
                  yesNoUnknown,
                )}
                {renderRadioGroup(
                  "autism_traits_history",
                  "Autism spectrum traits in family",
                  yesNoUnknown,
                )}
                {renderRadioGroup(
                  "mental_health_stigma",
                  "Mental health stigma level in family",
                  stigmaOptions,
                )}
                {renderRadioGroup(
                  "help_seeking_attitude",
                  "Family attitude toward seeking help",
                  helpSeekingOptions,
                )}
              </div>

              {renderCheckboxGroup(
                "adverse_childhood_events",
                "Adverse childhood events (ACEs) in family",
                aceOptions,
              )}

              <div className="form-navigation double">
                <button type="button" className="btn-prev" onClick={() => setActiveStep(1)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button type="button" className="btn-next" onClick={() => setActiveStep(3)}>
                  Continue <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="step-content">
              <div className="section-title">
                <i className="fas fa-cocktail"></i>
                <h3>Substance Use & Suicide History</h3>
                <p>Alcohol, drugs, and trauma history in family</p>
              </div>

              {renderCheckboxGroup("substance_types", "Substance use in family", substanceOptions)}
              {renderTextArea(
                "substance_detail",
                "Details about substance use",
                "Which family members and how did it affect the family?",
              )}

              <div className="two-columns">
                {renderRadioGroup("suicide_history", "Suicide history in family", suicideOptions)}
                {renderRadioGroup(
                  "selfharm_history",
                  "Self-harm history in family",
                  selfharmOptions,
                )}
              </div>

              {renderTextArea(
                "suicide_detail",
                "Additional context (optional)",
                "Any details that may help clinical understanding...",
              )}

              <div className="form-navigation double">
                <button type="button" className="btn-prev" onClick={() => setActiveStep(2)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button type="button" className="btn-next" onClick={() => setActiveStep(4)}>
                  Review & Submit <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            </div>
          )}

          {activeStep === 4 && (
            <div className="step-content confirm-step">
              <div className="confirm-icon">
                <i className="fas fa-clipboard-check"></i>
              </div>
              <h3>Review Your Information</h3>
              <p>Please verify that all information is accurate before submitting</p>

              <div className="review-card">
                <div className="review-section">
                  <h4>
                    <i className="fas fa-user"></i> Patient Information
                  </h4>
                  <p>
                    <strong>Name:</strong> {form.first_name} {form.last_name}
                  </p>
                  <p>
                    <strong>Gender:</strong> {getGenderLabel(form.gender)}
                  </p>
                  <p>
                    <strong>DOB:</strong> {form.date_of_birth}
                  </p>
                  <p>
                    <strong>Marital Status:</strong> {form.marital_status}
                  </p>
                </div>

                <div className="review-section">
                  <h4>
                    <i className="fas fa-home"></i> Family Structure
                  </h4>
                  <p>
                    <strong>Living With:</strong> {form.living_with?.join(", ") || "None"}
                  </p>
                  <p>
                    <strong>Siblings:</strong> {form.number_of_siblings}
                  </p>
                  <p>
                    <strong>Parents:</strong> {form.parents_alive}
                  </p>
                  <p>
                    <strong>Relationship Quality:</strong> {form.family_relationship_quality}/5
                  </p>
                </div>

                <div className="review-section">
                  <h4>
                    <i className="fas fa-heartbeat"></i> Medical Conditions
                  </h4>
                  <p>
                    <strong>Conditions:</strong> {form.medical_conditions?.join(", ") || "None"}
                  </p>
                  <p>
                    <strong>Intellectual Disability:</strong>{" "}
                    {form.intellectual_disability_history || "No"}
                  </p>
                  <p>
                    <strong>Autism Traits:</strong> {form.autism_traits_history || "No"}
                  </p>
                </div>

                <div className="review-section">
                  <h4>
                    <i className="fas fa-cocktail"></i> Substance & Suicide
                  </h4>
                  <p>
                    <strong>Substance Types:</strong> {form.substance_types?.join(", ") || "None"}
                  </p>
                  <p>
                    <strong>Suicide History:</strong> {form.suicide_history || "No"}
                  </p>
                  <p>
                    <strong>Self-Harm:</strong> {form.selfharm_history || "No"}
                  </p>
                </div>

                <div className="review-section">
                  <h4>
                    <i className="fas fa-users"></i> Family Members
                  </h4>
                  {(form.family_members || []).map((m, i) => (
                    <p key={i}>
                      <strong>{m.relative_name}:</strong> {m.conditions?.join(", ") || "None"}
                    </p>
                  ))}
                  {(!form.family_members || form.family_members.length === 0) && <p>None added</p>}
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
                    I confirm that all information provided is accurate to the best of my knowledge
                  </span>
                </label>
              </div>

              <div className="form-navigation double">
                <button type="button" className="btn-prev" onClick={() => setActiveStep(3)}>
                  <i className="fas fa-arrow-left"></i> Previous
                </button>
                <button type="button" className="btn-submit" onClick={submit} disabled={loading}>
                  {loading ? (
                    <>
                      <span className="spinner"></span> Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i> {isEdit ? "Update History" : "Save History"}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
