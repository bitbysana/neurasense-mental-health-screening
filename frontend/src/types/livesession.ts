export interface LiveSession {
  id: number;
  patient: number;
  doctor: number;
  patient_requested_time: string;
  doctor_confirmed_time?: string | null;
  duration_minutes: number;
  consultation_fee?: number | null;
  payment_completed: boolean;
  payment_proof?: string | null;
  meeting_link?: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}
