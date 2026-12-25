import axios from "axios";
import { useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";

import type { User } from "../../repositories/auth";
import { authRepository } from "../../repositories/auth";
import { doctorRepository } from "../../repositories/doctor";
import type { DoctorProfile, Patient } from "../../types/doctor";
import DoctorStatsCard from "../../components/doctor/doctor-statics";
import LinkedPatientsCard from "../../components/doctor/linked-patients";
import DoctorInfoCardWithEdit from "../../components/doctor/doctor-profile";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
};

const DoctorDashboard: React.FC = () => {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [greeting] = useState(getGreeting);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([doctorRepository.getDoctorProfile(), doctorRepository.getLinkedPatients()])
      .then(([doc, linkedPatients]) => {
        setDoctor(doc);
        setPatients(linkedPatients);
      })
      .catch((error) => {
        if (axios.isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)) {
          navigate("/doctor/complete-profile");
        }
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => {
    let isMounted = true;
    const fetchUser = async () => {
      try {
        const response = await authRepository.getCurrentUser();
        if (isMounted) setUser(response.data);
      } catch (error) {
        console.error("Failed to fetch user", error);
        if (isMounted) setUser(null);
        navigate("/login");
      }
    };
    fetchUser();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="dashboard-error">
        <div className="error-card">
          <i className="fas fa-heart-broken"></i>
          <h3>Unable to Load Profile</h3>
          <p>Please try again later or contact support.</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="doctor-dashboard">
      <div className="dashboard-container">
        <div className="welcome-header">
          <div className="welcome-content">
            <div className="greeting-badge">
              <i className="fas fa-stethoscope"></i>
              <span>{greeting}, Doctor</span>
            </div>
            <h1>
              Welcome back, <span className="doctor-name">Dr. {doctor.first_name}</span>
            </h1>
            <p>Here's an overview of your practice and patient activity</p>
          </div>
          <div className="header-date">
            <i className="fas fa-calendar-alt"></i>
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>

        <DoctorStatsCard doctor={doctor} patients={patients} />

        <div className="dashboard-grid">
          <LinkedPatientsCard patients={patients} />
          <DoctorInfoCardWithEdit doctor={doctor} user={user} />
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
