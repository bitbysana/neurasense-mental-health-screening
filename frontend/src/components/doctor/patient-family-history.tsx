import { useState } from "react";

import type { PatientFamilyHistoryForm } from "../../types/patient";

interface Props {
  data?: PatientFamilyHistoryForm;
}

export default function PatientFamilyHistoryCard({ data }: Props) {
  const [activeSection, setActiveSection] = useState("personal");

  const form: PatientFamilyHistoryForm = {
    first_name: data?.first_name ?? "",
    last_name: data?.last_name ?? "",
    gender: data?.gender ?? "",
    date_of_birth: data?.date_of_birth ?? "",
    blood_group: data?.blood_group ?? "",
    phone: data?.phone ?? "",
    email: data?.email ?? "",
    address: data?.address ?? "",
    city: data?.city ?? "",
    country: data?.country ?? "Pakistan",

    marital_status: data?.marital_status ?? "",
    ethnicity: data?.ethnicity ?? "",
    religion: data?.religion ?? "",
    chief_complaint: data?.chief_complaint ?? "",

    living_with: data?.living_with ?? [],
    number_of_siblings: data?.number_of_siblings ?? 0,
    parents_alive: data?.parents_alive ?? "",
    parents_relationship: data?.parents_relationship ?? "",
    family_relationship_quality: data?.family_relationship_quality ?? null,
    family_conflict_level: data?.family_conflict_level ?? "",
    significant_family_events: data?.significant_family_events ?? "",

    family_members: data?.family_members ?? [],

    substance_types: data?.substance_types ?? [],
    substance_detail: data?.substance_detail ?? "",
    suicide_history: data?.suicide_history ?? "",
    selfharm_history: data?.selfharm_history ?? "",
    suicide_detail: data?.suicide_detail ?? "",

    medical_conditions: data?.medical_conditions ?? [],
    intellectual_disability_history: data?.intellectual_disability_history ?? "",
    autism_traits_history: data?.autism_traits_history ?? "",
    mental_health_stigma: data?.mental_health_stigma ?? "",
    help_seeking_attitude: data?.help_seeking_attitude ?? "",
    adverse_childhood_events: data?.adverse_childhood_events ?? [],
  };

  const getStatusClass = (value: string, expected: string) => {
    return value === expected ? "positive" : "negative";
  };

  const sections = [
    {
      id: "personal",
      label: "Patient Info",
      icon: "fas fa-user",
      color: "#4facfe",
    },
    {
      id: "family",
      label: "Family Structure",
      icon: "fas fa-home",
      color: "#2ed573",
    },
    {
      id: "mental",
      label: "Mental Health",
      icon: "fas fa-brain",
      color: "#a55eea",
    },
    {
      id: "substance",
      label: "Substance & Trauma",
      icon: "fas fa-shield-alt",
      color: "#ffa502",
    },
  ];

  return (
    <div className="family-history-wrapper">
      <div className="family-history-header">
        <div className="header-badge">
          <i className="fas fa-history"></i>
          <span>Clinical History Report</span>
        </div>
        <h2>Family & Mental Health History</h2>
        <p>Comprehensive assessment of patient's psychological and family background</p>
      </div>

      <div className="history-navigation">
        {sections.map((section) => (
          <button
            key={section.id}
            className={`nav-item ${activeSection === section.id ? "active" : ""}`}
            onClick={() => setActiveSection(section.id)}
            style={{ "--nav-color": section.color } as React.CSSProperties}
          >
            <div className="nav-icon">
              <i className={section.icon}></i>
            </div>
            <span>{section.label}</span>
          </button>
        ))}
      </div>

      <div className="history-content">
        {activeSection === "personal" && (
          <div className="history-section">
            <div className="section-header">
              <div className="header-left">
                <i className="fas fa-user"></i>
                <h3>Patient Information</h3>
              </div>
              <div className="header-right">
                <span className="status-badge">
                  {form.first_name ? "Profile Complete" : "Incomplete"}
                </span>
              </div>
            </div>

            <div className="section-body">
              <div className="info-card">
                <h4>
                  <i className="fas fa-id-card"></i> Basic Identification
                </h4>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-user"></i>
                    <span>Full Name</span>
                  </div>
                  <div className="info-value">
                    {form.first_name} {form.last_name}
                  </div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-venus-mars"></i>
                    <span>Gender</span>
                  </div>
                  <div className="info-value">{form.gender || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-calendar"></i>
                    <span>Date of Birth</span>
                  </div>
                  <div className="info-value">{form.date_of_birth || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-tint"></i>
                    <span>Blood Group</span>
                  </div>
                  <div className="info-value">{form.blood_group || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-ring"></i>
                    <span>Marital Status</span>
                  </div>
                  <div className="info-value">{form.marital_status || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-globe"></i>
                    <span>Ethnicity</span>
                  </div>
                  <div className="info-value">{form.ethnicity || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-pray"></i>
                    <span>Religion</span>
                  </div>
                  <div className="info-value">{form.religion || "Not specified"}</div>
                </div>
              </div>

              <div className="info-card">
                <h4>
                  <i className="fas fa-phone-alt"></i> Contact Information
                </h4>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-phone"></i>
                    <span>Phone</span>
                  </div>
                  <div className="info-value">{form.phone || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-envelope"></i>
                    <span>Email</span>
                  </div>
                  <div className="info-value">{form.email || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>Address</span>
                  </div>
                  <div className="info-value">{form.address || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-city"></i>
                    <span>City</span>
                  </div>
                  <div className="info-value">{form.city || "Not specified"}</div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-flag"></i>
                    <span>Country</span>
                  </div>
                  <div className="info-value">{form.country || "Pakistan"}</div>
                </div>
              </div>

              {form.chief_complaint && (
                <div className="additional-details">
                  <i className="fas fa-stethoscope"></i>
                  <div>
                    <strong>Chief Complaint / Reason for Visit:</strong>
                    <p>{form.chief_complaint}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === "family" && (
          <div className="history-section">
            <div className="section-header">
              <div className="header-left">
                <i className="fas fa-home"></i>
                <h3>Family Structure</h3>
              </div>
              <div className="header-right">
                <span className="status-badge info">Living & Relationships</span>
              </div>
            </div>

            <div className="section-body">
              <div className="info-card">
                <h4>
                  <i className="fas fa-people-arrows"></i> Household & Living Situation
                </h4>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-home"></i>
                    <span>Living With</span>
                  </div>
                  <div className="info-value">
                    {form.living_with?.length ? form.living_with.join(", ") : "Not specified"}
                  </div>
                </div>
                <div className="info-row">
                  <div className="info-label">
                    <i className="fas fa-users"></i>
                    <span>Number of Siblings</span>
                  </div>
                  <div className="info-value">{form.number_of_siblings || 0}</div>
                </div>
              </div>

              <div className="two-column-grid">
                <div className="info-card">
                  <h4>
                    <i className="fas fa-heart"></i> Parents Status
                  </h4>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-user-friends"></i>
                      <span>Parents Alive</span>
                    </div>
                    <div className="info-value">{form.parents_alive || "Not specified"}</div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-hand-holding-heart"></i>
                      <span>Parents Relationship</span>
                    </div>
                    <div className="info-value">{form.parents_relationship || "Not specified"}</div>
                  </div>
                </div>

                <div className="info-card">
                  <h4>
                    <i className="fas fa-chart-line"></i> Family Dynamics
                  </h4>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-smile"></i>
                      <span>Relationship Quality</span>
                    </div>
                    <div className="info-value">
                      {form.family_relationship_quality
                        ? `${form.family_relationship_quality}/5`
                        : "Not specified"}
                    </div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-exclamation-triangle"></i>
                      <span>Family Conflict Level</span>
                    </div>
                    <div className="info-value">
                      {form.family_conflict_level || "Not specified"}
                    </div>
                  </div>
                </div>
              </div>

              {form.significant_family_events && (
                <div className="additional-details">
                  <i className="fas fa-history"></i>
                  <div>
                    <strong>Significant Family Events:</strong>
                    <p>{form.significant_family_events}</p>
                  </div>
                </div>
              )}

              {form.family_members && form.family_members.length > 0 && (
                <div className="info-card full-width">
                  <h4>
                    <i className="fas fa-users"></i> Family Members' Mental Health
                  </h4>
                  {form.family_members.map((member, idx) => (
                    <div key={idx} className="info-row">
                      <div className="info-label">
                        <i className="fas fa-user-circle"></i>
                        <span>{member.relative_name_display || member.relative_name}</span>
                      </div>
                      <div className="info-value">
                        {member.conditions?.length > 0
                          ? member.conditions.join(", ")
                          : "No conditions reported"}
                        {member.treatment && member.treatment !== "Unknown" && (
                          <span className="status-badge" style={{ marginLeft: "8px" }}>
                            {member.treatment}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === "mental" && (
          <div className="history-section">
            <div className="section-header">
              <div className="header-left">
                <i className="fas fa-brain"></i>
                <h3>Medical & Neurological History</h3>
              </div>
            </div>

            <div className="section-body">
              <div className="info-card">
                <h4>
                  <i className="fas fa-heartbeat"></i> Medical Conditions in Family
                </h4>
                <div className="condition-tags">
                  {(form.medical_conditions || []).map((condition, idx) => (
                    <span key={idx} className="tag active">
                      <i className="fas fa-check"></i> {condition}
                    </span>
                  ))}
                  {(!form.medical_conditions || form.medical_conditions.length === 0) && (
                    <span className="tag">None reported</span>
                  )}
                </div>
              </div>

              <div className="two-column-grid">
                <div className="info-card">
                  <h4>
                    <i className="fas fa-brain"></i> Neurological & Developmental
                  </h4>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-chalkboard-teacher"></i>
                      <span>Intellectual Disability</span>
                    </div>
                    <div
                      className={`info-value ${getStatusClass(form.intellectual_disability_history || "No", "Yes")}`}
                    >
                      {form.intellectual_disability_history || "No"}
                    </div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-puzzle-piece"></i>
                      <span>Autism Spectrum Traits</span>
                    </div>
                    <div
                      className={`info-value ${getStatusClass(form.autism_traits_history || "No", "Yes")}`}
                    >
                      {form.autism_traits_history || "No"}
                    </div>
                  </div>
                </div>

                <div className="info-card">
                  <h4>
                    <i className="fas fa-hand-holding-heart"></i> Family Attitudes
                  </h4>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-shield-alt"></i>
                      <span>Mental Health Stigma Level</span>
                    </div>
                    <div className="info-value">{form.mental_health_stigma || "Not specified"}</div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-comments"></i>
                      <span>Help Seeking Attitude</span>
                    </div>
                    <div className="info-value">
                      {form.help_seeking_attitude || "Not specified"}
                    </div>
                  </div>
                </div>
              </div>

              {form.adverse_childhood_events && form.adverse_childhood_events.length > 0 && (
                <div className="info-card">
                  <h4>
                    <i className="fas fa-exclamation-triangle"></i> Adverse Childhood Events (ACEs)
                  </h4>
                  <div className="condition-tags">
                    {form.adverse_childhood_events.map((event, idx) => (
                      <span key={idx} className="tag active">
                        <i className="fas fa-check"></i> {event}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === "substance" && (
          <div className="history-section">
            <div className="section-header">
              <div className="header-left">
                <i className="fas fa-cocktail"></i>
                <h3>Substance Use & Suicide History</h3>
              </div>
            </div>

            <div className="section-body">
              <div className="info-card">
                <h4>
                  <i className="fas fa-wine-bottle"></i> Substance Use in Family
                </h4>
                <div className="condition-tags">
                  {(form.substance_types || []).map((type, idx) => (
                    <span key={idx} className="tag active">
                      <i className="fas fa-check"></i> {type}
                    </span>
                  ))}
                  {(!form.substance_types || form.substance_types.length === 0) && (
                    <span className="tag">None reported</span>
                  )}
                </div>
                {form.substance_detail && <p className="details-text">{form.substance_detail}</p>}
              </div>

              <div className="two-column-grid">
                <div className="info-card">
                  <h4>
                    <i className="fas fa-skull"></i> Suicide History
                  </h4>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-exclamation"></i>
                      <span>Suicide Attempts/Completion</span>
                    </div>
                    <div
                      className={`info-value ${form.suicide_history === "No" ? "negative" : "positive"}`}
                    >
                      {form.suicide_history || "No"}
                    </div>
                  </div>
                  <div className="info-row">
                    <div className="info-label">
                      <i className="fas fa-cut"></i>
                      <span>Self-Harm History</span>
                    </div>
                    <div
                      className={`info-value ${form.selfharm_history === "No" ? "negative" : "positive"}`}
                    >
                      {form.selfharm_history || "No"}
                    </div>
                  </div>
                </div>

                <div className="info-card">
                  <h4>
                    <i className="fas fa-shield-virus"></i> Trauma History
                  </h4>
                  <div className="condition-tags">
                    {(form.adverse_childhood_events || [])
                      .filter((e) =>
                        [
                          "Physical abuse",
                          "Emotional abuse",
                          "Domestic violence",
                          "Neglect",
                        ].includes(e),
                      )
                      .map((event, idx) => (
                        <span key={idx} className="tag active">
                          <i className="fas fa-check"></i> {event}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              {form.suicide_detail && (
                <div className="additional-details">
                  <i className="fas fa-file-alt"></i>
                  <div>
                    <strong>Additional Context:</strong>
                    <p>{form.suicide_detail}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
