export interface Message {
  id: number;
  content: string;
  sender_patient: boolean;
  timestamp: string;
}

export interface ChatResponse {
  id: number;
  messages: Message[];
  doctor_name: string;
  patient_name: string;
  patient_picture?: string;
  doctor_picture?: string;
}
