import api from "../api/axios";
import type { AssessmentApiResponse } from "../types/doctor";
import type { Patient, Assessment, AssessmentReport, DoctorProfile } from "../types/doctor";

export const doctorRepository = {
  doctorSignup: (email: string, password: string) =>
    api.post("auth/signup/doctor/", { email, password }),

  getProfile: () => api.get("doctor/profile/"),
  doctorCreate: (data: FormData) => api.post("doctor/profile/", data),
  doctorUpdate: (data: FormData) => api.put("doctor/profile/", data),

  getDoctorProfile: (): Promise<DoctorProfile> =>
    api.get("doctor/dashboard/").then((res) => res.data),

  getLinkedPatients: (): Promise<Patient[]> =>
    api.get("doctor/linked-patients/").then((res) => res.data),

  getPatientDetail: (patientId: number): Promise<Patient & { assessments: Assessment[] }> =>
    api.get(`doctor/patient/${patientId}/`).then((res) => res.data),

  getAssessmentDetail: (assessmentId: number): Promise<AssessmentApiResponse> =>
    api.get(`doctor/assessment/${assessmentId}/`).then((res) => res.data),

  updateAssessmentReport: (
    assessmentId: number,
    data: { final_summary: string; final_recommendations: string },
  ): Promise<AssessmentReport> =>
    api.post(`doctor/assessment/${assessmentId}/`, data).then((res) => res.data),
};
