import api from "../api/axios";
import type { LiveSession } from "../types/livesession";

export const getPatientSession = (assessmentId: number) =>
  api.get<{
    current_session: LiveSession | null;
    previous_sessions: LiveSession[];
  }>(`patient/live-session/${assessmentId}/`);

export const requestSession = (assessmentId: number, data: { patient_requested_time: string }) =>
  api.post<LiveSession>(`patient/live-session/${assessmentId}/`, data);

export const uploadPayment = (sessionId: number, formData: FormData) =>
  api.post(`patient/live-session/payment/${sessionId}/`, formData);

export const getDoctorSession = (sessionId: number) =>
  api.get<{ session: LiveSession; previous_sessions: LiveSession[] }>(
    `doctor/live-session/${sessionId}/`,
  );

export const doctorAction = (
  sessionId: number,
  data: {
    action: "respond" | "accept" | "reject" | "complete" | "cancel";
    doctor_confirmed_time?: string;
    consultation_fee?: number;
    meeting_link?: string;
  },
) => api.post<LiveSession>(`doctor/live-session/${sessionId}/`, data);
