import React from "react";

import type { Patient, DoctorProfile } from "../../types/doctor";

interface DoctorStatsCardProps {
  doctor: DoctorProfile;
  patients: Patient[];
}

const DoctorStatsCard: React.FC<DoctorStatsCardProps> = ({ doctor, patients }) => {
  const stats = [
    {
      title: "Total Patients",
      value: patients.length,
      icon: "fas fa-users",
      color: "#4a90e2",
    },
    {
      title: "Account Status",
      value: doctor.is_verified ? "Verified" : "Pending review",
      icon: "fas fa-user-check",
      color: "#2ed573",
    },
    {
      title: "Experience",
      value: `${doctor.years_of_experience || 0} years`,
      icon: "fas fa-chart-line",
      color: "#ffa502",
    },
    {
      title: "Consultation Fee",
      value: `PKR ${doctor.consultation_fee || 0}`,
      icon: "fas fa-dollar-sign",
      color: "#191919",
    },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat, index) => (
        <div key={index} className="stat-card">
          <div
            className="stat-icon"
            style={{ backgroundColor: `${stat.color}10`, color: stat.color }}
          >
            <i className={stat.icon}></i>
          </div>
          <div className="stat-content">
            <span className="stat-title">{stat.title}</span>
            <span className="stat-value">{stat.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DoctorStatsCard;
