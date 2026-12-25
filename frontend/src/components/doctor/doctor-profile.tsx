import React, { useState } from "react";
import defaultAvatar from "/images/profile.jpg";

import { mediaUrl } from "../../api/config";
import DoctorEditForm from "./profile-edit-form";
import ChangePassword from "./change-password-new";
import type { User } from "../../repositories/auth";
import type { DoctorProfile } from "../../types/doctor";
import type { DoctorProfileForm } from "../../types/profile";

interface Props {
  doctor: DoctorProfile;
  user: User | null;
}

const DoctorInfoCardWithEdit: React.FC<Props> = ({ doctor, user }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [isPasswordChange, setIsPasswordChange] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const [form, setForm] = useState<DoctorProfileForm>(() => ({
    first_name: doctor.first_name || "",
    last_name: doctor.last_name || "",
    gender: doctor.gender || "",
    date_of_birth: doctor.date_of_birth || "",
    phone: doctor.phone || "",
    email: doctor.email || "",
    city: doctor.city || "",
    country: "Pakistan",
    specialization: doctor.specialization || "",
    qualification: doctor.qualification || "",
    years_of_experience: doctor.years_of_experience || 0,
    license_number: doctor.license_number || "",
    consultation_fee: doctor.consultation_fee || 0,
    available_online: doctor.available_online || false,
    available_in_person: doctor.available_in_person || false,
    clinic_address: doctor.clinic_address || "",
    bio: doctor.bio || "",
    profile_picture: undefined,
  }));

  const getAvatar = () => user?.profile_picture || defaultAvatar;

  const openDocumentModal = (url: string, title: string) => {
    setSelectedDocument({ url, title });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedDocument(null);
  };

  if (isEdit) {
    return <DoctorEditForm form={form} setForm={setForm} onCancel={() => setIsEdit(false)} />;
  }

  if (isPasswordChange) {
    return <ChangePassword onBack={() => setIsPasswordChange(false)} />;
  }

  return (
    <>
      <div className="doctor-profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            <img src={getAvatar()} alt="Doctor" />
            <div className="online-status"></div>
          </div>
          <div className="profile-info">
            <h2>
              Dr. {doctor.first_name} {doctor.last_name}
            </h2>
            <p className="specialization">{doctor.specialization || "General Practitioner"}</p>
            <div className="profile-badges">
              <span className="badge">
                <i className="fas fa-id-card"></i> {doctor.license_number || "License Pending"}
              </span>
              <span className="badge">
                <i className="fas fa-calendar-alt"></i> {doctor.years_of_experience || 0}+ years
              </span>
              {doctor.verification_reference_number && (
                <span className="badge verified">
                  <i className="fas fa-check-circle"></i> Verified
                </span>
              )}
            </div>
          </div>
          <div className="profile-actions">
            <button className="settings-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
              <i className="fas fa-ellipsis-v"></i>
            </button>
            {dropdownOpen && (
              <div className="dropdown-menux">
                <button
                  onClick={() => {
                    setIsEdit(true);
                    setDropdownOpen(false);
                  }}
                >
                  <i className="fas fa-edit"></i> Edit Profile
                </button>
                <button
                  onClick={() => {
                    setIsPasswordChange(true);
                    setDropdownOpen(false);
                  }}
                >
                  <i className="fas fa-lock"></i> Change Password
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-body">
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-graduation-cap"></i> Qualification
            </div>
            <div className="info-value">{doctor.qualification || "Not specified"}</div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-stethoscope"></i> Specialization
            </div>
            <div className="info-value">{doctor.specialization || "Not specified"}</div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-id-card"></i> License Number
            </div>
            <div className="info-value">{doctor.license_number || "Not specified"}</div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-dollar-sign"></i> Consultation Fee
            </div>
            <div className="info-value">
              {doctor.consultation_fee ? `PKR ${doctor.consultation_fee}` : "Not specified"}
            </div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-map-marker-alt"></i> Location
            </div>
            <div className="info-value">{doctor.city || "Not specified"}</div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-envelope"></i> Email
            </div>
            <div className="info-value">{doctor.email || "Not specified"}</div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-phone-alt"></i> Phone
            </div>
            <div className="info-value">{doctor.phone || "Not specified"}</div>
          </div>
          <div className="info-row">
            <div className="info-label">
              <i className="fas fa-building"></i> Clinic Address
            </div>
            <div className="info-value">{doctor.clinic_address || "Not specified"}</div>
          </div>

          <div className="legal-section">
            <div className="legal-title">
              <i className="fas fa-file-alt"></i> Documents
            </div>

            <div className="docs-row">
              <div className="doc-item">
                <i className="fas fa-file-image"></i>
                <span>CNIC Front</span>
                {doctor.cnic_front_image ? (
                  <button
                    onClick={() => openDocumentModal(doctor.cnic_front_image!, "CNIC Front")}
                    className="doc-link-btn"
                  >
                    <i className="fas fa-eye"></i> View
                  </button>
                ) : (
                  <span className="not-uploaded">Not uploaded</span>
                )}
              </div>
              <div className="doc-item">
                <i className="fas fa-file-image"></i>
                <span>CNIC Back</span>
                {doctor.cnic_back_image ? (
                  <button
                    onClick={() => openDocumentModal(doctor.cnic_back_image!, "CNIC Back")}
                    className="doc-link-btn"
                  >
                    <i className="fas fa-eye"></i> View
                  </button>
                ) : (
                  <span className="not-uploaded">Not uploaded</span>
                )}
              </div>
            </div>

            <div className="docs-row">
              <div className="doc-item">
                <i className="fas fa-file-alt"></i>
                <span>Medical License</span>
                {doctor.medical_license_doc ? (
                  <button
                    onClick={() =>
                      openDocumentModal(doctor.medical_license_doc!, "Medical License")
                    }
                    className="doc-link-btn"
                  >
                    <i className="fas fa-eye"></i> View
                  </button>
                ) : (
                  <span className="not-uploaded">Not uploaded</span>
                )}
              </div>
              <div className="doc-item">
                <i className="fas fa-graduation-cap"></i>
                <span>Degree Certificate</span>
                {doctor.degree_certificate ? (
                  <button
                    onClick={() =>
                      openDocumentModal(doctor.degree_certificate!, "Degree Certificate")
                    }
                    className="doc-link-btn"
                  >
                    <i className="fas fa-eye"></i> View
                  </button>
                ) : (
                  <span className="not-uploaded">Not uploaded</span>
                )}
              </div>
            </div>
          </div>

          {doctor.verification_reference_number && (
            <div className="info-row">
              <div className="info-label">
                <i className="fas fa-shield-alt"></i> Verification Reference
              </div>
              <div className="info-value">{doctor.verification_reference_number}</div>
            </div>
          )}

          <div className="availability-section">
            <div className="availability-title">Availability</div>
            <div className="availability-badges">
              <span
                className={`availability-badge ${doctor.available_online ? "active" : "inactive"}`}
              >
                <i className="fas fa-video"></i> Online
              </span>
              <span
                className={`availability-badge ${doctor.available_in_person ? "active" : "inactive"}`}
              >
                <i className="fas fa-building"></i> In-Person
              </span>
            </div>
          </div>

          {doctor.bio && (
            <div className="bio-section">
              <div className="bio-title">
                <i className="fas fa-align-left"></i> About
              </div>
              <p className="bio-text">{doctor.bio}</p>
            </div>
          )}
        </div>
      </div>

      {modalOpen && selectedDocument && (
        <div className="document-modal-overlay" onClick={closeModal}>
          <div className="document-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="document-modal-header">
              <h3>
                <i className="fas fa-file-alt"></i> {selectedDocument.title}
              </h3>
              <button className="modal-close-btn" onClick={closeModal}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="document-modal-body">
              {selectedDocument.url.endsWith(".pdf") ? (
                <iframe
                  src={mediaUrl(selectedDocument.url)}
                  title={selectedDocument.title}
                  className="document-iframe"
                  frameBorder="0"
                />
              ) : (
                <img
                  src={mediaUrl(selectedDocument.url)}
                  alt={selectedDocument.title}
                  className="document-image"
                />
              )}
            </div>
            <div className="document-modal-footer">
              <a
                href={mediaUrl(selectedDocument.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="download-btn"
              >
                <i className="fas fa-download"></i> Download
              </a>
              <button className="close-btn" onClick={closeModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DoctorInfoCardWithEdit;
