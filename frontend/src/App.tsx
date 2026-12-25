import { useState } from "react";
import { Navigate, Routes, Route } from "react-router-dom";

import Home from "./pages/home/page";
import Login from "./pages/auth/login";
import Layout from "./pages/layout/page";
import Logout from "./pages/auth/logout";
import TestPage from "./pages/test/test";
import ChatbotPage from "./pages/chat/chatbot";
import DoctorSignup from "./pages/doctor/signup";
import PatientSignup from "./pages/patient/signup";
import TestResultPage from "./pages/test/test-result";
import DoctorDashboard from "./pages/doctor/dashboard";
import ResetPassword from "./pages/auth/reset-password";
import PatientDashboard from "./pages/patient/dashboard";
import ChangePassword from "./pages/auth/change-password";
import ForgotPassword from "./pages/auth/forgot-password";
import ChatWithDoctor from "./pages/chat/chat-with-doctor";
import DoctorProfile from "./pages/doctor/complete-profile";
import ChatWithPatient from "./pages/chat/chat-with-patient";
import PatientProfile from "./pages/patient/complete-profile";
import OnboardingWizard from "./components/OnboardingWizard/page";
import PatientFamilyHistory from "./pages/patient/family-history";
import PatientLiveSession from "./pages/patient/patient-live-session";
import AssessmentDetailPage from "./pages/assessment/assessment-detail";
import DoctorLiveSession from "./pages/doctor/doctor-live-session-detail";
import DoctorPatientDetail from "./pages/doctor/patient-detail-for-doctor";
import DoctorAssessmentDetail from "./pages/doctor/assessment-detail-for-doctor";

function App() {
  const [showOnboarding, setShowOnboarding] = useState(
    () => !localStorage.getItem("onboardingSeen"),
  );

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };

  return (
    <>
      {showOnboarding && <OnboardingWizard onComplete={handleOnboardingComplete} />}

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/doctor/signup" element={<DoctorSignup />} />
        <Route path="/doctor/complete-profile" element={<DoctorProfile />} />
        <Route path="/patient/signup" element={<PatientSignup />} />
        <Route path="/patient/complete-profile" element={<PatientProfile />} />
        <Route path="/patient/family-history" element={<PatientFamilyHistory />} />

        <Route element={<Layout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/patient/:patientId" element={<DoctorPatientDetail />} />
          <Route path="/doctor/assessment/:assessmentId" element={<DoctorAssessmentDetail />} />

          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/assessment/:id" element={<AssessmentDetailPage />} />

          <Route path="/patient/chat/:chatId" element={<ChatWithDoctor />} />
          <Route path="/doctor/chat/:chatId" element={<ChatWithPatient />} />

          <Route path="/tests/:testName" element={<TestPage />} />
          <Route path="/tests/result" element={<TestResultPage />} />

          <Route path="/live-session/patient/:assessmentId" element={<PatientLiveSession />} />
          <Route path="/live-session/doctor/:sessionId" element={<DoctorLiveSession />} />

          <Route path="/chatbot" element={<ChatbotPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
