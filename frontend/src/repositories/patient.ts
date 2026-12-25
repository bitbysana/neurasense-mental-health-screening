import api from "../api/axios";
import type { PatientFamilyHistoryForm } from "../types/patient";

export const patientRepository = {
  patientSignup: (email: string, password: string) =>
    api.post("auth/signup/patient/", { email, password }),

  getProfile: () => api.get("patient/profile/"),
  patientCreate: (data: FormData) => api.post("patient/profile/", data),
  patientUpdate: (data: FormData) => api.put("patient/profile/", data),

  getFamilyHistory: () => api.get("patient/family-history/"),
  createFamilyHistory: (data: PatientFamilyHistoryForm) =>
    api.post("patient/family-history/", data),
  updateFamilyHistory: (data: PatientFamilyHistoryForm) => api.put("patient/family-history/", data),

  getDashboard: () => api.get("patient/dashboard/"),
};
