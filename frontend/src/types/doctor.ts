import type { PatientFamilyHistoryForm } from "./patient";

export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  patient_name: string;
  email: string;
  contact_number?: string | null;
  user_email?: string;
  phone?: string;
  profile_picture?: string | null;
  family_history?: PatientFamilyHistoryForm;
}

export interface LiveSession {
  id: number;
  status: string;
  patient_requested_time: string;
  doctor_confirmed_time?: string | null;
  meeting_link?: string | null;
}

export interface AssessmentReport {
  id: number;
  final_summary: string;
  final_recommendations: string;
  report_pdf?: string | null;
}

export interface Assessment {
  id: number;
  test: string;
  test_score: number;
  result_level: string;
  ai_summary: string;
  report?: AssessmentReport;
  patient_name: string;
  patient: Patient;
  report_pdf?: string | null;
  chat_id?: number | null;
  doctor?: {
    id: number;
    first_name: string;
    last_name: string;
  } | null;
  latest_live_session?: LiveSession | null;
}

export interface DoctorProfile {
  first_name: string;
  last_name: string;
  specialization: string;
  profile_picture?: string | null;
  qualification: string;
  years_of_experience: number;
  consultation_fee: number;
  city: string;
  email: string;
  gender: string;
  date_of_birth: string;
  phone: string;
  country: string;
  license_number: string;
  available_online: boolean;
  available_in_person: boolean;
  clinic_address: string;
  bio: string;

  cnic_number?: string;
  cnic_front_image?: string;
  cnic_back_image?: string;
  medical_license_doc?: string;
  degree_certificate?: string;
  verification_reference_number?: string;
  is_verified?: boolean;
}

export interface AssessmentApiResponse {
  assessment_id: number;
  patient_name: string;
  ai_summary: string;
  patient: Patient;
  test: string;
  report: AssessmentReport;
}
