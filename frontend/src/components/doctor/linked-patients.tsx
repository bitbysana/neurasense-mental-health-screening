import React, { useState } from "react";

import { mediaUrl } from "../../api/config";
import type { Patient } from "../../types/doctor";

interface Props {
  patients: Patient[];
}

const LinkedPatientsCard: React.FC<Props> = ({ patients }) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPatients = patients.filter((patient) => {
    const fullName = `${patient.first_name} ${patient.last_name}`.toLowerCase();
    const email = (patient.email ?? "").toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || email.includes(search);
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  return (
    <div className="linked-patients-card">
      <div className="card-header">
        <div className="header-title">
          <i className="fas fa-users"></i>
          <div>
            <h3>Patient List</h3>
            <p>{patients.length} total patients</p>
          </div>
        </div>
        <div className="search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="patients-list">
        {filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => (
            <div key={patient.id} className="patient-item">
              <div className="patient-avatar">
                {patient.profile_picture ? (
                  <img src={mediaUrl(patient.profile_picture)} alt={patient.first_name} />
                ) : (
                  <span>{getInitials(patient.first_name, patient.last_name)}</span>
                )}
              </div>
              <div className="patient-info">
                <h4>
                  {patient.first_name} {patient.last_name}
                </h4>
                <div className="patient-contact">
                  <span>
                    <i className="fas fa-envelope"></i> {patient.email}
                  </span>
                  {patient.phone && (
                    <span>
                      <i className="fas fa-phone-alt"></i> {patient.phone}
                    </span>
                  )}
                </div>
              </div>
              <a href={`/doctor/patient/${patient.id}`} className="view-btn">
                View Profile <i className="fas fa-arrow-right"></i>
              </a>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <i className="fas fa-user-friends"></i>
            <h4>No patients found</h4>
            <p>
              {searchTerm ? "Try a different search term" : "Patients will appear here once linked"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkedPatientsCard;
